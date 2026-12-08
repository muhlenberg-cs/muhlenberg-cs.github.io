// HDL core for the CSI 240 schematic viewer.
// Parses nand2tetris HDL, builds a netlist whose parts are built-in chips,
// simulates it (combinational + clocked), and runs .tst scripts against .cmp files.
// No DOM here: the same file runs in the browser and in Node (test harness).

const MASK = (w) => (w >= 32 ? 0xffffffff : (1 << w) - 1)

export class HDLError extends Error {
  constructor(message, line, hint) {
    super(message)
    this.line = line ?? null
    this.hint = hint ?? null
  }
}

/* ------------------------------------------------------------------ */
/* Built-in chips (projects 1-3, plus the A/D registers of project 5) */
/* ------------------------------------------------------------------ */

const B = (n) => (v) => v & MASK(n)
const s16 = (v) => ((v & 0xffff) << 16) >> 16

function comb(inputs, outputs, fn, shape) {
  return { inputs, outputs, clocked: false, combDeps: inputs.map((p) => p[0]), eval: fn, shape }
}

// register-like: state is one value; next(state, inp) computes the latched value
function reg(inputs, next) {
  return {
    inputs,
    outputs: [["out", 16]],
    clocked: true,
    combDeps: [],
    init: () => 0,
    eval: (_inp, st) => ({ out: st }),
    next,
  }
}

function ram(size, abits) {
  return {
    inputs: [["in", 16], ["load", 1], ["address", abits]],
    outputs: [["out", 16]],
    clocked: true,
    combDeps: ["address"],
    size,
    init: () => ({ mem: new Uint16Array(size), pending: null }),
    eval: (inp, st) => ({ out: st.mem[inp.address] }),
    sample: (inp, st) => (inp.load ? { addr: inp.address, val: inp.in & 0xffff } : null),
    commit: (st, p) => { if (p) st.mem[p.addr] = p.val },
  }
}

export const BUILTINS = {
  Nand: comb([["a", 1], ["b", 1]], [["out", 1]], (i) => ({ out: (i.a & i.b) ^ 1 }), "nand"),
  Not: comb([["in", 1]], [["out", 1]], (i) => ({ out: i.in ^ 1 }), "not"),
  And: comb([["a", 1], ["b", 1]], [["out", 1]], (i) => ({ out: i.a & i.b }), "and"),
  Or: comb([["a", 1], ["b", 1]], [["out", 1]], (i) => ({ out: i.a | i.b }), "or"),
  Xor: comb([["a", 1], ["b", 1]], [["out", 1]], (i) => ({ out: i.a ^ i.b }), "xor"),
  Mux: comb([["a", 1], ["b", 1], ["sel", 1]], [["out", 1]], (i) => ({ out: i.sel ? i.b : i.a }), "mux"),
  DMux: comb([["in", 1], ["sel", 1]], [["a", 1], ["b", 1]], (i) => ({ a: i.sel ? 0 : i.in, b: i.sel ? i.in : 0 }), "dmux"),
  Not16: comb([["in", 16]], [["out", 16]], (i) => ({ out: ~i.in & 0xffff })),
  And16: comb([["a", 16], ["b", 16]], [["out", 16]], (i) => ({ out: i.a & i.b })),
  Or16: comb([["a", 16], ["b", 16]], [["out", 16]], (i) => ({ out: (i.a | i.b) & 0xffff })),
  Mux16: comb([["a", 16], ["b", 16], ["sel", 1]], [["out", 16]], (i) => ({ out: i.sel ? i.b : i.a }), "mux"),
  Or8Way: comb([["in", 8]], [["out", 1]], (i) => ({ out: i.in ? 1 : 0 })),
  Mux4Way16: comb(
    [["a", 16], ["b", 16], ["c", 16], ["d", 16], ["sel", 2]],
    [["out", 16]],
    (i) => ({ out: [i.a, i.b, i.c, i.d][i.sel] }),
    "mux",
  ),
  Mux8Way16: comb(
    [["a", 16], ["b", 16], ["c", 16], ["d", 16], ["e", 16], ["f", 16], ["g", 16], ["h", 16], ["sel", 3]],
    [["out", 16]],
    (i) => ({ out: [i.a, i.b, i.c, i.d, i.e, i.f, i.g, i.h][i.sel] }),
    "mux",
  ),
  DMux4Way: comb([["in", 1], ["sel", 2]], [["a", 1], ["b", 1], ["c", 1], ["d", 1]], (i) => {
    const o = { a: 0, b: 0, c: 0, d: 0 }
    o["abcd"[i.sel]] = i.in
    return o
  }, "dmux"),
  DMux8Way: comb([["in", 1], ["sel", 3]], "abcdefgh".split("").map((n) => [n, 1]), (i) => {
    const o = {}
    for (const n of "abcdefgh") o[n] = 0
    o["abcdefgh"[i.sel]] = i.in
    return o
  }, "dmux"),
  HalfAdder: comb([["a", 1], ["b", 1]], [["sum", 1], ["carry", 1]], (i) => ({ sum: i.a ^ i.b, carry: i.a & i.b })),
  FullAdder: comb([["a", 1], ["b", 1], ["c", 1]], [["sum", 1], ["carry", 1]], (i) => {
    const t = i.a + i.b + i.c
    return { sum: t & 1, carry: t >> 1 }
  }),
  Add16: comb([["a", 16], ["b", 16]], [["out", 16]], (i) => ({ out: (i.a + i.b) & 0xffff })),
  Inc16: comb([["in", 16]], [["out", 16]], (i) => ({ out: (i.in + 1) & 0xffff })),
  ALU: comb(
    [["x", 16], ["y", 16], ["zx", 1], ["nx", 1], ["zy", 1], ["ny", 1], ["f", 1], ["no", 1]],
    [["out", 16], ["zr", 1], ["ng", 1]],
    (i) => {
      let x = i.zx ? 0 : i.x
      if (i.nx) x = ~x & 0xffff
      let y = i.zy ? 0 : i.y
      if (i.ny) y = ~y & 0xffff
      let o = i.f ? (x + y) & 0xffff : x & y
      if (i.no) o = ~o & 0xffff
      return { out: o, zr: o === 0 ? 1 : 0, ng: (o >> 15) & 1 }
    },
  ),
  DFF: {
    inputs: [["in", 1]],
    outputs: [["out", 1]],
    clocked: true,
    combDeps: [],
    init: () => 0,
    eval: (_i, st) => ({ out: st }),
    next: (st, i) => i.in & 1,
    shape: "dff",
  },
  Bit: {
    inputs: [["in", 1], ["load", 1]],
    outputs: [["out", 1]],
    clocked: true,
    combDeps: [],
    init: () => 0,
    eval: (_i, st) => ({ out: st }),
    next: (st, i) => (i.load ? i.in & 1 : st),
  },
  Register: reg([["in", 16], ["load", 1]], (st, i) => (i.load ? i.in & 0xffff : st)),
  ARegister: reg([["in", 16], ["load", 1]], (st, i) => (i.load ? i.in & 0xffff : st)),
  DRegister: reg([["in", 16], ["load", 1]], (st, i) => (i.load ? i.in & 0xffff : st)),
  PC: reg([["in", 16], ["load", 1], ["inc", 1], ["reset", 1]], (st, i) =>
    i.reset ? 0 : i.load ? i.in & 0xffff : i.inc ? (st + 1) & 0xffff : st,
  ),
  RAM8: ram(8, 3),
  RAM64: ram(64, 6),
  RAM512: ram(512, 9),
  RAM4K: ram(4096, 12),
  RAM16K: ram(16384, 14),
}

for (const [name, c] of Object.entries(BUILTINS)) {
  c.name = name
  c.inMap = Object.fromEntries(c.inputs)
  c.outMap = Object.fromEntries(c.outputs)
  if (c.clocked && !c.sample) {
    c.sample = (inp, st) => c.next(st, inp)
    c.commit = null // register-like: state replaced by sampled value
  }
}

/* ------------------------------------------------------------------ */
/* Tokenizer + parser                                                  */
/* ------------------------------------------------------------------ */

function tokenize(src) {
  const toks = []
  let i = 0
  let line = 1
  const n = src.length
  while (i < n) {
    const c = src[i]
    if (c === "\n") { line++; i++; continue }
    if (/\s/.test(c)) { i++; continue }
    if (c === "/" && src[i + 1] === "/") {
      while (i < n && src[i] !== "\n") i++
      continue
    }
    if (c === "/" && src[i + 1] === "*") {
      const start = line
      i += 2
      while (i < n && !(src[i] === "*" && src[i + 1] === "/")) {
        if (src[i] === "\n") line++
        i++
      }
      if (i >= n) throw new HDLError("A /* comment is never closed with */.", start)
      i += 2
      continue
    }
    if (/[A-Za-z_]/.test(c)) {
      let j = i
      while (j < n && /[A-Za-z0-9_.]/.test(src[j])) j++
      toks.push({ t: "id", v: src.slice(i, j), line })
      i = j
      continue
    }
    if (/[0-9]/.test(c)) {
      let j = i
      while (j < n && /[0-9]/.test(src[j])) j++
      toks.push({ t: "num", v: parseInt(src.slice(i, j), 10), line })
      i = j
      continue
    }
    if (c === "." && src[i + 1] === ".") { toks.push({ t: "sym", v: "..", line }); i += 2; continue }
    if ("{}()[],;=:".includes(c)) { toks.push({ t: "sym", v: c, line }); i++; continue }
    throw new HDLError(`Unexpected character "${c}".`, line)
  }
  toks.push({ t: "eof", v: "end of file", line })
  return toks
}

// Parses the first chip in src. Use parseChips for files that hold several chips.
export function parseHDL(src) {
  return parseChips(src)[0]
}

// Parses every CHIP in src (students may paste helper chips below the main one).
export function parseChips(src) {
  const toks = tokenize(src)
  let p = 0
  const peek = () => toks[p]
  const next = () => toks[p++]
  const describe = (t) => (t.t === "eof" ? "the end of the file" : `"${t.v}"`)
  const expect = (v, what) => {
    const t = next()
    if (t.v !== v || t.t === "eof" && v !== "end of file")
      throw new HDLError(`Expected ${what ?? `"${v}"`} but found ${describe(t)}.`, t.line)
    return t
  }
  const ident = (what) => {
    const t = next()
    if (t.t !== "id") throw new HDLError(`Expected ${what} but found ${describe(t)}.`, t.line)
    return t
  }
  const number = (what) => {
    const t = next()
    if (t.t !== "num") throw new HDLError(`Expected ${what} but found ${describe(t)}.`, t.line)
    return t.v
  }

  const chips = []
  do chips.push(parseOne())
  while (peek().t !== "eof")
  return chips

  function parseOne() {
  const kw = ident('"CHIP"')
  if (kw.v !== "CHIP")
    throw new HDLError(
      chips.length ? `Expected another "CHIP Name {" after the first chip, but found "${kw.v}".` : `An HDL file starts with "CHIP Name {" but this one starts with "${kw.v}".`,
      kw.line,
    )
  const nameTok = ident("the chip's name")
  expect("{")

  const pinList = (section) => {
    const pins = []
    if (peek().v === ";") { next(); return pins }
    for (;;) {
      const t = ident(`a pin name in the ${section} list`)
      let width = 1
      if (peek().v === "[") {
        next()
        width = number("a bus width")
        expect("]")
        if (width < 1 || width > 16) throw new HDLError(`Pin "${t.v}" has width ${width}; widths go from 1 to 16.`, t.line)
      }
      pins.push({ name: t.v, width, line: t.line })
      const s = next()
      if (s.v === ";") break
      if (s.v !== ",") throw new HDLError(`Expected "," or ";" after pin "${t.v}" but found ${describe(s)}.`, s.line)
    }
    return pins
  }

  let inputs = []
  let outputs = []
  if (peek().v === "IN") { next(); inputs = pinList("IN") }
  if (peek().v === "OUT") { next(); outputs = pinList("OUT") }

  const parts = []
  let builtin = null
  const head = peek()
  if (head.v === "BUILTIN") {
    next()
    builtin = ident("a chip name").v
    expect(";")
    if (peek().v === "CLOCKED") {
      next()
      while (peek().v !== ";" && peek().t !== "eof") next()
      expect(";")
    }
  } else {
    if (head.v !== "PARTS") throw new HDLError(`Expected "PARTS:" (or IN/OUT) but found ${describe(head)}.`, head.line)
    next()
    expect(":", '":" after PARTS')
    while (peek().v !== "}" && peek().t !== "eof") {
      const chip = ident("a part name like And or Mux16")
      expect("(", `"(" after ${chip.v}`)
      const conns = []
      if (peek().v !== ")") {
        for (;;) {
          const pin = ident(`a pin name of ${chip.v}`)
          const pinSub = sub()
          expect("=", `"=" after pin "${pin.v}"`)
          const sig = ident(`a signal name for pin "${pin.v}"`)
          const sigSub = sub()
          conns.push({ pin: pin.v, pinSub, sig: sig.v, sigSub, line: pin.line })
          const s = next()
          if (s.v === ")") break
          if (s.v !== ",") throw new HDLError(`Expected "," or ")" in ${chip.v}(...) but found ${describe(s)}.`, s.line)
        }
      } else next()
      const semi = next()
      if (semi.v !== ";") throw new HDLError(`Missing ";" after ${chip.v}(...).`, chip.line)
      parts.push({ chip: chip.v, line: chip.line, conns })
    }
  }
  expect("}", '"}" to close the chip')
  return { name: nameTok.v, line: nameTok.line, inputs, outputs, parts, builtin }
  }

  function sub() {
    if (peek().v !== "[") return null
    const t = next()
    const lo = number("a bit index")
    let hi = lo
    if (peek().v === "..") { next(); hi = number("a bit index") }
    expect("]")
    if (hi < lo) throw new HDLError(`Write bit ranges low to high, like [${hi}..${lo}].`, t.line)
    return { lo, hi }
  }
}

/* ------------------------------------------------------------------ */
/* Compile: HDL AST -> netlist                                         */
/* ------------------------------------------------------------------ */

// Signals: chip inputs, chip outputs, internal wires. Each has width and a value.
// Every part pin connection is a "link": bits [pin.lo..pin.hi] of a part pin <-> bits [sig.lo..sig.hi] of a signal.

// lib: Map of chip name -> AST for the student's own helper chips. Built-in chips always win,
// so each drawing checks one chip at a time; lib is only used for names with no built-in.
export function compile(ast, lib = new Map(), _stack = []) {
  if (ast.builtin) throw new HDLError(`${ast.name} is a BUILTIN chip, so it has no parts to draw.`, ast.line)
  const signals = new Map()
  const addSig = (name, width, kind, line) => {
    if (signals.has(name)) throw new HDLError(`Pin "${name}" is declared twice.`, line)
    signals.set(name, { name, width, kind, line, driver: null, readers: [] })
  }
  for (const p of ast.inputs) addSig(p.name, p.width, "in", p.line)
  for (const p of ast.outputs) addSig(p.name, p.width, "out", p.line)
  if (!ast.parts.length) throw new HDLError(`${ast.name} has no parts yet. Add parts under PARTS: to see a drawing.`, ast.line)

  const parts = []
  const internalDrivers = new Map() // name -> {part, width, line}
  const outBits = new Map() // chip out name -> bitmask driven so far
  const pendingReads = [] // internal reads to resolve after all drivers are known

  ast.parts.forEach((pp, idx) => {
    const def = BUILTINS[pp.chip] ?? compositeDef(pp, lib, [..._stack, ast.name])
    if (!def) {
      const close = [...Object.keys(BUILTINS), ...lib.keys()].find((k) => k.toLowerCase() === pp.chip.toLowerCase())
      throw new HDLError(
        `There is no chip called "${pp.chip}".`,
        pp.line,
        close
          ? `Did you mean ${close}? Chip names are case-sensitive.`
          : `If ${pp.chip} is a chip you wrote, open its .hdl file too (Open files… lets you pick several), or paste it below this chip.`,
      )
    }
    const part = { id: `p${idx}`, chip: pp.chip, def, line: pp.line, ins: [], outs: [] }
    const seenPinBits = {}
    for (const c of pp.conns) {
      const isIn = c.pin in def.inMap
      const isOut = c.pin in def.outMap
      if (!isIn && !isOut) {
        const pins = [...def.inputs, ...def.outputs].map((x) => x[0]).join(", ")
        throw new HDLError(`${pp.chip} has no pin called "${c.pin}".`, c.line, `Its pins are: ${pins}.`)
      }
      const pw = isIn ? def.inMap[c.pin] : def.outMap[c.pin]
      const plo = c.pinSub ? c.pinSub.lo : 0
      const phi = c.pinSub ? c.pinSub.hi : pw - 1
      if (phi >= pw) throw new HDLError(`${pp.chip}'s pin "${c.pin}" has ${pw} bit${pw > 1 ? "s" : ""}, so [${c.pinSub.hi}] is out of range.`, c.line)
      const width = phi - plo + 1
      if (isIn) {
        const mask = (MASK(width) << plo) >>> 0
        if ((seenPinBits[c.pin] ?? 0) & mask) throw new HDLError(`${pp.chip}'s input "${c.pin}" is connected twice.`, c.line)
        seenPinBits[c.pin] = (seenPinBits[c.pin] ?? 0) | mask
      }
      const link = { pin: c.pin, plo, phi, sig: c.sig, slo: 0, shi: width - 1, line: c.line, part: part.id }

      if (isIn) {
        if (c.sig === "true" || c.sig === "false") {
          if (c.sigSub) throw new HDLError(`"${c.sig}" cannot take a bit range.`, c.line)
          link.const = c.sig === "true" ? MASK(width) : 0
          part.ins.push(link)
          continue
        }
        const s = signals.get(c.sig)
        if (s && s.kind === "out")
          throw new HDLError(
            `"${c.sig}" is an output of ${ast.name}, so a part can't read it.`,
            c.line,
            `Give the wire a second name on the part that makes it, e.g. out=${c.sig}, out=${c.sig}Copy, and read ${c.sig}Copy.`,
          )
        if (s && s.kind === "in") {
          const slo = c.sigSub ? c.sigSub.lo : 0
          const shi = c.sigSub ? c.sigSub.hi : s.width - 1
          if (shi >= s.width) throw new HDLError(`Input "${c.sig}" has ${s.width} bit${s.width > 1 ? "s" : ""}, so [${shi}] is out of range.`, c.line)
          if (shi - slo + 1 !== width)
            throw new HDLError(widthMsg(pp.chip, c, width, shi - slo + 1), c.line)
          link.slo = slo
          link.shi = shi
          s.readers.push(link)
          part.ins.push(link)
          continue
        }
        // internal wire (resolved later)
        if (c.sigSub)
          throw new HDLError(`"${c.sig}" is an internal wire, and internal wires can't be split with [ ].`, c.line, "Split it where it is made: on the part's output pin, e.g. out[0..7]=low.")
        pendingReads.push({ link, width, c, chip: pp.chip })
        part.ins.push(link)
      } else {
        // The official simulator accepts out=true / out=false and simply discards the value.
        if (c.sig === "true" || c.sig === "false") continue
        const s = signals.get(c.sig)
        if (s && s.kind === "in") throw new HDLError(`"${c.sig}" is an input of ${ast.name}; a part can't drive it.`, c.line)
        if (s && s.kind === "out") {
          const slo = c.sigSub ? c.sigSub.lo : 0
          const shi = c.sigSub ? c.sigSub.hi : s.width - 1
          if (shi >= s.width) throw new HDLError(`Output "${c.sig}" has ${s.width} bit${s.width > 1 ? "s" : ""}, so [${shi}] is out of range.`, c.line)
          if (shi - slo + 1 !== width) throw new HDLError(widthMsg(pp.chip, c, width, shi - slo + 1), c.line)
          const m = (MASK(shi - slo + 1) << slo) >>> 0
          const prev = outBits.get(c.sig) ?? 0
          if (prev & m) throw new HDLError(`Output "${c.sig}" is driven by more than one part.`, c.line)
          outBits.set(c.sig, prev | m)
          link.slo = slo
          link.shi = shi
          s.readers.push(link) // for outputs, "readers" lists the links that write it
          part.outs.push(link)
          continue
        }
        if (c.sigSub) throw new HDLError(`"${c.sig}" is an internal wire, and internal wires can't be split with [ ].`, c.line)
        if (internalDrivers.has(c.sig)) {
          const d = internalDrivers.get(c.sig)
          throw new HDLError(`Wire "${c.sig}" is driven twice (also on line ${d.line}).`, c.line, "Every internal wire needs exactly one part output feeding it.")
        }
        internalDrivers.set(c.sig, { part: part.id, width, line: c.line })
        signals.set(c.sig, { name: c.sig, width, kind: "wire", line: c.line, driver: link, readers: [] })
        part.outs.push(link)
      }
    }
    parts.push(part)
  })

  for (const { link, width, c, chip } of pendingReads) {
    const s = signals.get(c.sig)
    if (!s) {
      const near = [...signals.keys()].find((k) => k.toLowerCase() === c.sig.toLowerCase())
      throw new HDLError(
        `Wire "${c.sig}" is read but no part output makes it.`,
        c.line,
        near ? `Did you mean "${near}"? Names are case-sensitive.` : "Check the spelling, or add the part whose output should be this wire.",
      )
    }
    if (s.width !== width) throw new HDLError(widthMsg(chip, c, width, s.width), c.line)
    s.readers.push(link)
  }

  const warnings = []
  for (const p of ast.outputs) {
    const got = outBits.get(p.name) ?? 0
    if (got !== MASK(p.width)) warnings.push({ line: p.line, msg: got ? `Some bits of output "${p.name}" are never set; they stay 0.` : `Output "${p.name}" is never set; it stays 0.` })
  }
  for (const s of signals.values()) {
    if (s.kind === "wire" && !s.readers.length) warnings.push({ line: s.line, msg: `Wire "${s.name}" is made but nothing reads it.` })
    if (s.kind === "in" && !s.readers.length) warnings.push({ line: s.line, msg: `Input "${s.name}" is not used.` })
  }

  const order = topoOrder(parts, signals)
  return { name: ast.name, inputs: ast.inputs, outputs: ast.outputs, signals, parts, order, warnings }
}

const compositeCache = new WeakMap() // lib -> Map(name -> def)

function compositeDef(pp, lib, stack) {
  const ast = lib.get(pp.chip)
  if (!ast) return null
  if (stack.includes(pp.chip))
    throw new HDLError(`${pp.chip} uses itself (${[...stack, pp.chip].join(" → ")}). A chip can't contain itself.`, pp.line)
  let cache = compositeCache.get(lib)
  if (!cache) compositeCache.set(lib, (cache = new Map()))
  if (cache.has(pp.chip)) return cache.get(pp.chip)
  let net
  try {
    net = compile(ast, lib, stack)
  } catch (e) {
    if (!(e instanceof HDLError) || e.inChip) throw e
    const err = new HDLError(`In your chip ${pp.chip}${e.line ? ` (line ${e.line} of ${ast.file ?? pp.chip + ".hdl"})` : ""}: ${e.message}`, pp.line, e.hint)
    err.inChip = pp.chip
    err.inChipLine = e.line
    throw err
  }
  const def = makeComposite(pp.chip, ast, net)
  cache.set(pp.chip, def)
  return def
}

// Which chip inputs reach which outputs without passing through a clocked chip.
function combInputs(net) {
  const deps = new Map()
  for (const p of net.inputs) deps.set(p.name, new Set([p.name]))
  for (const part of net.order) {
    const got = new Set()
    for (const l of part.ins) {
      if (l.const !== undefined) continue
      if (part.def.clocked && !part.def.combDeps.includes(l.pin)) continue
      for (const n of deps.get(l.sig) ?? []) got.add(n)
    }
    for (const l of part.outs) {
      if (!deps.has(l.sig)) deps.set(l.sig, new Set())
      for (const n of got) deps.get(l.sig).add(n)
    }
  }
  const out = new Set()
  for (const p of net.outputs) for (const n of deps.get(p.name) ?? []) out.add(n)
  return [...out]
}

function makeComposite(name, ast, net) {
  const clocked = net.parts.some((p) => p.def.clocked)
  const def = {
    name,
    composite: true,
    file: ast.file ?? null,
    net,
    inputs: net.inputs.map((p) => [p.name, p.width]),
    outputs: net.outputs.map((p) => [p.name, p.width]),
    clocked,
    combDeps: clocked ? combInputs(net) : net.inputs.map((p) => p.name),
    init: () => new Sim(net),
    eval: (inp, sim) => {
      for (const [n, v] of Object.entries(inp)) sim.values.set(n, v)
      sim.eval()
      const o = {}
      for (const p of net.outputs) o[p.name] = sim.values.get(p.name)
      return o
    },
    sample: (inp, sim) => {
      for (const [n, v] of Object.entries(inp)) sim.values.set(n, v)
      sim.tick()
      return true
    },
    commit: (sim) => sim.tock(),
    clone: (sim) => {
      const c = new Sim(net)
      c.restore(sim.snapshot())
      return c
    },
  }
  def.inMap = Object.fromEntries(def.inputs)
  def.outMap = Object.fromEntries(def.outputs)
  // combinational helper chips keep a Sim too (as scratch space), so give them one
  if (!clocked) def.clocked = false
  return def
}

function widthMsg(chip, c, pinW, sigW) {
  const pin = c.pinSub ? `${c.pin}[${c.pinSub.lo}${c.pinSub.hi !== c.pinSub.lo ? ".." + c.pinSub.hi : ""}]` : c.pin
  return `Width mismatch in ${chip}: ${pin} is ${pinW} bit${pinW > 1 ? "s" : ""} but "${c.sig}${c.sigSub ? `[${c.sigSub.lo}${c.sigSub.hi !== c.sigSub.lo ? ".." + c.sigSub.hi : ""}]` : ""}" is ${sigW}.`
}

// Order parts so each runs after the parts whose outputs it reads combinationally.
// A clocked part's outputs don't depend on its inputs (except RAM address), which breaks feedback loops.
function topoOrder(parts, signals) {
  const byId = Object.fromEntries(parts.map((p) => [p.id, p]))
  const deps = new Map(parts.map((p) => [p.id, new Set()]))
  for (const p of parts) {
    for (const l of p.ins) {
      if (l.const !== undefined) continue
      const s = signals.get(l.sig)
      if (s.kind !== "wire") continue
      // p reads wire made by driver part d. If p is clocked and this pin isn't a comb dep, p's outputs don't need it.
      const d = s.driver.part
      if (p.def.combDeps.includes(l.pin)) deps.get(p.id).add(d)
      else if (!p.def.clocked) deps.get(p.id).add(d)
      else p.lateReads = true
    }
  }
  const order = []
  const state = new Map()
  const visit = (id, stack) => {
    const st = state.get(id)
    if (st === 2) return
    if (st === 1) {
      const loop = stack.slice(stack.indexOf(id)).map((x) => byId[x])
      throw new HDLError(
        `These parts feed each other in a loop with no clocked chip in it: ${loop.map((p) => `${p.chip} (line ${p.line})`).join(" → ")}.`,
        loop[0].line,
        "A loop needs a DFF (or Bit/Register) in it to hold its value between clock ticks.",
      )
    }
    state.set(id, 1)
    stack.push(id)
    for (const d of deps.get(id)) visit(d, stack)
    stack.pop()
    state.set(id, 2)
    order.push(byId[id])
  }
  for (const p of parts) visit(p.id, [])
  return order
}

/* ------------------------------------------------------------------ */
/* Simulator                                                           */
/* ------------------------------------------------------------------ */

export class Sim {
  constructor(net) {
    this.net = net
    this.values = new Map()
    for (const s of net.signals.values()) this.values.set(s.name, 0)
    this.pinVals = new Map() // partId -> {pin: value}
    this.state = new Map()
    this.pending = new Map()
    this.defs = new Map(net.parts.map((p) => [p.id, p.def]))
    // clocked chips hold state; helper chips (composites) always keep their own inner Sim
    for (const p of net.parts) if (p.def.clocked || p.def.composite) this.state.set(p.id, p.def.init())
    this.time = 0
    this.half = false // true after tick, before tock
    this.eval()
  }

  setInput(name, v) {
    const s = this.net.signals.get(name)
    if (!s || s.kind !== "in") throw new HDLError(`${this.net.name} has no input called "${name}".`)
    this.values.set(name, v & MASK(s.width))
  }

  readPin(l) {
    if (l.const !== undefined) return l.const
    const v = this.values.get(l.sig)
    return (v >>> l.slo) & MASK(l.shi - l.slo + 1)
  }

  partInputs(p) {
    const inp = {}
    for (const [n] of p.def.inputs) inp[n] = 0
    for (const l of p.ins) inp[l.pin] = (inp[l.pin] | (this.readPin(l) << l.plo)) & MASK(p.def.inMap[l.pin])
    return inp
  }

  eval() {
    // chip outputs are rebuilt from scratch each pass
    for (const s of this.net.signals.values()) if (s.kind === "out") this.values.set(s.name, 0)
    for (const p of this.net.order) {
      const inp = this.partInputs(p)
      const out = p.def.eval(inp, this.state.get(p.id))
      this.pinVals.set(p.id, { ...inp, ...out })
      for (const l of p.outs) {
        const bits = (out[l.pin] >>> l.plo) & MASK(l.phi - l.plo + 1)
        const s = this.net.signals.get(l.sig)
        if (s.kind === "out") {
          const cur = this.values.get(l.sig)
          const m = (MASK(l.shi - l.slo + 1) << l.slo) >>> 0
          this.values.set(l.sig, ((cur & ~m) | (bits << l.slo)) & MASK(s.width))
        } else this.values.set(l.sig, bits)
      }
    }
    // clocked parts that read wires made later in the order need their pin values refreshed for display
    for (const p of this.net.parts) {
      if (!p.lateReads) continue
      const inp = this.partInputs(p)
      Object.assign(this.pinVals.get(p.id), inp)
    }
  }

  tick() {
    this.eval()
    for (const p of this.net.parts) {
      if (!p.def.clocked) continue
      this.pending.set(p.id, p.def.sample(this.partInputs(p), this.state.get(p.id)))
    }
    this.half = true
  }

  tock() {
    for (const p of this.net.parts) {
      if (!p.def.clocked || !this.pending.has(p.id)) continue
      const v = this.pending.get(p.id)
      if (p.def.commit) p.def.commit(this.state.get(p.id), v)
      else this.state.set(p.id, v)
    }
    this.pending.clear()
    this.time++
    this.half = false
    this.eval()
  }

  get clocked() {
    return this.net.parts.some((p) => p.def.clocked)
  }

  timeLabel() {
    return this.half ? `${this.time}+` : `${this.time}`
  }

  cloneState(id, v) {
    const def = this.defs.get(id)
    if (def.clone) return def.clone(v)
    return typeof v === "object" ? { mem: v.mem.slice() } : v
  }

  snapshot() {
    const state = new Map()
    for (const [k, v] of this.state) state.set(k, this.cloneState(k, v))
    return {
      values: new Map(this.values),
      pinVals: new Map([...this.pinVals].map(([k, v]) => [k, { ...v }])),
      state,
      pending: new Map(this.pending),
      time: this.time,
      half: this.half,
    }
  }

  restore(snap) {
    this.values = new Map(snap.values)
    this.pinVals = new Map([...snap.pinVals].map(([k, v]) => [k, { ...v }]))
    this.state = new Map()
    for (const [k, v] of snap.state) this.state.set(k, this.cloneState(k, v))
    this.time = snap.time
    this.half = snap.half
    this.pending = new Map(snap.pending ?? [])
  }

  partState(id) {
    return this.state.get(id)
  }
}

/* ------------------------------------------------------------------ */
/* Test scripts (.tst) and compare files (.cmp)                        */
/* ------------------------------------------------------------------ */

export function parseTst(src) {
  const clean = src.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " ")).replace(/\/\/[^\n]*/g, "")
  const cmds = []
  let line = 1
  let buf = ""
  let bufLine = 1
  const stack = [cmds]
  const flush = (term) => {
    const text = buf.trim()
    buf = ""
    if (!text) return
    const words = text.split(/\s+/)
    const op = words[0]
    stack[stack.length - 1].push({ op, args: words.slice(1), line: bufLine, term })
  }
  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i]
    if (ch === "\n") line++
    if (!buf.trim()) bufLine = line
    if (ch === "," || ch === ";" || ch === "!") { flush(ch); continue }
    if (ch === "{") {
      const head = buf.trim().split(/\s+/)
      buf = ""
      const block = { op: head[0], args: head.slice(1), line: bufLine, body: [] }
      stack[stack.length - 1].push(block)
      stack.push(block.body)
      continue
    }
    if (ch === "}") { flush(";"); if (stack.length > 1) stack.pop(); continue }
    buf += ch
  }
  flush(";")
  return cmds
}

function parseColumn(spec) {
  const m = spec.match(/^([^%]+)(?:%([BDXS])(\d+)\.(\d+)\.(\d+))?$/)
  if (!m) throw new HDLError(`Can't read output-list column "${spec}".`)
  return { name: m[1], fmt: m[2] ?? null, l: +(m[3] ?? 1), w: m[4] !== undefined ? +m[4] : null, r: +(m[5] ?? 1) }
}

function fmtValue(col, v, width) {
  const fmt = col.fmt ?? "B"
  const w = col.w ?? (fmt === "B" ? width : 1)
  let s
  if (fmt === "S") return " ".repeat(col.l) + String(v).padEnd(w) + " ".repeat(col.r)
  if (fmt === "B") s = (v >>> 0).toString(2).padStart(w, "0").slice(-w)
  else if (fmt === "X") s = (v >>> 0).toString(16).toUpperCase().padStart(w, "0").slice(-w)
  else {
    const signed = width === 16 ? s16(v) : v
    s = String(signed).padStart(w)
  }
  return " ".repeat(col.l) + s + " ".repeat(col.r)
}

function parseValue(str) {
  if (str.startsWith("%B")) return parseInt(str.slice(2), 2)
  if (str.startsWith("%X")) return parseInt(str.slice(2), 16)
  if (str.startsWith("%D")) return parseInt(str.slice(2), 10)
  const v = parseInt(str, 10)
  if (Number.isNaN(v)) throw new HDLError(`Can't read the value "${str}".`)
  return v
}

export function parseCmp(src) {
  return src
    .split(/\r?\n/)
    .filter((l) => l.trim().startsWith("|"))
    .map((l) => l.trim().replace(/^\|/, "").replace(/\|$/, "").split("|"))
}

// Runs a test script on a compiled netlist. Returns rows with formatted cells, snapshots, and comparison.
const STOP = Symbol("stop")
export function runTest(net, tstSrc, cmpSrc, opts = {}) {
  const sim = new Sim(net)
  const cmds = parseTst(tstSrc)
  let columns = null
  const rows = []
  const maxRows = opts.maxRows ?? 5000
  let steps = 0

  const exec = (list) => {
    for (const c of list) {
      if (++steps > 200000) throw new HDLError("The test script runs too long.")
      switch (c.op) {
        case "load":
        case "output-file":
        case "compare-to":
        case "echo":
        case "clear-echo":
        case "breakpoint":
        case "clear-breakpoints":
          break
        case "output-list":
          columns = c.args.map(parseColumn)
          for (const col of columns) {
            if (col.name === "time") continue
            if (!net.signals.has(col.name) || net.signals.get(col.name).kind === "wire")
              throw new HDLError(`The test prints "${col.name}", but ${net.name} has no pin with that name.`, null, "Check your IN and OUT lines against the chip's stub file.")
          }
          break
        case "set": {
          const [name, val] = c.args
          const s = net.signals.get(name)
          if (!s || s.kind !== "in") throw new HDLError(`The test sets "${name}", but ${net.name} has no input with that name.`, null, "Check your IN line against the chip's stub file.")
          sim.setInput(name, parseValue(val))
          break
        }
        case "eval":
          sim.eval()
          break
        case "tick":
          sim.tick()
          break
        case "tock":
          sim.tock()
          break
        case "output": {
          if (!columns) throw new HDLError("The test calls output before output-list.")
          if (rows.length >= maxRows) break
          const cells = columns.map((col) =>
            col.name === "time" ? fmtValue({ ...col, fmt: "S" }, sim.timeLabel(), 0) : fmtValue(col, sim.values.get(col.name), net.signals.get(col.name).width),
          )
          rows.push({ cells, snap: opts.snapshots ? sim.snapshot() : null, line: c.line })
          if (opts.stopAfterRow !== undefined && rows.length > opts.stopAfterRow) throw STOP
          break
        }
        case "repeat": {
          const n = c.args.length ? parseInt(c.args[0], 10) : Infinity
          for (let i = 0; i < Math.min(n, 100000); i++) exec(c.body)
          break
        }
        case "while":
          throw new HDLError("This viewer can't run while-loops in test scripts.")
        default:
          throw new HDLError(`Unknown test command "${c.op}" (test line ${c.line}).`)
      }
    }
  }
  try {
    exec(cmds)
  } catch (e) {
    if (e !== STOP) throw e
  }

  const header = columns ? columns.map((c) => c.name) : []
  let firstFail = -1
  if (cmpSrc) {
    const cmp = parseCmp(cmpSrc).slice(1) // drop header row
    rows.forEach((r, i) => {
      const exp = cmp[i]
      r.expected = exp ?? null
      r.bad = []
      if (!exp) return
      r.cells.forEach((cell, j) => {
        const e = (exp[j] ?? "").trim()
        if (e.includes("*")) return
        if (e !== cell.trim()) r.bad.push(j)
      })
      if (r.bad.length && firstFail < 0) firstFail = i
    })
  }
  return { header, columns, rows, firstFail, sim }
}

export function formatRowText(cells) {
  return "|" + cells.join("|") + "|"
}
