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
