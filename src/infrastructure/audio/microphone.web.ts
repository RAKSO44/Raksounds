import {
  IMicrophone,
  MicrophoneFrame,
  MicrophonePermission,
  MicrophoneStartResult,
} from '@/domain/audio';

/**
 * Micrófono en web. El `AudioRecorder` de react-native-audio-api no tiene
 * implementación web, así que aquí se usa la API del navegador directamente:
 * `getUserMedia` → un `AudioWorklet` que junta bloques del mismo tamaño que
 * entrega el nativo. Los bloques son CONTIGUOS (antes se leía un `AnalyserNode`
 * con un temporizador, que repetía y perdía trozos): hace falta para poder
 * volver a oír la toma sin cortes. Requiere HTTPS (GitHub Pages lo es) o
 * localhost.
 */

const BLOCK_SIZE = 2048;

/** Corre en el hilo de audio del navegador: se carga como módulo aparte. */
const PROCESSOR_NAME = 'raksound-microphone-blocks';
const PROCESSOR_SOURCE = `
registerProcessor('${PROCESSOR_NAME}', class extends AudioWorkletProcessor {
  constructor() {
    super();
    this.block = new Float32Array(${BLOCK_SIZE});
    this.filled = 0;
  }
  process(inputs) {
    const input = inputs[0][0];
    if (input === undefined) return true;
    for (let i = 0; i < input.length; i += 1) {
      this.block[this.filled] = input[i];
      this.filled += 1;
      if (this.filled === this.block.length) {
        this.port.postMessage(this.block.slice());
        this.filled = 0;
      }
    }
    return true;
  }
});
`;

interface Session {
  stream: MediaStream;
  context: AudioContext;
  node: AudioWorkletNode;
}

let session: Session | null = null;
/** Cambia con cada `stop`: así una apertura a medias sabe que ya no la quieren. */
let generation = 0;

async function stop(): Promise<void> {
  generation += 1;
  if (session === null) return;
  const { stream, context, node } = session;
  session = null;
  node.port.onmessage = null;
  stream.getTracks().forEach((track) => track.stop());
  await context.close().catch(() => undefined);
}

/**
 * Abre el micrófono del navegador (y con ello pide permiso si hace falta).
 * Devuelve el problema en vez del stream cuando no se puede.
 */
async function openStream(): Promise<MediaStream | Exclude<MicrophonePermission, 'granted'>> {
  if (typeof navigator === 'undefined' || navigator.mediaDevices?.getUserMedia == null) {
    return 'unavailable';
  }
  try {
    return await navigator.mediaDevices.getUserMedia({
      // El procesado "de llamada" del navegador deforma la voz cantada: la
      // supresión de ruido corta notas largas y el control de ganancia aplana
      // el volumen que pintan las barras.
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
    });
  } catch (error) {
    const denied = error instanceof DOMException && error.name === 'NotAllowedError';
    return denied ? 'denied' : 'unavailable';
  }
}

/**
 * El navegador no tiene un "pedir permiso" aparte: se abre el micrófono, lo
 * que muestra el aviso, y se cierra en el acto. Concedido una vez, `start()`
 * ya no vuelve a preguntar.
 */
async function requestPermission(): Promise<MicrophonePermission> {
  const stream = await openStream();
  if (typeof stream === 'string') return stream;
  stream.getTracks().forEach((track) => track.stop());
  return 'granted';
}

async function start(onFrame: (frame: MicrophoneFrame) => void): Promise<MicrophoneStartResult> {
  await stop();
  const opening = generation;
  const stream = await openStream();
  if (typeof stream === 'string') return stream;

  const context = new AudioContext();
  const discard = () => {
    stream.getTracks().forEach((track) => track.stop());
    context.close().catch(() => undefined);
  };
  const moduleUrl = URL.createObjectURL(
    new Blob([PROCESSOR_SOURCE], { type: 'application/javascript' }),
  );
  try {
    await context.audioWorklet.addModule(moduleUrl);
    // Se cerró mientras se abría: no debe quedar escuchando.
    if (opening !== generation) {
      discard();
      return 'started';
    }
    const node = new AudioWorkletNode(context, PROCESSOR_NAME, {
      channelCount: 1,
      channelCountMode: 'explicit',
    });
    node.port.onmessage = (event: MessageEvent<Float32Array>) =>
      onFrame({ samples: event.data, sampleRate: context.sampleRate });
    context.createMediaStreamSource(stream).connect(node);
    // Sin salida conectada el navegador puede no procesar el nodo. Su salida es
    // silencio: el micrófono no se oye por los altavoces.
    node.connect(context.destination);
    session = { stream, context, node };
    return 'started';
  } catch {
    discard();
    return 'unavailable';
  } finally {
    URL.revokeObjectURL(moduleUrl);
  }
}

export const microphone: IMicrophone = { requestPermission, start, stop };
