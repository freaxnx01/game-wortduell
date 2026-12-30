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
