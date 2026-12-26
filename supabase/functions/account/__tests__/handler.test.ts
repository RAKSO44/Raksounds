import { AuthUser, Backend, handleAccount } from '../handler';

const NOW = 1_000_000;
const SESSION = { accessToken: 'a', refreshToken: 'r' };
const ANA: AuthUser = { id: 'ana-id', email: 'ana@x.com', confirmed: true };

/** Un servidor de mentira con una cuenta: Ana, con la contraseña "correcta1". */
function fakeBackend(user: AuthUser = ANA) {
  const state = { failures: 0, pausedUntilMs: 0, deleted: [] as string[] };
  const backend: jest.Mocked<Backend> = {
    findByEmail: jest.fn(async (email) => (email === user.email ? user : null)),
    findByUsername: jest.fn(async (username) => (username === 'ana' ? user : null)),
    currentUserId: jest.fn(async () => user.id),
    signUp: jest.fn(async () => ({ userId: 'new-id' })),
    deleteUser: jest.fn(async (id) => void state.deleted.push(id)),
    createAccountRows: jest.fn(async () => 'done' as const),
    signIn: jest.fn(async (_email, password) => {
      if (password !== 'correcta1') return 'bad-credentials';
      return user.confirmed ? SESSION : 'unconfirmed';
    }),
    attempts: jest.fn(async () => state),
    addFailure: jest.fn(async () => (state.failures += 1)),
    pauseUntil: jest.fn(async (_id, untilMs) => void (state.pausedUntilMs = untilMs)),
    clearAttempts: jest.fn(async () => {
      state.failures = 0;
      state.pausedUntilMs = 0;
    }),
    resetPassword: jest.fn(async (_email, code) =>
      code === '123456' ? { userId: user.id } : 'invalid-code',
    ),
    renameUser: jest.fn(async () => 'done' as const),
  };
  return { backend, state };
}

const enter = (backend: Backend, password: string, identifier = 'ana', now = NOW) =>
  handleAccount({ action: 'sign-in', identifier, password }, backend, now);

describe('entrar', () => {
  it('vale con el correo o con el nombre de usuario, sin distinguir mayúsculas', async () => {
    const { backend } = fakeBackend();
    for (const identifier of ['ana', ' ANA ', 'Ana@X.com']) {
      expect(await enter(backend, 'correcta1', identifier)).toEqual({ ok: true, session: SESSION });
    }
  });

  it('no dice si lo que falla es la cuenta o la contraseña, ni revela el correo', async () => {
    const { backend } = fakeBackend();
    const wrong = { ok: false, problem: 'bad-credentials' };
    expect(await enter(backend, 'mala')).toEqual(wrong);
    expect(await enter(backend, 'mala', 'nadie')).toEqual(wrong);
    expect(await enter(backend, 'mala', 'nadie@x.com')).toEqual(wrong);
  });

  it('pausa desde el quinto fallo, y durante la pausa ni prueba la contraseña', async () => {
    const { backend, state } = fakeBackend();
    for (let i = 0; i < 4; i++) {
      expect(await enter(backend, 'mala')).toMatchObject({ problem: 'bad-credentials' });
    }
    expect(await enter(backend, 'mala')).toEqual({ ok: false, problem: 'paused', waitSeconds: 60 });

    backend.signIn.mockClear();
    expect(await enter(backend, 'correcta1', 'ana@x.com', NOW + 15_500)).toEqual({
      ok: false,
      problem: 'paused',
      waitSeconds: 45,
    });
    expect(backend.signIn).not.toHaveBeenCalled();

    expect(await enter(backend, 'mala', 'ana', NOW + 60_000)).toMatchObject({ waitSeconds: 300 });
    expect(await enter(backend, 'correcta1', 'ana', NOW + 360_000)).toMatchObject({ ok: true });
    expect(state.failures).toBe(0);
  });

  it('con el correo sin confirmar, y solo con la contraseña correcta, dice a cuál se envió', async () => {
    const { backend } = fakeBackend({ ...ANA, confirmed: false });
    expect(await enter(backend, 'mala')).toEqual({ ok: false, problem: 'bad-credentials' });
    expect(await enter(backend, 'correcta1')).toEqual({
      ok: false,
      problem: 'unconfirmed',
      email: 'ana@x.com',
    });
  });
});

describe('registrarse', () => {
  const FORM = {
    action: 'register',
    email: 'Beto@x.com',
    username: 'Beto',
    password: 'segura123',
    isOldEnough: true,
    acceptsPolicy: true,
  };
  const register = (backend: Backend, changes = {}) =>
    handleAccount({ ...FORM, ...changes }, backend, NOW);

  it('crea la cuenta con el correo y el usuario en minúsculas', async () => {
    const { backend } = fakeBackend();
    expect(await register(backend)).toEqual({ ok: true });
    expect(backend.signUp).toHaveBeenCalledWith('beto@x.com', 'segura123');
    expect(backend.createAccountRows).toHaveBeenCalledWith('new-id', 'beto');
  });

  test.each([
    { email: 'beto' },
    { username: 'b!' },
    { password: 'corta' },
    { isOldEnough: false },
    { acceptsPolicy: 'sí' },
  ])('rechaza %j sin crear nada', async (changes) => {
    const { backend } = fakeBackend();
    expect(await register(backend, changes)).toEqual({ ok: false, problem: 'invalid-data' });
    expect(backend.signUp).not.toHaveBeenCalled();
  });

  it('avisa si el correo o el usuario ya son de una cuenta confirmada', async () => {
    const { backend, state } = fakeBackend();
    expect(await register(backend, { email: 'ana@x.com' })).toMatchObject({
      problem: 'email-taken',
    });
    expect(await register(backend, { username: 'ana' })).toMatchObject({
      problem: 'username-taken',
    });
    expect(state.deleted).toEqual([]);
  });

  it('una cuenta sin confirmar se borra, y una sola vez, antes de crear la nueva', async () => {
    const { backend, state } = fakeBackend({ ...ANA, confirmed: false });
    expect(await register(backend, { email: 'ana@x.com', username: 'ana' })).toEqual({ ok: true });
    expect(state.deleted).toEqual(['ana-id']);
  });

  it('si el perfil no se puede crear, no deja la cuenta a medias', async () => {
    const { backend, state } = fakeBackend();
    backend.createAccountRows.mockResolvedValueOnce('username-taken');
    expect(await register(backend)).toMatchObject({ problem: 'username-taken' });
    backend.createAccountRows.mockRejectedValueOnce(new Error('sin base'));
    await expect(register(backend)).rejects.toThrow('sin base');
    expect(state.deleted).toEqual(['new-id', 'new-id']);
  });
});

describe('recuperar la contraseña', () => {
  const reset = (backend: Backend, code: string, password = 'nueva1234') =>
    handleAccount({ action: 'reset-password', email: 'ana@x.com', code, password }, backend, NOW);

  it('funciona durante la pausa y la quita', async () => {
    const { backend, state } = fakeBackend();
    for (let i = 0; i < 5; i++) await enter(backend, 'mala');
    expect(await reset(backend, '123456')).toEqual({ ok: true });
    expect(state).toMatchObject({ failures: 0, pausedUntilMs: 0 });
  });

  it('un código malo no toca el contador, y una contraseña corta no gasta el código', async () => {
    const { backend } = fakeBackend();
    expect(await reset(backend, '000000')).toMatchObject({ problem: 'invalid-code' });
    expect(backend.clearAttempts).not.toHaveBeenCalled();
    backend.resetPassword.mockClear();
    expect(await reset(backend, '123456', 'corta')).toMatchObject({ problem: 'invalid-data' });
    expect(backend.resetPassword).not.toHaveBeenCalled();
  });
});

describe('cambiar el nombre de usuario', () => {
  const rename = (backend: Backend, username: string) =>
    handleAccount({ action: 'change-username', username }, backend, NOW);

  it('exige sesión y un nombre libre', async () => {
    const { backend } = fakeBackend();
    expect(await rename(backend, 'Nueva')).toEqual({ ok: true });
    expect(backend.renameUser).toHaveBeenCalledWith('ana-id', 'nueva');

    backend.currentUserId.mockResolvedValueOnce('otro-id');
    expect(await rename(backend, 'ana')).toMatchObject({ problem: 'username-taken' });
    backend.currentUserId.mockResolvedValueOnce(null);
    expect(await rename(backend, 'nueva')).toMatchObject({ problem: 'session-ended' });
  });
});

it('una acción desconocida no hace nada', async () => {
  const { backend } = fakeBackend();
  expect(await handleAccount({}, backend, NOW)).toEqual({ ok: false, problem: 'invalid-data' });
});
