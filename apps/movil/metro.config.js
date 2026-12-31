const path = require("node:path");
const { getDefaultConfig } = require("expo/metro-config");
const { withUniwindConfig } = require("uniwind/metro");

const config = getDefaultConfig(__dirname);
// Yema es la misma en la web y en la app: el orden de los pasos y los dibujos
// se leen de la web en vez de copiarse. Son archivos sin dependencias.
config.watchFolders = [...(config.watchFolders ?? []), path.resolve(__dirname, "../../lib/aprende"), path.resolve(__dirname, "../../components/aprende")];

module.exports = withUniwindConfig(config, {
  cssEntryFile: "./src/global.css",
  dtsFile: "./src/uniwind-types.d.ts",
});
