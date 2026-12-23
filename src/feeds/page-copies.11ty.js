import { pageMarkdown } from "../../lib/feeds.js";

export const data = {
  pagination: { data: "model.listed", size: 1, alias: "doc" },
  permalink: ({ doc }) => doc?.markdownUrl ?? false,
};
export const render = ({ model, doc }) => (doc ? pageMarkdown(model, doc) : "");
