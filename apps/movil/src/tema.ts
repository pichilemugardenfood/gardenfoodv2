import { useColorScheme } from "react-native";

/** Los tokens de global.css, para SVG e íconos. `pruebas/tema.test.ts` exige que coincidan. */
export const COLORES = {
  light: {
    background: "#ffffff", foreground: "#111111", stage: "#f5f5f5", "muted-foreground": "#5b5d5c",
    primary: "#0a7d3e", "primary-foreground": "#ffffff", secondary: "#e3f3e9", "secondary-foreground": "#075c2d",
    border: "#e5e5e5", input: "#8f8f91", destructive: "#c80005",
    agua: "#0f68a6", "agua-suave": "#dcedfb", abono: "#9a4a06", "abono-suave": "#fdead2",
    revisar: "#a31f52", "revisar-suave": "#fde2eb", propia: "#4f45a5", "propia-suave": "#e9e6fb",
    helada: "#0f4c81", "helada-suave": "#dbeafb", calor: "#97400a", "calor-suave": "#ffe8cf",
  },
  dark: {
    background: "#0b0b0c", foreground: "#f5f5f7", stage: "#1d1d1f", "muted-foreground": "#b0b1b5",
    primary: "#3ccf74", "primary-foreground": "#06140b", secondary: "#12301f", "secondary-foreground": "#9be8b9",
    border: "#2c2c2f", input: "#7c7c81", destructive: "#ff7b7e",
    agua: "#7cc4f5", "agua-suave": "#10283a", abono: "#f2ab63", "abono-suave": "#38240f",
    revisar: "#f78fb3", "revisar-suave": "#3a1524", propia: "#b3abf5", "propia-suave": "#221e40",
    helada: "#9dd0fb", "helada-suave": "#11293f", calor: "#f6b27a", "calor-suave": "#3a220e",
  },
} as const;

/** Paisaje de la portada. El cielo cambia con el clima; el cerro de adelante lleva texto blanco. */
export const PAISAJE = {
  light: { despejado: "#c4e6f7", nublado: "#d6e0e6", lluvia: "#bccdda", cerroAtras: "#b9cf7a", cerroMedio: "#5fa35f", cerro: "#0a7d3e", nube: "#ffffff", sol: "#f7d64a" },
  dark: { despejado: "#0f2230", nublado: "#1a2329", lluvia: "#14212b", cerroAtras: "#2b3d1f", cerroMedio: "#1b4a2b", cerro: "#08592d", nube: "#2c3a44", sol: "#e8dc4b" },
} as const;

/** El huerto dibujado: pasto afuera, tierra trabajada adentro y su cerco. */
export const DIBUJO = {
  light: { fuera: "#dbe8b4", pasto: "#a8cf74", surco: "#98c363", cerco: "#ffffff", sombra: "#5b7a34" },
  dark: { fuera: "#17221a", pasto: "#2d4a28", surco: "#274123", cerco: "#dbe9c8", sombra: "#0b120c" },
} as const;

export type NombreColor = keyof (typeof COLORES)["light"];

export function useTema() {
  const oscuro = useColorScheme() === "dark";
  const modo = oscuro ? "dark" : "light";
  return { oscuro, color: COLORES[modo] as Record<NombreColor, string>, paisaje: PAISAJE[modo] as Record<keyof (typeof PAISAJE)["light"], string>, dibujo: DIBUJO[modo] as Record<keyof (typeof DIBUJO)["light"], string> };
}
