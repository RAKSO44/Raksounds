interface PolicySection {
  readonly title: string;
  readonly paragraphs: readonly string[];
  /** Enumeración que va después de los párrafos. */
  readonly items?: readonly string[];
  /** Correo que cierra la sección, para escribir con un toque. */
  readonly email?: string;
}

/** La versión vigente de `usuario.T_PoliticaVersion`: si cambia el texto, cambia allí también. */
export const POLICY_VERSION = 'Versión 1.0 · Vigente desde el 27 de diciembre de 2026';

export const POLICY: readonly PolicySection[] = [
  {
    title: 'Alcance',
    paragraphs: [
      'Esta política explica qué datos personales trata Raksound, con qué finalidad y qué derechos tienes sobre ellos. Se aplica a la aplicación móvil y a la versión web.',
      'El responsable del tratamiento de tus datos es Oscar Alonso Cruzalegui Castillo, con domicilio en Alameda Pérez de Tudela T-103, Urb. Los Próceres, Santiago de Surco, Lima, Perú. Los tratamos conforme a la Ley N.° 29733, Ley de Protección de Datos Personales del Perú, y su reglamento.',
    ],
  },
  {
    title: 'Datos que recopilamos',
    paragraphs: [
      'Puedes usar Raksound sin crear una cuenta. En ese caso, tu progreso se guarda únicamente en tu dispositivo. Si creas una cuenta, tratamos los siguientes datos:',
    ],
    items: [
      'Datos de la cuenta: correo electrónico, nombre de usuario y contraseña, que se almacena cifrada.',
      'Datos opcionales del perfil: nombre, apellidos e instrumentos.',
      'Datos de aprendizaje: lecciones, ejercicios, respuestas, experiencia y escalas practicadas.',
      'Datos de uso y técnicos: fecha y duración de las sesiones, zona horaria, tipo de dispositivo, versión de la aplicación y dirección IP.',
    ],
  },
  {
    title: 'Micrófono',
    paragraphs: [
      'Los ejercicios de canto requieren acceso al micrófono, que solo se activa con tu permiso. El audio se procesa en tu dispositivo: no se envía a nuestros servidores ni se guarda en archivos.',
    ],
  },
  {
    title: 'Finalidad del tratamiento',
    paragraphs: ['Utilizamos tus datos para:'],
    items: [
      'Crear y administrar tu cuenta.',
      'Guardar tu progreso y sincronizarlo entre tus dispositivos.',
      'Enviarte los códigos de confirmación y de recuperación de la cuenta.',
      'Proteger el servicio frente a accesos no autorizados.',
      'Analizar el uso de la aplicación para mejorar su contenido.',
    ],
  },
  {
    title: 'Consentimiento',
    paragraphs: [
      'Tratamos tus datos con el consentimiento que otorgas al crear la cuenta. Los datos de la cuenta son necesarios para prestarte el servicio; sin ellos no es posible crearla. Los datos opcionales no condicionan su uso.',
    ],
  },
  {
    title: 'Destinatarios y transferencias internacionales',
    paragraphs: [
      'No vendemos tus datos personales ni los compartimos con fines publicitarios.',
      'Recurrimos a proveedores de alojamiento, base de datos y correo electrónico, que tratan los datos necesarios para prestarnos su servicio. Sus servidores pueden encontrarse fuera de tu país. Puedes solicitarnos información sobre ellos.',
      'También podremos comunicar datos cuando una autoridad competente lo exija conforme a ley.',
    ],
  },
  {
    title: 'Conservación',
    paragraphs: [
      'Conservamos tus datos mientras mantengas tu cuenta. Cuando solicites su eliminación, los suprimiremos, salvo aquellos que debamos conservar por obligación legal.',
    ],
  },
  {
    title: 'Seguridad',
    paragraphs: [
      'Aplicamos medidas técnicas y organizativas para proteger tus datos, como el cifrado de las comunicaciones y el control de acceso a la información. Ningún sistema es completamente infalible, por lo que te recomendamos usar una contraseña única.',
    ],
  },
  {
    title: 'Tus derechos',
    paragraphs: [
      'Puedes acceder a tus datos, rectificarlos, solicitar su supresión o portabilidad, oponerte a su tratamiento y revocar tu consentimiento. Para ejercer estos derechos, escríbenos desde el correo asociado a tu cuenta. También puedes modificar tus datos en Editar perfil.',
      'Si consideras que tu solicitud no fue atendida, puedes presentar una reclamación ante la Autoridad Nacional de Protección de Datos Personales.',
    ],
  },
  {
    title: 'Menores de edad',
    paragraphs: [
      'Para crear una cuenta debes tener al menos 14 años. Si detectamos que una cuenta pertenece a una persona menor de esa edad, la eliminaremos junto con sus datos.',
    ],
  },
  {
    title: 'Cambios en esta política',
    paragraphs: [
      'Podemos actualizar esta política. Publicaremos cada nueva versión en esta página, con su fecha de vigencia.',
    ],
  },
  {
    title: 'Contacto',
    paragraphs: ['Para consultas o solicitudes sobre tus datos personales, escríbenos a:'],
    email: 'rakso.apps@gmail.com',
  },
];
