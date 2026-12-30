const dot = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const box = (x: number, y: number, w: number, h: number) => `M${x} ${y}h${w}v${h}h${-w}Z`;

/** The same symbols as docs/diagrams/vector-database-layers, on a square of 100 by 100. */
export const symbols: Readonly<Record<string, { lines?: string; fills?: string }>> = {
  // Something goes in, is checked, and goes out.
  API: { lines: `M12 50H40M30 40L40 50L30 60M60 50H88M78 40L88 50L78 60${box(42, 24, 16, 52)}` },
  // Many go into a filter, few come out.
  Query: {
    lines: "M28 14L60 40V60L28 86Z",
    fills: [20, 35, 50, 65, 80].map((y) => dot(16, y, 4)).join("") + [38, 50, 62].map((y) => dot(78, y, 5)).join(""),
  },
  // Near vectors linked in a graph.
  Index: {
    lines: "M15 25L42 18L76 26L86 60L56 80L22 70ZM42 18L50 50L86 60M50 50L22 70M50 50L56 80M15 25L50 50",
    fills: [[15, 25], [42, 18], [76, 26], [86, 60], [56, 80], [22, 70], [50, 50]].map(([x, y]) => dot(x!, y!, 6)).join(""),
  },
  // Two arrows and the angle between them.
  "Distance math": { lines: "M16 84L84 62M72 57L84 62L76 72M16 84L50 18M39 26L50 18L52 31M46 74A31 31 0 0 0 30 56" },
  // Rows of numbers.
  Storage: { fills: [16, 34, 52, 70].flatMap((y) => [12, 28, 44, 60, 76].map((x) => box(x, y, 12, 13))).join("") },
  // A log that is written one entry after the other.
  Durability: {
    lines: `${box(78, 34, 13, 32)}M10 80H88M78 73L88 80L78 87`,
    fills: [10, 27, 44, 61].map((x) => box(x, 34, 13, 32)).join(""),
  },
  // Three machines that are connected.
  Distribution: { lines: "M50 28L24 72H76Z", fills: box(37, 15, 26, 26) + box(11, 59, 26, 26) + box(63, 59, 26, 26) },
};
