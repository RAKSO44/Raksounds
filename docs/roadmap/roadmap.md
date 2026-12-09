<!--
  Documento fuente del roadmap pedagógico (Home). Es contexto, no una
  especificación cerrada: las decisiones tomadas módulo a módulo prevalecen.
  Reglas operativas para Claude: .claude/rules/roadmap.md
-->

# Documento de contexto — Aplicación de aprendizaje musical

## 1. Visión general del proyecto

Quiero desarrollar una aplicación educativa para aprender música desde cero, tomando como principal referencia la experiencia de aprendizaje de **Duolingo**.

El objetivo es que una persona sin conocimientos musicales pueda aprender progresivamente a comprender la música, desarrollar su oído musical y adquirir los conocimientos necesarios para interpretar conceptos musicales básicos y leer un chart rítmico sencillo.

La aplicación no debe sentirse como un curso tradicional de música, un libro de teoría o una plataforma de exámenes. Debe ser una experiencia de aprendizaje interactiva, progresiva y práctica.

La idea central es:

**Explicar un concepto pequeño → practicarlo repetidamente → reforzarlo → avanzar al siguiente concepto.**

El usuario no debería necesitar conocimientos previos para comenzar.

## 2. Objetivos de aprendizaje

La aplicación tendrá tres objetivos principales:

1. **Entrenamiento auditivo:** desarrollar progresivamente la capacidad de reconocer y diferenciar elementos musicales mediante la escucha.
2. **Comprensión musical:** entender los conceptos fundamentales de la música, como notas, intervalos, escalas, acordes y armonía.
3. **Lectura musical básica:** aprender a interpretar elementos de notación musical y leer charts rítmicos sencillos.

El entrenamiento auditivo debe estar presente a lo largo de todo el recorrido. No quiero que sea un apartado aislado que se enseñe únicamente al final.

### Lo que NO busca enseñar la aplicación

- Física o acústica del sonido.
- Anatomía o técnica vocal.
- Cómo cantar o utilizar correctamente la voz.
- Técnica de instrumentos musicales.
- Cómo aprender a tocar piano, guitarra u otro instrumento.

Se pueden utilizar recursos visuales como un teclado musical para explicar notas, distancias o acordes, pero únicamente como herramientas didácticas. La aplicación no debe convertirse en un curso para aprender a tocar un instrumento.

## 3. Metodología de aprendizaje

La metodología estará inspirada en Duolingo.

### 3.1. Aprendizaje mediante microlecciones

Cada módulo estará dividido en lecciones pequeñas.

Una lección no debe intentar enseñar demasiadas cosas al mismo tiempo. Como referencia:

- Introducir entre 1 y 3 conceptos nuevos.
- Preferiblemente trabajar con 1 o 2 conceptos por lección.
- Explicar únicamente lo necesario para comprenderlos.
- Pasar rápidamente a la práctica.

La explicación teórica será breve. No quiero páginas extensas de contenido. Como referencia, una lección puede tener una o dos páginas de explicación antes de comenzar los ejercicios.

La definición visual y el diseño final de estas explicaciones se decidirán posteriormente.

### 3.2. Estructura de una microlección

La estructura general será:

1. **Explicación:** presentación del concepto musical.
2. **Ejemplo:** demostración visual o auditiva del concepto.
3. **Práctica:** aproximadamente 15 ejercicios cortos.
4. **Refuerzo:** consolidación del concepto mediante variaciones de los ejercicios.

Las 15 preguntas son una referencia inicial, no una cantidad obligatoria e inamovible.

### 3.3. Repetición y variedad controlada

Este es uno de los principios más importantes del proyecto.

No quiero que una lección se convierta en un examen compuesto por muchas preguntas diferentes que evalúen conocimientos distintos.

Por ejemplo, si una lección enseña qué es un semitono, los ejercicios deben concentrarse en reconocer semitonos.

Una posible distribución sería:

- Preguntas 1–4: reconocer el mismo concepto mediante ejemplos sencillos.
- Preguntas 5–8: repetir la misma mecánica utilizando notas diferentes.
- Preguntas 9–12: introducir pequeñas variaciones que refuercen la comprensión.
- Preguntas 13–15: consolidar lo aprendido con ejemplos ligeramente más exigentes.

La mecánica principal debe mantenerse estable durante la lección.

La variación debe servir para reforzar el aprendizaje, no para introducir conceptos nuevos sin explicación.

### 3.4. Dificultad progresiva

La dificultad debe aumentar gradualmente.

Por ejemplo:

- Primero, reconocer un concepto con ejemplos muy evidentes.
- Después, reconocerlo con ejemplos diferentes.
- Finalmente, resolver casos un poco menos evidentes.

No se debe saltar de un concepto básico a otro considerablemente más avanzado dentro de la misma lección.

### 3.5. Retroalimentación inmediata

Cada ejercicio debe permitir que el usuario sepa si respondió correctamente.

Cuando se equivoque, la aplicación debe ofrecer una corrección breve y útil. La intención es que el usuario comprenda el error y continúe practicando.

### 3.6. Entrenamiento auditivo

El oído musical debe desarrollarse desde las primeras etapas.

La progresión debe comenzar con ejercicios sencillos, por ejemplo:

- Diferenciar sonidos iguales y diferentes.
- Reconocer cuál de dos notas es más aguda o más grave.
- Comparar notas utilizando referencias auditivas.
- Reconocer distancias entre notas.
- Identificar patrones y elementos musicales mediante la escucha.

No se debe exigir oído absoluto. Se puede utilizar una nota de referencia generada por la aplicación para desarrollar el oído relativo.

### 3.7. Ejercicios de canto (pendiente de definir)

Los módulos marcados con **Canto (candidato)** son los que conviene que
tengan algún ejercicio de voz. El formato concreto se decide al llegar a
cada módulo. Mientras tanto, la intención es:

- **Opcionales**, como los ejercicios de voz de Duolingo, que se pueden
  activar o desactivar. Cómo se activan está por decidir.
- **Fáciles y sin frustración.** Siempre con un sonido de referencia, pocas
  notas, tolerancia generosa y sin importar la octava. La práctica exigente
  ya existe en la sección Ejercicios, con sus niveles; en el Home el canto
  confirma lo aprendido, no lo examina.
- Progresión dentro de la ruta: unísono → un paso → fragmentos de escala →
  intervalos fáciles → arpegios.
- No llevan canto los módulos de ritmo (2–9), que ya se practican con toques,
  ni los de notación, teoría pura o demasiado exigentes para cantar al
  empezar (10, 12, 18, 19, 20, 22, 24, 25, 27, 28).

| Módulo | Ejercicio de canto candidato |
|---|---|
| 1. Las notas musicales | Cantar la nota que suena (unísono) |
| 11. Tonos y semitonos | Unísono y subir un tono desde la referencia |
| 13. Escalas mayores | Do‑Re‑Mi → cinco notas → escala completa |
| 14. Grados de la escala | Volver a la tónica; cantar los grados 1, 3 y 5 |
| 15. Intervalos | Octava, 5.ª justa y 3.ª mayor desde una nota |
| 16. Escala menor natural | Tres primeras notas en mayor y en menor |
| 17. Escalas pentatónicas | Pentatónica mayor con guía |
| 21. Acordes mayores y menores | Cantar la fundamental y luego la 3.ª de un acorde |
| 23. Arpegios | Arpegio 1‑3‑5 mayor, luego menor |
| 26. Funciones armónicas | Cantar la tónica a la que resuelve la dominante |

## 4. Organización general del contenido

El contenido estará dividido en etapas y módulos. El siguiente orden es la estructura general del recorrido educativo.

Los módulos representan temas principales. No significa que cada uno deba desarrollarse en una sola lección. Cada módulo podrá dividirse en tantas microlecciones como sean necesarias.

**Cambios de orden (2026-11-19):**
- La escala mayor (ahora Módulo 13) y los grados (14) pasan antes que los
  intervalos (15): así la calidad de un intervalo se mide desde la tónica.
- Las menores armónica y melódica salen de la etapa de escalas y van a la de
  armonía (Módulo 27), detrás de las funciones armónicas.
- El círculo de quintas se separa de tonalidades y armaduras (Módulo 19).
- Nuevo Módulo 17, escalas pentatónicas, después de la menor natural.
- Progresiones y círculos armónicos se fusionan en un solo módulo (28).
- Los grados se nombran con números (1–7), no con solfeo móvil; los
  intervalos incluyen el unísono y, al final, aumentados y disminuidos.
- El resultado eran 25 módulos (antes 23).
- La antigua Etapa 1 (notas + ritmo) se divide en **Introducción**
  (Módulos 1–2) y **Ritmo** (3–6, hoy 3–9). Son 6 etapas; los módulos no cambian de
  número.

**Cambios en la Etapa 2 (2026-11-25):**
- "Compases y métrica" sube a Módulo 4, justo después de las figuras: para
  entender un compás basta saber cuánto dura cada figura. Así los silencios
  y las prolongaciones ya se practican dentro de compases (siempre 4/4),
  sabiendo de dónde sale.
- "Silencios y prolongaciones" se divide en dos módulos: **Silencios** (5) y
  **Prolongaciones** (6, puntillo y ligadura). La teoría ya construida se
  repartió entre los dos sin quitar nada.
- Dos módulos nuevos de **patrones rítmicos** (7 y 8): los patrones cortos que
  más se repiten (galopa, síncopa, saltillo, tresillo). Van antes de la
  lectura de charts (ahora 9), que los integra.
- Los módulos de la Etapa 3 en adelante suben tres números: son 28.

**Etapas por tema, no intercaladas (decisión del 2026-11-19).** El alumno va
a donde prefiera (nada se bloquea), así que la ruta funciona como un mapa:
cada etapa agrupa un solo tema y el alumno elige cuál recorrer. Por eso no
se alternan módulos de ritmo y de altura. La única etapa con las dos
materias es la Etapa 1, Introducción.

**Ritmo y altura son ramas independientes.** Los módulos de ritmo (2–9) no
son prerrequisito de ningún módulo de altura, y viceversa.

**Regla: los módulos de altura no dependen del pentagrama.** Desde el
Módulo 11 en adelante (tonos, alteraciones, escalas, grados, intervalos,
acordes y arpegios) el visual principal es el **teclado**. El pentagrama
(Módulo 10) puede aparecer como apoyo, pero ninguna explicación ni ejercicio
de esos módulos puede exigir saber leerlo. Así el Módulo 10 se puede saltar
sin perderse. El becuadro (Módulo 12) es un signo de partitura: se presenta
de forma ligera, sin depender del Módulo 10.

**Ruta recomendada para canto.** Un alumno que viene a cantar escalas y
arpegios puede seguir este camino sin confundirse:

1. **Imprescindible:** 1 Notas → 11 Tonos y semitonos → 12 Alteraciones →
   13 Escalas mayores.
2. **Muy recomendado:** 14 Grados → 15 Intervalos → 16 Escala menor natural
   → 17 Escalas pentatónicas. La última microlección del 15 (aumentados y
   disminuidos) se puede dejar para después.
3. **Para arpegios:** 20 Construcción de acordes → 21 Acordes mayores y
   menores → 23 Arpegios.

Se pueden saltar sin problema 2–9 (ritmo), 10 (pentagrama) y 18–19
(armaduras y círculo de quintas). El resto de la Etapa 5 y la Etapa 6
completa quedan para quien quiera entender armonía. Dicho por etapas: de la
Etapa 1 solo el Módulo 1, la 3 sin el pentagrama, la 4 hasta el Módulo 17
y, para arpegios, parte de la 5.

# Etapa 1 — Introducción

El objetivo es un primer contacto con las dos materias de la app: qué es una nota (altura) y qué es el pulso (ritmo). Es la puerta de entrada a cualquiera de las etapas siguientes.

### Módulo 1. Las notas musicales
- Las siete notas musicales.
- Orden ascendente y descendente.
- Repetición de las notas.
- Octavas.

**Ejercicios propuestos:**
- Ordenar notas musicales.
- Identificar la nota siguiente o anterior.
- Reconocer secuencias de notas.
- Diferenciar notas que pertenecen a distintas octavas.

**Canto (candidato, a revisar sobre lo ya construido):** escuchar una nota y
cantarla (unísono). Es el ejercicio de voz más sencillo posible y sirve de
primer contacto con el micrófono.

### Módulo 2. Pulso y tempo
- Qué es el pulso musical.
- Qué es el tempo.
- BPM.
- Diferencias entre lento, moderado y rápido.

**Ejercicios propuestos:**
- Identificar pulsos mediante audio.
- Reconocer si un pulso es más rápido o lento que otro.
- Seguir un pulso constante.
- Identificar tempos aproximados.

# Etapa 2 — Ritmo

El objetivo es comprender la duración de los sonidos y los silencios, cómo se agrupan en compases, qué patrones se repiten más y cómo se leen en un chart rítmico.

### Módulo 3. Figuras musicales
- Redonda.
- Blanca.
- Negra.
- Corchea.
- Semicorchea.
- Relación entre las duraciones.

**Ejercicios propuestos:**
- Reconocer figuras musicales.
- Comparar la duración de dos figuras.
- Identificar equivalencias rítmicas.
- Escuchar y reconocer patrones de figuras.

### Módulo 4. Compases y métrica
- Qué es un compás.
- Barras de compás.
- Numerador y denominador.
- Compases 2/4, 3/4 y 4/4.

**Ejercicios propuestos:**
- Contar pulsos.
- Identificar la cantidad de pulsos de un compás.
- Reconocer compases visualmente.
- Diferenciar patrones según su métrica.

Va justo después de las figuras: un compás es una cantidad fija de pulsos, y
eso solo exige saber cuánto dura cada figura. Con el compás ya visto, los
módulos siguientes (silencios, prolongaciones, patrones) arman sus ejemplos y
ejercicios dentro de compases. Seguirán siendo de 4/4, pero el alumno ya
sabe de dónde sale ese 4/4.

### Módulo 5. Silencios
- Qué es un silencio.
- El silencio de cada figura.
- Relación entre duración y silencio.

**Ejercicios propuestos:**
- Reconocer silencios.
- Completar compases con figuras y silencios.
- Completar patrones rítmicos sencillos.

### Módulo 6. Prolongaciones
- Puntillo.
- Ligadura.
- Cuándo hace falta la ligadura y cuándo basta el puntillo.

**Ejercicios propuestos:**
- Identificar la duración de figuras con puntillo.
- Diferenciar figuras ligadas de figuras separadas.
- Completar patrones rítmicos sencillos.

La ligadura entre compases (una nota que cruza la barra) es el caso que
ninguna figura con puntillo resuelve: aquí se puede mostrar porque el compás
ya se vio.

### Módulo 7. Patrones rítmicos 1
- Qué es un patrón rítmico: un grupo corto de figuras, de un pulso o dos, que se
  repite tanto que se reconoce de un vistazo y de oído.
- Galopa (corchea + dos semicorcheas) y galopa inversa (dos semicorcheas +
  corchea).
- Síncopa (corchea + negra + corchea): el sonido largo cae entre pulsos.

**Ejercicios propuestos:**
- Reconocer el patrón que suena.
- Elegir la escritura de un patrón escuchado.
- Completar compases con patrones.

### Módulo 8. Patrones rítmicos 2
- Saltillo (corchea con puntillo + semicorchea).
- Tresillo (tres corcheas en el lugar de dos).

**Ejercicios propuestos:**
- Diferenciar saltillo de dos corcheas y de la galopa.
- Diferenciar tresillo de dos corcheas.
- Reconocer el patrón que suena.

Orden de los patrones: la galopa solo usa figuras ya vistas, así que abre el
tema; la síncopa necesita la idea de "sonido que cruza el pulso". El
saltillo es la aplicación directa del puntillo (Módulo 6). El tresillo va al
final porque es el único concepto nuevo: tres figuras en el tiempo de dos.
Otros patrones (contratiempo, saltillo inverso) se pueden añadir si hace
falta al trabajar el módulo.

### Módulo 9. Lectura de charts rítmicos
- Representación de patrones rítmicos.
- Agrupación de figuras.
- Lectura de patrones básicos.
- Relación entre notación y ejecución rítmica.

**Ejercicios propuestos:**
- Leer patrones rítmicos sencillos.
- Escuchar un patrón y seleccionar su representación.
- Identificar errores en un chart.
- Completar patrones incompletos.
- Asociar notación con audio.

# Etapa 3 — Notas y distancias

El objetivo es comprender cómo se representan las notas y cómo se relacionan entre sí.

### Módulo 10. Pentagrama y claves
- Líneas y espacios.
- Notas en el pentagrama.
- Clave de Sol.
- Introducción opcional a la clave de Fa.

**Ejercicios propuestos:**
- Identificar notas en líneas y espacios.
- Reconocer notas en el pentagrama.
- Completar secuencias.
- Relacionar representaciones con nombres de notas.

### Módulo 11. Tonos y semitonos
- Qué es un tono.
- Qué es un semitono.
- Distancias entre notas.
- Representación en un teclado musical.

**Ejercicios propuestos:**
- Identificar semitonos.
- Identificar tonos.
- Comparar distancias.
- Reconocer tonos y semitonos mediante audio.
- Seleccionar la nota que se encuentra a una distancia determinada.

**Teclas negras:** se nombran todas como **sostenido** (Do#, Re#, Fa#…) sin
explicar todavía qué es una alteración, igual que el Módulo 1 usa "octava" sin
explicar qué es un intervalo. Basta con algo como "la tecla negra entre Do y
Re se llama Do#; en el siguiente módulo verás por qué". Los bemoles no
aparecen hasta el Módulo 12.

**Canto (candidato):** cantar la nota de referencia (unísono) y, después,
subir un tono desde ella.

### Módulo 12. Alteraciones musicales
- Sostenido.
- Bemol.
- Becuadro.
- Modificación de la altura de una nota.
- Enarmonías: una misma tecla con dos nombres (Do# = Reb, Mi# = Fa).

**Ejercicios propuestos:**
- Identificar alteraciones.
- Reconocer notas alteradas.
- Comparar notas naturales y alteradas.
- Identificar cambios de altura mediante audio.
- Dar el otro nombre de una tecla (Do# ↔ Reb).

Aquí se cierra lo que dejó abierto el Módulo 11: las teclas negras que se
llamaron "sostenido" también tienen nombre de bemol. Las enarmonías son
prerrequisito del Módulo 13, donde el nombre correcto depende de la escala.

# Etapa 4 — Escalas, intervalos y tonalidades

El objetivo es comprender cómo se organizan las notas dentro de una escala, medir las distancias entre ellas y cómo se relacionan las tonalidades.

### Módulo 13. Escalas mayores
- Qué es una escala.
- Fórmula de tonos y semitonos (T‑T‑S‑T‑T‑T‑S).
- Construcción de Do mayor.
- Construcción de otras escalas mayores.
- Una letra por nota: cada nombre aparece una sola vez (Fa mayor lleva Sib, no La#).

**Ejercicios propuestos:**
- Ordenar notas de una escala.
- Identificar patrones de tonos y semitonos.
- Completar escalas.
- Reconocer escalas mediante audio.
- Elegir el nombre correcto de una nota alterada dentro de una escala.

Enlace con lo anterior: las siete notas del Módulo 1 **son** la escala de Do
mayor, y sus semitonos (Mi‑Fa y Si‑Do) son los dos que el Módulo 11 mostró
entre teclas blancas, sin tecla negra en medio. La fórmula explica por qué suenan así.

**Canto (candidato):** cantar Do‑Re‑Mi con guía, luego cinco notas, luego la
escala completa.

### Módulo 14. Grados de la escala
- Qué son los grados.
- Grados 1 al 7.
- Tónica.
- Grados estables y grados que tienden a moverse.
- Cantar por grados (con números).

**Ejercicios propuestos:**
- Identificar grados.
- Reconocer la tónica.
- Completar secuencias.
- Identificar grados mediante referencias auditivas.

**Grados con números, no con sílabas.** En español Do, Re, Mi son los nombres
fijos de las notas (Módulo 1). El solfeo relativo ("do móvil") usa esas
mismas sílabas para los grados, así que en Re mayor la nota Re se cantaría
"Do": para un hispanohablante es confuso. Por eso los grados se nombran y se
cantan con números (1–7). Los números romanos (I–VII) se reservan para los
acordes, en la Etapa 6.

**Estables y con tendencia, no "función".** Aquí solo se escucha qué grados
suenan a reposo (1, 3, 5) y cuáles piden moverse (el 7 empuja hacia el 1, el
4 hacia el 3). Es una tendencia melódica. Las funciones armónicas (tónica,
subdominante, dominante) necesitan acordes y se ven en el Módulo 26.

**Canto (candidato):** volver a la tónica tras escuchar un fragmento; cantar
los grados 1, 3 y 5.

### Módulo 15. Intervalos
- Qué es un intervalo.
- Distancia entre dos notas.
- Del unísono a la octava.
- Intervalos mayores, menores y justos.
- Introducción a su reconocimiento auditivo.
- Intervalos aumentados y disminuidos; el tritono.

**Ejercicios propuestos:**
- Identificar intervalos visualmente.
- Contar distancias entre notas.
- Comparar intervalos.
- Reconocer intervalos sencillos mediante audio.

Va después de la escala mayor y los grados porque la calidad se entiende
midiendo desde la tónica: de la tónica a cada grado de la escala mayor hay
una 2.ª mayor, 3.ª mayor, 4.ª justa, 5.ª justa, 6.ª mayor, 7.ª mayor y la
octava (ya vista en el Módulo 1). Un intervalo menor es un semitono más
pequeño que el mayor. Así no hay que memorizar tablas de semitonos. El
unísono (la misma nota dos veces) es el punto de partida: es el primer
ejercicio de canto de la ruta.

**Última microlección: aumentados y disminuidos.** Un justo o mayor que crece
un semitono es aumentado; un justo o menor que se achica un semitono es
disminuido. Basta con la 4.ª aumentada, la 5.ª disminuida (las dos son el
tritono, Fa‑Si dentro de Do mayor) y la 5.ª aumentada. Son prerrequisito de
los acordes disminuidos y aumentados (Módulo 22) y del acorde del grado 7
(Módulo 25). En la ruta de canto se puede dejar para más adelante.

**Canto (candidato):** cantar intervalos fáciles desde una nota dada: octava,
5.ª justa y 3.ª mayor primero.

### Módulo 16. Escala menor natural
- Escala menor natural.
- Su fórmula de tonos y semitonos.
- Diferencia de sonoridad con la mayor (3.ª, 6.ª y 7.ª más bajas).
- Relación entre escalas mayores y menores: las mismas notas empezando en el grado 6.

**Ejercicios propuestos:**
- Diferenciar escalas mayores y menores.
- Identificar sus patrones.
- Completar escalas.
- Reconocer diferencias mediante audio.

Las menores armónica y melódica se ven en la Etapa 6 (Módulo 27), cuando ya
se conoce la función de dominante que las justifica.

**Canto (candidato):** cantar las tres primeras notas en mayor y en menor
para contrastar la 3.ª.

### Módulo 17. Escalas pentatónicas
- Qué es una escala pentatónica (cinco notas).
- Pentatónica mayor: grados 1‑2‑3‑5‑6 de la escala mayor.
- Pentatónica menor: grados 1‑3‑4‑5‑7 de la menor natural.
- Por qué suenan tan "cantables": no tienen semitonos.

**Ejercicios propuestos:**
- Completar una pentatónica a partir de su escala.
- Identificar qué grados se quitan.
- Diferenciar pentatónica mayor y menor mediante audio.

Va después de la menor natural porque se arma quitando grados a la mayor y a
la menor, que ya se conocen. Es muy usada en el canto popular (melismas,
improvisación).

**Canto (candidato):** cantar la pentatónica mayor con guía; al no tener
semitonos es más fácil de afinar que la escala completa.

### Módulo 18. Tonalidades y armaduras
- Qué es una tonalidad.
- Armaduras.
- Tonalidades mayores y menores.
- Tonalidades relativas.

**Ejercicios propuestos:**
- Reconocer armaduras.
- Relacionar tonalidades mayores y menores.
- Identificar tonalidades.

En las tonalidades menores el grado 7 suele aparecer alterado aunque no esté
en la armadura. Aquí basta con mencionarlo; el porqué se explica en el
Módulo 27.

### Módulo 19. Círculo de quintas
- Qué es el círculo de quintas.
- Orden de sostenidos y bemoles.
- Tonalidades vecinas.
- Relativas menores dentro del círculo.

**Ejercicios propuestos:**
- Completar relaciones del círculo de quintas.
- Deducir la armadura de una tonalidad por su posición.
- Identificar tonalidades vecinas.

# Etapa 5 — Acordes y arpegios

El objetivo es comprender cómo se construyen los acordes y cómo se relacionan sus notas.

### Módulo 20. Construcción de acordes
- Qué es un acorde.
- Fundamental.
- Construcción por terceras.
- Tríadas.

**Ejercicios propuestos:**
- Identificar las notas de un acorde.
- Construir tríadas.
- Ordenar notas.
- Reconocer acordes visualmente.

### Módulo 21. Acordes mayores y menores
- Estructura de acordes mayores.
- Estructura de acordes menores.
- Diferencias entre ambos.
- Reconocimiento auditivo.

**Ejercicios propuestos:**
- Diferenciar acordes mayores y menores.
- Construir acordes.
- Identificar sus notas.
- Reconocer diferencias mediante audio.

**Canto (candidato):** escuchar un acorde y cantar su fundamental; después,
su 3.ª.

### Módulo 22. Acordes disminuidos y aumentados
- Estructura de acordes disminuidos (5.ª disminuida).
- Estructura de acordes aumentados (5.ª aumentada).
- Diferencias respecto a las tríadas mayores y menores.

**Ejercicios propuestos:**
- Reconocer estructuras.
- Comparar tipos de acordes.
- Construir acordes.
- Diferenciarlos auditivamente.

### Módulo 23. Arpegios
- Qué es un arpegio.
- Relación entre acordes y arpegios.
- Arpegios mayores y menores.

**Ejercicios propuestos:**
- Identificar notas de un arpegio.
- Relacionar arpegios con acordes.
- Reconocer patrones ascendentes y descendentes.
- Identificar arpegios mediante audio.

**Canto (candidato, muy recomendado):** cantar el arpegio mayor 1‑3‑5 con
guía; después sin guía y en menor.

### Módulo 24. Inversiones
- Posición fundamental.
- Primera inversión.
- Segunda inversión.
- Relación entre inversiones y estructura de acordes.

**Ejercicios propuestos:**
- Identificar inversiones.
- Ordenar notas de acordes.
- Diferenciar posición fundamental e inversiones.
- Reconocer inversiones visualmente y mediante audio.

# Etapa 6 — Armonía

El objetivo es comprender cómo se relacionan los acordes dentro de una tonalidad y cómo se construyen progresiones armónicas.

### Módulo 25. Acordes diatónicos
- Qué son los acordes diatónicos.
- Construcción de acordes dentro de una escala.
- Relación entre escalas y acordes.
- Números romanos para nombrar acordes (I, ii, iii, IV, V, vi, vii°).

**Ejercicios propuestos:**
- Identificar acordes de una tonalidad.
- Construir acordes diatónicos.
- Reconocer relaciones entre grados y acordes.

### Módulo 26. Funciones armónicas
- Tónica.
- Subdominante.
- Dominante.
- Función de los acordes dentro de una tonalidad.

**Ejercicios propuestos:**
- Clasificar acordes por función.
- Identificar funciones armónicas.
- Reconocer relaciones mediante audio.

**Canto (candidato):** tras escuchar el acorde de dominante, cantar la tónica
a la que resuelve.

### Módulo 27. Escalas menores armónica y melódica
- La sensible: por qué la menor natural no "empuja" hacia la tónica.
- Escala menor armónica (grado 7 elevado) y el acorde de dominante en menor.
- Escala menor melódica: suaviza el salto de tono y medio de la armónica.
- Comparación de las tres menores.

**Ejercicios propuestos:**
- Diferenciar las tres menores mediante audio.
- Completar escalas.
- Identificar el grado alterado.

Va aquí y no en la Etapa 4 porque su razón de ser es armónica: la sensible
existe para que el acorde de dominante (Módulo 26) sea mayor también en
menor.

### Módulo 28. Progresiones y círculos armónicos
- Qué es una progresión.
- Progresiones I–IV–V.
- Progresiones I–V–vi–IV.
- Círculos armónicos: progresiones que se repiten en bucle (I–vi–IV–V).
- Diferencia entre círculo armónico y círculo de quintas.

**Ejercicios propuestos:**
- Ordenar acordes de una progresión.
- Identificar progresiones.
- Reconocer patrones mediante audio.
- Completar progresiones incompletas.

Antes eran dos módulos (Progresiones y Círculos armónicos), pero se
solapaban: un círculo armónico es una progresión que se repite. Se dividirá
en las microlecciones que hagan falta.

---

## 5. Principios que deben respetarse durante el desarrollo

Estos principios son requisitos del proyecto y deben tenerse presentes al implementar cualquier módulo.

1. **No sobrecargar las lecciones:** introducir pocos conceptos nuevos a la vez.
2. **Priorizar la práctica:** la explicación debe ser breve y los ejercicios deben ocupar una parte importante de la experiencia.
3. **Repetir antes de avanzar:** el usuario debe practicar suficientemente un concepto antes de pasar al siguiente.
4. **Evitar ejercicios innecesariamente variados:** no convertir cada lección en una colección de pruebas diferentes.
5. **Mantener una dificultad gradual:** no introducir conocimientos que todavía no se han enseñado.
6. **Integrar el entrenamiento auditivo:** utilizar audio de forma progresiva a lo largo del recorrido.
7. **Respetar los prerrequisitos:** los conceptos deben enseñarse en un orden lógico.
8. **No enseñar instrumentos:** los recursos visuales de instrumentos son herramientas para explicar música, no objetivos de aprendizaje.
9. **Mantener una experiencia similar a Duolingo:** sesiones cortas, objetivos claros, práctica frecuente y retroalimentación inmediata.
10. **No definir anticipadamente todo el contenido:** las explicaciones y los ejercicios concretos se diseñarán y revisarán módulo por módulo.

## 6. Forma de trabajo y desarrollo progresivo

No se pretende desarrollar todos los módulos de una sola vez.

El proyecto se construirá progresivamente, trabajando un módulo o una parte de un módulo a la vez.

El flujo de trabajo será:

1. Seleccionar el módulo que se va a desarrollar.
2. Definir sus conceptos y prerrequisitos.
3. Dividirlo en microlecciones.
4. Diseñar la explicación de cada microlección.
5. Definir los ejercicios repetitivos correspondientes.
6. Implementar la experiencia en la aplicación.
7. Probar la progresión, las respuestas y la retroalimentación.
8. Revisar y ajustar antes de continuar.

Cada módulo debe poder desarrollarse y probarse sin necesidad de que todos los módulos posteriores estén implementados.

### Actualización del contexto

Este documento funciona como contexto general del proyecto, no como una especificación inmutable.

A medida que se avance:

- Se podrán modificar módulos y microlecciones.
- Se podrán agregar o quitar ejercicios.
- Se podrán definir nuevas reglas de aprendizaje.
- Se podrán documentar decisiones técnicas y de diseño.
- Se podrán actualizar los módulos que ya hayan sido desarrollados.

Las decisiones específicas que se definan durante el desarrollo deben prevalecer sobre las propuestas generales de este documento cuando exista alguna diferencia.

---

## 7. Instrucciones para Claude Code

Utiliza este documento como contexto pedagógico y funcional del proyecto.

Antes de implementar una funcionalidad relacionada con el aprendizaje, ten presentes los objetivos, la metodología y las restricciones descritas aquí.

**Importante:**

- No desarrolles todos los módulos de forma automática.
- No inventes contenido educativo para módulos que todavía no se están trabajando.
- No asumas que la lista de ejercicios propuesta es definitiva.
- No introduzcas mecánicas nuevas sin una justificación pedagógica.
- No confundas un módulo con una microlección.
- No conviertas las microlecciones en exámenes.
- No avances a conceptos que dependan de conocimientos todavía no enseñados.

Cuando se trabaje un módulo, concéntrate únicamente en el alcance que se haya solicitado.

Si falta definir una decisión pedagógica importante, consúltala antes de asumirla.

El objetivo es construir una aplicación de aprendizaje musical coherente, modular y progresiva, que realmente enseñe música mediante práctica constante y no solamente presente información teórica.
