// Comprobaciones didacticas sin dependencias externas.
import assert from "node:assert/strict";
const rows = [100,44,35,22,96,76,50,13];
assert.equal(rows.slice(0,4).reduce((a,b)=>a+b,0),201);
assert.equal(rows.reduce((a,b)=>a+b,0),436);
const grouped = new Map();
const entries = [
  ["EWMS4-01",100],["MZ-TG-V120",44],["MZ-TG-V200",35],
  ["MZ-FG-M550",22],["EWMS4-01",96],["MZ-FG-M500",76],
  ["MZ-TG-V200",50],["MZ-FG-M525",13]
];
for(const [id,q] of entries) grouped.set(id, (grouped.get(id)||0)+q);
assert.equal(grouped.get("EWMS4-01"),196);
assert.equal([...grouped.values()].reduce((a,b)=>a+b,0),436);
assert.equal(400-436,-36);
assert.equal(436-436,0);
assert.equal(450-436,14);
console.log("OK: 201, 436, 196, -36, 0, 14");
