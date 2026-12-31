import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAcciones } from "@/componentes/acciones";
import { ElegirFecha } from "@/componentes/ElegirFecha";
import { Ficha } from "@/componentes/Ficha";
import { FotoFruta } from "@/componentes/FotoFruta";
import { CalendarDays, Map as Plano, Trash, X } from "@/componentes/iconos";
import { Tamanos } from "@/componentes/Tamanos";
import { Button } from "@/componentes/ui/button";
import { cn } from "@/componentes/ui/cn";
import { Text } from "@/componentes/ui/text";
import { fechaLarga, haceCuanto, hoyEnChile } from "@/logica/fechas";
import { plural } from "@/logica/textos";
import { useCambiarHuerto, useMiHuerto } from "@/servicios/huerto";
import { useSemana } from "@/servicios/semana";
import { useTema } from "@/tema";

/** Un árbol: su ficha completa y, al lado, lo suyo: cuándo se plantó, su tamaño y dónde está. */
export default function PantallaArbol() {
  const { id: pedido, ver } = useLocalSearchParams<{ id: string; ver?: string }>();
  const [vista, setVista] = useState<"ficha" | "mio">(ver === "mio" ? "mio" : "ficha");
  const { data } = useMiHuerto();
  const { data: semana } = useSemana();
  const { decir } = useAcciones();
  const { color } = useTema();
  const { bottom } = useSafeAreaInsets();
  const [id, setId] = useState(pedido);
  const [error, setError] = useState<string | null>(null);
  const { editar, quitar } = useCambiarHuerto((m) => { setError(m); decir(m); });
  const [fecha, setFecha] = useState<string | null>(null);
  const [eligiendo, setEligiendo] = useState(false);
  const [seguro, setSeguro] = useState(false);

  const arbol = data?.arboles.find((a) => a.id === id);
  if (!data || !arbol) return null;
  // Los otros del mismo tipo en el mismo huerto, para pasar de uno a otro sin salir.
  const hermanos = data.arboles.filter((a) => a.especie === arbol.especie && a.huertoId === arbol.huertoId);
  const huerto = data.huertos.find((h) => h.id === arbol.huertoId);
  const nombre = semana?.arboles.find((g) => g.especie === arbol.especie)?.especieNombre ?? arbol.especie;
  const varios = arbol.cantidad > 1;
  const cambiarA = (otro: string) => { setId(otro); setEligiendo(false); setSeguro(false); setFecha(null); setError(null); };

  const cabecera = (
    <View className="gap-5">
      <View className="items-center gap-2">
        <FotoFruta especie={arbol.especie} lado={132} />
        <Text variant="titulo" className="mt-1 text-center">{varios ? `${arbol.cantidad} ${plural(nombre.toLocaleLowerCase("es-CL"))}` : nombre}</Text>
        {huerto ? <Text className="text-center">{huerto.nombre}</Text> : null}
      </View>
      <View className="bg-stage flex-row rounded-full p-1" role="tablist">
        {([["ficha", "Cómo cuidarlo"], ["mio", varios ? "Mis árboles" : "Mi árbol"]] as const).map(([v, texto]) => (
          <Pressable key={v} role="tab" aria-selected={vista === v} onPress={() => setVista(v)} className={cn("min-h-12 flex-1 items-center justify-center rounded-full px-3", vista === v && "bg-primary")}>
            <Text className={cn("font-titulo text-center", vista === v && "text-primary-foreground")}>{texto}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );

  return (
    <View className="bg-background flex-1">
      {vista === "ficha" ? <Ficha especie={arbol.especie} huerto={arbol.huertoId} edadN={arbol.edadN} cabecera={cabecera} /> : (
      <ScrollView contentContainerClassName="gap-7 px-5 pt-8" contentContainerStyle={{ paddingBottom: bottom + 32 }}>
        {cabecera}

        {hermanos.length > 1 ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-5" contentContainerClassName="gap-2.5 px-5">
            {hermanos.map((h, i) => (
              <Pressable key={h.id} role="radio" aria-checked={h.id === id} aria-label={`${nombre} número ${i + 1}`} onPress={() => cambiarA(h.id)} className={cn("h-14 min-w-14 items-center justify-center rounded-full px-3 active:scale-95", h.id === id ? "bg-foreground" : "bg-stage")}>
                <Text className={cn("font-fuerte text-[20px]", h.id === id && "text-background")}>{i + 1}</Text>
              </Pressable>
            ))}
          </ScrollView>
        ) : null}

        {error ? <Text className="text-destructive text-center" role="alert">{error}</Text> : null}

        <View className="bg-stage gap-5 rounded-[32px] p-5">
          <View className="flex-row items-center gap-4">
            <CalendarDays size={34} color={color.primary} strokeWidth={2.2} />
            <View className="flex-1">
              <Text variant="apoyo">{varios ? "Los plantaste" : "Lo plantaste"}</Text>
              {arbol.plantado ? (
                <>
                  <Text variant="seccion">{haceCuanto(arbol.plantado, hoyEnChile())}</Text>
                  <Text>{fechaLarga(arbol.plantado)}</Text>
                </>
              ) : <Text variant="seccion">No me has dicho cuándo</Text>}
            </View>
          </View>
          {eligiendo ? (
            <View className="gap-5">
              <ElegirFecha valor={arbol.plantado} alElegir={setFecha} />
              <Button disabled={!fecha} onPress={() => { setError(null); editar.mutate({ id, cambio: { plantado: fecha } }); setEligiendo(false); }}><Text>{fecha ? `Guardar ${fechaLarga(fecha)}` : "Guardar"}</Text></Button>
              {arbol.plantado ? <Button variant="ghost" onPress={() => { editar.mutate({ id, cambio: { plantado: null } }); setEligiendo(false); }}><Text>Borrar la fecha</Text></Button> : null}
            </View>
          ) : (
            <Button variant={arbol.plantado ? "outline" : "default"} onPress={() => { setFecha(null); setEligiendo(true); }}><Text>{arbol.plantado ? "Cambiar la fecha" : "Poner la fecha"}</Text></Button>
          )}
        </View>

        <Tamanos elegido={arbol.edadN} alElegir={(edadN) => { setError(null); editar.mutate({ id, cambio: { edadN } }); }} />

        <View className="gap-3">
          {huerto?.anillo && arbol.pos ? (
            <Button variant="secondary" onPress={() => router.dismissTo(`/mapa?huerto=${huerto.id}&mover=1&nuevo=${arbol.id}`)}><Plano size={22} color={color["secondary-foreground"]} strokeWidth={2.5} /><Text>Moverlo en el mapa</Text></Button>
          ) : null}
          {seguro ? (
            <View className="border-destructive gap-3 rounded-3xl border-2 p-5">
              <Text variant="fila">{varios ? `¿Quitar los ${arbol.cantidad}?` : "¿Quitar este árbol?"}</Text>
              <Text>Se borra con todo lo que anotaste de él. No se puede deshacer, y su tipo sigue contando en tu plan.</Text>
              <View className="flex-row gap-3">
                <Button variant="outline" className="flex-1" onPress={() => setSeguro(false)}><Text>No</Text></Button>
                <Button className="bg-destructive flex-1" onPress={() => { router.back(); void quitar.mutateAsync(id).then(() => decir(varios ? "Listo, los quitaste." : `Quitaste tu ${nombre.toLocaleLowerCase("es-CL")}.`), () => {}); }}><Text className="text-background">Sí, quitar</Text></Button>
              </View>
            </View>
          ) : (
            <Button variant="ghost" onPress={() => setSeguro(true)}><Trash size={21} color={color.destructive} strokeWidth={2.4} /><Text className="text-destructive">{varios ? "Quitar estos árboles" : "Quitar este árbol"}</Text></Button>
          )}
        </View>
      </ScrollView>
      )}
      {Platform.OS === "ios" ? null : (
        <Pressable role="button" aria-label="Cerrar" onPress={() => router.back()} className="bg-stage absolute top-4 right-4 h-12 w-12 items-center justify-center rounded-full active:scale-95">
          <X size={24} color={color.foreground} strokeWidth={2.6} />
        </Pressable>
      )}
    </View>
  );
}
