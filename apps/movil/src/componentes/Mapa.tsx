import { Image } from "expo-image";
import { memo, useRef, useState, type ComponentRef, type ReactNode } from "react";
import { Platform, Pressable, View, type GestureResponderEvent } from "react-native";
import Svg, { ClipPath, Defs, G, Path, Rect } from "react-native-svg";
import { frutaDe } from "@/datos/especies";
import { aPantalla, dePantalla, estaDentro, moverCamara, nivelesDe, pixelesPorMetro, posDe, puntoDe, teselas, type Anillo, type Camara, type Medida, type Pixel, type Pos, type Punto } from "@mapa";
import type { Arbol } from "@/servicios/huerto";
import { useTema } from "@/tema";
import { Text } from "./ui/text";

/** Las mismas fotos de satélite que usa la web. Piden mostrar el crédito. */
const FOTOS = "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile";
const CREDITO = "Foto: Esri, Maxar";

interface Props {
  medida: Medida;
  camara: Camara;
  /** Sin esto el mapa es una vista fija: solo se tocan los árboles. */
  alMirar?: (c: Camara) => void;
  /** La foto desde el cielo; si no, el huerto dibujado. */
  foto: boolean;
  anillo: Anillo | null;
  arboles?: Arbol[];
  nombreDe?: (especie: string) => string;
  alTocar?: (a: Arbol) => void;
  /** Con esto los árboles se arrastran, en vez de tocarse. */
  alSoltar?: (a: Arbol, pos: Pos) => void;
  destacado?: string | null;
  /** Las puntas del borde, para acomodarlas con el dedo. */
  esquinas?: Punto[];
  alMoverEsquina?: (i: number, p: Punto) => void;
  /** Dónde está el teléfono. */
  aqui?: (Punto & { margen?: number }) | null;
  /** Alto de lo que tapa el pie del mapa: el crédito de la foto va más arriba. */
  tapado?: number;
  children?: ReactNode;
}

interface Gesto { dx: number; dy: number; escala: number; foco: Pixel }
type Agarre = { tipo: "mapa" } | { tipo: "arbol"; arbol: Arbol } | { tipo: "esquina"; i: number };

export function Mapa({ medida, camara, alMirar, foto, anillo, arboles = [], nombreDe = (e) => e, alTocar, alSoltar, destacado, esquinas, alMoverEsquina, aqui, tapado = 0, children }: Props) {
  const { color } = useTema();
  const [gesto, setGesto] = useState<Gesto | null>(null);
  const [llevado, setLlevado] = useState<{ id: string; en: Pixel } | null>(null);
  const caja = useRef<ComponentRef<typeof View>>(null);
  const r = useRef<{ agarre: Agarre; desde: Camara; dedos: number; c0: Pixel; d0: number; ultimo: Pixel; viva: Camara; movio: boolean } | null>(null);
  const origen = useRef<Pixel>({ x: 0, y: 0 });
  const inicio = useRef<Pixel>({ x: 0, y: 0 });

  // Solo al agrandar cambian los lugares; al arrastrar, todo se corre junto.
  const viva = gesto && gesto.escala !== 1 ? moverCamara(camara, medida, 0, 0, gesto.escala, gesto.foco) : camara;
  const corrido = { transform: [{ translateX: gesto?.dx ?? 0 }, { translateY: gesto?.dy ?? 0 }] };
  const borde = esquinas ? esquinas.map((p): [number, number] => [p.lng, p.lat]) : anillo;
  const enPantalla = anillo ? arboles.filter((a) => a.pos).map((a) => ({ a, p: aPantalla(puntoDe(a.pos!, anillo), viva, medida) })) : [];
  const lado = ladoDeMarca(enPantalla.map((e) => e.p));

  const dedos = (e: GestureResponderEvent): Pixel[] => {
    const t = e.nativeEvent.touches?.length ? e.nativeEvent.touches : [e.nativeEvent];
    return t.slice(0, 2).map((x) => ({ x: x.pageX - origen.current.x, y: x.pageY - origen.current.y }));
  };
  const centroDe = (p: Pixel[]): Pixel => (p.length > 1 ? { x: (p[0].x + p[1].x) / 2, y: (p[0].y + p[1].y) / 2 } : p[0]);
  const distancia = (p: Pixel[]) => (p.length > 1 ? Math.max(20, Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y)) : 1);

  const quePilla = ({ x, y }: Pixel): Agarre => {
    const cerca = <T,>(xs: { que: T; p: Pixel }[], tope: number) => xs.map((c) => ({ ...c, d: Math.hypot(c.p.x - x, c.p.y - y) })).filter((c) => c.d <= tope).sort((a, b) => a.d - b.d)[0]?.que;
    if (alMoverEsquina && esquinas) {
      const i = cerca(esquinas.map((p, que) => ({ que, p: aPantalla(p, camara, medida) })), 44);
      if (i !== undefined) return { tipo: "esquina", i };
    }
    if (alSoltar) {
      const a = cerca(enPantalla.map(({ a, p }) => ({ que: a, p })), Math.max(30, lado * 0.7));
      if (a) return { tipo: "arbol", arbol: a };
    }
    return { tipo: "mapa" };
  };

  const empezar = (p: Pixel[], desde: Camara, agarre: Agarre) => {
    const c0 = centroDe(p);
    r.current = { agarre, desde, dedos: p.length, c0, d0: distancia(p), ultimo: c0, viva: desde, movio: false };
  };

  const mover = (e: GestureResponderEvent) => {
    const g = r.current;
    if (!g) return;
    const p = dedos(e);
    const c = centroDe(p);
    g.ultimo = c;
    g.movio = true;
    if (g.agarre.tipo === "arbol") return setLlevado({ id: g.agarre.arbol.id, en: c });
    if (g.agarre.tipo === "esquina") return alMoverEsquina?.(g.agarre.i, dePantalla(c, camara, medida));
    const [dx, dy, escala] = [c.x - g.c0.x, c.y - g.c0.y, p.length === g.dedos ? distancia(p) / g.d0 : 1];
    // Cambió el número de dedos, o ya se alejó tanto que faltan fotos: se parte de nuevo desde aquí.
    if (p.length !== g.dedos || Math.abs(dx) > medida.ancho * 0.45 || Math.abs(dy) > medida.alto * 0.45 || escala > 2 || escala < 0.5) {
      const hasta = p.length !== g.dedos ? g.viva : moverCamara(g.desde, medida, dx, dy, escala, g.c0);
      empezar(p, hasta, g.agarre);
      setGesto(null);
      return alMirar?.(hasta);
    }
    g.viva = moverCamara(g.desde, medida, dx, dy, escala, g.c0);
    setGesto({ dx, dy, escala: 2 ** (g.viva.zoom - g.desde.zoom), foco: g.c0 });
  };

  const terminar = () => {
    const g = r.current;
    r.current = null;
    if (!g) return;
    if (g.agarre.tipo === "arbol" && anillo) {
      setLlevado(null);
      const p = dePantalla(g.ultimo, camara, medida);
      // Fuera del borde vuelve donde estaba.
      if (g.movio && estaDentro(p, anillo)) alSoltar?.(g.agarre.arbol, posDe(p, anillo));
      return;
    }
    if (g.agarre.tipo !== "mapa") return;
    setGesto(null);
    if (g.viva !== g.desde) alMirar?.(g.viva);
  };

  const seMueve = alMirar ? {
    onStartShouldSetResponderCapture: (e: GestureResponderEvent) => { inicio.current = dedos(e)[0]; return false; },
    onStartShouldSetResponder: () => true,
    // Un toque es del árbol; si el dedo se corre o llega otro, es del mapa.
    onMoveShouldSetResponderCapture: (e: GestureResponderEvent) => {
      const p = dedos(e);
      return p.length > 1 || Math.hypot(p[0].x - inicio.current.x, p[0].y - inicio.current.y) > 7;
    },
    onResponderGrant: (e: GestureResponderEvent) => {
      const p = dedos(e);
      // Con un dedo se cuenta desde donde tocó, no desde donde se notó que se movía.
      if (p.length > 1) empezar(p, camara, { tipo: "mapa" });
      else empezar([inicio.current], camara, quePilla(inicio.current));
    },
    onResponderMove: mover,
    onResponderRelease: terminar,
    onResponderTerminate: terminar,
    onResponderTerminationRequest: () => false,
  } : {};

  return (
    <View
      ref={caja}
      onLayout={() => caja.current?.measureInWindow((x, y) => { origen.current = { x, y }; })}
      className="overflow-hidden"
      // En el navegador, que el dedo no desplace la página ni seleccione texto.
      style={[{ width: medida.ancho, height: medida.alto }, Platform.OS === "web" ? ({ touchAction: alMirar ? "none" : "auto", userSelect: "none" } as object) : null]}
      {...seMueve}
    >
      <View pointerEvents="none" style={[TODO, { transform: [...corrido.transform, ...(gesto ? [{ translateX: (gesto.foco.x - medida.ancho / 2) * (1 - gesto.escala) }, { translateY: (gesto.foco.y - medida.alto / 2) * (1 - gesto.escala) }, { scale: gesto.escala }] : [])] }]}>
        <Suelo camara={camara} medida={medida} foto={foto} anillo={borde} />
      </View>
      <View pointerEvents="box-none" style={[TODO, corrido]}>
        {aqui ? <Aqui en={aPantalla(aqui, viva, medida)} radio={(aqui.margen ?? 0) * pixelesPorMetro(viva)} /> : null}
        {enPantalla.map(({ a, p }) => (
          <Marca key={a.id} arbol={a} nombre={nombreDe(a.especie)} x={llevado?.id === a.id ? llevado.en.x - (gesto?.dx ?? 0) : p.x} y={llevado?.id === a.id ? llevado.en.y - (gesto?.dy ?? 0) : p.y} lado={lado} arriba={llevado?.id === a.id || destacado === a.id} suelto={Boolean(alSoltar)} alTocar={alSoltar ? undefined : alTocar} />
        ))}
        {esquinas?.map((e, i) => {
          const p = aPantalla(e, viva, medida);
          return (
            <View key={i} pointerEvents="none" aria-label={`Esquina ${i + 1}`} style={{ position: "absolute", left: p.x - 19, top: p.y - 19, width: 38, height: 38, borderRadius: 19, backgroundColor: "#ffffff", borderWidth: 9, borderColor: color.primary }} />
          );
        })}
      </View>
      {children}
      {foto ? <Text pointerEvents="none" className="absolute right-5 text-[11px] leading-4 text-white" style={{ bottom: tapado + 8, textShadowColor: "#000", textShadowRadius: 4 }}>{CREDITO}</Text> : null}
    </View>
  );
}

const TODO = { position: "absolute", left: 0, top: 0, right: 0, bottom: 0 } as const;

/** Más chicas cuando están apretadas, para que se vean todas. */
function ladoDeMarca(p: Pixel[]): number {
  let cerca = Infinity;
  for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) cerca = Math.min(cerca, Math.hypot(p[i].x - p[j].x, p[i].y - p[j].y));
  return Math.round(Math.min(52, Math.max(26, cerca * 0.95)));
}

const Suelo = memo(function Suelo({ camara, medida, foto, anillo }: { camara: Camara; medida: Medida; foto: boolean; anillo: Anillo | null }) {
  const { dibujo } = useTema();
  // Un poco más que la pantalla: al arrastrar ya hay foto en la orilla.
  const grande = { ancho: medida.ancho * 1.5, alto: medida.alto * 1.5 };
  const [sx, sy] = [(grande.ancho - medida.ancho) / 2, (grande.alto - medida.alto) / 2];
  const d = anillo ? `M${anillo.map(([lng, lat]) => { const p = aPantalla({ lat, lng }, camara, grande); return `${p.x.toFixed(1)} ${p.y.toFixed(1)}`; }).join(" L")} Z` : "";
  // Las hileras quedan pegadas al suelo: no se corren al mover el mapa.
  const paso = 26;
  const base = aPantalla(anillo ? { lng: anillo[0][0], lat: anillo[0][1] } : camara.centro, camara, grande).y % (paso * 2);
  return (
    <View style={{ position: "absolute", left: -sx, top: -sy, width: grande.ancho, height: grande.alto, backgroundColor: foto ? "#4c5a3c" : dibujo.fuera }}>
      {foto ? nivelesDe(camara.zoom).flatMap((n) => teselas(camara, grande, n)).map((t) => (
        <Image key={`${t.z}/${t.x}/${t.y}`} source={{ uri: `${FOTOS}/${t.z}/${t.y}/${t.x}?blankTile=false` }} cachePolicy="disk" alt="" style={{ position: "absolute", left: t.izq, top: t.arriba, width: t.lado + 0.6, height: t.lado + 0.6 }} />
      )) : null}
      {d ? (
        <Svg width={grande.ancho} height={grande.alto} style={TODO} aria-hidden>
          {foto ? (
            <>
              <Path d={d} fill="none" stroke="#000000" strokeOpacity={0.45} strokeWidth={8} strokeLinejoin="round" />
              <Path d={d} fill="#ffffff" fillOpacity={0.08} stroke="#ffffff" strokeWidth={4} strokeLinejoin="round" />
            </>
          ) : (
            <>
              <Defs><ClipPath id="borde"><Path d={d} /></ClipPath></Defs>
              <Path d={d} transform="translate(0 7)" fill={dibujo.sombra} fillOpacity={0.35} stroke={dibujo.sombra} strokeOpacity={0.35} strokeWidth={6} strokeLinejoin="round" />
              <Path d={d} fill={dibujo.pasto} />
              <G clipPath="url(#borde)">
                {Array.from({ length: Math.ceil(grande.alto / (paso * 2)) + 1 }, (_, i) => <Rect key={i} x={0} y={base + (i - 1) * paso * 2} width={grande.ancho} height={paso} fill={dibujo.surco} />)}
              </G>
              <Path d={d} fill="none" stroke={dibujo.cerco} strokeWidth={5} strokeLinejoin="round" />
            </>
          )}
        </Svg>
      ) : null}
    </View>
  );
});

function Marca({ arbol, nombre, x, y, lado, arriba, suelto, alTocar }: { arbol: Arbol; nombre: string; x: number; y: number; lado: number; arriba: boolean; suelto: boolean; alTocar?: (a: Arbol) => void }) {
  const { oscuro, color } = useTema();
  const fruta = frutaDe(arbol.especie);
  return (
    <Pressable
      role="button"
      aria-label={nombre}
      pointerEvents={suelto ? "none" : "auto"}
      disabled={!alTocar}
      onPress={() => alTocar?.(arbol)}
      hitSlop={Math.max(0, (48 - lado) / 2)}
      className="active:scale-90"
      style={{
        position: "absolute", left: x - lado / 2, top: y - lado / 2, width: lado, height: lado, borderRadius: lado / 2, zIndex: arriba ? 2 : 1,
        alignItems: "center", justifyContent: "center", borderWidth: lado > 34 ? 3 : 2, borderColor: arriba ? color.primary : "#ffffff",
        backgroundColor: fruta ? (oscuro ? fruta.oscuro : fruta.claro) : color.stage, boxShadow: "0 3px 6px rgba(0,0,0,0.3)", transform: arriba ? [{ scale: 1.25 }] : [],
      }}
    >
      {fruta ? <Image source={fruta.foto} style={{ width: lado * 0.7, height: lado * 0.7 }} contentFit="contain" alt="" /> : null}
    </Pressable>
  );
}

/** El punto azul. El círculo claro es lo que el teléfono se puede equivocar. */
function Aqui({ en, radio }: { en: Pixel; radio: number }) {
  const r = Math.min(600, Math.max(21, radio));
  return (
    <View pointerEvents="none" aria-label="Aquí estás" style={{ position: "absolute", left: en.x - r, top: en.y - r, width: 2 * r, height: 2 * r, borderRadius: r, backgroundColor: "rgba(47,127,224,0.22)", borderWidth: 1, borderColor: "rgba(47,127,224,0.55)", alignItems: "center", justifyContent: "center" }}>
      <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: "#2f7fe0", borderWidth: 4, borderColor: "#ffffff", boxShadow: "0 1px 4px rgba(0,0,0,0.4)" }} />
    </View>
  );
}
