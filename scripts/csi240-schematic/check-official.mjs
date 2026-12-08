// Checks the schematic viewer's simulator: wraps each built-in chip in a one-part chip and
// runs its official .tst against the .cmp. Run: node scripts/csi240-schematic/check-official.mjs
// Runs every bundled official test against a one-part wrapper around the built-in chip.
const core = await import(new URL("../../public/csi240/schematic/hdl-core.js", import.meta.url))
const { OFFICIAL } = await import(new URL("../../public/csi240/schematic/official-tests.js", import.meta.url))
let ok = 0
for (const [name, o] of Object.entries(OFFICIAL)) {
  const ast = core.parseHDL(o.stub)
  const pins = [...ast.inputs, ...ast.outputs].map(p => `${p.name}=${p.name}`).join(", ")
  const hdl = o.stub.replace("//// Replace this comment with your code.", `${name}(${pins});`)
  const t0 = performance.now()
  try {
    const net = core.compile(core.parseHDL(hdl))
    const r = core.runTest(net, o.tst, o.cmp)
    const lines = o.cmp.split(/\r?\n/).filter(l => l.trim()).slice(1)
    const exact = r.rows.length === lines.length && r.rows.every((row, i) => core.formatRowText(row.cells) === lines[i].trim())
    const ms = (performance.now() - t0).toFixed(0)
    if (exact) ok++
    console.log(exact ? "PASS" : "FAIL", name.padEnd(10), `${r.rows.length}/${lines.length} rows`, `${ms} ms`, exact ? "" : "first fail " + r.firstFail)
  } catch (e) { console.log("ERROR", name, e.message) }
}
console.log(ok, "/", Object.keys(OFFICIAL).length)
// pending-through-snapshot check on Register: replay to a t+ row, restore, tock, compare with next row
const o = OFFICIAL.Register
const hdl = o.stub.replace("//// Replace this comment with your code.", "Register(in=in, load=load, out=out);")
const net = core.compile(core.parseHDL(hdl))
const full = core.runTest(net, o.tst, o.cmp)
let checked = 0, bad = 0
full.rows.forEach((row, i) => {
  if (!row.cells[0].includes("+") || i + 1 >= full.rows.length) return
  const part = core.runTest(net, o.tst, null, { stopAfterRow: i })
  const sim = new core.Sim(net); sim.restore(part.sim.snapshot()); sim.tock()
  const exp = full.rows[i + 1].cells[full.header.indexOf("out")].trim()
  const got = String(((sim.values.get("out") & 0xffff) << 16) >> 16)
  checked++; if (got !== exp) bad++
})
console.log("t+ restore→tock checks:", checked, "mismatches:", bad)

// Helper chips (the student's own chips used as parts) must behave exactly like the same
// circuit written out flat. Uses demo chips only, never project solutions.
{
  const helpers = `
CHIP Toggle { IN t; OUT q; PARTS: Xor(a=t, b=now, out=next); DFF(in=next, out=q, out=now); }
CHIP Majority { IN a, b, c; OUT out; PARTS:
  And(a=a, b=b, out=ab); And(a=a, b=c, out=ac); And(a=b, b=c, out=bc);
  Or(a=ab, b=ac, out=x); Or(a=x, b=bc, out=out); }
CHIP Stage { IN t, a, b; OUT q, m; PARTS: Majority(a=t, b=a, c=b, out=m, out=mm); Toggle(t=mm, q=q); }`
  const lib = new Map(core.parseChips(helpers).map((a) => [a.name, a]))
  const tree = core.parseHDL(`CHIP Top { IN t, a, b; OUT q0, q1, m;
    PARTS: Stage(t=t, a=a, b=b, q=q0, m=m); And(a=t, b=q0w, out=t1); Toggle(t=t1, q=q1); Toggle(t=t, q=q0w); }`)
  const flat = core.parseHDL(`CHIP Top { IN t, a, b; OUT q0, q1, m;
    PARTS:
    And(a=t, b=a, out=ab); And(a=t, b=b, out=ac); And(a=a, b=b, out=bc);
    Or(a=ab, b=ac, out=x); Or(a=x, b=bc, out=m, out=mm);
    Xor(a=mm, b=n0, out=d0); DFF(in=d0, out=q0, out=n0);
    And(a=t, b=q0w, out=t1);
    Xor(a=t1, b=n1, out=d1); DFF(in=d1, out=q1, out=n1);
    Xor(a=t, b=n2, out=d2); DFF(in=d2, out=q0w, out=n2); }`)
  let tst = "output-list time%S1.4.1 t a b q0 q1 m;\n"
  let seed = 7
  const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) >> 16) & 1
  for (let i = 0; i < 300; i++) tst += `set t ${rnd()}, set a ${rnd()}, set b ${rnd()}, eval, output, tick, output, tock, output;\n`
  const A = core.runTest(core.compile(tree, lib), tst, null)
  const B = core.runTest(core.compile(flat), tst, null)
  const same = A.rows.length === B.rows.length && A.rows.every((r, i) => core.formatRowText(r.cells) === core.formatRowText(B.rows[i].cells))
  // snapshot/restore through nested chips: replay to a t+ row, restore into a fresh sim, tock, compare
  const net = core.compile(tree, lib)
  let restoreBad = 0
  for (const i of [1, 40, 301, 598]) {
    const part = core.runTest(net, tst, null, { stopAfterRow: i })
    const sim = new core.Sim(net)
    sim.restore(part.sim.snapshot())
    sim.tock()
    const want = A.rows[i + 1].cells.map((c) => c.trim())
    const got = ["q0", "q1", "m"].map((n) => String(sim.values.get(n)))
    if (got.join() !== want.slice(4).join()) restoreBad++
  }
  // errors: a missing helper, a helper that uses itself
  const missing = (() => { try { core.compile(core.parseHDL("CHIP X { IN a; OUT o; PARTS: And3(a=a, b=a, c=a, out=o); }")); return "no error" } catch (e) { return e.hint } })()
  const self = (() => { try { const l = new Map(core.parseChips("CHIP L { IN a; OUT o; PARTS: L(a=a, o=o); }").map((x) => [x.name, x])); core.compile(core.parseHDL("CHIP X { IN a; OUT o; PARTS: L(a=a, o=o); }"), l); return "no error" } catch (e) { return e.message } })()
  console.log("helper chips match flat circuit:", same, `(${A.rows.length} rows)`, "restore mismatches:", restoreBad)
  console.log("missing helper hint:", missing)
  console.log("self-use error:", self)
}
