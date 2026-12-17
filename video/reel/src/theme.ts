// Design tokens taken from the RESHAPE Dhahran website (src/styles/globals.css)
export const C = {
  deep: "#111113",
  coal: "#202124",
  ink: "#1d1d1f",
  paper: "#f7f0e9",
  stone: "#d8c6bb",
  orange: "#ec572e",
  steel: "#e8822e",
  red: "#E61B2A",
  mute: "#b4ada6",
};
export const FONT = {
  display: "'RS Display', 'RS Text', sans-serif", // Zain 800 (Arabic headlines)
  text: "'RS Text', sans-serif", // IBM Plex Sans Arabic
  latin: "'RS Condensed', sans-serif", // Barlow Semi Condensed 600
};
export const FPS = 30;
export const W = 1080;
export const H = 1920;
// Instagram Reels safe area (UI overlays cover the top, bottom and right edge)
export const SAFE = { top: 250, bottom: 430, side: 90 };
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
