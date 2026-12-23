import { llmsTxt } from "../../lib/feeds.js";

export const data = { permalink: "/llms.txt" };
export const render = ({ model }) => llmsTxt(model);
