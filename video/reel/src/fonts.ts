import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

// The exact font files the website ships (public/fonts)
const defs = [
  { family: "RS Display", url: "fonts/zain-ar-800.woff2", weight: "800" },
  { family: "RS Text", url: "fonts/plex-ar-400.woff2", weight: "400" },
  { family: "RS Text", url: "fonts/plex-ar-600.woff2", weight: "600" },
  { family: "RS Condensed", url: "fonts/barlow-lat-600.woff2", weight: "600" },
];
export const fontsReady = Promise.all(
  defs.map((d) => loadFont({ family: d.family, url: staticFile(d.url), weight: d.weight, format: "woff2" })),
);
