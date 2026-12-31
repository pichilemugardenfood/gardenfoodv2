import { router, useLocalSearchParams } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { Eye, EyeOff } from "@/componentes/iconos";
import { useRef, useState, type ComponentRef } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View, type TextInput } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Hortelano } from "@/arte/Hortelano";
import { Paisaje } from "@/arte/Paisaje";
import { Button } from "@/componentes/ui/button";
import { Input } from "@/componentes/ui/input";
import { Text } from "@/componentes/ui/text";
import { entrar, useSesion } from "@/servicios/sesion";
import { HAY_CUENTAS } from "@/servicios/supabase";
import { useTema } from "@/tema";

const abrirWeb = (ruta: string) => void WebBrowser.openBrowserAsync(`https://www.agrofrutal.cl${ruta}`);

export default function Entrar() {
  const { verEjemplo } = useSesion();
  const { color } = useTema();
  const { top, bottom } = useSafeAreaInsets();
  // Desde el registro se llega con el correo que ya tenía cuenta.
  const { correo: deRegistro } = useLocalSearchParams<{ correo?: string }>();
  const [conCuenta, setConCuenta] = useState(Boolean(deRegistro));
  const [correo, setCorreo] = useState(deRegistro ?? "");
  const [clave, setClave] = useState("");
  const [visible, setVisible] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [fallo, setFallo] = useState<string | null>(null);
  const campoClave = useRef<ComponentRef<typeof TextInput>>(null);

  const enviar = async () => {
    if (!correo.includes("@") || !clave) return setFallo("Escribe tu correo y tu contraseña.");
    if (!HAY_CUENTAS) return setFallo("Esta versión de prueba aún no está conectada. Mira el huerto de ejemplo.");
    setEnviando(true);
    setFallo(null);
    setFallo(await entrar(correo, clave));
    setEnviando(false);
  };

  return (
    <KeyboardAvoidingView className="bg-background flex-1" behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerClassName="grow" keyboardShouldPersistTaps="handled" bounces={false}>
        <View className={conCuenta ? "justify-end" : "grow justify-end"} style={{ paddingTop: top + (conCuenta ? 12 : 28) }}>
          <Paisaje cielo="despejado" alCerro={conCuenta ? 24 : 78} />
          <View className={conCuenta ? "items-center pb-3" : "grow items-center justify-between pb-10"}>
            {conCuenta ? null : (
              <View className="items-center px-6">
                <Text className="font-fuerte text-center text-[46px] leading-[50px]">AgroFrutal</Text>
                <Text className="font-medio">by GardenFood</Text>
              </View>
            )}
            <Hortelano animo="feliz" ancho={conCuenta ? 132 : 268} />
          </View>
        </View>

        <View className="gap-3 px-5 pt-6" style={{ paddingBottom: bottom + 20 }}>
          {conCuenta ? (
            <>
              <Text variant="titulo" className="mb-1">Entra a tu huerto</Text>
              <View className="gap-1.5">
                <Text className="font-titulo">Correo</Text>
                <Input value={correo} onChangeText={setCorreo} aria-label="Correo" inputMode="email" autoCapitalize="none" autoComplete="email" textContentType="username" returnKeyType="next" onSubmitEditing={() => campoClave.current?.focus()} />
              </View>
              <View className="gap-1.5">
                <Text className="font-titulo">Contraseña</Text>
                <View>
                  <Input ref={campoClave} value={clave} onChangeText={setClave} aria-label="Contraseña" secureTextEntry={!visible} autoCapitalize="none" autoComplete="current-password" textContentType="password" returnKeyType="go" onSubmitEditing={() => void enviar()} className="pr-16" />
                  <Pressable role="button" aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"} onPress={() => setVisible(!visible)} className="absolute top-0 right-1 h-14 w-14 items-center justify-center">
                    {visible ? <EyeOff size={24} color={color["muted-foreground"]} /> : <Eye size={24} color={color["muted-foreground"]} />}
                  </Pressable>
                </View>
              </View>
              {fallo ? <Text className="text-destructive" role="alert">{fallo}</Text> : null}
              <Button className="mt-2" disabled={enviando} onPress={() => void enviar()}>
                <Text>{enviando ? "Entrando…" : "Entrar"}</Text>
              </Button>
              <Button variant="ghost" size="sm" onPress={() => abrirWeb("/recuperar")}>
                <Text>Olvidé mi contraseña</Text>
              </Button>
              <Button variant="ghost" size="sm" onPress={() => { setConCuenta(false); setFallo(null); }}>
                <Text>Volver</Text>
              </Button>
            </>
          ) : (
            <>
              <Text variant="tarjeta" className="text-center">Te digo qué hacer hoy con tus árboles</Text>
              <Text className="mb-3 text-center">Cuándo regar, qué darles y qué mirar, según tu comuna.</Text>
              <Button onPress={() => router.push("/crear")}>
                <Text>Crear mi huerto</Text>
              </Button>
              <Button variant="secondary" onPress={() => setConCuenta(true)}>
                <Text>Ya tengo cuenta</Text>
              </Button>
              <Button variant="ghost" size="sm" onPress={verEjemplo}>
                <Text>Ver un huerto de ejemplo</Text>
              </Button>
            </>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
