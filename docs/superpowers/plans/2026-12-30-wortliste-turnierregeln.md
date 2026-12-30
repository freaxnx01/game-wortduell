# Plan: Wortliste nach den Turnierregeln

Spec: `docs/superpowers/specs/2026-12-30-wortliste-turnierregeln-design.md`

Do not change the word lists by hand and do not regenerate them. Do not touch `support.js`, `version.js`, `CHANGELOG.md` or `.github/`.

### Task 1: Test and data

- [ ] Create `tests/wordlist.test.cjs`:

```js
const test = require("node:test"), assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path");
const read = (f) => fs.readFileSync(path.join(__dirname, "..", f), "utf8").split("\n").filter(Boolean);

test("base list has the valid words and none of the invalid ones", () => {
  const basis = new Set(read("dict/basis.txt"));
  for (const w of ["ASPIRIN", "JEEP", "HINBEKOMMEN", "RAUFGEKOMMEN", "ANNA", "AIDS", "QI"]) assert.ok(basis.has(w), w);
  for (const w of ["BERLIN", "THOMAS", "BMW", "USA", "IKEA", "VIAGRA", "BOTOX", "FROM"]) assert.ok(!basis.has(w), w);
});

test("block list covers the large list and never overlaps the base list", () => {
  const basis = new Set(read("dict/basis.txt")), blocked = read("dict/gesperrt.txt");
  for (const w of ["DEUTSCHLAND", "VIAGRA", "BOTOX", "TEFLON", "DVD"]) assert.ok(blocked.includes(w), w);
  for (const w of ["ASPIRIN", "JEEP", "BOY"]) assert.ok(!blocked.includes(w), w);
  assert.deepEqual(blocked.filter((w) => basis.has(w)), []);
});

test("every entry is upper case, 2 to 15 letters", () => {
  for (const f of ["dict/basis.txt", "dict/gesperrt.txt"]) for (const w of read(f)) assert.match(w, /^[A-ZÄÖÜ]{2,15}$/);
});

test("the game skips blocked words of the large list", () => {
  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  assert.match(html, /fetch\('dict\/gesperrt\.txt'\)/);
  assert.match(html, /!this\.blocked\.has\(u\)/);
});
```

- [ ] Run `node --test tests/*.test.cjs` and see it fail.
- [ ] `git mv -f docs/superpowers/reference/2026-12-30-wortliste/basis.txt dict/basis.txt` and `git mv docs/superpowers/reference/2026-12-30-wortliste/gesperrt.txt dict/gesperrt.txt`.

### Task 2: Use the block list in `index.html`

- [ ] Add `blocked = new Set();` next to `dict = new Set();`.
- [ ] In `componentDidMount` load the block list **before** the large list is merged. A missing block list must not stop the game:

```js
    const blockedReady = fetch('dict/gesperrt.txt').then(r => r.ok ? r.text() : '').catch(() => '')
      .then(t => { this.blocked = new Set(t.split('\n').filter(Boolean)); });
    fetch('dict/basis.txt').then(r => r.text()).then(async t => {
      for (const w of t.split('\n')) if (w) this.dict.add(w.trim());
      this.mapDirty = true; this.setState({ dictN: this.dict.size });
      await blockedReady;
      if (this.props.useFullDictionary ?? true) this.loadFull();
    }).catch(() => this.toast(this.t().dictOff, 'warn'));
```

- [ ] In `merge()` add `&& !this.blocked.has(u)` to the condition before `this.dict.add(u)`. The list cached in IndexedDB also runs through `merge()`, so players with an old cache get the filter too.

### Task 3: Texts and README

- [ ] `rulesDictBody` DE: „Es gelten die deutschen Turnierregeln, soweit freie Wortlisten das hergeben: keine Eigennamen, keine Ortsnamen, keine Abkürzungen. Markennamen zählen nur, wenn sie einen Plural haben (Jeep ja, Viagra nein). Die Basisliste (~42.000 Formen) stammt aus Frequenzlisten von OpenSubtitles sowie der German-Words-Library (Jonny-exe) und wurde mit dem deutschen Wiktionary bereinigt. Beim Start wird zusätzlich eine große Liste (~685.000 Formen, hippler/german-wordlist, bekannt aus dem Wortspiel Tanglet) nachgeladen. Einzelne seltene Namen können darin noch vorkommen."
- [ ] `rulesDictBody` EN: "The German tournament rules apply as far as free word lists allow: no personal names, no place names, no abbreviations. Brand names only count if they have a plural (Jeep yes, Viagra no). The base list (~42,000 forms) comes from OpenSubtitles frequency lists and the German-Words-Library (Jonny-exe), cleaned up with the German Wiktionary. On startup a large list (~685,000 forms, hippler/german-wordlist, used by the word game Tanglet) is loaded as well. A few rare names may remain in it."
- [ ] README: list `dict/gesperrt.txt` under "Files", change ~54k to ~42k everywhere, replace the paragraph on "Nothing is invented" by the same rule, add `node --test tests/*.test.cjs`, and credit "Deutsches Wiktionary (extract by kaikki.org), CC BY-SA" for both files under "Word-list credits".

### Task 4: Verify

- [ ] `node --test tests/*.test.cjs` passes.
- [ ] If a browser is available, serve the folder, start a game and check in the console that there are no errors. Otherwise say so in the PR.
