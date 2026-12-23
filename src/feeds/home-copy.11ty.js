import { homeMarkdown } from "../../lib/feeds.js";

export const data = { permalink: "/index.md" };
export const render = ({ model }) => homeMarkdown(model);
