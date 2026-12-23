// Splits a page into items: every "##" heading starts a new one.

const FIELDS = ["at", "where", "when", "type", "tags", "link", "image", "cover"];
const FIELD_LINE = /^\s*(?:[-*]\s+)?\**([A-Za-z]+)\**\s*:\**\s*(.*?)\s*$/;

export function splitItems(text) {
  const intro = [];
  const items = [];
  let fence = null;

  for (const line of text.split("\n")) {
    const code = /^ {0,3}(`{3,}|~{3,})/.exec(line);
    if (code) {
      if (!fence) fence = code[1][0];
      else if (code[1][0] === fence) fence = null;
    }
    const heading = !fence && /^ {0,3}##[ \t]+(.+?)[ \t]*#*$/.exec(line);
    if (heading) items.push({ title: heading[1], lines: [] });
    else (items.length ? items[items.length - 1].lines : intro).push(line);
  }

  return {
    intro: intro.join("\n").trim(),
    items: items.map(({ title, lines }) => ({ title, ...readItem(lines) })),
  };
}

function readItem(lines) {
  const fields = {};
  let at = 0;
  for (; at < lines.length; at++) {
    if (lines[at].trim() === "") continue;
    const match = FIELD_LINE.exec(lines[at]);
    const key = match?.[1].toLowerCase();
    if (!match || !FIELDS.includes(key) || key in fields) break;
    fields[key] = match[2];
  }
  const tags = (fields.tags ?? "").split(",").map((tag) => tag.trim()).filter(Boolean);
  return { ...fields, tags, body: lines.slice(at).join("\n").trim() };
}

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const INDONESIAN = { mei: 4, agu: 7, ags: 7, okt: 9, des: 11 };

/** "Jun 2023 – present" → { start: "2023-06", end: null, ongoing: true, range: true } */
export function readPeriod(text) {
  const parts = String(text ?? "").split(/\s*(?:–|—|→|\bto\b|\s-\s|(?<=\d)-(?=\d{4}))\s*/i).filter(Boolean);
  const ongoing = parts.length > 1 && /present|now|current|today|sekarang/i.test(parts[1]);
  return {
    start: readMonth(parts[0]),
    end: ongoing ? null : readMonth(parts[1]),
    ongoing,
    range: parts.length > 1,
  };
}

function readMonth(text) {
  const year = /\b(19|20)\d{2}\b/.exec(text ?? "")?.[0];
  if (!year) return null;
  const word = /[a-z]{3,}/i.exec(text)?.[0].slice(0, 3).toLowerCase();
  const month = MONTHS.indexOf(word) >= 0 ? MONTHS.indexOf(word) : INDONESIAN[word];
  return month === undefined ? year : `${year}-${String(month + 1).padStart(2, "0")}`;
}
