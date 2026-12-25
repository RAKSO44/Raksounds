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
- No llevan canto los de lectura (32–40) ni los de teoría pura o demasiado
  exigentes para cantar al empezar (8, 20, 24–26, 28–31). Los de ritmo se
  pueden decir con "ta", sin calificar la altura.

| Módulo | Ejercicio de canto candidato |
|---|---|
| 1. Las notas musicales | Cantar la nota que suena (unísono) |
| 7. Tonos y semitonos | Unísono y subir un tono desde la referencia |
| 9. Escalas mayores | Do‑Re‑Mi → cinco notas → escala completa |
| 10. Grados de la escala | Volver a la tónica; cantar los grados 1, 3 y 5 |
| 11 a 13. Intervalos | Octava, 5.ª justa y 3.ª mayor desde una nota |
| 14. Escala menor natural | Tres primeras notas en mayor y en menor |
| 15. Escalas pentatónicas | Pentatónica mayor con guía |
| 21. Acordes mayores y menores | Cantar la fundamental y luego la 3.ª de un acorde |
| 22. Arpegios | Arpegio 1‑3‑5 mayor, luego menor |
| 27. Funciones armónicas | Cantar la tónica a la que resuelve la dominante |

## 4. Organización general del contenido

El contenido se divide en etapas y módulos. Un módulo es un tema, no una
lección: se parte en tantas microlecciones como haga falta.

**Reordenado el 2026-12-24** a pedido del usuario: primero las distancias, la
escala mayor, los intervalos y la armonía; la lectura de charts, al final. La
fuente de verdad del orden es `src/domain/lessons/stages.ts`, donde cada módulo
declara lo que necesita (`requires`). **Un test falla si un módulo usa un tema
que se enseña después.**

| Etapa | Módulos |
|---|---|
| 0. Introducción | 1 Notas · 2 Pulso y tempo |
| 1. Ritmo | 3 Figuras · 4 Compases (3/4 y 4/4) · 5 Silencios · 6 Prolongaciones |
| 2. La escala mayor | 7 Tonos y semitonos · 8 Alteraciones · 9 Escalas mayores · 10 Grados |
| 3. Intervalos y escalas | 11, 12 y 13 Intervalos · 14 Menor natural · 15 Pentatónicas |
| 4. Más ritmo | 16 Compás de 6/8 · 17, 18 y 19 Patrones rítmicos |
| 5. Acordes y arpegios | 20 Construcción · 21 Mayores y menores · 22 Arpegios · 23 Inversiones · 24 Disminuidos y aumentados |
| 6. Armonía | 25 Tonalidades · 26 Armonización de la escala mayor · 27 Funciones · 28 Progresiones y círculos armónicos · 29 Acordes con séptima · 30 Menores armónica y melódica · 31 Círculo de quintas |
| 7. Lectura de partituras | 32 Pentagrama y claves · 33 Armaduras · 34 Anatomía de un chart · 35 Ritmo en el chart · 36 Dinámicas · 37 Articulaciones · 38 Repeticiones · 39 Saltos · 40 Lectura completa |

### 4.1. Qué necesita cada tema

| Módulo | Necesita directamente | Por qué |
|---|---|---|
| 7 Tonos y semitonos | 1 | Mide distancias entre notas que ya tienen nombre |
| 8 Alteraciones | 7 | Un sostenido o un bemol mueve un semitono |
| 9 Escalas mayores | 8 | La fórmula es de tonos y semitonos, y fuera de Do hay alteraciones |
| 10 Grados | 9 | Numeran las notas de la escala |
| 11 Intervalos 1 | 10 | Se miden desde la tónica hasta un grado |
| 12 Intervalos 2 | 11 | El resto de los que tiene la escala mayor |
| 13 Intervalos 3 | 12 | Un menor es el mayor con un semitono menos |
| 14 Menor natural | 10, 13 | Baja la 3ª, la 6ª y la 7ª |
| 15 Pentatónicas | 14 | Quitan grados a la mayor y a la menor |
| 16 Compás de 6/8 | 4, 6 | Se siente en dos grupos de negra con puntillo |
| 17 Galopas | 4 | Solo usan figuras ya vistas, dentro de un pulso |
| 18 Contratiempo y síncopa | 5, 17 | El contratiempo usa el silencio de corchea |
| 19 Saltillo y tresillo | 6, 17 | El saltillo es un puntillo |
| 20 Construcción de acordes | 13 | Son terceras apiladas |
| 21 Mayores y menores | 20 | |
| 22 Arpegios, 23 Inversiones, 24 Dis. y aum. | 21 | |
| 25 Tonalidades | 14 | Las relativas comparan mayor y menor |
| 26 Armonización | 24, 25 | El acorde del grado 7 es disminuido |
| 27 Funciones | 26 | |
| 28 Progresiones y círculos | 27 | |
| 29 Acordes con séptima, 30 Otras menores | 27 | Las dos se explican por la dominante |
| 31 Círculo de quintas | 25, 28 | Ya se puede distinguir de un círculo armónico |
| 32 Pentagrama | 8 | |
| 33 Armaduras | 31, 32 | El círculo da el orden de sostenidos y bemoles |
| 34 a 40 Charts | 4, 23, 29, 33 y los patrones | Un chart lleva cifrados, armadura y ritmo |

- **Ritmo y altura son ramas independientes** hasta la Etapa 7, que las junta.
- **Los módulos de altura no dependen del pentagrama.** El visual es el
  teclado; el pentagrama llega en el 32.
- El ritmo va en dos etapas: lo básico al principio y lo difícil (6/8 y
  patrones) a mitad de camino, para no tener diez módulos antes de la primera
  escala.
- Nada se bloquea: el orden es una recomendación.

### 4.2. Qué ejercicios habilita la ruta

Cada nivel de la sección Ejercicios depende de un módulo
(`src/domain/lessons/exerciseGuide.ts`):

| Ejercicio | Niveles 1–2 | Niveles 3–4 | Niveles 5–6 |
|---|---|---|---|
| Identificar intervalo, identificar nota y entonar intervalos | 11 | 12 | 13 |

| Entonación de notas | 1 una nota | 2 dos notas | 3 tríadas | 4 invertidas | 5 cuatríadas |
|---|---|---|---|---|---|
| Módulo | 1 | 20 | 21 | 23 | 29 |

Los tres módulos de intervalos siguen los niveles que fijó el usuario. El 29 es
nuevo: el nivel 5 (maj7, m7 y 7) no lo enseñaba ningún módulo.

### 4.3. Una ruta o dos (propuesta, sin decidir)

**Recomendación: una sola ruta con dos recorridos.** Cantantes y músicos
necesitan la misma teoría; cambia cuánto ritmo y lectura conviene hacer
primero. Dos rutas separadas duplicarían casi todos los módulos y el progreso.

| | Recorrido Canto | Recorrido Músico |
|---|---|---|
| 1. Base | 1 Notas · 2 Pulso | 1 Notas · 2 Pulso |
| 2. | 7–10 La escala mayor | 3–6 Ritmo |
| 3. | 11–15 Intervalos y escalas | 7–10 La escala mayor |
| 4. | 20–23 Acordes, arpegios e inversiones | 11–15 Intervalos y escalas |
| 5. | 3–6 Ritmo | 16–19 Más ritmo |
| 6. | 24–28 Armonía hasta los círculos | 20–24 Acordes y arpegios |
| 7. | 16–19 Más ritmo | 25–31 Armonía |
| 8. | Opcional: 29–40 | 32–40 Lectura de partituras |
| Practica | Entonación tras cada módulo | Identificación tras cada módulo |

### 4.4. De dónde sale este orden (2026-12-24)

- [Berklee Online, teoría y lectura para cantantes](https://online.berklee.edu/courses/music-theory-and-sight-singing-for-vocalists):
  ritmo básico → escala mayor con los primeros intervalos → el resto de los
  intervalos en varias lecciones → más ritmo → menores → pentatónicas →
  tríadas → séptimas. De ahí salen los intervalos en tres módulos y el ritmo en
  dos etapas.
- [musictheory.net](https://www.musictheory.net/lessons): figuras, compás,
  silencios, puntillo, tonos y alteraciones, escalas, grados, intervalos,
  acordes, acordes diatónicos y progresiones. El compás compuesto, después del
  puntillo.
- [Temario ABRSM según My Music Theory](https://mymusictheory.com/): escala
  mayor y número del intervalo en el grado 1; su calidad y el compás compuesto,
  en el 3; inversiones, en el 5.
- [Secuencia Kodály de Holy Names](https://kodalycollection.org/sequence.cfm):
  para niños que aprenden cantando. Pone la síncopa ANTES que la galopa, y el
  6/8 antes que la negra con puntillo.
- Percepción: Karpinski, [Music Theory Online 27.2](https://mtosmt.org/issues/mto.21.27.2/mto.21.27.2.karpinski.html),
  sostiene que lo primero que capta el oyente es la tónica, y
  [Chenette](https://mtosmt.org/issues/mto.21.27.2/mto.21.27.2.chenette.html)
  recoge que reconocer intervalos sueltos se relaciona poco con reconocerlos
  dentro de una tonalidad. Por eso los grados van antes y los intervalos se
  enseñan desde la tónica.

**Dónde las fuentes no coinciden, y qué se decidió:** la armadura suele ir junto
a la escala mayor, porque esos cursos enseñan con partitura desde el primer día;
aquí el visual es el teclado y va con el pentagrama. La galopa va antes que la
síncopa porque cabe entera en un pulso. No hay un estudio que compare los dos
órdenes: son decisiones de diseño, a revisar con alumnos.

# Etapa 0 — Introducción

Un primer contacto con las dos materias de la app: qué es una nota (altura) y qué es el pulso (ritmo).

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

# Etapa 1 — Ritmo

Cuánto duran los sonidos y los silencios, y cómo se agrupan en compases.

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
- La barra de compás.
- El indicador de compás (numerador y denominador).
- La métrica: 3/4 y 4/4 (sin 2/4). El 6/8 es el Módulo 16 y la barra final,
  el 34.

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

**Decir el ritmo con la voz (candidato, 3 a 6):** repetir con "ta" lo que suena,
antes de tocarlo. Sin calificar la altura.

# Etapa 2 — La escala mayor

Medir la distancia entre dos notas y, con eso, construir la escala de la que sale todo lo demás.

### Módulo 7. Tonos y semitonos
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
aparecen hasta el Módulo 8.

**Canto (candidato):** cantar la nota de referencia (unísono) y, después,
subir un tono desde ella.

El semitono va antes que el tono: es la distancia más corta, y un tono son dos.

### Módulo 8. Alteraciones musicales
- Sostenido.
- Bemol.
- Modificación de la altura de una nota.
- Enarmonías: una misma tecla con dos nombres (Do# = Reb, Mi# = Fa).

**Ejercicios propuestos:**
- Identificar alteraciones.
- Reconocer notas alteradas.
- Comparar notas naturales y alteradas.
- Identificar cambios de altura mediante audio.
- Dar el otro nombre de una tecla (Do# ↔ Reb).

Aquí se cierra lo que dejó abierto el Módulo 7: las teclas negras que se
llamaron "sostenido" también tienen nombre de bemol. Las enarmonías son
prerrequisito del Módulo 9, donde el nombre correcto depende de la escala.

El becuadro es un signo de partitura: se enseña en el Módulo 32.

### Módulo 9. Escalas mayores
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
mayor, y sus semitonos (Mi‑Fa y Si‑Do) son los dos que el Módulo 7 mostró
entre teclas blancas, sin tecla negra en medio. La fórmula explica por qué suenan así.

**Canto (candidato):** cantar Do‑Re‑Mi con guía, luego cinco notas, luego la
escala completa.

### Módulo 10. Grados de la escala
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
subdominante, dominante) necesitan acordes y se ven en el Módulo 27.

**Canto (candidato):** volver a la tónica tras escuchar un fragmento; cantar
los grados 1, 3 y 5.

# Etapa 3 — Intervalos y escalas

Ponerle nombre a cada distancia, reconocerla de oído y cantarla. Con eso, las otras escalas.

### Módulos 11, 12 y 13. Intervalos 1, 2 y 3

- **11:** qué es un intervalo, unísono, 8.ª, 5.ª justa y 3.ª mayor.
- **12:** 2.ª y 6.ª mayores, 4.ª justa y 7.ª mayor.
- **13:** un semitono menos (3.ª menor y las demás menores), aumentados,
  disminuidos y el tritono.

Eran un solo módulo. Se dividió porque son muchos sonidos que distinguir, y
cada parte habilita dos niveles de Ejercicios.

**Ejercicios propuestos:**
- Reconocer el intervalo desde la tónica de una escala que acaba de sonar.
- Contar distancias en el teclado.
- Comparar dos intervalos.
- Cantar el intervalo desde una nota dada.

**Siempre con la tónica sonando antes.** Se mide desde ella: de la tónica a
cada grado de la escala mayor solo hay intervalos justos y mayores. Así no hay
que memorizar tablas de semitonos.

**Aumentados y disminuidos:** basta con la 4.ª aumentada, la 5.ª disminuida (las
dos son el tritono, Fa‑Si en Do mayor) y la 5.ª aumentada. Las necesitan los
Módulos 24 y 26.

### Módulo 14. Escala menor natural
- Escala menor natural.
- Su fórmula de tonos y semitonos.
- Diferencia de sonoridad con la mayor (3.ª, 6.ª y 7.ª más bajas).
- Relación entre escalas mayores y menores: las mismas notas empezando en el grado 6.

**Ejercicios propuestos:**
- Diferenciar escalas mayores y menores.
- Identificar sus patrones.
- Completar escalas.
- Reconocer diferencias mediante audio.

Las menores armónica y melódica se ven en la Etapa 6 (Módulo 30), cuando ya
se conoce la función de dominante que las justifica.

**Canto (candidato):** cantar las tres primeras notas en mayor y en menor
para contrastar la 3.ª.

### Módulo 15. Escalas pentatónicas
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

# Etapa 4 — Más ritmo

Lo que necesita el ritmo básico bien asentado: un pulso que no es la negra y los patrones que más se repiten.

### Módulo 16. El compás de 6/8
- La corchea como pulso.
- Fuerte y semifuerte: el 1 y el 4.
- En qué se distingue del 3/4.

Ya tiene teoría y práctica: salieron del Módulo 4. Va después del puntillo
porque los dos golpes que se sienten son negras con puntillo.

### Módulo 17. Patrones rítmicos 1: galopas
- Qué es un patrón rítmico: un grupo corto de figuras que se repite tanto que se
  reconoce de un vistazo y de oído.
- Galopa (corchea + dos semicorcheas) y galopa inversa.

**Ejercicios propuestos:**
- Reconocer el patrón que suena.
- Elegir la escritura de un patrón escuchado.
- Completar compases con patrones.

### Módulo 18. Patrones rítmicos 2: contratiempo y síncopa
- Contratiempo (silencio de corchea + corchea): sonar entre dos pulsos.
- Síncopa (corchea + negra + corchea): el sonido empieza entre pulsos y sigue
  sobre el siguiente.

**Ejercicios propuestos:**
- Decidir si el sonido cae en el pulso o entre dos.
- Diferenciar contratiempo y síncopa.
- Tocar el patrón sobre el pulso.

El contratiempo abre porque enseña lo que la síncopa da por sabido: sentir el
hueco entre pulsos.

### Módulo 19. Patrones rítmicos 3: saltillo y tresillo
- Saltillo (corchea con puntillo + semicorchea).
- Tresillo (tres corcheas en el lugar de dos).

**Ejercicios propuestos:**
- Diferenciar saltillo, tresillo y dos corcheas.
- Reconocer el patrón que suena.

Van juntos para compararlos: de oído se confunden. Primero el saltillo, que
solo aplica el puntillo; el tresillo es la única idea nueva.

# Etapa 5 — Acordes y arpegios

Cómo se construye un acorde y cómo suena cada una de sus notas.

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

Aquí entra el cifrado (C, Cm): la sección Ejercicios ya lo usa.

### Módulo 22. Arpegios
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

### Módulo 23. Inversiones
- Posición fundamental.
- Primera inversión.
- Segunda inversión.
- Relación entre inversiones y estructura de acordes.

**Ejercicios propuestos:**
- Identificar inversiones.
- Ordenar notas de acordes.
- Diferenciar posición fundamental e inversiones.
- Reconocer inversiones visualmente y mediante audio.

Incluye el cifrado con bajo (C/E), también usado en Ejercicios.

### Módulo 24. Acordes disminuidos y aumentados
- Estructura de acordes disminuidos (5.ª disminuida).
- Estructura de acordes aumentados (5.ª aumentada).
- Diferencias respecto a las tríadas mayores y menores.

**Ejercicios propuestos:**
- Reconocer estructuras.
- Comparar tipos de acordes.
- Construir acordes.
- Diferenciarlos auditivamente.

# Etapa 6 — Armonía

Cómo se relacionan los acordes dentro de una tonalidad y qué hace avanzar a una canción.

### Módulo 25. Tonalidades
- Qué es una tonalidad.
- Tonalidades mayores y menores.
- Tonalidades relativas.

**Ejercicios propuestos:**
- Reconocer la tónica de un fragmento.
- Relacionar tonalidades mayores y menores.

Sin armaduras: leerlas es del Módulo 33.

### Módulo 26. Armonización de la escala mayor
- Qué son los acordes diatónicos.
- Construcción de acordes dentro de una escala.
- Relación entre escalas y acordes.
- Números romanos para nombrar acordes (I, ii, iii, IV, V, vi, vii°).

**Ejercicios propuestos:**
- Identificar acordes de una tonalidad.
- Construir acordes diatónicos.
- Reconocer relaciones entre grados y acordes.

### Módulo 27. Funciones armónicas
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

### Módulo 29. Acordes con séptima
- La cuatríada: una tercera más sobre la tríada.
- maj7, m7 y 7.
- La séptima de dominante y por qué pide resolver.

**Ejercicios propuestos:**
- Diferenciar una tríada de su cuatríada.
- Reconocer maj7, m7 y 7 de oído.
- Construir la cuatríada de un grado.

### Módulo 30. Escalas menores armónica y melódica
- La sensible: por qué la menor natural no "empuja" hacia la tónica.
- Escala menor armónica (grado 7 elevado) y el acorde de dominante en menor.
- Escala menor melódica: suaviza el salto de tono y medio de la armónica.
- Comparación de las tres menores.

**Ejercicios propuestos:**
- Diferenciar las tres menores mediante audio.
- Completar escalas.
- Identificar el grado alterado.

Va aquí y no en la Etapa 3 porque su razón de ser es armónica: la sensible
existe para que el acorde de dominante (Módulo 27) sea mayor también en
menor.

### Módulo 31. Círculo de quintas
- Qué es el círculo de quintas.
- Orden de sostenidos y bemoles.
- Tonalidades vecinas.
- Relativas menores dentro del círculo.

**Ejercicios propuestos:**
- Completar relaciones del círculo de quintas.
- Deducir la armadura de una tonalidad por su posición.
- Identificar tonalidades vecinas.

# Etapa 7 — Lectura de partituras

El objetivo es leer un chart básico, como los que se exportan de MuseScore:
saber dónde está cada cosa, qué ritmo marca, cómo debe sonar y en qué orden
se recorre. Junta todo lo anterior: ritmo, cifrados y tonalidad. El orden va de "dónde
estoy" a "qué suena", luego a "cómo suena" y al final a "por dónde sigo".

**Mecánicas previstas** (se deciden al trabajar cada módulo): tocar en el
chart el elemento que se pide; escuchar y elegir (como en Ritmo); seguir el
chart mientras suena, con un cursor; **ordenar el recorrido**, poniendo los
compases en el orden en que se tocan (reutiliza el ejercicio de secuencia);
y encontrar el error en un chart.

### Módulo 32. Pentagrama y claves
- Líneas y espacios.
- Notas en el pentagrama.
- Clave de Sol.
- Introducción opcional a la clave de Fa.

**Ejercicios propuestos:**
- Identificar notas en líneas y espacios.
- Reconocer notas en el pentagrama.
- Completar secuencias.
- Relacionar representaciones con nombres de notas.

También el becuadro, que anula la alteración escrita antes.

### Módulo 33. Armaduras
- Qué es la armadura.
- Leer una armadura.
- Orden al inicio del pentagrama: clave, armadura y compás.

**Ejercicios propuestos:**
- Reconocer la tonalidad por su armadura.
- Ordenar clave, armadura y compás.

Junta lo que estaba en dos módulos: antes, la armadura se presentaba sin saber
leer notas ni tonalidades. El orden de sostenidos y bemoles viene del círculo de
quintas.

### Módulo 34. Anatomía de un chart
- Título y marca de tempo (♩ = 72).
- Cifra de compás.
- Barras de compás y doble barra final.
- Números de compás.

**Ejercicios propuestos:**
- Tocar en el chart dónde está cada elemento.
- Leer la marca de tempo y elegir el pulso que suena igual.
- Contar los compases de un chart.

Las marcas de ensayo (A, B) pueden entrar aquí o en Repeticiones.

Los cifrados sobre el compás entran aquí: los acordes ya se vieron.

### Módulo 35. El ritmo en el chart
- Notación de barras inclinadas (slashes).
- Ritmo sobre una sola línea.
- Silencio de compás entero.
- Silencio de varios compases.

**Ejercicios propuestos:**
- Escuchar y elegir el compás que suena.
- Seguir el chart con el cursor.
- Tocar el ritmo al compás (la mecánica de Ritmo).

### Módulo 36. Dinámicas
- Piano, mezzo y forte.
- De pp a ff.
- Crescendo y decrescendo (reguladores).

**Ejercicios propuestos:**
- Escuchar y elegir la dinámica.
- Ordenar de más suave a más fuerte.

En audio las dinámicas solo bajan el volumen, nunca lo suben: el banco de
piano ya suena al máximo (ver "Sin boost de volumen" en las notas de
plataforma).

### Módulo 37. Articulaciones y calderón
- Staccato.
- Acento.
- Tenuto.
- Calderón.

**Ejercicios propuestos:**
- Escuchar y decidir: corto o largo, con acento o sin él.
- Asociar el signo con su sonido.

### Módulo 38. Repeticiones
- Barras de repetición.
- Primera y segunda casilla.
- Repetir el compás anterior (%).

**Ejercicios propuestos:**
- Ordenar el recorrido: poner los compases en el orden en que se tocan.
- Escuchar y decidir si se respetó la repetición.

Va antes de los saltos: D.S. y Coda solo se entienden si ya se sabe volver
atrás.

### Módulo 39. Saltos
- D.C. y Fine.
- Segno y D.S.
- Coda y "To Coda".
- D.C. al Fine y D.S. al Coda.

**Ejercicios propuestos:**
- Ordenar el recorrido, más largo que en Repeticiones.
- Escuchar y decidir si el recorrido es correcto.

### Módulo 40. Lectura completa
- Un chart corto (8 a 16 compases) con todo lo anterior.

**Ejercicios propuestos:**
- Seguir el chart mientras suena.
- Encontrar el error en un chart.
- Elegir el audio que le corresponde.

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
