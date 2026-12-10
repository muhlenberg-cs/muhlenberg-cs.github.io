// CSI 240 schematic viewer: UI, layout (ELK) and SVG drawing.
import { parseChips, compile, Sim, runTest, HDLError } from "./hdl-core.js?v=13"
import { OFFICIAL } from "./official-tests.js?v=13"
import { DEMOS } from "./demos.js?v=13"

const $ = (id) => document.getElementById(id)
const SVGNS = "http://www.w3.org/2000/svg"
const MASK = (w) => (w >= 32 ? 0xffffffff : (1 << w) - 1)
const CHAR = 6.7 // approx width of an 11px mono character
const elk = new ELK()
// Inside the IDE (?embed=1) the page shows only the drawing; the IDE sends the HDL, inputs and theme.
const EMBED = new URLSearchParams(location.search).get("embed") === "1"

const ui = {
  hdl: $("hdl"), gutter: $("gutter"), messages: $("messages"), svg: $("svg"), vp: $("viewport"),
  canvas: $("canvas"), empty: $("empty"), tip: $("tip"), pop: $("pop"), chipTitle: $("chipTitle"),
  clockBar: $("clockBar"), timeLabel: $("timeLabel"), banner: $("rowBanner"),
  testTitle: $("testTitle"), testSummary: $("testSummary"), testTable: $("testTable"), testWrap: $("testWrap"),
}

const st = {
  net: null, sim: null, sig: "", layout: null, els: null,
  radix: "dec", ripple: true,
  test: null, // {tst, cmp, label, kind: 'official'|'file'|'demo'}
  fileTest: null, // user-opened {tst, cmp, name}
  result: null, selRow: -1,
  view: { x: 0, y: 0, k: 1 },
  timers: [], flows: [],
  lastErrorLine: null,
  lib: new Map(), // your own helper chips opened from files: name -> {src, file}
  editorHelpers: [], // helper chips pasted below the main chip in the editor
}
// The IDE sends helper chips with the source, so an embedded viewer never reads or writes the saved ones.
if (!EMBED) try {
  for (const [n, v] of JSON.parse(localStorage.getItem("csi240-schematic-lib") ?? "[]")) st.lib.set(n, v)
} catch {}
const saveLib = () => { if (!EMBED) try { localStorage.setItem("csi240-schematic-lib", JSON.stringify([...st.lib])) } catch {} }

/* ================================================================== */
/* Number formatting                                                  */
/* ================================================================== */

function fmt(v, w, radix = st.radix) {
  v = v & MASK(w)
  if (w === 1) return String(v)
  if (radix === "bin") return v.toString(2).padStart(w, "0")
  if (radix === "hex") return "0x" + v.toString(16).toUpperCase().padStart(Math.ceil(w / 4), "0")
  if (w === 16 && v & 0x8000) return String(v - 0x10000)
  return String(v)
}
function allFormats(v, w) {
  if (w === 1) return String(v & 1)
  const lines = [`dec ${fmt(v, w, "dec")}`, `hex ${fmt(v, w, "hex")}`, `bin ${fmt(v, w, "bin")}`]
  return lines.join("\n")
}
function parseNum(str, w) {
  const s = str.trim().replace(/_/g, "")
  let v
  if (/^-?\d+$/.test(s)) v = parseInt(s, 10)
  else if (/^0x[0-9a-f]+$/i.test(s)) v = parseInt(s.slice(2), 16)
  else if (/^0b[01]+$/i.test(s)) v = parseInt(s.slice(2), 2)
  else if (/^[01]+$/.test(s) && s.length === w) v = parseInt(s, 2)
  else return null
  return v & MASK(w)
}

/* ================================================================== */
/* Part geometry: size, port positions, and how to draw it             */
/* ================================================================== */

const GATE_SHAPES = new Set(["and", "nand", "or", "xor", "not"])

function geometry(part) {
  const def = part.def
  const shape = def.shape
  const ins = def.inputs.map((p) => p[0])
  const outs = def.outputs.map((p) => p[0])
  const P = {}
  if (shape === "not") {
    P.in = { x: 0, y: 12, side: "WEST" }
    P.out = { x: 32, y: 12, side: "EAST" }
    return { w: 32, h: 24, ports: P, shape }
  }
  if (shape === "and" || shape === "nand" || shape === "or" || shape === "xor") {
    const w = shape === "nand" ? 46 : shape === "xor" ? 46 : 40
    P.a = { x: 0, y: 9, side: "WEST" }
    P.b = { x: 0, y: 27, side: "WEST" }
    P.out = { x: w, y: 18, side: "EAST" }
    return { w, h: 36, ports: P, shape }
  }
  if (shape === "mux") {
    const data = ins.filter((n) => n !== "sel")
    const gap = data.length > 2 ? 15 : 20
    const h = Math.max(58, data.length * gap + 26)
    const w = data.length > 2 ? 40 : 36
    data.forEach((n, i) => (P[n] = { x: 0, y: 14 + i * gap + (data.length > 2 ? 0 : 0), side: "WEST" }))
    P.sel = { x: w / 2, y: h - 5, side: "SOUTH" }
    P.out = { x: w, y: h / 2, side: "EAST" }
    return { w, h, ports: P, shape, data }
  }
  if (shape === "dmux") {
    const gap = outs.length > 2 ? 15 : 20
    const h = Math.max(58, outs.length * gap + 26)
    const w = outs.length > 2 ? 40 : 36
    P.in = { x: 0, y: h / 2, side: "WEST" }
    P.sel = { x: w / 2, y: h - 5, side: "SOUTH" }
    outs.forEach((n, i) => (P[n] = { x: w, y: 14 + i * gap, side: "EAST" }))
    return { w, h, ports: P, shape, data: outs }
  }
  // labelled box (also DFF)
  const head = 22
  const row = 17
  const lin = Math.max(...ins.map((n) => n.length), 0)
  const lout = Math.max(...outs.map((n) => n.length), 0)
  const stateLine = def.clocked && !def.composite ? 16 : 0
  const w = Math.max(64, part.chip.length * 7.2 + 20, (lin + lout) * 6.2 + 34, def.clocked ? 92 : 0)
  const n = Math.max(ins.length, outs.length)
  const h = head + n * row + 6 + stateLine
  ins.forEach((p, i) => (P[p] = { x: 0, y: head + row / 2 + i * row + (n - ins.length) * row / 2, side: "WEST" }))
  outs.forEach((p, i) => (P[p] = { x: w, y: head + row / 2 + i * row + (n - outs.length) * row / 2, side: "EAST" }))
  return { w, h, ports: P, shape: "box" }
}

function el(tag, attrs = {}, parent) {
  const e = document.createElementNS(SVGNS, tag)
  for (const [k, v] of Object.entries(attrs)) if (v !== undefined && v !== null) e.setAttribute(k, v)
  if (parent) parent.appendChild(e)
  return e
}
function text(parent, x, y, str, attrs = {}) {
  const t = el("text", { x, y, ...attrs }, parent)
  t.textContent = str
  return t
}

function drawPart(g, part, geo) {
  const { w, h, shape } = geo
  g.classList.add("gate")
  if (shape === "and" || shape === "nand") {
    el("path", { class: "body", d: `M0.5 0.5 H20 A17.5 17.5 0 0 1 20 35.5 H0.5 Z` }, g)
    if (shape === "nand") el("circle", { class: "bubble", cx: 41.5, cy: 18, r: 3.5 }, g)
  } else if (shape === "or" || shape === "xor") {
    const o = shape === "xor" ? 6 : 0
    el("path", { class: "body", d: `M${o} 0.5 Q${o + 24} 0.5 ${o + 40} 18 Q${o + 24} 35.5 ${o} 35.5 Q${o + 9} 18 ${o} 0.5 Z` }, g)
    if (shape === "xor") el("path", { class: "stub", d: `M0 0.5 Q9 18 0 35.5` }, g)
    el("path", { class: "stub", d: `M0 9 H${o + 4.2} M0 27 H${o + 4.2}` }, g)
  } else if (shape === "not") {
    el("path", { class: "body", d: `M0.5 1 L24 12 L0.5 23 Z` }, g)
    el("circle", { class: "bubble", cx: 27.5, cy: 12, r: 3.5 }, g)
  } else if (shape === "mux") {
    el("path", { class: "body", d: `M0.5 0.5 L${w - 0.5} 10 L${w - 0.5} ${h - 10} L0.5 ${h - 0.5} Z` }, g)
    geo.data.forEach((n) => {
      const p = geo.ports[n]
      text(g, 4, p.y + 3.5, geo.data.length > 2 ? n : n === "a" ? "0" : "1", { class: "glyph" })
    })
    text(g, w / 2, h - 11, "sel", { class: "glyph", "text-anchor": "middle" })
  } else if (shape === "dmux") {
    el("path", { class: "body", d: `M0.5 10 L${w - 0.5} 0.5 L${w - 0.5} ${h - 0.5} L0.5 ${h - 10} Z` }, g)
    geo.data.forEach((n) => {
      const p = geo.ports[n]
      text(g, w - 4, p.y + 3.5, n, { class: "glyph", "text-anchor": "end" })
    })
    text(g, w / 2, h - 11, "sel", { class: "glyph", "text-anchor": "middle" })
  } else {
    const rx = st.corner.part
    el("rect", { class: "body", x: 0.5, y: 0.5, width: w - 1, height: h - 1, rx }, g)
    if (part.def.composite) {
      // your own chip: a second inner outline, like a sub-drawing
      g.classList.add("composite")
      el("rect", { class: "inner", x: 3.5, y: 3.5, width: w - 7, height: h - 7, rx: Math.max(0, rx - 1.5) }, g)
    }
    text(g, w / 2, 15, part.chip, { class: "title", "text-anchor": "middle" })
    el("line", { x1: 0.5, x2: w - 0.5, y1: 21.5, y2: 21.5, stroke: "var(--hair)" }, g)
    for (const [n] of part.def.inputs) {
      const p = geo.ports[n]
      text(g, 6, p.y + 3.5, n, { class: "pinl" })
    }
    for (const [n] of part.def.outputs) {
      const p = geo.ports[n]
      text(g, w - 6, p.y + 3.5, n, { class: "pinl", "text-anchor": "end" })
    }
    if (part.def.clocked) {
      // clock marker on the bottom edge
      el("path", { class: "stub", d: `M${w / 2 - 6} ${h - 0.5} L${w / 2} ${h - 7} L${w / 2 + 6} ${h - 0.5}` }, g)
    }
  }
  if (part.def.clocked && !part.def.composite) {
    const s = text(g, shape === "box" ? w / 2 : w / 2, h - 11, "", { class: "state", "text-anchor": "middle" })
    if (shape !== "box") s.setAttribute("y", h + 13)
    return { state: s }
  }
  return {}
}

/* ================================================================== */
/* Build the ELK graph from the netlist                                */
/* ================================================================== */

function ioSize(name, width, isInput) {
  const nameW = name.length * CHAR + 4 + (width > 1 ? String(width).length * 6 + 6 : 0)
  const valW = width === 1 ? 20 : Math.max(48, (width === 16 ? 6 : Math.ceil(width / 3) + 2) * CHAR + 12)
  return { w: Math.ceil(nameW + valW + 22), h: 26, valW, nameW }
}

function buildGraph(net) {
  const children = []
  const edges = []
  const meta = new Map()
  const geos = new Map()
  const io = new Map()
  const consts = new Map()
  let ei = 0

  for (const p of net.inputs) {
    const s = ioSize(p.name, p.width, true)
    io.set(`in:${p.name}`, { ...s, name: p.name, width: p.width, kind: "in" })
    children.push({
      id: `in:${p.name}`, width: s.w, height: s.h,
      ports: [{ id: `in:${p.name}.o`, x: s.w, y: s.h / 2, width: 0, height: 0, layoutOptions: { "elk.port.side": "EAST" } }],
      layoutOptions: { "elk.portConstraints": "FIXED_POS", "elk.layered.layering.layerConstraint": "FIRST" },
    })
  }
  for (const part of net.parts) {
    const geo = geometry(part)
    geos.set(part.id, geo)
    children.push({
      id: part.id, width: geo.w, height: geo.h,
      ports: Object.entries(geo.ports).map(([n, p]) => ({
        id: `${part.id}.${n}`, x: p.x, y: p.y, width: 0, height: 0, layoutOptions: { "elk.port.side": p.side },
      })),
      layoutOptions: { "elk.portConstraints": "FIXED_POS" },
    })
  }
  // An output set in slices by several parts (out[0..7]=..., out[8..15]=...) gets one port per slice,
  // high bits on top, so the wires and their labels don't land on top of each other.
  const outPort = new Map() // link -> port id
  for (const p of net.outputs) {
    const writers = []
    for (const part of net.parts) for (const l of part.outs) if (l.sig === p.name) writers.push(l)
    writers.sort((a, b) => b.slo - a.slo)
    const n = Math.max(1, writers.length)
    const s = ioSize(p.name, p.width, false)
    s.h = 26 + (n - 1) * 18
    io.set(`out:${p.name}`, { ...s, name: p.name, width: p.width, kind: "out" })
    const ports = []
    for (let j = 0; j < n; j++) {
      const id = `out:${p.name}.i${j}`
      ports.push({ id, x: 0, y: 13 + j * 18, width: 0, height: 0, layoutOptions: { "elk.port.side": "WEST" } })
      if (writers[j]) outPort.set(writers[j], id)
    }
    children.push({
      id: `out:${p.name}`, width: s.w, height: s.h,
      ports,
      layoutOptions: { "elk.portConstraints": "FIXED_POS", "elk.layered.layering.layerConstraint": "LAST" },
    })
  }

  const sliceText = (name, lo, hi, full) => (lo === 0 && hi === full - 1 ? null : `${name}[${lo}${hi !== lo ? ".." + hi : ""}]`)

  for (const part of net.parts) {
    for (const l of part.ins) {
      const pinW = part.def.inMap[l.pin]
      const bits = l.phi - l.plo + 1
      const dstLabel = sliceText(l.pin, l.plo, l.phi, pinW)
      let source
      const m = { bits, dst: part.id, dstPin: l.pin, dstLabel, srcLabel: null }
      if (l.const !== undefined) {
        const kid = `k${consts.size}`
        consts.set(kid, { value: l.const, bits, label: l.const ? "true" : "false" })
        children.push({
          id: kid, width: 34, height: 16,
          ports: [{ id: `${kid}.o`, x: 34, y: 8, width: 0, height: 0, layoutOptions: { "elk.port.side": "EAST" } }],
          layoutOptions: { "elk.portConstraints": "FIXED_POS" },
        })
        source = `${kid}.o`
        Object.assign(m, { kind: "const", value: l.const, src: kid })
      } else {
        const s = net.signals.get(l.sig)
        if (s.kind === "in") {
          source = `in:${s.name}.o`
          Object.assign(m, { kind: "in", src: `in:${s.name}`, sig: s.name, slo: l.slo, srcLabel: sliceText(s.name, l.slo, l.shi, s.width) })
        } else {
          const d = s.driver
          source = `${d.part}.${d.pin}`
          const dpw = net.parts.find((p) => p.id === d.part).def.outMap[d.pin]
          Object.assign(m, { kind: "wire", src: d.part, sig: s.name, srcLabel: sliceText(d.pin, d.plo, d.phi, dpw) })
        }
      }
      const id = `e${ei++}`
      meta.set(id, m)
      edges.push({ id, sources: [source], targets: [`${part.id}.${l.pin}`] })
    }
    for (const l of part.outs) {
      const s = net.signals.get(l.sig)
      if (s.kind !== "out") continue
      const pinW = part.def.outMap[l.pin]
      const id = `e${ei++}`
      meta.set(id, {
        kind: "out", src: part.id, dst: `out:${s.name}`, sig: s.name, part: part.id, pin: l.pin, plo: l.plo, bits: l.phi - l.plo + 1,
        srcLabel: sliceText(l.pin, l.plo, l.phi, pinW), dstLabel: sliceText(s.name, l.slo, l.shi, s.width),
      })
      edges.push({ id, sources: [`${part.id}.${l.pin}`], targets: [outPort.get(l)] })
    }
  }

  const graph = {
    id: "root",
    layoutOptions: {
      "elk.algorithm": "layered",
      "elk.direction": "RIGHT",
      "elk.edgeRouting": "ORTHOGONAL",
      "elk.layered.spacing.nodeNodeBetweenLayers": "54",
      "elk.layered.spacing.edgeNodeBetweenLayers": "16",
      "elk.layered.spacing.edgeEdgeBetweenLayers": "10",
      "elk.spacing.nodeNode": "26",
      "elk.spacing.edgeEdge": "10",
      "elk.spacing.edgeNode": "14",
      "elk.layered.considerModelOrder.strategy": "NODES_AND_EDGES",
      "elk.layered.crossingMinimization.forceNodeModelOrder": "true",
      "elk.layered.nodePlacement.strategy": "NETWORK_SIMPLEX",
      "elk.layered.unnecessaryBendpoints": "false",
      "elk.padding": "[top=30,left=30,bottom=40,right=30]",
    },
    children,
    edges,
  }
  return { graph, meta, geos, io, consts, net }
}

function signature(net) {
  const parts = net.parts.map((p) => p.chip + "(" + [...p.ins, ...p.outs].map((l) => `${l.pin}${l.plo}.${l.phi}=${l.sig ?? l.const}${l.slo}.${l.shi}`).join(",") + ")")
  return net.name + "|" + net.inputs.map((p) => p.name + p.width).join(",") + "|" + net.outputs.map((p) => p.name + p.width).join(",") + "|" + parts.join(";")
}

/* ================================================================== */
/* Render                                                              */
/* ================================================================== */

/* ---------- corners ----------
 * The IDE's corner setting reaches the drawing as two unitless numbers:
 * --corner-part (part boxes; today's 4 when unset) and --corner-wire (wire bends; sharp when unset).
 */
function cornerVar(name, fallback) {
  const v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name))
  return Number.isFinite(v) && v >= 0 ? v : fallback
}

const ptKey = (p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`

// Drop repeated points and points in the middle of a straight run, so every inner point is a real bend.
function cleanPoints(pts) {
  const out = []
  for (const p of pts) {
    const a = out[out.length - 1]
    if (a && Math.abs(a.x - p.x) < 0.05 && Math.abs(a.y - p.y) < 0.05) continue
    const b = out[out.length - 2]
    if (a && b && ((Math.abs(b.x - a.x) < 0.05 && Math.abs(a.x - p.x) < 0.05) || (Math.abs(b.y - a.y) < 0.05 && Math.abs(a.y - p.y) < 0.05))) out.pop()
    out.push(p)
  }
  return out
}

// Radius for each bend of each wire. A bend gets at most half of each segment next to it, and a corner
// that several wires share (one trunk) gets the smallest of their radii, so they draw as one line.
// Bends on a junction dot stay sharp: there the wires split, and the dot sits on the corner.
function planBends(edges, r) {
  const jun = []
  for (const e of edges) for (const p of e.junctionPoints ?? []) jun.push(p)
  const onDot = (p) => jun.some((q) => Math.abs(q.x - p.x) < 0.75 && Math.abs(q.y - p.y) < 0.75)
  // distance from corner p to the nearest dot on the straight segment p–a (the arc must end before it)
  const dotRoom = (p, a) => {
    let room = Infinity
    for (const q of jun) {
      const onSeg = Math.abs(p.x - a.x) < 0.05
        ? Math.abs(q.x - p.x) < 0.75 && (q.y - p.y) * (q.y - a.y) <= 0
        : Math.abs(q.y - p.y) < 0.75 && (q.x - p.x) * (q.x - a.x) <= 0
      if (onSeg) room = Math.min(room, Math.hypot(q.x - p.x, q.y - p.y))
    }
    return room
  }
  const plans = new Map()
  const shared = new Map() // bend position -> smallest radius
  for (const e of edges) {
    const sec = e.sections?.[0]
    if (!sec) continue
    const pts = cleanPoints([sec.startPoint, ...(sec.bendPoints ?? []), sec.endPoint])
    const radii = pts.map((p, i) => {
      if (i === 0 || i === pts.length - 1 || onDot(p)) return 0
      const a = pts[i - 1], b = pts[i + 1]
      const rr = Math.min(r, Math.hypot(p.x - a.x, p.y - a.y) / 2, Math.hypot(b.x - p.x, b.y - p.y) / 2, dotRoom(p, a), dotRoom(p, b))
      const k = ptKey(p)
      shared.set(k, Math.min(shared.get(k) ?? Infinity, rr))
      return rr
    })
    plans.set(e.id, { pts, radii })
  }
  for (const { pts, radii } of plans.values()) radii.forEach((rr, i) => { if (rr > 0) radii[i] = shared.get(ptKey(pts[i])) })
  return plans
}

// An orthogonal wire with each bend drawn as a quarter circle of its planned radius.
function roundedPath({ pts, radii }) {
  const f = (n) => n.toFixed(1)
  let d = `M${f(pts[0].x)} ${f(pts[0].y)}`
  for (let i = 1; i < pts.length; i++) {
    const p = pts[i], rr = radii[i]
    if (!(rr >= 0.5)) { d += ` L${f(p.x)} ${f(p.y)}`; continue }
    const a = pts[i - 1], b = pts[i + 1]
    const l1 = Math.hypot(p.x - a.x, p.y - a.y), l2 = Math.hypot(b.x - p.x, b.y - p.y)
    const u = { x: (p.x - a.x) / l1, y: (p.y - a.y) / l1 }, v = { x: (b.x - p.x) / l2, y: (b.y - p.y) / l2 }
    const sweep = u.x * v.y - u.y * v.x > 0 ? 1 : 0
    d += ` L${f(p.x - u.x * rr)} ${f(p.y - u.y * rr)} A${f(rr)} ${f(rr)} 0 0 ${sweep} ${f(p.x + v.x * rr)} ${f(p.y + v.y * rr)}`
  }
  return d
}

function render(built, laid) {
  const { meta, geos, io, consts } = built
  st.built = built
  st.laid = laid
  st.corner = { part: cornerVar("--corner-part", 4), wire: cornerVar("--corner-wire", 0) }
  const bends = st.corner.wire > 0 ? planBends(laid.edges, st.corner.wire) : null
  stopFlow()
  ui.tip.hidden = true
  ui.vp.replaceChildren()
  const gEdges = el("g", { class: "edges" }, ui.vp)
  const gTags = el("g", { class: "tags" }, ui.vp)
  const gNodes = el("g", { class: "nodes" }, ui.vp)
  const els = { edges: new Map(), ins: new Map(), outs: new Map(), parts: new Map(), consts: new Map() }
  const nodeById = new Map(laid.children.map((c) => [c.id, c]))
  let minX = Infinity, maxX = -Infinity

  for (const e of laid.edges) {
    const m = meta.get(e.id)
    const g = el("g", { class: "edge" }, gEdges)
    const sec = e.sections?.[0]
    if (!sec) continue
    const pts = [sec.startPoint, ...(sec.bendPoints ?? []), sec.endPoint]
    const d = bends ? roundedPath(bends.get(e.id)) : pts.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ")
    const bus = m.bits > 1
    const path = el("path", { class: "wire" + (bus ? " bus" : ""), d }, g)
    const hit = el("path", { class: "wire-hit", d }, g)
    const dots = (e.junctionPoints ?? []).map((p) => el("circle", { class: "dot", cx: p.x, cy: p.y, r: bus ? 3.4 : 2.6 }, g))
    // slice labels near the ends
    // Slice labels sit at the wire's far end: several wires can leave one port, but each ends at its own.
    const label = m.srcLabel && m.dstLabel ? `${m.srcLabel} → ${m.dstLabel}` : m.srcLabel ?? m.dstLabel
    if (label) text(g, sec.endPoint.x - 5, sec.endPoint.y - 4, label, { class: "slice", "text-anchor": "end" })
    // value tag on buses: on the longest horizontal segment
    let tag = null
    if (bus) {
      let best = null
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1]
        if (Math.abs(a.y - b.y) < 0.5) {
          const len = Math.abs(b.x - a.x)
          if (!best || len > best.len) best = { len, x: (a.x + b.x) / 2, y: a.y }
        }
      }
      if (best && best.len > 40) {
        tag = el("g", { class: "bustag", transform: `translate(${best.x.toFixed(1)} ${best.y.toFixed(1)})` }, gTags)
        tag._rect = el("rect", { x: -20, y: -8, width: 40, height: 16, rx: Math.min(8, st.corner.part * 0.75) }, tag)
        tag._text = text(tag, 0, 3.5, "", { "text-anchor": "middle" })
        tag._maxLen = best.len - 8
      }
    }
    minX = Math.min(minX, sec.startPoint.x)
    maxX = Math.max(maxX, sec.startPoint.x)
    // the flow animation draws along the real path, rounded bends included
    let len = 0
    try { len = path.getTotalLength() } catch {}
    if (!(len > 0)) for (let i = 1; i < pts.length; i++) len += Math.abs(pts[i].x - pts[i - 1].x) + Math.abs(pts[i].y - pts[i - 1].y)
    const rec = { g, path, hit, d, len, dots, tag, meta: m, x: sec.startPoint.x, value: null }
    els.edges.set(e.id, rec)
    hit.addEventListener("pointerenter", (ev) => showEdgeTip(ev, rec))
    hit.addEventListener("pointermove", moveTip)
    hit.addEventListener("pointerleave", () => hideTip(rec))
  }
  els.minX = minX
  els.maxX = maxX

  for (const c of laid.children) {
    const g = el("g", { transform: `translate(${c.x} ${c.y})` }, gNodes)
    if (c.id.startsWith("in:") || c.id.startsWith("out:")) {
      const info = io.get(c.id)
      drawIO(g, c, info, els)
    } else if (consts.has(c.id)) {
      const k = consts.get(c.id)
      g.classList.add("const")
      el("rect", { x: 0.5, y: 0.5, width: c.width - 1, height: c.height - 1, rx: st.corner.part * 0.75 }, g)
      text(g, c.width / 2, 11.5, k.label, { "text-anchor": "middle" })
    } else {
      const part = built.net.parts.find((p) => p.id === c.id)
      const geo = geos.get(c.id)
      const refs = drawPart(g, part, geo)
      els.parts.set(c.id, { g, part, ...refs })
      // An edit that keeps the structure skips the redraw, so look the part up
      // again when it is used: its line may have moved.
      const cur = () => st.net?.parts.find((p) => p.id === c.id) ?? part
      g.addEventListener("pointerenter", (ev) => showPartTip(ev, cur()))
      g.addEventListener("pointermove", moveTip)
      g.addEventListener("pointerleave", () => hideTip())
      g.addEventListener("click", (ev) => {
        ev.stopPropagation()
        const line = cur().line
        if (EMBED) toParent({ type: "csi240:goto", line })
        else gotoLine(line)
      })
      if (part.def.composite) g.addEventListener("dblclick", (ev) => {
        ev.stopPropagation()
        if (EMBED) toParent({ type: "csi240:open", chip: part.chip })
        else openHelper(part.chip)
      })
    }
  }
  st.els = els
  st.bounds = { w: laid.width, h: laid.height }
}

function drawIO(g, c, info, els) {
  const isIn = info.kind === "in"
  g.classList.add("io", isIn ? "input" : "output")
  const w = c.width, h = c.height
  // today's look at the default 4: pill-shaped boxes and switches, slightly rounded value boxes
  const k = st.corner.part
  const rBox = Math.min(13, k * 3.25), rSw = Math.min(9, k * 2.25), rVal = Math.min(7, k)
  el("rect", { class: "box", x: 0.5, y: 0.5, width: w - 1, height: h - 1, rx: rBox }, g)
  const rec = { g, info }
  const valW = info.valW
  if (isIn) {
    text(g, 11, 17, info.name, { class: "name" })
    const vx = w - valW - 5
    if (info.width === 1) {
      rec.sw = el("rect", { class: "sw", x: vx, y: 4, width: valW, height: 18, rx: rSw }, g)
      rec.txt = text(g, vx + valW / 2, 17, "0", { class: "swtxt", "text-anchor": "middle" })
    } else {
      rec.sw = el("rect", { class: "valbox", x: vx, y: 4, width: valW, height: 18, rx: rVal }, g)
      rec.txt = text(g, vx + valW - 5, 17, "0", { class: "val", "text-anchor": "end" })
      text(g, 11 + info.name.length * CHAR + 2, 10, String(info.width), { class: "slice" })
    }
    g.setAttribute("tabindex", "0")
    g.setAttribute("role", "button")
    g.setAttribute("aria-label", `Input ${info.name}${info.width > 1 ? ` (${info.width} bits)` : ""}`)
    const act = (ev) => { ev.stopPropagation(); onInputClick(info, g) }
    g.addEventListener("click", act)
    g.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); act(ev) } })
    g.addEventListener("pointerdown", (ev) => ev.stopPropagation())
    els.ins.set(info.name, rec)
  } else {
    const vx = 5
    const dy = (h - 26) / 2
    if (info.width === 1) {
      rec.sw = el("rect", { class: "sw", x: vx, y: 4 + dy, width: valW, height: 18, rx: rSw }, g)
      rec.txt = text(g, vx + valW / 2, 17 + dy, "0", { class: "swtxt", "text-anchor": "middle" })
    } else {
      rec.sw = el("rect", { class: "valbox", x: vx + 6, y: 4 + dy, width: valW, height: 18, rx: rVal }, g)
      rec.txt = text(g, vx + 6 + valW - 5, 17 + dy, "0", { class: "val", "text-anchor": "end" })
    }
    text(g, vx + valW + (info.width === 1 ? 7 : 13), 17 + dy, info.name, { class: "name" })
    rec.exp = text(g, w / 2, h + 14, "", { class: "expect", "text-anchor": "middle" })
    els.outs.set(info.name, rec)
  }
  g.addEventListener("pointerenter", (ev) => showIOTip(ev, info))
  g.addEventListener("pointermove", moveTip)
  g.addEventListener("pointerleave", () => hideTip())
}

/* ---------- value updates ---------- */

function edgeValue(m) {
  const sim = st.sim
  if (m.kind === "out" && !sim.pinVals.has(m.part)) return 0
  if (m.kind === "const") return m.value
  if (m.kind === "in") return (sim.values.get(m.sig) >>> m.slo) & MASK(m.bits)
  if (m.kind === "wire") return sim.values.get(m.sig)
  if (m.kind === "out") return (sim.pinVals.get(m.part)[m.pin] >>> m.plo) & MASK(m.bits)
  return 0
}

function paintEdge(rec, v) {
  rec.value = v
  const on = v !== 0
  rec.path.classList.toggle("one", on)
  for (const d of rec.dots) d.classList.toggle("one", on)
  if (rec.tag) paintTag(rec, v)
}

/* ---------- signal flow ----------
 * A change travels: each wire that changed draws its new value from its
 * source end to its far end, and a part passes the change on only after its
 * input wires have arrived. Wires that did not change stay still, so the
 * animation shows exactly which path a change took.
 */
const FLOW = { gate: 80, maxMs: 950, msPerPx: 0.9, minMsPerPx: 0.32 }

function stopFlow() {
  for (const t of st.timers) clearTimeout(t)
  st.timers = []
  for (const f of st.flows ?? []) f.finish()
  st.flows = []
}

function later(ms, fn) {
  st.timers.push(setTimeout(fn, ms))
}

// A part or output flashes in the accent colour and settles back.
// Built with Web Animations so every flash is scheduled up front on one clock.
const PULSE = {
  pass: { sel: ".body, .bubble", ms: 300 },
  clocked: { sel: ".body, .stub", ms: 480, fill: true },
  arrive: { sel: ".box", ms: 400 },
  sampled: { sel: ".state", ms: 520, text: true },
}
function pulse(g, kind, delay = 0) {
  const p = PULSE[kind]
  const css = getComputedStyle(document.documentElement)
  const accent = css.getPropertyValue("--accent").trim()
  const soft = css.getPropertyValue("--accent-soft").trim()
  const timing = { duration: p.ms, delay, easing: "cubic-bezier(0.16, 1, 0.3, 1)" }
  for (const t of g.querySelectorAll(p.sel)) {
    // colour only: animating stroke width re-rasterises the whole drawing
    const k = p.text ? { fill: accent } : { stroke: accent }
    if (p.fill && t.classList.contains("body")) k.fill = soft
    const a = t.animate([k, {}], timing)
    st.flows.push({ finish: () => a.cancel() })
  }
}

// Draw the new value along one wire: an eraser in the paper colour, the new
// stroke on top, and a short spark at the front. All three share one dash clock.
function flowEdge(rec, v, startMs, durMs) {
  const L = Math.max(1, rec.len)
  const bus = rec.meta.bits > 1
  const one = v !== 0
  const wave = document.createElementNS(SVGNS, "g")
  wave.setAttribute("class", "wave")
  const mk = (cls) => {
    const p = document.createElementNS(SVGNS, "path")
    p.setAttribute("d", rec.d)
    p.setAttribute("class", cls)
    wave.appendChild(p)
    return p
  }
  const erase = mk("wave-erase" + (bus ? " bus" : ""))
  const line = mk("wire" + (bus ? " bus" : "") + (one ? " one" : ""))
  const spark = mk("spark" + (one ? " one" : "") + (bus ? " bus" : ""))
  rec.g.insertBefore(wave, rec.hit)
  const S = 16
  for (const p of [erase, line]) {
    p.style.strokeDasharray = `${L} ${L + 2}`
    p.style.strokeDashoffset = L
  }
  spark.style.strokeDasharray = `${S} ${L + S + 4}`
  spark.style.strokeDashoffset = S
  spark.style.opacity = 0
  const timing = { duration: durMs, delay: startMs, easing: "linear", fill: "both" }
  const anims = [
    erase.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }], timing),
    line.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }], timing),
    spark.animate(
      [
        { strokeDashoffset: S, opacity: 0 },
        { strokeDashoffset: S - L * 0.08, opacity: 1, offset: 0.08 },
        { strokeDashoffset: S - L * 0.92, opacity: 1, offset: 0.92 },
        { strokeDashoffset: S - L, opacity: 0 },
      ],
      timing,
    ),
  ]
  let done = false
  const f = {
    finish() {
      if (done) return
      done = true
      for (const a of anims) a.cancel()
      rec.g.classList.add("snap")
      paintEdge(rec, v)
      wave.remove()
      requestAnimationFrame(() => rec.g.classList.remove("snap"))
    },
  }
  anims[1].onfinish = () => f.finish()
  later(startMs + durMs + 80, () => f.finish())
  // junction dots and the bus value change as the front passes them
  later(startMs + durMs * 0.5, () => {
    if (done) return
    for (const dt of rec.dots) dt.classList.toggle("one", one)
    if (rec.tag) paintTag(rec, v)
  })
  st.flows.push(f)
  return anims[1]
}

function paintTag(rec, v) {
  const s = fmt(v, rec.meta.bits)
  const w = Math.max(24, s.length * 6.1 + 10)
  rec.tag.style.display = w > rec.tag._maxLen ? "none" : ""
  rec.tag._text.textContent = s
  rec.tag._rect.setAttribute("x", -w / 2)
  rec.tag._rect.setAttribute("width", w)
  rec.tag.classList.toggle("one", v !== 0)
}

function paintOut(name, rec) {
  const v = st.sim.values.get(name)
  rec.txt.textContent = fmt(v, rec.info.width)
  rec.g.classList.toggle("one", v !== 0)
}

// Work out when each changed wire starts and how long it takes.
// Times are in pixels of wire (plus a fixed cost per part), scaled to ms later.
function planFlow(changed, cause) {
  const byDst = new Map()
  for (const c of changed) {
    const k = c.rec.meta.dst
    if (!byDst.has(k)) byDst.set(k, [])
    byDst.get(k).push(c)
  }
  const arrive = new Map() // node id -> px time the change is ready to leave it
  const nodeTime = (id) => {
    if (arrive.has(id)) return arrive.get(id)
    return id.startsWith("in:") || id.startsWith("k") ? 0 : null
  }
  const clockedRoot = cause === "tock"
  for (const part of st.net.order) {
    const ins = byDst.get(part.id) ?? []
    let t = 0
    if (!(clockedRoot && part.def.clocked)) {
      for (const c of ins) {
        const s = nodeTime(c.rec.meta.src)
        if (s !== null) t = Math.max(t, s + c.rec.len)
      }
    }
    // clocked parts start their change on the clock edge, after a short beat
    const lead = clockedRoot && part.def.clocked ? FLOW.gate * 2 : 0
    arrive.set(part.id, (ins.length || lead ? t + FLOW.gate : 0) + lead)
  }
  let max = 0
  for (const c of changed) {
    const s = nodeTime(c.rec.meta.src) ?? 0
    c.start = s
    c.end = s + c.rec.len
    max = Math.max(max, c.end)
  }
  return { arrive, max }
}

function updateValues(animate, cause = "input") {
  if (!st.els || !st.sim) return
  // a chip with a new structure is still being laid out: the drawing on screen belongs to the old one
  if ((st.sim.net._drawSig ??= signature(st.sim.net)) !== st.sig) return
  stopFlow()
  const motion = animate && st.ripple && !matchMedia("(prefers-reduced-motion: reduce)").matches
  const changed = []
  for (const rec of st.els.edges.values()) {
    const v = edgeValue(rec.meta)
    if (rec.value === v) continue
    if (motion && rec.value !== null) changed.push({ rec, v })
    else paintEdge(rec, v)
  }
  for (const [name, rec] of st.els.ins) {
    const v = st.sim.values.get(name)
    rec.txt.textContent = fmt(v, rec.info.width)
    rec.g.classList.toggle("one", v !== 0)
  }

  if (motion && cause !== "tick") {
    if (cause === "tock") {
      for (const rec of st.els.parts.values()) if (rec.part.def.clocked) pulse(rec.g, "clocked")
    }
    const { arrive, max } = planFlow(changed, cause)
    const k = Math.max(FLOW.minMsPerPx, Math.min(FLOW.msPerPx, FLOW.maxMs / Math.max(1, max)))
    let lastMs = 0
    for (const c of changed) {
      c.startMs = c.start * k
      c.endMs = c.startMs + Math.max(60, c.rec.len * k)
      lastMs = Math.max(lastMs, c.endMs)
      c.anim = flowEdge(c.rec, c.v, c.startMs, c.endMs - c.startMs)
    }
    // a part flashes as the change reaches it and passes through
    const srcs = new Set(changed.map((c) => c.rec.meta.src))
    for (const [id, rec] of st.els.parts) {
      if (!srcs.has(id) || rec.part.def.clocked && cause === "tock") continue
      pulse(rec.g, "pass", (arrive.get(id) - FLOW.gate) * k)
    }
    // each output takes its new value the moment its last changed wire lands
    const outLast = new Map()
    for (const c of changed) {
      if (c.rec.meta.kind !== "out") continue
      const prev = outLast.get(c.rec.meta.sig)
      if (!prev || c.endMs > prev.endMs) outLast.set(c.rec.meta.sig, c)
    }
    const gen = (st.flowGen = (st.flowGen ?? 0) + 1)
    for (const [name, rec] of st.els.outs) {
      const c = outLast.get(name)
      if (!c) { paintOut(name, rec); continue }
      const commit = () => { if (gen === st.flowGen) paintOut(name, rec) }
      c.anim.finished.then(commit, commit)
      pulse(rec.g, "arrive", c.endMs)
    }
    later(lastMs, markExpected)
  } else {
    for (const c of changed) paintEdge(c.rec, c.v)
    for (const [name, rec] of st.els.outs) paintOut(name, rec)
    markExpected()
    if (motion && cause === "tick") {
      for (const rec of st.els.parts.values()) if (rec.part.def.clocked) pulse(rec.g, "sampled")
    }
  }

  for (const rec of st.els.parts.values()) {
    if (!rec.state || rec.part.def.composite) continue
    const s = st.sim.partState(rec.part.id)
    const pend = st.sim.pending.get(rec.part.id)
    let label
    if (typeof s === "object") {
      const a = st.sim.pinVals.get(rec.part.id)?.address ?? 0
      label = `[${a}] = ${fmt(s.mem[a], 16)}`
      if (pend) label += `  ← [${pend.addr}] ${fmt(pend.val, 16)}`
    } else {
      const w = rec.part.def.outputs[0][1]
      label = `= ${fmt(s, w)}`
      if (st.sim.pending.has(rec.part.id) && pend !== s) label += `  next ${fmt(pend, w)}`
    }
    rec.state.textContent = label
  }
  ui.timeLabel.textContent = `time ${st.sim.timeLabel()}`
  $("tickBtn").disabled = st.sim.half
  $("tockBtn").disabled = !st.sim.half
}

// When a test row is selected, mark outputs whose value differs from the .cmp.
function markExpected() {
  if (!st.els) return
  const row = st.selRow >= 0 && st.result ? st.result.rows[st.selRow] : null
  for (const [name, rec] of st.els.outs) {
    let msg = ""
    if (row && row.expected) {
      const j = st.result.header.indexOf(name)
      if (j >= 0 && row.bad.includes(j)) msg = `expected ${row.expected[j].trim()}`
    }
    rec.exp.textContent = msg
    rec.g.classList.toggle("bad", !!msg)
  }
}

/* ================================================================== */
/* Tooltips and the bus-input popover                                  */
/* ================================================================== */

function tipAt(ev, html) {
  ui.tip.innerHTML = html
  ui.tip.hidden = false
  moveTip(ev)
}
function moveTip(ev) {
  if (ui.tip.hidden) return
  const r = ui.canvas.getBoundingClientRect()
  let x = ev.clientX - r.left + 14
  let y = ev.clientY - r.top + 14
  const tw = ui.tip.offsetWidth, th = ui.tip.offsetHeight
  if (x + tw > r.width - 8) x = ev.clientX - r.left - tw - 14
  if (y + th > r.height - 8) y = ev.clientY - r.top - th - 14
  ui.tip.style.left = x + "px"
  ui.tip.style.top = y + "px"
}
function hideTip(rec) {
  ui.tip.hidden = true
  if (rec) for (const r of st.els.edges.values()) r.g.classList.remove("hot")
}
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c])

function showEdgeTip(ev, rec) {
  const m = rec.meta
  // highlight every segment of the same net
  for (const r of st.els.edges.values()) {
    const same = m.kind !== "const" && r.meta.sig === m.sig && r.meta.kind === m.kind && (m.kind !== "out" || (r.meta.part === m.part && r.meta.pin === m.pin))
    r.g.classList.toggle("hot", r === rec || same)
  }
  const v = edgeValue(m)
  let name
  if (m.kind === "const") name = v ? "true" : "false"
  else if (m.kind === "in") name = m.srcLabel ?? m.sig
  else if (m.kind === "out") name = m.dstLabel ?? m.sig
  else name = m.sig
  const kind = m.kind === "in" ? "chip input" : m.kind === "out" ? "chip output" : m.kind === "const" ? "constant" : "internal wire"
  tipAt(ev, `<div class="t">${esc(name)}</div><div class="v">${kind} · ${m.bits} bit${m.bits > 1 ? "s" : ""}\n${esc(allFormats(v, m.bits))}</div>`)
}
function showIOTip(ev, info) {
  const v = st.sim.values.get(info.name)
  const action = info.kind === "in" ? (info.width === 1 ? "\nclick to flip" : "\nclick to set") : ""
  tipAt(ev, `<div class="t">${esc(info.name)}</div><div class="v">${info.kind === "in" ? "input" : "output"} · ${info.width} bit${info.width > 1 ? "s" : ""}\n${esc(allFormats(v, info.width))}${action}</div>`)
}
function showPartTip(ev, part) {
  const pv = st.sim.pinVals.get(part.id) ?? {}
  const lines = [...part.def.inputs.map((p) => ["in ", p]), ...part.def.outputs.map((p) => ["out", p])].map(
    ([k, [n, w]]) => `${k} ${n.padEnd(8)} ${fmt(pv[n] ?? 0, w)}`,
  )
  const yours = part.def.composite ? `your chip · ${part.def.file === "(editor)" ? "written below in the editor" : "from " + (part.def.file ?? part.chip + ".hdl")}\n` : ""
  const more = part.def.composite ? "\ndouble-click to open its drawing" : ""
  tipAt(ev, `<div class="t">${esc(part.chip)} <span class="muted">· line ${part.line}</span></div><div class="v">${esc(yours)}${esc(lines.join("\n"))}\nclick to see the HDL line${more}</div>`)
}

function onInputClick(info, g) {
  ui.tip.hidden = true
  leaveRowView()
  if (info.width === 1) {
    setInput(info.name, st.sim.values.get(info.name) ^ 1)
    afterInputChange()
    return
  }
  openPop(info, g)
}

// Set one of the chip's inputs from the drawing. Inside the IDE, the IDE's input pin follows.
function setInput(name, v) {
  st.sim.setInput(name, v)
  toParent({ type: "csi240:input", name, value: st.sim.values.get(name) })
}

function afterInputChange() {
  st.sim.eval()
  updateValues(true)
}

function openPop(info, g) {
  const w = info.width
  const cur = st.sim.values.get(info.name)
  const r = g.getBoundingClientRect()
  const cr = ui.canvas.getBoundingClientRect()
  ui.pop.innerHTML = `
    <label for="popIn">${esc(info.name)} <span class="muted">· ${w} bits</span></label>
    <input id="popIn" type="text" value="${esc(fmt(cur, w))}" autocomplete="off" />
    <div class="bits" style="grid-template-columns:repeat(${w},1fr)"></div>
    <div class="bitidx" style="grid-template-columns:repeat(${w},1fr)"></div>
    <div class="note">Type a number like 5, -1, 0x00FF or 0b1010, then press Enter. Or click single bits.</div>
    <div class="row"><button type="button" class="ghost" data-k="0">Set 0</button><button type="button" class="ghost" data-k="-1">Set −1</button><button type="button" class="accent" data-k="ok">Done</button></div>`
  const bitsEl = ui.pop.querySelector(".bits")
  const idxEl = ui.pop.querySelector(".bitidx")
  const input = ui.pop.querySelector("input")
  const draw = () => {
    const v = st.sim.values.get(info.name)
    bitsEl.replaceChildren()
    idxEl.replaceChildren()
    for (let i = w - 1; i >= 0; i--) {
      const b = document.createElement("button")
      b.type = "button"
      const on = (v >>> i) & 1
      b.textContent = on
      b.className = on ? "one" : ""
      b.title = `${info.name}[${i}]`
      b.addEventListener("click", () => {
        setInput(info.name, st.sim.values.get(info.name) ^ (1 << i))
        input.value = fmt(st.sim.values.get(info.name), w)
        draw()
        afterInputChange()
      })
      bitsEl.appendChild(b)
      const s = document.createElement("span")
      s.textContent = i % 4 === 0 || i === w - 1 ? i : ""
      idxEl.appendChild(s)
    }
  }
  draw()
  const apply = () => {
    const v = parseNum(input.value, w)
    if (v === null) { input.style.borderColor = "var(--bad)"; return false }
    input.style.borderColor = ""
    setInput(info.name, v)
    draw()
    afterInputChange()
    return true
  }
  input.addEventListener("keydown", (ev) => {
    if (ev.key === "Enter") { if (apply()) closePop() }
    if (ev.key === "Escape") closePop()
  })
  input.addEventListener("change", apply)
  ui.pop.querySelectorAll(".row button").forEach((b) =>
    b.addEventListener("click", () => {
      if (b.dataset.k === "ok") { apply(); closePop(); return }
      input.value = fmt(Number(b.dataset.k) & MASK(w), w)
      apply()
    }),
  )
  ui.pop.hidden = false
  let left = r.right - cr.left + 8
  if (left + 300 > cr.width) left = Math.max(8, r.left - cr.left - 308)
  ui.pop.style.left = left + "px"
  ui.pop.style.top = Math.max(8, Math.min(r.top - cr.top - 10, cr.height - ui.pop.offsetHeight - 8)) + "px"
  input.focus()
  input.select()
}
function closePop() {
  ui.pop.hidden = true
}

/* ================================================================== */
/* Pan & zoom                                                          */
/* ================================================================== */

function applyView() {
  const { x, y, k } = st.view
  ui.vp.setAttribute("transform", `translate(${x} ${y}) scale(${k})`)
}
function fit() {
  if (!st.bounds) return
  const r = ui.canvas.getBoundingClientRect()
  const k = Math.min(2, Math.max(0.2, Math.min((r.width - 20) / st.bounds.w, (r.height - 20) / st.bounds.h)))
  st.view = { k, x: (r.width - st.bounds.w * k) / 2, y: (r.height - st.bounds.h * k) / 2 }
  applyView()
}
function zoomAt(cx, cy, f) {
  st.autoFit = false // the student chose a view: keep it when the pane resizes
  const v = st.view
  const k = Math.min(4, Math.max(0.15, v.k * f))
  v.x = cx - ((cx - v.x) * k) / v.k
  v.y = cy - ((cy - v.y) * k) / v.k
  v.k = k
  applyView()
}
ui.canvas.addEventListener("wheel", (ev) => {
  ev.preventDefault()
  const r = ui.canvas.getBoundingClientRect()
  if (ev.ctrlKey || ev.metaKey) {
    // pinch on a trackpad, or Ctrl/⌘ + wheel: zoom around the pointer
    zoomAt(ev.clientX - r.left, ev.clientY - r.top, Math.exp(-ev.deltaY * (ev.deltaMode ? 0.05 : 0.01)))
  } else {
    // two-finger scroll or wheel pans
    st.autoFit = false
    st.view.x -= ev.deltaX
    st.view.y -= ev.deltaY
    applyView()
  }
}, { passive: false })
let drag = null
ui.canvas.addEventListener("pointerdown", (ev) => {
  if (ev.button !== 0 || ui.pop.contains(ev.target)) return
  closePop()
  drag = { x: ev.clientX, y: ev.clientY, vx: st.view.x, vy: st.view.y, moved: false, id: ev.pointerId }
})
ui.canvas.addEventListener("pointermove", (ev) => {
  if (!drag) return
  const dx = ev.clientX - drag.x, dy = ev.clientY - drag.y
  if (!drag.moved && Math.hypot(dx, dy) < 3) return
  if (!drag.moved) ui.canvas.setPointerCapture(drag.id) // capture only once it's a real drag, so clicks reach parts
  drag.moved = true
  st.autoFit = false
  ui.canvas.classList.add("panning")
  st.view.x = drag.vx + dx
  st.view.y = drag.vy + dy
  applyView()
})
const endDrag = () => { drag = null; ui.canvas.classList.remove("panning") }
ui.canvas.addEventListener("pointerup", endDrag)
ui.canvas.addEventListener("pointercancel", endDrag)
$("fitBtn").onclick = () => { st.autoFit = true; fit() }
$("zoomIn").onclick = () => { const r = ui.canvas.getBoundingClientRect(); zoomAt(r.width / 2, r.height / 2, 1.25) }
$("zoomOut").onclick = () => { const r = ui.canvas.getBoundingClientRect(); zoomAt(r.width / 2, r.height / 2, 0.8) }
new ResizeObserver(() => { if (st.autoFit) fit() }).observe(ui.canvas)

/* ================================================================== */
/* Editor                                                              */
/* ================================================================== */

function updateGutter(errLine, warnLines = [], hl = null) {
  const n = ui.hdl.value.split("\n").length
  const out = []
  for (let i = 1; i <= n; i++) {
    const cls = i === hl ? "hl" : i === errLine ? "err" : warnLines.includes(i) ? "warn" : ""
    out.push(cls ? `<span class="${cls}">${i}</span>` : String(i))
  }
  ui.gutter.innerHTML = out.join("\n") + "\n"
  ui.gutter.scrollTop = ui.hdl.scrollTop
}
ui.hdl.addEventListener("scroll", () => (ui.gutter.scrollTop = ui.hdl.scrollTop))
ui.hdl.addEventListener("keydown", (ev) => {
  if (ev.key === "Tab" && !ev.shiftKey) {
    ev.preventDefault()
    document.execCommand("insertText", false, "    ")
  }
})
let debounce = null
ui.hdl.addEventListener("input", () => {
  updateGutter(null)
  clearTimeout(debounce)
  debounce = setTimeout(() => rebuild({ fromTyping: true }), 350)
  if (!EMBED) try { localStorage.setItem("csi240-schematic-hdl", ui.hdl.value) } catch {}
})

function gotoLine(line) {
  if (!line) return
  const lines = ui.hdl.value.split("\n")
  let start = 0
  for (let i = 0; i < line - 1; i++) start += lines[i].length + 1
  const end = start + (lines[line - 1]?.length ?? 0)
  ui.hdl.focus({ preventScroll: true })
  ui.hdl.setSelectionRange(start, end)
  const lh = parseFloat(getComputedStyle(ui.hdl).lineHeight) || 20
  ui.hdl.scrollTop = Math.max(0, (line - 4) * lh)
  updateGutter(st.lastErrorLine, [], line)
  setTimeout(() => updateGutter(st.lastErrorLine), 1400)
}

function showMessages(list) {
  ui.messages.replaceChildren()
  for (const m of list) {
    const div = document.createElement("div")
    div.className = `msg ${m.type}`
    const tag = document.createElement("span")
    tag.className = "tag"
    tag.textContent = m.type === "error" ? "Error" : m.type === "warn" ? "Note" : "OK"
    const body = document.createElement("span")
    body.textContent = m.text
    if (m.line) {
      const b = document.createElement("button")
      b.className = "line ghost"
      b.type = "button"
      b.textContent = `line ${m.line}`
      b.onclick = () => gotoLine(m.line)
      body.appendChild(b)
    }
    div.append(tag, body)
    if (m.hint) {
      const h = document.createElement("span")
      h.className = "hint"
      h.textContent = m.hint
      div.appendChild(h)
    }
    ui.messages.appendChild(div)
  }
}

/* ================================================================== */
/* Main pipeline: parse → compile → layout → render → test             */
/* ================================================================== */

async function rebuild({ fromTyping = false, forceLayout = false } = {}) {
  const src = ui.hdl.value
  let net
  try {
    if (!src.trim()) throw new HDLError("Paste a chip's HDL to begin.")
    const chips = parseChips(src)
    const lib = new Map()
    const libProblems = []
    for (const [name, entry] of st.lib) {
      try {
        const ast = parseChips(entry.src)[0]
        ast.file = entry.file
        lib.set(ast.name, ast)
      } catch (e) {
        libProblems.push(`${entry.file}: ${e.message}${e.line ? ` (line ${e.line})` : ""}`)
      }
    }
    for (const ast of chips.slice(1)) {
      ast.file = "(editor)"
      lib.set(ast.name, ast)
    }
    st.editorHelpers = chips.slice(1).map((a) => ({ name: a.name, line: a.line }))
    st.libProblems = libProblems
    renderHelpers()
    net = compile(chips[0], lib)
  } catch (e) {
    const err = e instanceof HDLError ? e : new HDLError(String(e.message ?? e))
    renderHelpers()
    st.lastErrorLine = err.line
    updateGutter(err.line)
    showMessages([{ type: "error", text: err.message, line: err.line, hint: err.hint }])
    embedError(err.message, err.line)
    if (st.els) ui.canvas.classList.add("stale")
    else ui.empty.hidden = false
    // still show a stub's name so the test panel knows what chip this is
    const m = src.match(/CHIP\s+([A-Za-z_]\w*)/)
    setChipTitle(m ? m[1] : null, true)
    st.net = null
    refreshTestSource(m ? m[1] : null)
    return
  }
  st.lastErrorLine = null
  if (EMBED) ui.banner.hidden = true
  ui.canvas.classList.remove("stale")
  ui.empty.hidden = true
  const msgs = net.warnings.map((w) => ({ type: "warn", text: w.msg, line: w.line }))
  for (const t of st.libProblems ?? []) msgs.push({ type: "warn", text: `One of your chip files has an error, so it was skipped: ${t}` })
  if (!msgs.length) msgs.push({ type: "ok", text: `${net.name}: ${net.parts.length} part${net.parts.length > 1 ? "s" : ""}, ${net.inputs.length} input${net.inputs.length !== 1 ? "s" : ""}, ${net.outputs.length} output${net.outputs.length !== 1 ? "s" : ""}.` })
  showMessages(msgs)
  updateGutter(null, net.warnings.map((w) => w.line))

  const sig = signature(net)
  const prev = st.sim
  st.net = net
  const sim = new Sim(net)
  if (prev) for (const p of net.inputs) if (prev.values.has(p.name) && prev.net.signals.get(p.name)?.width === p.width) sim.setInput(p.name, prev.values.get(p.name))
  sim.eval()
  st.sim = sim
  leaveRowView(true)
  setChipTitle(net.name, false)
  ui.clockBar.hidden = !sim.clocked

  if (sig !== st.sig || forceLayout || !st.els) {
    const built = buildGraph(net)
    let laid
    try {
      laid = await elk.layout(built.graph)
    } catch (e) {
      showMessages([{ type: "error", text: "The layout engine could not draw this chip: " + (e.message ?? e) }])
      embedError("The layout engine could not draw this chip: " + (e.message ?? e))
      return
    }
    if (st.net !== net) return // a newer edit arrived while laying out
    const firstDraw = !st.els || st.net?.name !== st.layoutName || !fromTyping
    render(built, laid)
    st.sig = sig
    st.layoutName = net.name
    if (firstDraw || !fromTyping) { st.autoFit = true; fit() }
  }
  updateValues(false)
  refreshTestSource(net.name)
  if (st.test && !EMBED) runCurrentTest(false)
}

// Inside the IDE there is no message list: the first error goes in the banner, on one line.
function embedError(msg, line) {
  if (!EMBED) return
  const s = (line ? `Line ${line}: ` : "") + msg
  ui.banner.hidden = false
  ui.banner.className = "banner bad"
  ui.banner.innerHTML = `<span title="${esc(s)}">${esc(s)}</span>`
}

function setChipTitle(name, broken) {
  ui.chipTitle.innerHTML = name ? `${esc(name)}${broken ? '<span class="sub">fix the error to redraw</span>' : ""}` : "—"
}

/* ================================================================== */
/* Tests                                                               */
/* ================================================================== */

function refreshTestSource(chipName) {
  let t = null
  if (st.fileTest) t = { tst: st.fileTest.tst, cmp: st.fileTest.cmp, label: `your file ${st.fileTest.name}`, kind: "file" }
  else if (st.demoTest && st.demoTest.chip === chipName) t = { ...st.demoTest, label: "demo test", kind: "demo" }
  else if (chipName && OFFICIAL[chipName]) t = { tst: OFFICIAL[chipName].tst, cmp: OFFICIAL[chipName].cmp, label: `official ${chipName}.tst · project ${OFFICIAL[chipName].project}`, kind: "official" }
  st.test = t
  $("clearTestBtn").hidden = !st.fileTest
  $("runBtn").disabled = !t || !st.net
  ui.testTitle.innerHTML = t ? `Test <span class="src">${esc(t.label)}</span>` : "Test"
  if (!t) {
    st.result = null
    ui.testTable.replaceChildren()
    ui.testSummary.textContent = chipName
      ? `No official test for ${chipName}. Open a .tst file (and its .cmp) to check it.`
      : "Open a chip to see its test."
    $("nextFailBtn").hidden = true
  } else if (!st.net) {
    st.result = null
    ui.testTable.replaceChildren()
    ui.testSummary.textContent = "Fix the HDL error above to run the test."
    $("nextFailBtn").hidden = true
  }
}

function runCurrentTest(jump) {
  if (!st.test || !st.net) return
  let res
  try {
    res = runTest(st.net, st.test.tst, st.test.cmp)
  } catch (e) {
    st.result = null
    ui.testTable.replaceChildren()
    ui.testSummary.innerHTML = `<span class="fail">Test could not run:</span> ${esc(e.message)}${e.hint ? " " + esc(e.hint) : ""}`
    return
  }
  st.result = res
  drawTable(res)
  if (jump && res.firstFail >= 0) selectRow(res.firstFail)
  else if (jump) selectRow(-1)
}

function drawTable(res) {
  const total = res.rows.length
  const fails = res.rows.filter((r) => r.bad?.length).length
  const expectedRows = st.test.cmp ? st.test.cmp.split(/\r?\n/).filter((l) => l.trim().startsWith("|")).length - 1 : null
  if (!st.test.cmp) ui.testSummary.innerHTML = `${total} rows printed (no .cmp file to compare with).`
  else if (fails === 0 && total === expectedRows) ui.testSummary.innerHTML = `<span class="pass">All ${total} rows match.</span> Your chip passes this test in the viewer.`
  else if (fails === 0) ui.testSummary.innerHTML = `<span class="fail">Row count differs:</span> ${total} printed, ${expectedRows} expected.`
  else {
    const r = res.rows[res.firstFail]
    const cols = r.bad.map((j) => `${res.header[j]} is ${r.cells[j].trim()}, expected ${r.expected[j].trim()}`).join("; ")
    ui.testSummary.innerHTML = `<span class="fail">${fails} of ${total} rows fail.</span> First: row ${res.firstFail + 1}, ${esc(cols)}. Click a row to see the circuit at that moment.`
  }
  $("nextFailBtn").hidden = fails === 0

  const t = ui.testTable
  t.replaceChildren()
  const thead = document.createElement("thead")
  const hr = document.createElement("tr")
  hr.innerHTML = `<th class="n">#</th><th class="st"></th>` + res.header.map((h) => `<th>${esc(h)}</th>`).join("")
  thead.appendChild(hr)
  const tbody = document.createElement("tbody")
  const LIMIT = 1500
  res.rows.slice(0, LIMIT).forEach((r, i) => {
    const tr = document.createElement("tr")
    const bad = r.bad?.length
    tr.className = st.test.cmp ? (bad ? "fail" : r.expected ? "ok" : "") : ""
    tr.dataset.i = i
    let html = `<td class="n">${i + 1}</td><td class="st">${st.test.cmp ? (bad ? "✗" : r.expected ? "✓" : "?") : ""}</td>`
    r.cells.forEach((c, j) => {
      if (r.bad?.includes(j)) html += `<td class="bad">${esc(c.trim())}<span class="exp">want ${esc(r.expected[j].trim())}</span></td>`
      else html += `<td>${esc(c.trim())}</td>`
    })
    tr.innerHTML = html
    tr.addEventListener("click", () => selectRow(i))
    tbody.appendChild(tr)
  })
  if (res.rows.length > LIMIT) {
    const tr = document.createElement("tr")
    tr.className = "more"
    tr.innerHTML = `<td colspan="${res.header.length + 2}">… ${res.rows.length - LIMIT} more rows not shown.</td>`
    tbody.appendChild(tr)
  }
  t.append(thead, tbody)
  if (st.selRow >= 0 && st.selRow < res.rows.length) highlightRow(st.selRow)
}

function highlightRow(i) {
  ui.testTable.querySelectorAll("tr.sel").forEach((tr) => tr.classList.remove("sel"))
  const tr = ui.testTable.querySelector(`tr[data-i="${i}"]`)
  if (tr) {
    tr.classList.add("sel")
    const wrap = ui.testWrap
    const top = tr.offsetTop - wrap.clientHeight / 2
    if (tr.offsetTop < wrap.scrollTop + 28 || tr.offsetTop > wrap.scrollTop + wrap.clientHeight - 28) wrap.scrollTop = top
  }
}

function selectRow(i) {
  if (!st.result || !st.net) return
  if (i < 0) { leaveRowView(); return }
  let res
  try {
    res = runTest(st.net, st.test.tst, null, { stopAfterRow: i })
  } catch (e) {
    return
  }
  st.sim.restore(res.sim.snapshot())
  st.selRow = i
  highlightRow(i)
  const row = st.result.rows[i]
  const bad = row.bad?.length
  ui.banner.hidden = false
  ui.banner.className = "banner" + (bad ? " bad" : "")
  const where = st.sim.clocked ? ` at time <b>${esc(st.sim.timeLabel())}</b>` : ""
  const what = bad
    ? row.bad.map((j) => `<b>${esc(st.result.header[j])}</b> is ${esc(row.cells[j].trim())} but the test expects ${esc(row.expected[j].trim())}`).join("; ")
    : "every value matches"
  ui.banner.innerHTML = `<span>Showing test row <b>${i + 1}</b>${where}: ${what}.</span><button type="button" class="ghost" id="liveBtn">Back to live</button>`
  $("liveBtn").onclick = () => leaveRowView()
  updateValues(false)
}

function leaveRowView(silent) {
  if (st.selRow < 0) return
  st.selRow = -1
  ui.banner.hidden = true
  ui.testTable.querySelectorAll("tr.sel").forEach((tr) => tr.classList.remove("sel"))
  if (!silent) markExpected()
}

ui.testWrap.addEventListener("keydown", (ev) => {
  if (!st.result) return
  if (ev.key === "ArrowDown" || ev.key === "ArrowUp") {
    ev.preventDefault()
    const n = st.result.rows.length
    const i = st.selRow < 0 ? 0 : Math.max(0, Math.min(n - 1, st.selRow + (ev.key === "ArrowDown" ? 1 : -1)))
    selectRow(i)
  }
})
$("runBtn").onclick = () => runCurrentTest(true)
$("nextFailBtn").onclick = () => {
  if (!st.result) return
  const rows = st.result.rows
  for (let k = 1; k <= rows.length; k++) {
    const i = (Math.max(st.selRow, -1) + k) % rows.length
    if (rows[i].bad?.length) { selectRow(i); return }
  }
}
$("clearTestBtn").onclick = () => {
  st.fileTest = null
  refreshTestSource(st.net?.name)
  if (st.test) runCurrentTest(false)
}

/* ================================================================== */
/* Clock controls                                                      */
/* ================================================================== */

function clockTick() {
  if (!st.sim) return
  leaveRowView()
  if (!st.sim.half) { st.sim.tick(); updateValues(true, "tick") }
}
function clockTock() {
  if (!st.sim) return
  leaveRowView()
  if (st.sim.half) { st.sim.tock(); updateValues(true, "tock") }
}
// A fresh clock and fresh saved values; the inputs keep their values unless asked otherwise.
function resetClock(keepInputs = true) {
  if (!st.sim) return
  leaveRowView()
  const net = st.sim.net
  const sim = new Sim(net)
  if (keepInputs) for (const p of net.inputs) sim.setInput(p.name, st.sim.values.get(p.name))
  sim.eval()
  st.sim = sim
  updateValues(false)
}
// Inside the IDE the IDE owns the clock: the buttons ask it, and the drawing moves when it answers.
const askClock = (action) => toParent({ type: "csi240:clock", action })
$("tickBtn").onclick = () => (EMBED ? askClock("tick") : clockTick())
$("tockBtn").onclick = () => (EMBED ? askClock("tock") : clockTock())
$("cycleBtn").onclick = () => {
  if (EMBED) return askClock("step")
  if (!st.sim) return
  leaveRowView()
  if (!st.sim.half) st.sim.tick()
  st.sim.tock()
  updateValues(true, "tock")
}
$("resetBtn").onclick = () => (EMBED ? askClock("reset") : resetClock())

/* ================================================================== */
/* Toolbar, files, examples, sharing                                   */
/* ================================================================== */

document.querySelectorAll(".seg button").forEach((b) =>
  b.addEventListener("click", () => {
    st.radix = b.dataset.radix
    document.querySelectorAll(".seg button").forEach((x) => {
      x.classList.toggle("on", x === b)
      x.setAttribute("aria-checked", x === b)
    })
    for (const r of st.els?.edges.values() ?? []) r.value = null
    updateValues(false)
  }),
)
$("rippleChk").addEventListener("change", (e) => (st.ripple = e.target.checked))
$("helpBtn").onclick = () => $("help").showModal()

function setSource(src, { demoTest = null } = {}) {
  ui.hdl.value = src
  st.demoTest = demoTest
  st.fileTest = null
  st.sig = ""
  st.sim = null
  if (!EMBED) try { localStorage.setItem("csi240-schematic-hdl", src) } catch {}
  updateGutter(null)
  return rebuild()
}

const sel = $("exampleSelect")
{
  const g1 = document.createElement("optgroup")
  g1.label = "Examples"
  for (const d of DEMOS) g1.appendChild(new Option(d.title, "demo:" + d.id))
  sel.appendChild(g1)
  const byProject = {}
  for (const [n, o] of Object.entries(OFFICIAL)) (byProject[o.project] ??= []).push(n)
  for (const [proj, names] of Object.entries(byProject)) {
    const g = document.createElement("optgroup")
    g.label = `Empty stubs · project ${proj}`
    for (const n of names) g.appendChild(new Option(n, "stub:" + n))
    sel.appendChild(g)
  }
}
sel.addEventListener("change", () => {
  const v = sel.value
  sel.value = ""
  if (!v) return
  if (v.startsWith("demo:")) {
    const d = DEMOS.find((x) => x.id === v.slice(5))
    const t = d.sameTestAs ? DEMOS.find((x) => x.id === d.sameTestAs) : d
    const chip = d.hdl.match(/CHIP\s+(\w+)/)[1]
    setSource(d.hdl, { demoTest: t.tst ? { tst: t.tst, cmp: t.cmp, chip } : null })
  } else {
    setSource(OFFICIAL[v.slice(5)].stub)
  }
})

/* ---------- your own helper chips ---------- */

const chipName = (src) => src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/[^\n]*/g, "").match(/CHIP\s+([A-Za-z_]\w*)/)?.[1] ?? null
const partNames = (src) => new Set([...src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/[^\n]*/g, "").matchAll(/([A-Za-z_]\w*)\s*\(/g)].map((m) => m[1]))

function renderHelpers() {
  const box = $("helpers")
  const items = [...st.lib.values()]
  box.hidden = !items.length && !st.editorHelpers.length
  const list = $("helperList")
  list.replaceChildren()
  for (const h of st.editorHelpers) {
    const b = document.createElement("button")
    b.type = "button"
    b.className = "helper ghost"
    b.textContent = h.name
    b.title = `${h.name} is written below in the editor. Click to jump to it.`
    b.onclick = () => gotoLine(h.line)
    list.appendChild(b)
  }
  for (const h of items) {
    const name = chipName(h.src) ?? h.file
    const wrap = document.createElement("span")
    wrap.className = "helper"
    const b = document.createElement("button")
    b.type = "button"
    b.className = "ghost"
    b.textContent = name
    b.title = `From ${h.file}. Click to draw ${name} on its own.`
    b.onclick = () => openHelper(name)
    const x = document.createElement("button")
    x.type = "button"
    x.className = "ghost x"
    x.textContent = "×"
    x.setAttribute("aria-label", `Remove ${name}`)
    x.onclick = () => { st.lib.delete(name); saveLib(); renderHelpers(); rebuild() }
    wrap.append(b, x)
    list.appendChild(wrap)
  }
}

// Draw one of your helper chips on its own. The chip that was showing moves into your chips list.
function openHelper(name) {
  const eh = st.editorHelpers.find((h) => h.name === name)
  if (eh) { gotoLine(eh.line); return }
  const h = st.lib.get(name)
  if (!h) return
  const cur = ui.hdl.value
  const curName = chipName(cur)
  st.lib.delete(name)
  if (curName && cur.trim()) st.lib.set(curName, { src: cur, file: `${curName}.hdl` })
  saveLib()
  setSource(h.src)
}

async function openFiles(files) {
  const hdls = []
  const tsts = {}, cmps = {}
  for (const f of files) {
    const name = f.name
    const txt = await f.text()
    if (/\.hdl$/i.test(name)) hdls.push({ file: name, src: txt, name: chipName(txt) ?? name.replace(/\.hdl$/i, "") })
    else if (/\.tst$/i.test(name)) tsts[name.replace(/\.tst$/i, "")] = txt
    else if (/\.cmp$/i.test(name)) cmps[name.replace(/\.cmp$/i, "")] = txt
  }
  const tstName = Object.keys(tsts)[0]
  // Which opened file is the chip to draw? The one no other opened chip uses as a part
  // (preferring the one the .tst is for). A single file that the current chip uses becomes a helper.
  let hdl = null
  if (hdls.length === 1) {
    const used = partNames(ui.hdl.value)
    if (used.has(hdls[0].name) && chipName(ui.hdl.value) !== hdls[0].name) {
      st.lib.set(hdls[0].name, { src: hdls[0].src, file: hdls[0].file })
    } else hdl = hdls[0]
  } else if (hdls.length > 1) {
    const usedByOthers = new Set()
    for (const h of hdls) for (const n of partNames(h.src)) if (n !== h.name) usedByOthers.add(n)
    const roots = hdls.filter((h) => !usedByOthers.has(h.name))
    hdl = roots.find((h) => h.name === tstName) ?? hdls.find((h) => h.name === tstName) ?? roots[0] ?? hdls[0]
    for (const h of hdls) if (h !== hdl) st.lib.set(h.name, { src: h.src, file: h.file })
  }
  if (hdl) st.lib.delete(hdl.name)
  saveLib()
  renderHelpers()
  if (hdl) await setSource(hdl.src)
  else if (hdls.length) await rebuild()
  if (tstName) {
    st.fileTest = { name: tstName + ".tst", tst: tsts[tstName], cmp: cmps[tstName] ?? Object.values(cmps)[0] ?? null }
    refreshTestSource(st.net?.name)
    runCurrentTest(true)
  } else if (Object.keys(cmps).length && st.fileTest) {
    st.fileTest.cmp = Object.values(cmps)[0]
    runCurrentTest(true)
  } else if (!hdl && Object.keys(cmps).length) {
    showMessages([{ type: "warn", text: "A .cmp file needs its .tst file too. Open both together." }])
  }
}
$("openBtn").onclick = () => $("fileInput").click()
$("fileInput").addEventListener("change", (e) => { openFiles([...e.target.files]); e.target.value = "" })
let dropHint = null
window.addEventListener("dragover", (e) => {
  e.preventDefault() // also inside the IDE, so a dropped file never replaces the page
  if (EMBED) return
  if (!dropHint) {
    dropHint = document.createElement("div")
    dropHint.className = "drop-hint"
    dropHint.textContent = "Drop .hdl, .tst and .cmp files"
    document.body.appendChild(dropHint)
  }
})
window.addEventListener("dragleave", (e) => { if (!e.relatedTarget && dropHint) { dropHint.remove(); dropHint = null } })
window.addEventListener("drop", (e) => {
  e.preventDefault()
  if (EMBED) return
  dropHint?.remove()
  dropHint = null
  if (e.dataTransfer?.files?.length) openFiles([...e.dataTransfer.files])
})

const b64e = (s) => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
const b64d = (s) => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)))
$("shareBtn").onclick = async () => {
  // helper chips from files ride along below the main chip, so the link reopens everything
  const all = [ui.hdl.value.trimEnd(), ...[...st.lib.values()].map((h) => h.src.trim())].join("\n\n") + "\n"
  const url = location.origin + location.pathname + "#hdl=" + b64e(all)
  try {
    await navigator.clipboard.writeText(url)
    $("shareBtn").textContent = "Link copied"
  } catch {
    history.replaceState(null, "", url)
    $("shareBtn").textContent = "Link in address bar"
  }
  setTimeout(() => ($("shareBtn").textContent = "Copy link"), 1800)
}

document.addEventListener("keydown", (ev) => {
  if (ev.key === "Escape") closePop()
})

/* ================================================================== */
/* Appearance: the IDE's theme, accent, code font and corners          */
/* ================================================================== */
/* The IDE describes its look as CSS variables (same names as style.css). On this page they come
 * from the IDE's boot cache in localStorage; inside the IDE, from its "csi240:theme" messages. */

let themeProps = new Set([...document.documentElement.style].filter((k) => k.startsWith("--")))

function applyTheme({ dark = null, vars = null } = {}) {
  const root = document.documentElement
  if (dark === true || dark === false) root.dataset.theme = dark ? "dark" : "light"
  else delete root.dataset.theme // follow the system, as the stylesheet does on its own
  const all = {}
  for (const [k, v] of Object.entries(vars && typeof vars === "object" ? vars : {})) {
    if (k.startsWith("--") && typeof v === "string") all[k] = v
  }
  const mono = all["--font-family-monospace"]
  if (mono) { all["--mono"] = mono; loadCodeFonts(mono) }
  // with its own text colour, a filled accent shape uses the button paint, so pastel accents stay readable
  if (all["--on-accent"]) all["--accent-fill"] = "var(--accent-btn)"
  for (const k of themeProps) if (!(k in all)) root.style.removeProperty(k)
  for (const [k, v] of Object.entries(all)) root.style.setProperty(k, v)
  if (all["--paper"] && !all["--wire0"]) {
    root.style.removeProperty("--wire0")
    const w = wireColor()
    if (w) { all["--wire0"] = w; root.style.setProperty("--wire0", w) }
  }
  themeProps = new Set(Object.keys(all))
  rerender()
}

// Draw the current chip again with the new corners, reusing its layout.
function rerender() {
  if (!st.built || !st.laid) return
  render(st.built, st.laid)
  updateValues(false)
}

let fontsLinked = false
let jetBrains400 = false
function loadCodeFonts(family) {
  if (!fontsLinked) {
    fontsLinked = true
    const l = document.createElement("link")
    l.rel = "stylesheet"
    l.href = "/web-ide/fonts/fonts.css"
    document.head.appendChild(l)
  }
  // the IDE declares JetBrains Mono 400 in its own root.css, not in fonts.css
  if (!jetBrains400 && /JetBrains Mono/i.test(family) && "FontFace" in window) {
    jetBrains400 = true
    document.fonts.add(new FontFace("JetBrains Mono", "url(/web-ide/jet_brains_mono.ttf)", { weight: "400", style: "normal", display: "swap" }))
  }
}

// Colour of a wire carrying 0 on the theme's paper: a mix of --ink-2 into the paper that keeps at
// least 2.5:1 against it and stays clearly apart from the accent (which marks wires carrying 1).
let colorCtx = null
function rgbOf(css) {
  if (!css) return null
  colorCtx ??= Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true })
  colorCtx.clearRect(0, 0, 1, 1)
  colorCtx.fillStyle = "#010203"
  colorCtx.fillStyle = css
  if (colorCtx.fillStyle === "#010203" && css.trim().toLowerCase() !== "#010203") return null
  colorCtx.fillRect(0, 0, 1, 1)
  const [r, g, b] = colorCtx.getImageData(0, 0, 1, 1).data
  return [r, g, b]
}
function luminance(c) {
  const [r, g, b] = c.map((x) => (x /= 255) <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
function contrastOf(a, b) {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p)
  return (x + 0.05) / (y + 0.05)
}
function wireColor() {
  const css = getComputedStyle(document.documentElement)
  const get = (n) => rgbOf(css.getPropertyValue(n).trim())
  const paper = get("--paper"), accent = get("--accent")
  if (!paper) return null
  for (const ink of [get("--ink-2"), get("--ink")]) {
    if (!ink) continue
    for (let t = 0.75; t <= 1.001; t += 0.05) {
      const c = ink.map((x, i) => Math.round(x * t + paper[i] * (1 - t)))
      const apart = !accent || Math.hypot(...c.map((x, i) => x - accent[i])) >= 64
      if (contrastOf(c, paper) >= 2.5 && apart) return "#" + c.map((x) => x.toString(16).padStart(2, "0")).join("")
    }
  }
  return null
}

// The IDE's boot cache: { mode, light: { d, v }, dark: { d, v } }. Without it, "/theme" can still force
// light or dark; with neither, the page follows the system.
const darkQuery = matchMedia("(prefers-color-scheme: dark)")
function readBootTheme() {
  let boot = null, mode = null
  try { boot = JSON.parse(localStorage.getItem("/appearance-boot")) } catch {}
  try { mode = localStorage.getItem("/theme") } catch {}
  if (boot && typeof boot === "object") {
    const sideName = boot.mode === "light" || boot.mode === "dark" ? boot.mode : darkQuery.matches ? "dark" : "light"
    const side = boot[sideName]
    if (side && typeof side === "object" && side.v && typeof side.v === "object") return { dark: !!side.d, vars: side.v }
  }
  if (mode === "light" || mode === "dark") return { dark: mode === "dark", vars: {} }
  return { dark: null, vars: {} }
}
applyTheme(readBootTheme()) // inside the IDE too, until its first theme message arrives
if (!EMBED) {
  window.addEventListener("storage", (e) => {
    if (e.key === null || e.key === "/appearance-boot" || e.key === "/theme") applyTheme(readBootTheme())
  })
  darkQuery.addEventListener("change", () => applyTheme(readBootTheme()))
}

/* ================================================================== */
/* Inside the IDE: messages with the parent page                       */
/* ================================================================== */
/* Messages are accepted only from the parent window, served from this site or from a local
 * development server; replies go to the origin of the last message accepted. */

const LOCAL_ORIGIN = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/
const allowedOrigin = (o) => o === location.origin || LOCAL_ORIGIN.test(o)
let parentOrigin = location.origin
if (EMBED) try {
  const o = new URL(document.referrer).origin
  if (allowedOrigin(o)) parentOrigin = o
} catch {}

function toParent(msg) {
  if (EMBED && window.parent !== window) window.parent.postMessage(msg, parentOrigin)
}

// Messages run one after another, so inputs and clock moves land on the chip the source before them built.
let parentQueue = Promise.resolve()
if (EMBED) window.addEventListener("message", (ev) => {
  if (ev.source !== window.parent || !allowedOrigin(ev.origin)) return
  const m = ev.data
  if (!m || typeof m !== "object" || typeof m.type !== "string" || !m.type.startsWith("csi240:")) return
  parentOrigin = ev.origin
  parentQueue = parentQueue.then(() => onParentMessage(m)).catch((e) => console.error(e))
})

async function onParentMessage(m) {
  if (m.type === "csi240:theme") applyTheme({ dark: !!m.dark, vars: m.vars })
  else if (m.type === "csi240:source") {
    if (typeof m.hdl !== "string" || (st.gotSource && m.hdl === ui.hdl.value)) return
    st.gotSource = true
    ui.hdl.value = m.hdl
    // as if typed: the view keeps its zoom and pan while the chip's name stays the same
    await rebuild({ fromTyping: true })
  } else if (m.type === "csi240:inputs") setInputsFromParent(m.values)
  else if (m.type === "csi240:clock") {
    if (m.action === "tick") clockTick()
    else if (m.action === "tock") clockTock()
    else if (m.action === "reset") resetClock(true)
  }
}

function setInputsFromParent(values) {
  if (!st.sim || !values || typeof values !== "object") return
  let changed = false
  for (const p of st.sim.net.inputs) {
    if (!Object.hasOwn(values, p.name)) continue
    const v = Number(values[p.name])
    if (!Number.isFinite(v)) continue
    const mv = v & MASK(p.width)
    if (st.sim.values.get(p.name) === mv) continue // e.g. the echo of a change made in the drawing
    st.sim.setInput(p.name, mv)
    changed = true
  }
  if (changed) afterInputChange()
}

/* ---------- start ---------- */
if (EMBED) {
  ui.empty.querySelector(".muted").hidden = true
  toParent({ type: "csi240:ready" })
} else {
  let src = null
  const m = location.hash.match(/hdl=([\w-]+)/)
  if (m) try { src = b64d(m[1]) } catch {}
  if (!src) try { src = localStorage.getItem("csi240-schematic-hdl") } catch {}
  if (src) setSource(src)
  else {
    const d = DEMOS[0]
    setSource(d.hdl, { demoTest: { tst: d.tst, cmp: d.cmp, chip: "Majority" } })
  }
}
