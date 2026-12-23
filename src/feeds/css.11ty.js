import { readFile } from "node:fs/promises";

// Joined in this order: colours and sizes first, then what uses them.
const FILES = ["tokens", "base", "layout", "components"];

export const data = { permalink: "/assets/site.css" };
export const render = async () => {
  const parts = FILES.map((name) => readFile(new URL(`../styles/${name}.css`, import.meta.url), "utf8"));
  return (await Promise.all(parts)).join("\n");
};
