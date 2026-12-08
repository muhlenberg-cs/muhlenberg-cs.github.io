// Demo chips for the schematic viewer. None of these are project chips,
// so they give nothing away; they show what the viewer can do.

export const DEMOS = [
  {
    id: "majority",
    title: "Majority (3 inputs)",
    hdl: `/**
 * Majority vote: out = 1 when at least two of a, b, c are 1.
 * (A demo chip, not part of any project.)
 */
CHIP Majority {
    IN a, b, c;
    OUT out;

    PARTS:
    And(a=a, b=b, out=ab);
    And(a=a, b=c, out=ac);
    And(a=b, b=c, out=bc);
    Or(a=ab, b=ac, out=abac);
    Or(a=abac, b=bc, out=out);
}
`,
    tst: `load Majority.hdl,
output-list a b c out;
set a 0, set b 0, set c 0, eval, output;
set a 0, set b 0, set c 1, eval, output;
set a 0, set b 1, set c 0, eval, output;
set a 0, set b 1, set c 1, eval, output;
set a 1, set b 0, set c 0, eval, output;
set a 1, set b 0, set c 1, eval, output;
set a 1, set b 1, set c 0, eval, output;
set a 1, set b 1, set c 1, eval, output;
`,
    cmp: `| a | b | c |out|
| 0 | 0 | 0 | 0 |
| 0 | 0 | 1 | 0 |
| 0 | 1 | 0 | 0 |
| 0 | 1 | 1 | 1 |
| 1 | 0 | 0 | 0 |
| 1 | 0 | 1 | 1 |
| 1 | 1 | 0 | 1 |
| 1 | 1 | 1 | 1 |
`,
  },
  {
    id: "majority-bug",
    title: "Majority with a bug",
    hdl: `/**
 * The same majority chip with one wrong wire.
 * Run the test, click the failing row, and follow the orange wires.
 */
CHIP Majority {
    IN a, b, c;
    OUT out;

    PARTS:
    And(a=a, b=b, out=ab);
    And(a=a, b=c, out=ac);
    And(a=b, b=b, out=bc);
    Or(a=ab, b=ac, out=abac);
    Or(a=abac, b=bc, out=out);
}
`,
    sameTestAs: "majority",
  },
  {
    id: "eq4",
    title: "Equal4 (bus slicing)",
    hdl: `/**
 * out = 1 when the 4-bit inputs a and b are equal.
 * Shows how a[0], a[1], ... pick single wires out of a bus.
 */
CHIP Equal4 {
    IN a[4], b[4];
    OUT out;

    PARTS:
    Xor(a=a[0], b=b[0], out=d0);
    Xor(a=a[1], b=b[1], out=d1);
    Xor(a=a[2], b=b[2], out=d2);
    Xor(a=a[3], b=b[3], out=d3);
    Or(a=d0, b=d1, out=d01);
    Or(a=d2, b=d3, out=d23);
    Or(a=d01, b=d23, out=diff);
    Not(in=diff, out=out);
}
`,
  },
  {
    id: "counter2",
    title: "2-bit counter (uses a helper chip)",
    hdl: `/**
 * Counts 0, 1, 2, 3, 0, ... while inc = 1.
 * It uses Toggle, a chip written below this one. Your own chips work the
 * same way: paste them underneath, or open their .hdl files together.
 * Double-click a Toggle in the drawing to jump to it.
 */
CHIP Counter2 {
    IN inc;
    OUT q[2];

    PARTS:
    Toggle(t=inc, q=q[0], q=low);
    And(a=inc, b=low, out=carry);
    Toggle(t=carry, q=q[1]);
}

/** T flip-flop: q flips on each clock cycle while t = 1. */
CHIP Toggle {
    IN t;
    OUT q;

    PARTS:
    Xor(a=t, b=now, out=next);
    DFF(in=next, out=q, out=now);
}
`,
  },
  {
    id: "toggle",
    title: "Toggle flip-flop (clocked)",
    hdl: `/**
 * T flip-flop: when t = 1, q flips on every clock cycle.
 * Use Tick and Tock to step the clock.
 */
CHIP Toggle {
    IN t;
    OUT q;

    PARTS:
    Xor(a=t, b=now, out=next);
    DFF(in=next, out=q, out=now);
}
`,
  },
  {
    id: "acc",
    title: "Accumulator (16-bit, clocked)",
    hdl: `/**
 * Adds in to a running total every clock cycle while load = 1.
 * Shows 16-bit buses and a register's saved value.
 */
CHIP Accumulator {
    IN in[16], load;
    OUT out[16];

    PARTS:
    Add16(a=in, b=total, out=sum);
    Register(in=sum, load=load, out=out, out=total);
}
`,
  },
]
