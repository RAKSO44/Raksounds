# Módulo 16 — El compás de 6/8 (decisiones)

Estado: **teoría (1 hoja) y práctica (1 lección más una mixta) implementadas**.
Pendiente de la prueba del usuario en el teléfono.

Hasta el 2026-12-24 era parte del Módulo 4 (la mitad de su hoja 3 y su Lección
3). Se separó porque era el salto más grande de Ritmo: el pulso deja de ser la
negra. Va después de Prolongaciones porque sus dos golpes son negras con
puntillo. No se escribió contenido nuevo: es el mismo, movido.

## Teoría (`theoryPages.ts` → `sixEight`)

Una hoja (`SixEightPage`): el pulso es la corchea y cada compás tiene seis; dos
compases para escuchar con su cuenta, el patrón de acentos y dónde se oye. La
demostración es `MeterDemo`, compartida con "La métrica" del Módulo 4.

## Práctica (`domain/lessons/module4Practice.ts`)

Comparte archivo con el Módulo 4 porque usa sus mismas piezas.

| # | Lección 1: el 6/8 | Mixta: 3/4, 4/4 y 6/8 |
|---|---|---|
| 1 | La corchea es el pulso | Figura del pulso |
| 2 | Seis pulsos | ¿Cuál está bien lleno? |
| 3 | Número que falta | De oído: 3/4 o 4/4 |
| 4 | El semifuerte | TAP sin cuenta |
| 5 | TAP en 1 y 4 | ¿Qué compás es? |
| 6 | Cuánto dura la negra | Pon la barra |
| 7 | Llena un 6/8 | Llena un 3/4 o 4/4 |
| 8 | ¿Cuál está bien lleno? | Cuánto dura una figura |
| 9 | Pon la barra | ¿Cuál suena en 6/8? |
| 10 | De oído: 4/4 o 6/8 | Llena un 6/8 |
| 11 | TAP en 1 y 4 | TAP en 6/8 |
| 12 | Llena con regla | Pon las barras de oído |
| 13 | | Llena con regla |
| 14 | | Dictado |

- **3/4 y 6/8 solo se comparan de oído**, y solo en la mixta: duran lo mismo y,
  escritos con figuras sueltas, pueden verse iguales.
- **TAP en el 1 y en el 4**, nunca a más de 126: más rápido, tocar un pulso
  tarde se confundiría con la latencia que se perdona.
- **El 6/8 va escrito delante** también en las líneas de solo pulsos y en el TAP
  (2026-12-25, ver [`modulo-4.md`](../etapa-1/modulo-4.md#decisiones)).
- **Aviso antes de la Lección 1**: el pulso es la corchea.

## Pendiente

- La teoría y la práctica todavía no usan la negra con puntillo, aunque ya se
  conoce aquí: es la mejora natural al revisar el módulo (sentir el compás en
  dos).
