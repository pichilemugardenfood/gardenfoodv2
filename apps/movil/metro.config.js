const path = require("node:path");
const { getDefaultConfig } = require("expo/metro-config");
const { withUniwindConfig } = require("uniwind/metro");

const config = getDefaultConfig(__dirname);
// Lo que debe ser igual en la web y en la app se lee de la web en vez de
// copiarse: los pasos y dibujos de Yema y la geometría del mapa. Son archivos
// sin dependencias.
config.watchFolders = [...(config.watchFolders ?? []), ...["lib/movil", "lib/aprende", "components/aprende"].map((c) => path.resolve(__dirname, "../..", c))];

module.exports = withUniwindConfig(config, {
  cssEntryFile: "./src/global.css",
  dtsFile: "./src/uniwind-types.d.ts",
});
