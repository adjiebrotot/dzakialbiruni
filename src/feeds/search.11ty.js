import { searchIndex } from "../../lib/feeds.js";

export const data = { permalink: "/search.json" };
export const render = ({ model }) => JSON.stringify(searchIndex(model));
