// Review stills for the launch film: bundle once, render many frames.
// usage: node scripts/launch/stills.mjs <outDir> <scale> <t1> <t2> ...   (t in seconds)
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
import fs from "node:fs";

const [outDir, scaleS, ...ts] = process.argv.slice(2);
fs.mkdirSync(outDir, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), webpackOverride: (c) => c });
const browserExecutable = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const comp = await selectComposition({ serveUrl, id: process.env.COMP || "AssistantLaunch", inputProps: {}, browserExecutable });
for (const t of ts) {
  const frame = Math.min(comp.durationInFrames - 1, Math.round(parseFloat(t) * comp.fps));
  const out = path.join(outDir, `f_${t.replace(".", "_")}.png`);
  await renderStill({ composition: comp, serveUrl, output: out, frame, scale: parseFloat(scaleS), imageFormat: "png", browserExecutable, chromiumOptions: { gl: "swangle" } });
  console.log("wrote", out);
}
