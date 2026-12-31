import { isRunningInExpoGo } from "expo";
import "expo-router/entry";
import { Platform } from "react-native";

// Va aquí y no en una pantalla: el teléfono la corre con la app cerrada, sin
// dibujar nada. Expo Go no la permite.
if (Platform.OS !== "web" && !isRunningInExpoGo()) require("./src/servicios/avisos-fondo");
