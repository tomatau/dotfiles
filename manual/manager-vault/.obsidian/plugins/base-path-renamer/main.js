// Base Path Renamer
//
// Keeps baked vault paths in .base files correct across renames and moves.
// Listens for rename events and rewrites path prefixes in filter and formula
// strings. It rewrites double-quoted paths only; unquoted scalars such as
// columnOrders pinned-path entries are left alone.

// === pure logic (no Obsidian dependencies; exercised by test.js) ===
// Rewrites double-quoted strings that are, or start with, oldPath as a whole
// segment prefix (so moving "a/b" rewrites "a/b/c" but leaves "a/bc").
// Returns the new content; callers detect a change by comparison.
function rewriteContent(content, oldPath, newPath) {
  if (!oldPath || !newPath || oldPath === newPath) return content;
  return content.replace(/"([^"]*)"/g, (match, inner) =>
    inner === oldPath || inner.startsWith(oldPath + '/')
      ? '"' + newPath + inner.slice(oldPath.length) + '"'
      : match,
  );
}
// === end pure logic ===

const { Plugin, Notice } = require('obsidian');

class BasePathRenamer extends Plugin {
  onload() {
    this.registerEvent(
      this.app.vault.on('rename', (file, oldPath) => {
        this.handleRename(file, oldPath).catch((err) =>
          console.error('Base Path Renamer:', err),
        );
      }),
    );
  }

  async handleRename(file, oldPath) {
    const newPath = file.path;
    if (!oldPath || oldPath === newPath) return;

    const bases = this.app.vault
      .getFiles()
      .filter((f) => f.extension === 'base');
    const failures = [];
    let updated = 0;
    for (const base of bases) {
      try {
        const content = await this.app.vault.read(base);
        const next = rewriteContent(content, oldPath, newPath);
        if (next !== content) {
          await this.app.vault.modify(base, next);
          updated += 1;
        }
      } catch (err) {
        failures.push(base.path);
        console.error(`Base Path Renamer: failed ${base.path}:`, err);
      }
    }
    if (updated > 0 || failures.length > 0) {
      new Notice(
        `Base Path Renamer: updated ${updated} base(s)` +
          (failures.length ? `, ${failures.length} failed` : '') +
          ` for "${oldPath}" -> "${newPath}"`,
      );
    }
  }
}

module.exports = BasePathRenamer;
