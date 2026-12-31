# Diseño de la app AgroFrutal

La app no es la web en chico. La web convence y explica; la app acompaña a
alguien que está en el patio, con una mano ocupada y a pleno sol. La prueba de
cada pantalla: **¿la entiende un niño de 8 años sin ayuda?**

## Qué hereda de GardenFood

- **El hortelano del logo.** Es el personaje: las mismas hojas por brazos, la
  chupalla, la pala y la horqueta. Solo ganó cara.
- **El verde `#0a7d3e`** para la acción principal y lo que está hecho.
- **El color lo ponen las frutas.** El fondo de cada tarjeta sale de la foto de
  esa fruta (`scripts/generar-assets.mjs`).
- Voz de Chile, directa, de tú. Sin letreros chicos encima de los títulos.

## En qué se separa de la web, a propósito

| Web | App |
|---|---|
| Archivo condensada en mayúsculas | Gabarito, redonda, en minúsculas |
| Tinta sobre blanco, casi sin color | Cielo, cerros y un color por tipo de labor |
| Litros | Baldes dibujados (1 balde = 10 L) |
| Riego · Nutrición · Sanidad | Regar · Alimentar · Revisar |
| «Monilia, Mosca fruta» | «Busca: frutos pudridos, manchas marrones» |

## De Fastic tomamos la claridad, no los dibujos

Un personaje que acompaña, un solo indicador grande de avance, botones redondos
y una acción a la vez. No se copian su oso, sus colores ni sus pantallas. Tampoco
su venta insistente: **la app no muestra anuncios, precios ni ventanas de oferta.**
Los precios están solo en la pantalla de planes, donde los busca quien quiere
cambiarse, y en la versión que se reparte fuera de las tiendas.

## Reglas

1. **Una cosa a la vez.** La labor que toca va en grande con un botón. El resto,
   en una lista corta debajo.
2. **Se dibuja antes de escribir.** Agua en baldes, fruta en foto, avance en hojas.
3. **La corona dice la verdad.** Nunca se ve completa si falta algo, y el número
   exacto siempre está escrito.
4. **Todo se puede deshacer.** «¡Listo!» no pide confirmación; ofrece «Deshacer».
5. **Un aviso de clima, el más serio.** Y siempre con qué hacer.
6. **Sin señal también sirve.** Se muestra lo último guardado y los cambios esperan.
7. **No se inventa agronomía.** Lo que la ficha no explica, se muestra como está.
8. **Lo que no tiene vuelta se avisa antes.** En los planes con cupo, la especie
   que se planta queda fija: se dice junto al botón, no después.
9. **Antes de pagar se sabe todo.** Cuánto, cada cuánto, qué plan reemplaza, los
   días que se pierden y cómo arrepentirse, sobre el botón. Se paga lo que decía la
   pantalla: si el precio cambió, se avisa y no se sigue. En la lista de planes el
   precio va «al mes» y parte en anual, igual que en la web; el total está en el
   paso siguiente.
10. **El mapa es del que lo cuida.** Primero se ve el huerto completo con sus
   árboles; mover, plantar o cambiar el borde son pasos aparte, para que nadie
   corra un árbol sin querer. Tan de cerca que la foto se vuelve una mancha, el
   huerto se dibuja.
11. **La ubicación se pide cuando sirve.** Nunca al abrir la app: la persona toca
   «Ver dónde estoy». Si el teléfono no deja, se dice por qué y un solo botón lleva
   a arreglarlo.
12. **La ficha abre en lo de este mes.** Lo demás está a un toque, con los mismos
   verbos de la semana: Regar, Alimentar, Revisar.
13. **Un aviso se gana su lugar.** Se pregunta una vez, diciendo para qué. Solo se
   interrumpe por algo que cambia lo que hay que hacer: helada, calor, lluvia que
   ahorra un riego, algo pendiente. Recomendaciones, lunes y jueves. Nunca dos por
   lo mismo el mismo día, ni para vender. Cada tipo se apaga por separado.
14. Tocar cómodo: 48 px mínimo. Texto de 15 px o más, y crece con el ajuste del
   teléfono. El color nunca es la única señal.

## Piezas

- Colores: `src/global.css` (clases) y `src/tema.ts` (SVG). Una prueba exige que
  coincidan.
- Texto, botón y campo: React Native Reusables sobre Uniwind (`src/componentes/ui`).
- Barra inferior y hoja de detalle: las del sistema (`NativeTabs`, `formSheet`).
- Movimiento: uno solo con carácter, el de terminar algo. Salta el hortelano y
  crece una hoja. Con «reducir movimiento» activo, no se anima.
