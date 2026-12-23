import { execFileSync } from "node:child_process";
import { statSync } from "node:fs";
import path from "node:path";

/**
 * When each content file was first added and last changed, in seconds.
 * Files that aren't committed yet count as added just now.
 */
export function readGitDates(root) {
  const added = new Map();
  const changed = new Map();
  const dirty = new Set();

  try {
    const git = (...args) =>
      execFileSync("git", ["-c", "core.quotepath=off", ...args], {
        cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024, stdio: ["ignore", "pipe", "ignore"],
      });

    // Newest first, so the last date seen for a file is when it was added.
    let time = 0;
    for (const line of git("log", "--format=@%ct", "--name-only", "--relative", "--", ".").split("\n")) {
      if (/^@\d+$/.test(line)) time = Number(line.slice(1));
      else if (line) {
        if (!changed.has(line)) changed.set(line, time);
        added.set(line, time);
      }
    }
    const pending = git("ls-files", "--modified", "--others", "--exclude-standard", "--", ".")
      + git("diff", "--cached", "--name-only", "--relative", "--", ".");
    for (const line of pending.split("\n")) if (line) dirty.add(line);
  } catch {
    // Not a git checkout: fall back to file times.
  }

  return {
    added: (file) => added.get(file) ?? Infinity,
    changed(file) {
      if (changed.has(file) && !dirty.has(file)) return new Date(changed.get(file) * 1000);
      try {
        return statSync(path.join(root, file)).mtime;
      } catch {
        return new Date();
      }
    },
  };
}
