// Reads the settings at the top of an MD file.
//
// Deliberately forgiving: it accepts any "key: value" line, so a colon in a
// title, a missing closing "---", capital letters or curly quotes never break
// a page.

const PAGE_SETTINGS = [
  "title", "menu", "description", "style", "image", "date", "order", "hidden",
];

const SETTING_LINE = /^([A-Za-z][A-Za-z0-9 _-]*?)\s*:(?!\/\/)\s*(.*)$/;

export function parseFrontmatter(raw) {
  const text = String(raw).replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  const lines = text.split("\n");
  const warnings = [];

  let start = 0;
  while (start < lines.length && lines[start].trim() === "") start++;

  if (isFence(lines[start])) {
    let end = start + 1;
    while (end < lines.length && !isFence(lines[end])) end++;

    if (end < lines.length) {
      const { data, ignored } = readSettings(lines.slice(start + 1, end));
      // Two "---" lines with no settings between them are ordinary dividers.
      if (Object.keys(data).length === 0 && ignored.length > 0) {
        return { data: {}, body: lines.slice(start + 1).join("\n"), warnings };
      }
      for (const line of ignored) {
        warnings.push(`The settings at the top have a line I can't read: "${line.trim()}". Write settings as "name: value".`);
      }
      return { data, body: lines.slice(end + 1).join("\n"), warnings };
    }

    // No closing "---": take the setting lines and treat the rest as content.
    end = start + 1;
    while (end < lines.length && SETTING_LINE.test(lines[end])) end++;
    if (end === start + 1) return { data: {}, body: lines.slice(end).join("\n"), warnings };
    warnings.push('The settings at the top are missing their closing "---" line. Add a line with just --- after the last setting.');
    return {
      data: readSettings(lines.slice(start + 1, end)).data,
      body: lines.slice(end).join("\n"),
      warnings,
    };
  }

  // Settings written without any "---" at all.
  let end = start;
  while (end < lines.length && isPageSetting(lines[end])) end++;
  if (end > start) {
    return {
      data: readSettings(lines.slice(start, end)).data,
      body: lines.slice(end).join("\n"),
      warnings,
    };
  }

  return { data: {}, body: text, warnings };
}

function isFence(line) {
  return line !== undefined && /^(-{3,}|—|—-)\s*$/.test(line);
}

function isPageSetting(line) {
  const match = SETTING_LINE.exec(line);
  return Boolean(match) && PAGE_SETTINGS.includes(toKey(match[1]));
}

function toKey(name) {
  return name.trim().toLowerCase().replace(/[ -]+/g, "_");
}

function readSettings(lines) {
  const data = {};
  const ignored = [];
  let key = null;

  for (const line of lines) {
    if (line.trim() === "" || /^\s*#/.test(line)) continue;

    const indented = /^\s+\S/.test(line);
    const setting = indented ? null : SETTING_LINE.exec(line);
    const listItem = /^\s*-\s+(.*)$/.exec(line);

    if (setting) {
      key = toKey(setting[1]);
      const value = (setting[2] ?? "").trim();
      data[key] = /^[>|][+-]?$/.test(value) ? "" : cleanValue(value);
    } else if (listItem && key && (data[key] === "" || Array.isArray(data[key]))) {
      data[key] = [...(data[key] || []), cleanValue(listItem[1].trim())];
    } else if (indented && key && typeof data[key] === "string") {
      data[key] = `${data[key]} ${line.trim()}`.trim();
    } else {
      ignored.push(line);
    }
  }
  return { data, ignored };
}

function cleanValue(value) {
  const quoted = /^(["'“‘])(.*)(["'”’])$/.exec(value);
  return quoted ? quoted[2] : value;
}

export function isYes(value) {
  return /^(yes|y|true|ya|1|on)$/i.test(String(value ?? "").trim());
}
