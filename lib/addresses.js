// Turns file names into page addresses, and settles duplicates.

const RESERVED = new Set(["index", "404", "images", "assets"]);

export function slugify(text) {
  return String(text)
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " and ")
    .replace(/['’‘]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** "blog/My Post.md" → "blog/my-post" */
export function addressFromFile(file) {
  const parts = file.replace(/\.(md|markdown)$/i, "").split("/").map(slugify);
  return parts.map((part) => part || "page").join("/");
}

/** Gives a name that isn't in `taken` yet: "work", then "work-2", "work-3"… */
export function uniqueName(name, taken) {
  let candidate = name;
  for (let n = 2; taken.has(candidate); n++) candidate = `${name}-${n}`;
  taken.add(candidate);
  return candidate;
}

/**
 * files: [{ file: "My Projects.md", added: 1700000000 }]
 *
 * When two files want the same address, the one added to the repo first keeps
 * it, so links that were already shared keep working. If both were added
 * together, the file whose name already matches the address wins.
 */
export function assignAddresses(files) {
  const addresses = new Map();
  const warnings = [];
  const owners = new Map();

  const wanted = files.map((entry) => ({
    ...entry,
    address: addressFromFile(entry.file),
  }));

  wanted.sort((a, b) =>
    (a.added ?? Infinity) - (b.added ?? Infinity) ||
    matchesAddress(b) - matchesAddress(a) ||
    (a.file < b.file ? -1 : 1));

  // A file that is really called "my-page-2.md" goes before generated "-2" names.
  const requested = new Set(wanted.map((entry) => entry.address));

  for (const { file, address } of wanted) {
    const [first, ...rest] = address.split("/");
    const reserved = RESERVED.has(first);
    const numbered = (n) => (reserved ? [`${first}-${n}`, ...rest].join("/") : `${address}-${n}`);

    let final = address;
    for (let n = 2; owners.has(final) || (final === address ? reserved : requested.has(final)); n++) {
      final = numbered(n);
    }
    owners.set(final, file);
    addresses.set(file, final);

    if (reserved) {
      warnings.push({
        file,
        message: `The site needs the name "${first}" for itself, so this page is at /${final} instead. Rename the file to choose a different address.`,
      });
    } else if (final !== address) {
      warnings.push({
        file,
        message: `"${file}" and "${owners.get(address)}" both want the address /${address}. "${owners.get(address)}" keeps it, and "${file}" is at /${final}. Rename one of them if you want a different address.`,
      });
    }
  }

  return { addresses, warnings };
}

function matchesAddress({ file, address }) {
  return file.replace(/\.(md|markdown)$/i, "") === address ? 1 : 0;
}
