import type { ReactNode } from "react";

import type { AspectoEspecie, AspectoFlor, AspectoFruto } from "@/lib/agronomy/aspectoFenologia";
import type { EtapaId } from "@/lib/agronomy/lineaVida";

/**
 * El dibujo de una etapa fenológica sobre una rama, en un lienzo de 64 × 64.
 * La flor y el fruto se dibujan según la especie (`aspectoFenologia`): cada
 * forma está hecha en un cuadro de radio 1 y se lleva a su lugar con
 * `translate` + `scale`, así una misma forma sirve de frutito recién cuajado,
 * de fruto verde y de fruto maduro.
 */

const VERDE = "#9ccc65";
const HOJA = "#4f9d5a";
const HOJA_CLARA = "#5fae5f";


const Rama = () => (
  <>
    <path d="M6 58 L58 6" stroke="#6b4f3a" strokeWidth="4" strokeLinecap="round" fill="none" />
    <path d="M22 42 L14 30 M40 24 L50 20" stroke="#6b4f3a" strokeWidth="3" strokeLinecap="round" fill="none" />
  </>
);

const Hoja = ({ d, fill = HOJA }: { d: string; fill?: string }) => <path d={d} fill={fill} />;

/** Pone una forma de radio 1 en (cx, cy) con radio `r`; el trazo no escala. */
function En({ cx, cy, r, children }: { cx: number; cy: number; r: number; children: ReactNode }) {
  return <g transform={`translate(${cx} ${cy}) scale(${r})`}>{children}</g>;
}

// El contorno toma el color del texto: oscuro en tema claro y claro en tema
// oscuro, para que una mora o una aceituna no se pierdan sobre el fondo.
const trazo = { stroke: "currentColor", strokeOpacity: 0.4, strokeWidth: 1, vectorEffect: "non-scaling-stroke" as const };
const punto = { fill: "currentColor", fillOpacity: 0.4 };
const PERA = "M0 -1 C.36 -1 .4 -.45 .56 -.1 C.96 .35 .7 1 0 1 C-.7 1 -.96 .35 -.56 -.1 C-.4 -.45 -.36 -1 0 -1z";
// Media luna pegada al borde derecho: la chapa de color del lado que mira al sol.
const CHAPA = "M0 -1 A1 1 0 0 1 .7 .71 A2.2 2.2 0 0 0 0 -1z";

type Madurez = "cuaja" | "crece" | "madura";

function Fruto({ f, cx, cy, r, madurez }: { f: AspectoFruto; cx: number; cy: number; r: number; madurez: Madurez }) {
  const maduro = madurez === "madura";
  const color = maduro ? f.piel : (f.inmaduro ?? VERDE);
  const chapa = maduro ? f.rubor : undefined;
  // Recién cuajado, un racimo o una frambuesa aún es un punto: los detalles
  // finos no se ven a ese tamaño y solo ensucian.
  const simple = madurez === "cuaja";

  const dibujo = (() => {
    switch (f.forma) {
      case "redonda":
      case "achatada":
        return (
          <g transform={f.forma === "achatada" ? "scale(1.08 .84)" : undefined}>
            <circle r="1" fill={color} {...trazo} />
            {chapa ? <path d={CHAPA} fill={chapa} /> : null}
            <path d="M0 -1 v.3" {...trazo} fill="none" />
          </g>
        );
      case "pera":
        return (
          <>
            <path d={PERA} fill={color} {...trazo} />
            {chapa ? <path d="M.1 -.2 C.6 0 .75 .5 .45 .85 C.75 .45 .5 .05 .1 -.2z" fill={chapa} /> : null}
          </>
        );
      case "higo":
        return (
          <>
            <path d={PERA} fill={color} {...trazo} />
            {chapa ? <path d="M-.2 -.6 C-.5 0 -.5 .5 -.2 .85 M.2 -.6 C.5 0 .5 .5 .2 .85" stroke={chapa} strokeWidth="1" vectorEffect="non-scaling-stroke" fill="none" /> : null}
            <circle cy=".92" r=".1" {...punto} />
          </>
        );
      case "ovalada":
        return (
          <>
            <ellipse rx=".74" ry="1" fill={color} {...trazo} />
            {chapa ? <path d="M0 -1 C.5 -.9 .74 -.4 .74 0 C.74 .5 .5 .9 .1 1 C.6 .4 .5 -.5 0 -1z" fill={chapa} /> : null}
          </>
        );
      case "limon":
        return <path d="M0 -1.1 C.25 -.95 .8 -.6 .8 0 C.8 .6 .25 .92 0 1.12 C-.25 .92 -.8 .6 -.8 0 C-.8 -.6 -.25 -.95 0 -1.1z" fill={color} {...trazo} />;
      case "cerezas":
        return (
          <>
            <path d="M.15 -1.05 C-.1 -.5 -.4 -.2 -.45 .1 M.15 -1.05 C.4 -.5 .5 -.1 .5 .2" stroke="#6f8f3a" strokeWidth="1.2" vectorEffect="non-scaling-stroke" fill="none" />
            <circle cx="-.45" cy=".5" r=".5" fill={color} {...trazo} />
            <circle cx=".5" cy=".6" r=".5" fill={color} {...trazo} />
          </>
        );
      case "racimo":
        return simple ? (
          <circle r=".8" fill={color} {...trazo} />
        ) : (
          <>
            {[
              [-0.58, -0.6],
              [0, -0.6],
              [0.58, -0.6],
              [-0.3, -0.08],
              [0.3, -0.08],
              [0, 0.45],
            ].map(([x, y]) => (
              <circle key={`${x}${y}`} cx={x} cy={y} r=".33" fill={color} {...trazo} />
            ))}
            <path d="M0 -.9 v-.25" stroke="#6b4f3a" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
          </>
        );
      case "bayas":
        return simple ? (
          <circle r=".8" fill={color} {...trazo} />
        ) : (
          <>
            {[
              [-0.48, -0.25],
              [0.48, -0.3],
              [0, 0.5],
            ].map(([x, y]) => (
              <g key={x}>
                <circle cx={x} cy={y} r=".46" fill={color} {...trazo} />
                <circle cx={x} cy={y + 0.3} r=".1" {...punto} />
              </g>
            ))}
          </>
        );
      case "agregado":
        return simple ? (
          <circle r=".8" fill={color} {...trazo} />
        ) : (
          <>
            {[
              [-0.3, -0.5],
              [0.3, -0.5],
              [-0.55, 0],
              [0, 0],
              [0.55, 0],
              [-0.3, 0.5],
              [0.3, 0.5],
              [0, 0.9],
            ].map(([x, y]) => (
              <circle key={`${x}${y}`} cx={x} cy={y} r=".32" fill={color} {...trazo} />
            ))}
            <path d="M-.5 -.85 L0 -.7 L.5 -.85 L.25 -1.05 L0 -.9 L-.25 -1.05z" fill={HOJA} />
          </>
        );
      case "frutilla":
        return (
          <>
            <path d="M0 1.05 C-.95 .35 -1 -.45 -.5 -.7 C-.2 -.85 0 -.7 0 -.7 C0 -.7 .2 -.85 .5 -.7 C1 -.45 .95 .35 0 1.05z" fill={color} {...trazo} />
            {simple
              ? null
              : [
                  [-0.4, -0.2],
                  [0.4, -0.2],
                  [0, 0.05],
                  [-0.3, 0.35],
                  [0.3, 0.35],
                  [0, 0.65],
                ].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r=".07" fill="#f6e3a0" />)}
            <path d="M-.65 -.7 L0 -.55 L.65 -.7 L.3 -1 L0 -.8 L-.3 -1z" fill={HOJA} />
          </>
        );
      case "nuez":
        // Verde es el pelón; al madurar se abre y asoma la cáscara dura.
        return maduro ? (
          <>
            <path d="M-.2 -.98 A1 1 0 1 0 -.2 .98 C-.75 .4 -.75 -.4 -.2 -.98z" fill={f.inmaduro ?? VERDE} {...trazo} />
            <ellipse cx=".2" rx=".68" ry=".85" fill={f.piel} {...trazo} />
            <path d="M.2 -.85 v1.7" {...trazo} fill="none" />
          </>
        ) : (
          <circle r="1" fill={color} {...trazo} />
        );
      case "escamosa":
        return (
          <>
            <path d="M0 -1 C.9 -1 1 -.1 .7 .45 C.45 .85 .15 1 0 1 C-.15 1 -.45 .85 -.7 .45 C-1 -.1 -.9 -1 0 -1z" fill={color} {...trazo} />
            {simple ? null : (
              <path
                d="M-.5 -.5 q.25 .25 .5 0 q.25 .25 .5 0 M-.7 0 q.23 .25 .46 0 q.24 .25 .48 0 q.23 .25 .46 0 M-.4 .5 q.2 .22 .4 0 q.2 .22 .4 0"
                {...trazo}
                fill="none"
              />
            )}
          </>
        );
      case "granada":
        return (
          <>
            <path d="M-.3 .85 L-.38 1.3 L-.12 1.1 L0 1.32 L.12 1.1 L.38 1.3 L.3 .85z" fill={color} {...trazo} />
            <circle r="1" fill={color} {...trazo} />
            {chapa ? <path d={CHAPA} fill={chapa} /> : null}
          </>
        );
      case "caqui":
        return (
          <>
            <g transform="scale(1.08 .9)">
              <circle r="1" fill={color} {...trazo} />
            </g>
            <path d="M0 -.95 L-.6 -.75 L-.2 -.6 L0 -.35 L.2 -.6 L.6 -.75z" fill={HOJA} />
          </>
        );
      case "aceitunas":
        return (
          <>
            <ellipse cx="-.42" cy=".3" rx=".4" ry=".6" fill={color} {...trazo} />
            {simple ? null : <ellipse cx=".48" cy="-.2" rx=".4" ry=".6" fill={color} {...trazo} />}
          </>
        );
    }
  })();

  return (
    <En cx={cx} cy={cy} r={r}>
      {dibujo}
    </En>
  );
}

function Flor({ f, cx, cy, r, cerrada = false }: { f: AspectoFlor; cx: number; cy: number; r: number; cerrada?: boolean }) {
  const borde = { stroke: f.borde, strokeWidth: 1.2, vectorEffect: "non-scaling-stroke" as const };

  const dibujo = (() => {
    switch (f.forma) {
      case "petalos": {
        if (cerrada) return <circle r=".42" fill={f.color} {...borde} />;
        const n = f.petalos ?? 5;
        // Con tres pétalos (chirimoyo) son largos y carnosos, no redondos.
        const largo = n <= 3;
        return (
          <>
            {Array.from({ length: n }, (_, i) => {
              const ang = -90 + (i * 360) / n;
              return largo ? (
                <ellipse key={i} cy="-.55" rx=".26" ry=".5" transform={`rotate(${ang + 90})`} fill={f.color} {...borde} />
              ) : (
                <circle
                  key={i}
                  cx={(0.58 * Math.cos((ang * Math.PI) / 180)).toFixed(3)}
                  cy={(0.58 * Math.sin((ang * Math.PI) / 180)).toFixed(3)}
                  r={n > 5 ? ".36" : ".43"}
                  fill={f.color}
                  {...borde}
                />
              );
            })}
            <circle r=".26" fill={f.centro ?? "#f2c14e"} />
          </>
        );
      }
      case "campana":
        return cerrada ? (
          <ellipse rx=".3" ry=".45" fill={f.color} {...borde} />
        ) : (
          <>
            <path d="M0 -1 v.35" stroke={HOJA} strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
            <path d="M-.42 -.65 C-.8 -.1 -.75 .5 -.5 .8 L-.3 .65 L0 .85 L.3 .65 L.5 .8 C.75 .5 .8 -.1 .42 -.65z" fill={f.color} {...borde} />
          </>
        );
      case "racimo": {
        const s = cerrada ? 0.13 : 0.2;
        return (
          <>
            <path d="M0 -.95 V.8 M0 -.4 L-.5 -.1 M0 -.1 L.5 .2 M0 .3 L-.4 .55" stroke={HOJA} strokeWidth="1" vectorEffect="non-scaling-stroke" fill="none" />
            {[
              [0, -0.95],
              [-0.5, -0.1],
              [0.5, 0.2],
              [-0.4, 0.55],
              [0, 0.8],
              [0.28, -0.45],
              [-0.25, -0.6],
            ].map(([x, y]) => (
              <circle key={`${x}${y}`} cx={x} cy={y} r={s} fill={cerrada ? HOJA_CLARA : f.color} {...borde} />
            ))}
          </>
        );
      }
      case "amento":
        return (
          <>
            <rect x="-.2" y="-.9" width=".4" height={cerrada ? 0.9 : 1.9} rx=".2" fill={f.color} {...borde} />
            {cerrada ? null : <path d="M-.2 -.5 h.4 M-.2 -.1 h.4 M-.2 .3 h.4 M-.2 .7 h.4" stroke={f.borde} strokeWidth="1" vectorEffect="non-scaling-stroke" />}
          </>
        );
      case "tubo":
        return cerrada ? (
          <path d="M-.22 -.8 L.22 -.8 L.3 .3 L0 .7 L-.3 .3z" fill={f.color} {...borde} />
        ) : (
          <>
            <path d="M-.24 -.9 L.24 -.9 L.8 .45 L.45 .9 L0 .5 L-.45 .9 L-.8 .45z" fill={f.color} {...borde} />
            {f.centro ? <circle cy=".35" r=".16" fill={f.centro} /> : null}
          </>
        );
      case "oculta":
        // La higuera florece por dentro: lo que se ve es un higo diminuto.
        return (
          <g transform={cerrada ? "scale(.5)" : "scale(.8)"}>
            <path d={PERA} fill={f.color} {...borde} />
          </g>
        );
    }
  })();

  return (
    <En cx={cx} cy={cy} r={r}>
      {dibujo}
    </En>
  );
}

function Ilustracion({ id, siempreverde, aspecto }: { id: EtapaId; siempreverde: boolean; aspecto: AspectoEspecie }) {
  // Las siempreverdes conservan la hoja: el receso y la postcosecha no se
  // dibujan con la rama pelada ni con hojas cayendo.
  const hojasPersistentes = siempreverde ? (
    <>
      <Hoja d="M30 18 q12 -14 26 -8 q-9 14 -26 8z" />
      <Hoja d="M8 34 q8 -12 18 -6 q-7 10 -18 6z" fill={HOJA_CLARA} />
    </>
  ) : null;
  const { flor, fruto } = aspecto;

  switch (id) {
    case "receso":
      return siempreverde ? (
        <>{hojasPersistentes}</>
      ) : (
        <>
          <ellipse cx="14" cy="29" rx="2.5" ry="3.5" fill="#8a6a50" />
          <ellipse cx="51" cy="19" rx="2.5" ry="3.5" fill="#8a6a50" />
          <ellipse cx="33" cy="30" rx="2.5" ry="3.5" fill="#8a6a50" />
        </>
      );
    case "yema":
      return (
        <>
          {siempreverde ? <Hoja d="M8 34 q8 -12 18 -6 q-7 10 -18 6z" fill={HOJA_CLARA} /> : null}
          {[
            [14, 28],
            [51, 18],
            [33, 29],
          ].map(([x, y]) => (
            <g key={x}>
              <ellipse cx={x} cy={y} rx="4" ry="5.5" fill="#9c7b5c" />
              <circle cx={x} cy={y - 5} r="2.4" fill="#7cc49a" />
            </g>
          ))}
        </>
      );
    case "boton":
      return (
        <>
          <Flor f={flor} cx={14} cy={27} r={12} cerrada />
          <Flor f={flor} cx={51} cy={17} r={12} cerrada />
          <Flor f={flor} cx={33} cy={28} r={12} cerrada />
        </>
      );
    case "flor":
      return (
        <>
          <Flor f={flor} cx={15} cy={26} r={12} />
          <Flor f={flor} cx={46} cy={15} r={10.5} />
          <Flor f={flor} cx={33} cy={34} r={8.5} />
        </>
      );
    case "cuaja":
      return (
        <>
          <Hoja d="M30 16 q8 -10 18 -6 q-6 10 -18 6z" fill={HOJA_CLARA} />
          <Fruto f={fruto} cx={15} cy={29} r={4.8} madurez="cuaja" />
          <Fruto f={fruto} cx={50} cy={20} r={4.8} madurez="cuaja" />
        </>
      );
    case "crece":
      return (
        <>
          <Hoja d="M30 18 q12 -14 26 -8 q-9 14 -26 8z" />
          <Fruto f={fruto} cx={17} cy={36} r={10} madurez="crece" />
        </>
      );
    case "madura":
      return (
        <>
          <Hoja d="M30 18 q12 -14 26 -8 q-9 14 -26 8z" />
          <Fruto f={fruto} cx={18} cy={38} r={13} madurez="madura" />
        </>
      );
    case "post":
      return siempreverde ? (
        <>{hojasPersistentes}</>
      ) : (
        <>
          <Hoja d="M8 30 q8 -10 16 -4 q-6 9 -16 4z" fill="#e0b43a" />
          <Hoja d="M40 16 q8 -10 16 -4 q-6 9 -16 4z" fill="#d9822b" />
          <Hoja d="M36 48 q8 -8 14 -2 q-6 7 -14 2z" fill="#e0b43a" />
          <path d="M30 58 q3 -4 7 -1" stroke="#c9a03a" strokeWidth="1.5" fill="none" />
        </>
      );
  }
}

export function DibujoEtapa({
  id,
  siempreverde,
  aspecto,
  size,
  label,
}: {
  id: EtapaId;
  siempreverde: boolean;
  aspecto: AspectoEspecie;
  size: number;
  label?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <Rama />
      <Ilustracion id={id} siempreverde={siempreverde} aspecto={aspecto} />
    </svg>
  );
}
