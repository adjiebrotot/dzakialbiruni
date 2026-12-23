import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../../src/styles/tokens.css", import.meta.url), "utf8");
const tokens = new Map([...css.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map(([, name, value]) => [name, value.trim()]));

export function colour(name) {
  const value = tokens.get(name);
  const reference = /^var\((--[\w-]+)\)$/.exec(value ?? "");
  return reference ? colour(reference[1]) : value;
}

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a, b) {
  const [light, dark] = [luminance(colour(a)), luminance(colour(b))].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

/** Every text and background pair the styles use. */
export const PAIRS = [
  ["--color-text", "--color-page"],
  ["--color-text", "--color-sidebar"],
  ["--color-text", "--color-surface"],
  ["--color-text", "--color-surface-strong"],
  ["--color-text", "--color-on-strong-accent"],
  ["--color-text-muted", "--color-page"],
  ["--color-text-muted", "--color-sidebar"],
  ["--color-text-muted", "--color-surface"],
  ["--color-accent", "--color-page"],
  ["--color-accent", "--color-surface"],
  ["--color-accent", "--color-surface-strong"],
  ["--color-accent-soft", "--color-page"],
  ["--color-accent-soft", "--color-sidebar"],
  ["--color-accent-soft", "--color-surface"],
  ["--color-on-strong", "--color-strong"],
  ["--color-on-strong", "--color-strong-hover"],
  ["--color-on-strong-accent", "--color-strong"],
  ["--white", "--blue-800"],
  ["--white", "--blue-600"],
  ["--white", "--blue-950"],
  ["--blue-950", "--blue-100"],
  ["--blue-950", "--blue-200"],
  ["--blue-950", "--blue-300"],
];
