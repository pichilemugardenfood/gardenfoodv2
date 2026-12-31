import { router, useNavigation } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useCallback, useEffect, useState } from "react";
import { AppState, KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Hortelano } from "@/arte/Hortelano";
import { Check, Eye, EyeOff } from "@/componentes/iconos";
import { ListaComunas } from "@/componentes/ListaComunas";
import { Button } from "@/componentes/ui/button";
import { cn } from "@/componentes/ui/cn";
import { Input } from "@/componentes/ui/input";
import { Text } from "@/componentes/ui/text";
import { Volver } from "@/componentes/Volver";
import { crearCuenta, reenviarCorreo, yaConfirmo } from "@/servicios/sesion";
import { useTema } from "@/tema";

type Paso = "nombre" | "comuna" | "cuenta" | "correo" | "ya-existe";
const PASOS: Paso[] = ["nombre", "comuna", "cuenta"];
const ESPERA_S = 60;
const legal = (r: string) => void WebBrowser.openBrowserAsync(`https://www.agrofrutal.cl/legal/${r}`);

/** Crear la cuenta, una pregunta por pantalla. */
export default function Crear() {
  const nav = useNavigation();
  const { top, bottom } = useSafeAreaInsets();
  const { color } = useTema();
  const [paso, setPaso] = useState<Paso>("nombre");
  const [nombre, setNombre] = useState("");
  const [comuna, setComuna] = useState<string | null>(null);
  const [correo, setCorreo] = useState("");
  const [clave, setClave] = useState("");
  const [visible, setVisible] = useState(false);
  const [acepta, setAcepta] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const [fallo, setFallo] = useState<string | null>(null);

  const i = PASOS.indexOf(paso);
  const atras = i > 0 ? () => { setFallo(null); setPaso(PASOS[i - 1]); } : null;
  // Deslizar para volver cerraría todo el registro: solo se permite en el primero.
  useEffect(() => nav.setOptions({ gestureEnabled: i <= 0 }), [nav, i]);

  const crear = async () => {
    if (!correo.includes("@")) return setFallo("Escribe tu correo.");
    if (clave.length < 8) return setFallo("La contraseña necesita al menos 8 letras o números.");
    if (!acepta) return setFallo("Marca la casilla para seguir.");
    setOcupado(true);
    setFallo(null);
    const r = await crearCuenta({ nombre, comuna: comuna!, correo, clave });
    setOcupado(false);
    if (r.estado === "error") return setFallo(r.mensaje);
    if (r.estado === "revisa-correo") setPaso("correo");
    if (r.estado === "ya-existe") setPaso("ya-existe");
  };

  if (paso === "correo") return <RevisaTuCorreo correo={correo} clave={clave} alCambiar={() => setPaso("cuenta")} />;
  if (paso === "ya-existe")
    return (
      <View className="bg-background flex-1 items-center justify-center gap-2 px-6">
        <Hortelano animo="feliz" ancho={170} />
        <Text variant="titulo" className="mt-3 text-center">¡Ya nos conocemos!</Text>
        <Text className="text-center">{correo.trim()} ya tiene una cuenta. Entra con tu contraseña.</Text>
        <Button className="mt-5 self-stretch" onPress={() => router.replace({ pathname: "/entrar", params: { correo: correo.trim() } })}><Text>Entrar</Text></Button>
        <Button variant="ghost" size="sm" onPress={() => { setCorreo(""); setPaso("cuenta"); }}><Text>Usar otro correo</Text></Button>
      </View>
    );

  return (
    <KeyboardAvoidingView className="bg-background flex-1" behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ paddingTop: top + 6 }}>
      <View className="flex-row items-center gap-2 px-5">
        <Volver atras={atras} cerrar={() => router.back()} />
        <View className="mr-11 flex-1 flex-row gap-2" role="progressbar" aria-valuemin={1} aria-valuemax={3} aria-valuenow={i + 1} aria-label={`Paso ${i + 1} de 3`}>
          {PASOS.map((p, n) => <View key={p} className={cn("h-2.5 flex-1 rounded-full", n <= i ? "bg-primary" : "bg-stage")} />)}
        </View>
      </View>

      {paso === "nombre" ? (
        <ScrollView contentContainerClassName="grow gap-5 px-5 pt-6" keyboardShouldPersistTaps="handled">
          <View className="items-center"><Hortelano animo="ganas" ancho={150} /></View>
          <Text variant="titulo" className="text-center">¡Hola! ¿Cómo te llamas?</Text>
          <Input value={nombre} onChangeText={setNombre} aria-label="Tu nombre" placeholder="Tu nombre" autoComplete="name" textContentType="name" autoFocus returnKeyType="next" className="text-center text-[22px]" onSubmitEditing={() => nombre.trim() && setPaso("comuna")} />
          <Button disabled={!nombre.trim()} onPress={() => setPaso("comuna")}><Text>Seguir</Text></Button>
        </ScrollView>
      ) : null}

      {paso === "comuna" ? (
        <View className="flex-1 gap-4 px-5 pt-5">
          <View>
            <Text variant="titulo">¿Dónde está tu huerto?</Text>
            <Text>Así sé cuánta agua piden tus árboles y si viene una helada.</Text>
          </View>
          <ListaComunas elegida={comuna} alElegir={(c) => { setComuna(c); setPaso("cuenta"); }} />
        </View>
      ) : null}

      {paso === "cuenta" ? (
        <ScrollView contentContainerClassName="gap-4 px-5 pt-5" contentContainerStyle={{ paddingBottom: bottom + 24 }} keyboardShouldPersistTaps="handled">
          <View>
            <Text variant="titulo">Guardemos tu huerto</Text>
            <Text>Con tu correo y una contraseña entras desde cualquier teléfono.</Text>
          </View>
          <View className="gap-1.5">
            <Text className="font-titulo">Correo</Text>
            <Input value={correo} onChangeText={setCorreo} aria-label="Correo" inputMode="email" autoCapitalize="none" autoComplete="email" textContentType="username" />
          </View>
          <View className="gap-1.5">
            <Text className="font-titulo">Contraseña</Text>
            <View>
              <Input value={clave} onChangeText={setClave} aria-label="Contraseña" secureTextEntry={!visible} autoCapitalize="none" autoComplete="new-password" textContentType="newPassword" className="pr-16" />
              <Pressable role="button" aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"} onPress={() => setVisible(!visible)} className="absolute top-0 right-1 h-14 w-14 items-center justify-center">
                {visible ? <EyeOff size={24} color={color["muted-foreground"]} /> : <Eye size={24} color={color["muted-foreground"]} />}
              </Pressable>
            </View>
            <Text variant="apoyo">Al menos 8 letras o números.</Text>
          </View>
          <Pressable role="checkbox" aria-checked={acepta} onPress={() => { setAcepta(!acepta); setFallo(null); }} className="min-h-14 flex-row items-start gap-3 py-1">
            <View className={cn("mt-0.5 h-8 w-8 items-center justify-center rounded-xl border-[2.5px]", acepta ? "border-primary bg-primary" : "border-input")}>
              {acepta ? <Check size={18} color={color["primary-foreground"]} strokeWidth={3.5} /> : null}
            </View>
            <Text className="flex-1 text-[15px] leading-[22px]">Declaro tener al menos 14 años. Si tengo entre 14 y 16, cuento con la autorización de mis representantes legales.</Text>
          </Pressable>
          {fallo ? <Text className="text-destructive" role="alert">{fallo}</Text> : null}
          <Button disabled={ocupado} onPress={() => void crear()}><Text>{ocupado ? "Creando tu huerto…" : "Crear mi huerto"}</Text></Button>
          <Text variant="apoyo" className="text-center">Al crear tu cuenta aceptas los términos y la privacidad.</Text>
          <View className="flex-row justify-center gap-2">
            <Button variant="ghost" size="sm" onPress={() => legal("terminos")}><Text className="underline">Leer términos</Text></Button>
            <Button variant="ghost" size="sm" onPress={() => legal("privacidad")}><Text className="underline">Privacidad</Text></Button>
          </View>
        </ScrollView>
      ) : null}
    </KeyboardAvoidingView>
  );
}

function RevisaTuCorreo({ correo, clave, alCambiar }: { correo: string; clave: string; alCambiar: () => void }) {
  const { top, bottom } = useSafeAreaInsets();
  const [aviso, setAviso] = useState<string | null>(null);
  const [mirando, setMirando] = useState(false);
  const [espera, setEspera] = useState(ESPERA_S);

  useEffect(() => {
    if (espera <= 0) return;
    const t = setTimeout(() => setEspera((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [espera]);

  // Al volver del correo se prueba solo: si ya confirmó, entra sin tocar nada.
  const probar = useCallback(async (avisar: boolean) => {
    if (avisar) setMirando(true);
    const listo = await yaConfirmo(correo, clave);
    if (avisar) setMirando(false);
    if (!listo && avisar) setAviso("Todavía no. Abre el correo y toca el botón que viene adentro.");
  }, [correo, clave]);
  useEffect(() => {
    const s = AppState.addEventListener("change", (e) => { if (e === "active") void probar(false); });
    return () => s.remove();
  }, [probar]);

  const reenviar = async () => {
    setEspera(ESPERA_S);
    setAviso((await reenviarCorreo(correo)) ?? "Listo, te mandamos otro.");
  };

  return (
    <ScrollView className="bg-background" contentContainerClassName="grow items-center justify-center gap-2 px-6" contentContainerStyle={{ paddingTop: top + 24, paddingBottom: bottom + 24 }}>
      <Hortelano animo="feliz" ancho={180} />
      <Text variant="titulo" className="mt-3 text-center">Te mandamos un correo</Text>
      <Text className="text-center">Ábrelo y toca el botón. Llega a {correo.trim()}. Si no lo ves, mira en spam.</Text>
      {aviso ? <Text className="font-titulo mt-2 text-center" role="status">{aviso}</Text> : null}
      <Button className="mt-5 self-stretch" disabled={mirando} onPress={() => void probar(true)}><Text>{mirando ? "Mirando…" : "Ya lo abrí"}</Text></Button>
      <Button variant="ghost" size="sm" disabled={espera > 0} onPress={() => void reenviar()}><Text>{espera > 0 ? `Mandar el correo de nuevo (${espera} s)` : "Mandar el correo de nuevo"}</Text></Button>
      <Button variant="ghost" size="sm" onPress={alCambiar}><Text>Me equivoqué de correo</Text></Button>
    </ScrollView>
  );
}
