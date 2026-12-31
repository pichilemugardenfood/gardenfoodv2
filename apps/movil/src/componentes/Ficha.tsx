import type { CuidadosMovil, FichaMovil } from "@contrato";
import { useRef, useState, type ComponentRef, type ReactNode } from "react";
import { Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { NOMBRES_DE_MES } from "@/logica/fechas";
import { etapaEnSimple } from "@/logica/etapas";
import { capital, medidaEnSimple, mesesEnPalabras, momentoDelMes, oNada, riegoDe, TAMANOS_ABONO, tamanoParaAbonar, tituloSimple, type Tamano } from "@/logica/ficha";
import { minuscula } from "@/logica/textos";
import { SUELOS, useFicha, useGuardarSuelo } from "@/servicios/ficha";
import { useSesion } from "@/servicios/sesion";
import { useTema, type NombreColor } from "@/tema";
import { Agua } from "./Baldes";
import { Vacio } from "./Estados";
import { CalendarDays, Check, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Droplets, Flower, Info, Lightbulb, Scissors, Search, ShoppingBasket, Sprout, TriangleAlert, type LucideIcon } from "./iconos";
import { TAMANOS } from "./Tamanos";
import { cn } from "./ui/cn";
import { Text } from "./ui/text";

const SECCIONES = [
  { id: "mes", nombre: "Este mes", Icono: CalendarDays },
  { id: "agua", nombre: "Regar", Icono: Droplets },
  { id: "comida", nombre: "Alimentar", Icono: Sprout },
  { id: "plagas", nombre: "Revisar", Icono: Search },
  { id: "poda", nombre: "Podar", Icono: Scissors },
  { id: "cosecha", nombre: "Cosechar", Icono: ShoppingBasket },
  { id: "ano", nombre: "Su año", Icono: Flower },
  { id: "consejos", nombre: "Consejos", Icono: Lightbulb },
  { id: "datos", nombre: "Datos", Icono: Info },
] as const satisfies { id: string; nombre: string; Icono: LucideIcon }[];
type Seccion = (typeof SECCIONES)[number]["id"];

/**
 * Todo lo que hay que saber de un árbol, con lo mismo que dice la ficha de la
 * web. Se abre en lo que toca este mes; lo demás está a un toque.
 */
export function Ficha({ especie, huerto, edadN, cabecera, pie }: { especie: string; huerto: string | null; edadN: number | null; cabecera: ReactNode; pie?: (f: FichaMovil) => ReactNode }) {
  const { data, error, fetchStatus, refetch } = useFicha(especie, huerto);
  const { bottom } = useSafeAreaInsets();
  const [seccion, setSeccion] = useState<Seccion>("mes");
  const lista = useRef<ComponentRef<typeof ScrollView>>(null);
  const [alto, setAlto] = useState(0);
  /** Las secciones llegaron arriba y se quedaron ahí. */
  const [pegadas, setPegadas] = useState(false);
  const cuidados = data?.cuidados;
  const irA = (s: Seccion) => {
    setSeccion(s);
    // Desde abajo, la sección nueva se lee desde su comienzo.
    if (pegadas) lista.current?.scrollTo({ y: alto, animated: false });
  };
  return (
    <ScrollView ref={lista} stickyHeaderIndices={cuidados ? [1] : undefined} scrollEventThrottle={32} onScroll={(e) => setPegadas(e.nativeEvent.contentOffset.y >= alto - 4)} contentContainerStyle={{ paddingBottom: bottom + 32 }}>
      <View onLayout={(e) => setAlto(e.nativeEvent.layout.height)} className="gap-6 px-5 pt-8 pb-2">
        {cabecera}
        {data?.seDa === "no" ? <Aviso titulo={data.comuna ? `No se da en ${data.comuna}` : "No se da ahí"} texto={data.razon} /> : data?.seDa === "riesgo" ? <Aviso titulo="Aquí pide más cuidado" texto={data.razon} /> : null}
      </View>
      {cuidados ? (
        // Pegadas arriba comparten la fila con la X, que en iPhone no está.
        <View className="bg-background py-3.5" style={{ paddingRight: pegadas && Platform.OS !== "ios" ? 76 : 0 }}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} role="tablist" contentContainerClassName="gap-2 px-5">
            {SECCIONES.map(({ id, nombre, Icono }) => <Pestana key={id} activa={seccion === id} nombre={nombre} Icono={Icono} alTocar={() => irA(id)} />)}
          </ScrollView>
        </View>
      ) : null}
      <View className="gap-6 px-5 pt-3">
        {data && cuidados ? (
          <>
            {/* La llave parte de cero al cambiar de árbol, y así el mes vuelve a ser el de hoy. */}
            <Contenido key={`${especie}${edadN}`} seccion={seccion} ficha={data} cuidados={cuidados} edadN={edadN} />
            {pie?.(data)}
          </>
        ) : data ? (
          <>
            {data.descripcion ? <Text>{data.descripcion}</Text> : null}
            <Ano ano={data.ano} mes={data.mes} />
            <Datos lista={data.resumen} />
            {pie?.(data)}
          </>
        ) : error && fetchStatus !== "fetching" ? (
          <Vacio animo="alerta" titulo="No pudimos abrir su ficha" bajada={error.message} boton={{ texto: "Volver a intentar", alTocar: () => void refetch() }} />
        ) : fetchStatus === "paused" ? (
          <Vacio animo="alerta" titulo="No hay conexión" bajada="Cuando vuelva la señal, aquí sale su ficha. Después la puedes ver sin señal." />
        ) : (
          <View className="gap-3" role="status" aria-label="Buscando su ficha">
            <View className="bg-stage h-12 rounded-full" />
            <View className="bg-stage h-64 rounded-[32px]" />
          </View>
        )}
      </View>
    </ScrollView>
  );
}

function Pestana({ activa, nombre, Icono, alTocar }: { activa: boolean; nombre: string; Icono: LucideIcon; alTocar: () => void }) {
  const { color } = useTema();
  return (
    <Pressable role="tab" aria-selected={activa} onPress={alTocar} className={cn("min-h-12 flex-row items-center gap-2 rounded-full px-4 active:scale-95", activa ? "bg-foreground" : "bg-stage")}>
      <Icono size={20} color={activa ? color.background : color.foreground} strokeWidth={2.4} />
      <Text className={cn("font-titulo", activa && "text-background")}>{nombre}</Text>
    </Pressable>
  );
}

function Contenido({ seccion, ficha, cuidados, edadN }: { seccion: Seccion; ficha: FichaMovil; cuidados: CuidadosMovil; edadN: number | null }) {
  const [mes, setMes] = useState(ficha.mes);
  const elegirMes = <ElegirMes mes={mes} hoy={ficha.mes} alElegir={setMes} />;
  switch (seccion) {
    case "mes": return <EsteMes cuidados={cuidados} mes={mes}>{elegirMes}</EsteMes>;
    case "agua": return <Regar riego={cuidados.riego} edadN={edadN} mes={mes} hoy={ficha.mes} alElegirMes={setMes}>{elegirMes}</Regar>;
    case "comida": return <Alimentar nutricion={cuidados.nutricion} edadN={edadN} hoy={ficha.mes} />;
    case "plagas": return <Revisar sanidad={cuidados.sanidad} />;
    case "poda": return <Podar poda={cuidados.poda} />;
    case "cosecha": return <Datos lista={cuidados.cosecha} />;
    case "ano": return <SuAno ficha={ficha} etapas={cuidados.etapas} />;
    case "consejos": return <Consejos lista={cuidados.consejos} />;
    case "datos": return (
      <>
        <View className="gap-1">
          {ficha.descripcion ? <Text>{ficha.descripcion}</Text> : null}
          <Text variant="apoyo">{ficha.cientifico} · {ficha.grupo} · Cuidado {ficha.dificultad.toLocaleLowerCase("es-CL")}</Text>
        </View>
        <Datos lista={cuidados.datos} />
      </>
    );
  }
}

function Aviso({ titulo, texto }: { titulo: string; texto: string | null }) {
  const { color } = useTema();
  return (
    <View className="bg-calor-suave flex-row items-center gap-4 rounded-3xl p-4">
      <TriangleAlert size={30} color={color.calor} strokeWidth={2.3} />
      <View className="flex-1">
        <Text variant="fila" className="text-calor">{titulo}</Text>
        {texto ? <Text className="text-calor">{texto}</Text> : null}
      </View>
    </View>
  );
}

function ElegirMes({ mes, hoy, alElegir }: { mes: number; hoy: number; alElegir: (m: number) => void }) {
  const { color } = useTema();
  const flecha = (paso: 1 | -1) => {
    const otro = ((mes - 1 + paso + 12) % 12) + 1;
    const Icono = paso === 1 ? ChevronRight : ChevronLeft;
    return (
      <Pressable role="button" aria-label={`Ver ${NOMBRES_DE_MES[otro - 1]}`} onPress={() => alElegir(otro)} className="bg-stage h-14 w-14 items-center justify-center rounded-full active:scale-90">
        <Icono size={26} color={color.foreground} strokeWidth={2.8} />
      </Pressable>
    );
  };
  return (
    <View className="flex-row items-center justify-between">
      {flecha(-1)}
      <Pressable disabled={mes === hoy} role={mes === hoy ? undefined : "button"} onPress={() => alElegir(hoy)} className="flex-1 items-center">
        <Text variant="tarjeta" aria-live="polite">{capital(NOMBRES_DE_MES[mes - 1])}</Text>
        <Text variant="apoyo" className={mes === hoy ? "" : "text-primary underline"}>{mes === hoy ? "Es ahora" : "Volver a hoy"}</Text>
      </Pressable>
      {flecha(1)}
    </View>
  );
}

function Renglon({ Icono, tinta, suave, titulo, texto }: { Icono: LucideIcon; tinta: NombreColor; suave: NombreColor; titulo: string; texto: string }) {
  const { color } = useTema();
  return (
    <View className="flex-row items-center gap-4">
      <View className="h-12 w-12 items-center justify-center rounded-full" style={{ backgroundColor: color[suave] }}><Icono size={24} color={color[tinta]} strokeWidth={2.4} /></View>
      <View className="flex-1">
        <Text variant="apoyo">{titulo}</Text>
        <Text variant="fila">{texto}</Text>
      </View>
    </View>
  );
}

function EsteMes({ cuidados, mes, children }: { cuidados: CuidadosMovil; mes: number; children: ReactNode }) {
  const c = cuidados.calendario.find((x) => x.mes === mes);
  if (!c) return children;
  return (
    <>
      {children}
      <View className="border-border gap-5 rounded-[32px] border-2 p-5">
        <Text variant="seccion">{c.etapa}</Text>
        <Renglon Icono={Droplets} tinta="agua" suave="agua-suave" titulo="Regar" texto={oNada(c.riego)} />
        <Renglon Icono={Sprout} tinta="abono" suave="abono-suave" titulo="Alimentar" texto={oNada(c.nutricion)} />
        <Renglon Icono={Search} tinta="revisar" suave="revisar-suave" titulo="Revisar si hay" texto={oNada(c.sanidad)} />
        {c.atencion.trim() ? <Renglon Icono={TriangleAlert} tinta="calor" suave="calor-suave" titulo="Ojo con esto" texto={c.atencion} /> : null}
      </View>
    </>
  );
}

function Opciones<T extends string | number>({ nombre, opciones, elegida, alElegir }: { nombre: string; opciones: { id: T; nombre: string; detalle?: string }[]; elegida: T; alElegir: (id: T) => void }) {
  return (
    <View className="flex-row flex-wrap gap-2.5" role="radiogroup" aria-label={nombre}>
      {opciones.map((o) => (
        <Pressable key={o.id} role="radio" aria-checked={elegida === o.id} onPress={() => alElegir(o.id)} className={cn("min-h-14 grow items-center justify-center rounded-3xl border-[3px] px-3 py-1.5 active:scale-[0.97]", elegida === o.id ? "border-primary bg-secondary" : "border-transparent bg-stage")}>
          <Text className="font-titulo text-center">{o.nombre}</Text>
          {o.detalle ? <Text variant="apoyo" className="text-center">{o.detalle}</Text> : null}
        </Pressable>
      ))}
    </View>
  );
}

function Regar({ riego, edadN, mes, hoy, alElegirMes, children }: { riego: CuidadosMovil["riego"]; edadN: number | null; mes: number; hoy: number; alElegirMes: (m: number) => void; children: ReactNode }) {
  const [edad, setEdad] = useState(edadN ?? 4);
  if (!riego) return <Text className="bg-stage rounded-3xl p-5">Nos falta un dato para calcular su agua aquí, y no lo inventamos. Guíate por la sección «Este mes».</Text>;
  const meses = riegoDe(riego, edad);
  const m = meses.find((x) => x.mes === mes) ?? meses[0];
  return (
    <>
      {children}
      <View className="bg-agua-suave gap-3 rounded-[28px] p-5">
        {m.litros === 0 ? <Text variant="fila">Este mes no necesita que lo riegues.</Text> : m.litros < 4 ? (
          // Menos de medio balde: decir «medio» sería el doble.
          <View><Text variant="fila">{m.litros === 1 ? "1 litro" : `${m.litros} litros`} por árbol</Text><Text>{m.cadaDias === 1 ? "Todos los días" : `Cada ${m.cadaDias} días`}</Text></View>
        ) : (
          <Agua riego={{ litrosMin: m.litros, litrosMax: m.litros, diasMin: m.cadaDias, diasMax: m.cadaDias }} conLitros />
        )}
        {m.reposo ? <Text variant="apoyo">Está descansando: es solo para que no se seque.</Text> : null}
      </View>
      <LitrosDelAno meses={meses} mes={mes} hoy={hoy} alElegir={alElegirMes} />
      <View className="gap-3">
        <Text variant="seccion">¿De qué tamaño es?</Text>
        <Opciones nombre="Tamaño del árbol" opciones={TAMANOS.map((t) => ({ id: t.n as number, nombre: t.nombre, detalle: t.anos }))} elegida={edad} alElegir={setEdad} />
      </View>
      <Tierra riego={riego} />
    </>
  );
}

const ALTO = 112;

/** Cuánta agua pide cada mes. Una sola serie: el mes elegido va lleno y con su número. */
function LitrosDelAno({ meses, mes, hoy, alElegir }: { meses: { mes: number; litros: number }[]; mes: number; hoy: number; alElegir: (m: number) => void }) {
  const { color } = useTema();
  const tope = Math.max(1, ...meses.map((m) => m.litros));
  return (
    <View className="gap-2">
      <Text variant="seccion">Su agua en el año</Text>
      <Text variant="apoyo">Litros cada vez que lo riegas. Toca un mes.</Text>
      <View className="mt-1 flex-row" role="radiogroup" aria-label="Litros por mes">
        {meses.map((m) => {
          const elegido = m.mes === mes;
          return (
            <Pressable key={m.mes} role="radio" aria-checked={elegido} aria-label={`${NOMBRES_DE_MES[m.mes - 1]}, ${m.litros} litros`} onPress={() => alElegir(m.mes)} className="flex-1 items-center">
              <View className="w-full justify-end" style={{ height: ALTO + 24, paddingHorizontal: 1.5 }}>
                {/* El número es más ancho que la barra: se sale a los lados sin mover nada. */}
                <View className="items-center" style={{ height: 24, marginHorizontal: -14 }}>{elegido ? <Text className="font-titulo text-[15px] leading-6" numberOfLines={1}>{m.litros}</Text> : null}</View>
                <View style={{ height: Math.max(3, (m.litros / tope) * ALTO), backgroundColor: color.agua, opacity: elegido ? 1 : 0.42, borderTopLeftRadius: 4, borderTopRightRadius: 4 }} />
              </View>
              <View className="border-input w-full items-center border-t pt-1">
                <Text className={cn("text-[15px] leading-6", m.mes === hoy ? "font-fuerte text-primary underline" : elegido ? "font-titulo" : "text-muted-foreground")}>{NOMBRES_DE_MES[m.mes - 1][0].toUpperCase()}</Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

/** Con qué tierra se calculó, y cómo cambiarla. Vale para todos sus árboles, igual que en la web. */
function Tierra({ riego }: { riego: NonNullable<CuidadosMovil["riego"]> }) {
  const [abierta, setAbierta] = useState(false);
  const guardar = useGuardarSuelo();
  const { sesion } = useSesion();
  const { color } = useTema();
  const suya = SUELOS.find((s) => s.id === riego.suelo)!;
  if (sesion.estado !== "cuenta") return null;
  return (
    <View className="gap-3">
      <View>
        <Text variant="seccion">¿Cómo es tu tierra?</Text>
        <Text variant="apoyo">{riego.sueloElegido ? "Vale para todos tus árboles." : "Aún no me la dices. Calculé con tierra normal."}</Text>
      </View>
      {abierta || !riego.sueloElegido ? (
        <View className="gap-2.5" role="radiogroup" aria-label="Tipo de tierra">
          <Text>Moja un puñado, apriétalo y mira qué pasa.</Text>
          {SUELOS.map((s) => {
            const activo = riego.sueloElegido && s.id === riego.suelo;
            return (
              <Pressable key={s.id} role="radio" aria-checked={activo} disabled={guardar.isPending} onPress={() => (activo ? setAbierta(false) : guardar.mutate(s.id, { onSuccess: () => setAbierta(false) }))} className={cn("min-h-16 flex-row items-center gap-4 rounded-3xl border-[3px] px-4 py-2.5 active:scale-[0.98]", activo ? "border-primary bg-secondary" : "border-transparent bg-stage", guardar.isPending && "opacity-60")}>
                <View className="h-10 w-10 rounded-full" style={{ backgroundColor: s.color }} />
                <View className="flex-1"><Text variant="fila">{s.nombre}</Text><Text>{s.seSiente}</Text></View>
                {activo ? <Check size={24} color={color.primary} strokeWidth={3.4} /> : null}
              </Pressable>
            );
          })}
          {guardar.error ? <Text className="text-destructive" role="alert">{guardar.error.message}</Text> : null}
        </View>
      ) : (
        <Pressable role="button" onPress={() => setAbierta(true)} className="bg-stage min-h-16 flex-row items-center gap-4 rounded-3xl px-4 py-2.5 active:scale-[0.98]">
          <View className="h-10 w-10 rounded-full" style={{ backgroundColor: suya.color }} />
          <Text variant="fila" className="flex-1">{suya.nombre}</Text>
          <Text className="font-titulo text-primary">Cambiar</Text>
        </Pressable>
      )}
    </View>
  );
}

function Alimentar({ nutricion, edadN, hoy }: { nutricion: CuidadosMovil["nutricion"]; edadN: number | null; hoy: number }) {
  const [tamano, setTamano] = useState<Tamano>(tamanoParaAbonar(edadN));
  const [metodo, setMetodo] = useState<"suelo" | "goteo">("suelo");
  const programa = nutricion?.programas.find((p) => p.metodo === metodo) ?? nutricion?.programas[0];
  if (!nutricion || !programa) return <Text className="bg-stage rounded-3xl p-5">No tenemos las cantidades de abono para este árbol en tu zona. En «Este mes» dice qué abono le toca.</Text>;
  const toca = momentoDelMes(programa.momentos, hoy);
  return (
    <>
      <View className="gap-3">
        <Text variant="seccion">¿De qué tamaño es?</Text>
        <Opciones nombre="Tamaño del árbol para abonar" opciones={TAMANOS_ABONO.map((t) => ({ id: t.id, nombre: t.nombre, detalle: t.anos }))} elegida={tamano} alElegir={setTamano} />
      </View>
      {nutricion.programas.length > 1 ? (
        <View className="gap-3">
          <Text variant="seccion">¿Qué abono usas?</Text>
          <Opciones nombre="Tipo de abono" opciones={[{ id: "suelo", nombre: "En granos", detalle: "se echa a la tierra" }, { id: "goteo", nombre: "Con agua", detalle: "se disuelve" }]} elegida={programa.metodo} alElegir={setMetodo} />
        </View>
      ) : null}
      {nutricion.nota ? <Aviso titulo="Ojo en tu zona" texto={nutricion.nota} /> : null}
      <View className="gap-4">
        <View>
          <Text variant="seccion">Qué echarle</Text>
          <Text variant="apoyo">Las cantidades son para un árbol, cada vez.</Text>
        </View>
        {programa.momentos.map((m) => {
          const ahora = m === toca?.momento && toca.ahora;
          return (
            <View key={m.meses.join()} className={cn("gap-4 rounded-[28px] p-5", ahora ? "bg-abono-suave" : "bg-stage")}>
              <View>
                <Text variant="seccion" className={ahora ? "text-abono" : ""}>{capital(mesesEnPalabras(m.meses))}</Text>
                <Text>{ahora ? "Toca ahora. " : m === toca?.momento ? "Es lo próximo. " : ""}{m.veces === 1 ? "Una vez." : `${m.veces} veces, una cada ${m.cadaDias} días.`}</Text>
              </View>
              {m.productos.length === 0 ? <Text>No necesita abono.</Text> : m.productos.map((p) => {
                const d = p.dosis[tamano];
                return (
                  <View key={p.nombre} className="border-border border-t pt-3">
                    <Text>{p.nombre}</Text>
                    <Text variant="seccion">{capital(medidaEnSimple(d.medida))}</Text>
                    <Text variant="apoyo">{d.gramos}{p.aporta ? ` · Le da ${minuscula(p.aporta)}` : ""}</Text>
                  </View>
                );
              })}
            </View>
          );
        })}
      </View>
      <Text variant="apoyo">Ponlo bajo las ramas, sin tocar el tronco, y riega después. Lee la etiqueta del envase: cambia entre marcas. Preparado por GardenFood con el Boletín INIA N° 426 y estudios de INIA, U. de Concepción y U. de Talca. No reemplaza un análisis de suelo.</Text>
    </>
  );
}

function Revisar({ sanidad }: { sanidad: CuidadosMovil["sanidad"] }) {
  const [abierta, setAbierta] = useState<string | null>(null);
  const { color } = useTema();
  return (
    <View className="gap-3">
      <View>
        <Text variant="seccion">¿Ves algo de esto?</Text>
        <Text variant="apoyo">Toca lo que se parezca y te digo qué hacer.</Text>
      </View>
      {sanidad.map((s) => {
        const activa = abierta === s.nombre;
        const Flecha = activa ? ChevronUp : ChevronDown;
        return (
          <View key={s.nombre} className={cn("overflow-hidden rounded-[28px]", activa ? "bg-revisar-suave" : "bg-stage")}>
            <Pressable role="button" aria-expanded={activa} onPress={() => setAbierta(activa ? null : s.nombre)} className="min-h-16 flex-row items-center gap-3 p-5 active:opacity-70">
              <View className="flex-1">
                <Text variant="fila">{s.mira}</Text>
                <Text variant="apoyo">{s.nombre} · {s.epoca}</Text>
              </View>
              <Flecha size={24} color={color.foreground} strokeWidth={2.6} />
            </Pressable>
            {activa ? (
              <View className="gap-4 px-5 pb-5">
                <Parte titulo="Qué hacer" texto={s.organico} />
                {s.quimico.trim() ? <Parte titulo="Si no basta" texto={`${s.quimico}. Es un químico: sigue la etiqueta, usa guantes y respeta los días de espera antes de comer la fruta.`} /> : null}
                <Parte titulo="Por qué pasa" texto={s.porque} />
              </View>
            ) : null}
          </View>
        );
      })}
    </View>
  );
}

function Parte({ titulo, texto }: { titulo: string; texto: string }) {
  if (!texto.trim()) return null;
  return <View><Text variant="fila">{titulo}</Text><Text>{texto}</Text></View>;
}

function Podar({ poda }: { poda: CuidadosMovil["poda"] }) {
  return (
    <View className="gap-4">
      {poda.map((p) => (
        <View key={`${p.tipo}${p.cuando}`} className="bg-stage gap-4 rounded-[28px] p-5">
          <View>
            <Text variant="seccion">{p.tipo}</Text>
            <Text className="font-titulo text-primary">{p.cuando}</Text>
          </View>
          <Text>{p.que}</Text>
          <Parte titulo="Con qué" texto={p.herramientas} />
          <Parte titulo="Para qué" texto={p.porque} />
          <Parte titulo="Ojo" texto={p.error} />
        </View>
      ))}
    </View>
  );
}

function Datos({ lista }: { lista: { nombre: string; valor: string }[] }) {
  return (
    <View>
      {lista.map((d) => (
        <View key={d.nombre} className="border-border border-b py-4">
          <Text variant="apoyo">{tituloSimple(d.nombre)}</Text>
          <Text variant="fila">{d.valor}</Text>
        </View>
      ))}
    </View>
  );
}

function Consejos({ lista }: { lista: string[] }) {
  const { color } = useTema();
  return (
    <View className="gap-3">
      {lista.map((c) => (
        <View key={c} className="bg-stage flex-row gap-4 rounded-[28px] p-5">
          <Lightbulb size={26} color={color.primary} strokeWidth={2.3} />
          <Text className="flex-1">{c}</Text>
        </View>
      ))}
    </View>
  );
}

const FILAS: { clave: keyof FichaMovil["ano"][number]; nombre: string; tinta: NombreColor }[] = [
  { clave: "poda", nombre: "Podar", tinta: "propia" },
  { clave: "flor", nombre: "Flor", tinta: "revisar" },
  { clave: "cosecha", nombre: "Fruta", tinta: "primary" },
];

/** Los 12 meses de un vistazo: cuándo se poda, cuándo florece y cuándo da fruta. */
function Ano({ ano, mes }: { ano: FichaMovil["ano"]; mes: number }) {
  const { color } = useTema();
  const meses = (clave: (typeof FILAS)[number]["clave"]) => ano.flatMap((m, i) => (m[clave] ? [i + 1] : []));
  return (
    <View className="border-border gap-2.5 rounded-[28px] border-2 p-4">
      <View className="flex-row" aria-hidden>
        <View style={{ width: 56 }} />
        {NOMBRES_DE_MES.map((n, i) => (
          <View key={n} className="flex-1 items-center">
            <Text className={cn("text-[15px] leading-6", i + 1 === mes ? "font-fuerte text-primary underline" : "text-muted-foreground")}>{n[0].toUpperCase()}</Text>
          </View>
        ))}
      </View>
      {FILAS.filter((f) => meses(f.clave).length > 0).map((f) => (
        <View key={f.clave} className="flex-row items-center" accessible aria-label={`${f.nombre}: ${mesesEnPalabras(meses(f.clave))}`}>
          <Text className="font-titulo text-[15px] leading-6" style={{ width: 56 }}>{f.nombre}</Text>
          {ano.map((m, i) => <View key={i} className="flex-1" style={{ height: 18, marginHorizontal: 1, borderRadius: 4, backgroundColor: m[f.clave] ? color[f.tinta] : color.stage }} />)}
        </View>
      ))}
    </View>
  );
}

function SuAno({ ficha, etapas }: { ficha: FichaMovil; etapas: CuidadosMovil["etapas"] }) {
  const actual = etapas?.lista.find((e) => e.meses.includes(ficha.mes))?.nombre ?? null;
  const [abierta, setAbierta] = useState<string | null>(actual);
  const { color } = useTema();
  return (
    <>
      <Ano ano={ficha.ano} mes={ficha.mes} />
      {etapas ? (
        <View className="gap-3">
          <Text variant="seccion">Lo que le va pasando</Text>
          {etapas.lista.map((e) => {
            const activa = abierta === e.nombre;
            const Flecha = activa ? ChevronUp : ChevronDown;
            return (
              <View key={e.nombre} className={cn("overflow-hidden rounded-[28px]", e.nombre === actual ? "bg-secondary" : "bg-stage")}>
                <Pressable role="button" aria-expanded={activa} onPress={() => setAbierta(activa ? null : e.nombre)} className="min-h-16 flex-row items-center gap-3 p-5 active:opacity-70">
                  <View className="flex-1">
                    <Text variant="fila">{etapaEnSimple(e.nombre)}</Text>
                    <Text variant="apoyo">{e.nombre === actual ? "Es ahora · " : ""}{capital(mesesEnPalabras(e.meses))}</Text>
                  </View>
                  <Flecha size={24} color={color.foreground} strokeWidth={2.6} />
                </Pressable>
                {activa ? (
                  <View className="gap-4 px-5 pb-5">
                    <Puntos titulo="Qué se ve" lista={e.ver} />
                    <Puntos titulo="Qué hacer" lista={e.hacer} />
                    <Parte titulo="¿Sabías que…?" texto={e.dato} />
                  </View>
                ) : null}
              </View>
            );
          })}
          {etapas.nota ? <Text variant="apoyo">{etapas.nota}</Text> : null}
        </View>
      ) : <Text>No tenemos las fechas de sus etapas para tu zona.</Text>}
    </>
  );
}

function Puntos({ titulo, lista }: { titulo: string; lista: string[] }) {
  if (lista.length === 0) return null;
  return (
    <View className="gap-1">
      <Text variant="fila">{titulo}</Text>
      {lista.map((t) => <View key={t} className="flex-row gap-2.5"><Text>•</Text><Text className="flex-1">{t}</Text></View>)}
    </View>
  );
}
