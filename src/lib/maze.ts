// Builds the fish-maze illustration at build time: a seeded "perfect" maze
// (one route between any two cells), the route from entrance to exit,
// and CSS keyframes that move the fish and light the matching D-pad button.

export type Dir = 'up' | 'down' | 'left' | 'right';

export interface Maze {
  cols: number;
  rows: number;
  cell: number;
  walls: [number, number, number, number][];
  route: { x: number; y: number }[];
  css: string;
  // eatenAt is a keyframe percentage, or null for food the fish never reaches.
  foods: { x: number; y: number; eatenAt: number | null }[];
  duration: number;
}

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildMaze(cols: number, rows: number, cell: number, seed: number, entryRow: number, exitRow: number): Maze {
  const rand = mulberry32(seed);
  const idx = (c: number, r: number) => r * cols + c;
  // open[i] holds the neighbour indices reachable from cell i.
  const open: Set<number>[] = Array.from({ length: cols * rows }, () => new Set());
  const seen = new Array(cols * rows).fill(false);
  const stack = [idx(0, entryRow)];
  seen[stack[0]] = true;
  while (stack.length) {
    const cur = stack[stack.length - 1];
    const c = cur % cols;
    const r = Math.floor(cur / cols);
    const next = [
      [c + 1, r], [c - 1, r], [c, r + 1], [c, r - 1],
    ].filter(([x, y]) => x >= 0 && y >= 0 && x < cols && y < rows && !seen[idx(x, y)]);
    if (!next.length) {
      stack.pop();
      continue;
    }
    const [x, y] = next[Math.floor(rand() * next.length)];
    const n = idx(x, y);
    open[cur].add(n);
    open[n].add(cur);
    seen[n] = true;
    stack.push(n);
  }

  // Walls: every cell edge that isn't open, plus the border minus entrance/exit.
  const walls: Maze['walls'] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const i = idx(c, r);
      const x = c * cell;
      const y = r * cell;
      if (r === 0) walls.push([x, 0, x + cell, 0]);
      if (c === 0 && r !== entryRow) walls.push([0, y, 0, y + cell]);
      if (c === cols - 1 ? r !== exitRow : !open[i].has(idx(c + 1, r))) walls.push([x + cell, y, x + cell, y + cell]);
      if (r === rows - 1 || !open[i].has(idx(c, r + 1))) walls.push([x, y + cell, x + cell, y + cell]);
    }
  }

  // Route by BFS from entrance to exit.
  const start = idx(0, entryRow);
  const goal = idx(cols - 1, exitRow);
  const prev = new Map<number, number>([[start, -1]]);
  const queue = [start];
  while (queue.length) {
    const cur = queue.shift()!;
    if (cur === goal) break;
    for (const n of open[cur]) if (!prev.has(n)) (prev.set(n, cur), queue.push(n));
  }
  const cells: number[] = [];
  for (let cur = goal; cur !== -1; cur = prev.get(cur)!) cells.unshift(cur);
  const centre = (i: number) => ({ x: (i % cols) * cell + cell / 2, y: Math.floor(i / cols) * cell + cell / 2 });
  const route = [{ x: -cell / 2, y: entryRow * cell + cell / 2 }, ...cells.map(centre), { x: cols * cell + cell / 2, y: exitRow * cell + cell / 2 }];

  // Collapse into straight segments.
  const dirOf = (a: { x: number; y: number }, b: { x: number; y: number }): Dir =>
    b.x > a.x ? 'right' : b.x < a.x ? 'left' : b.y > a.y ? 'down' : 'up';
  const turns = [route[0]];
  const dirs: Dir[] = [];
  for (let i = 1; i < route.length; i++) {
    const d = dirOf(route[i - 1], route[i]);
    if (dirs.length && dirs[dirs.length - 1] === d) turns[turns.length - 1] = route[i];
    else (dirs.push(d), turns.push(route[i]));
  }

  const steps = route.length - 1;
  const secondsPerCell = 0.32;
  const pause = 1.2;
  const duration = steps * secondsPerCell + pause;
  const moveShare = (steps * secondsPerCell) / duration;
  const pct = (cellsDone: number) => +((cellsDone / steps) * moveShare * 100).toFixed(2);

  // Fish: translate along turns; flip instantly when heading changes horizontally.
  let facing = 1;
  let done = 0;
  const fishFrames: string[] = [];
  const btnFrames: Record<Dir, string[]> = { up: [], down: [], left: [], right: [] };
  const at = (p: { x: number; y: number }, f: number) => `transform: translate(${p.x}px, ${p.y}px) scaleX(${f});`;
  fishFrames.push(`0% { ${at(turns[0], facing)} opacity: 0; }`, `2% { opacity: 1; }`);
  for (let s = 0; s < dirs.length; s++) {
    const d = dirs[s];
    const a = turns[s];
    const b = turns[s + 1];
    const len = Math.abs(b.x - a.x + (b.y - a.y)) / cell;
    const p0 = pct(done);
    const newFacing = d === 'right' ? 1 : d === 'left' ? -1 : facing;
    if (newFacing !== facing) {
      fishFrames.push(`${p0}% { ${at(a, facing)} }`, `${(p0 + 0.01).toFixed(2)}% { ${at(a, newFacing)} }`);
      facing = newFacing;
    }
    done += len;
    const p1 = pct(done);
    fishFrames.push(`${p1}% { ${at(b, facing)} }`);
    btnFrames[d].push(`${p0}%, ${(p1 - 0.01).toFixed(2)}% { opacity: 1; }`, `${Math.max(0, p0 - 0.01).toFixed(2)}%, ${p1}% { opacity: 0; }`);
  }
  const end = pct(steps);
  fishFrames.push(`${(end - 1).toFixed(2)}% { opacity: 1; }`, `${end}% { ${at(turns[turns.length - 1], facing)} opacity: 0; }`, `100% { opacity: 0; }`);

  // Four pellets along the route, eaten as the fish arrives, plus two left in dead ends.
  const foods: Maze['foods'] = [0.2, 0.4, 0.6, 0.8].map((f) => {
    const step = Math.round(steps * f);
    return { ...route[step], eatenAt: pct(step) };
  });
  const onRoute = new Set(cells);
  const deadEnds = open.map((n, i) => i).filter((i) => open[i].size === 1 && !onRoute.has(i));
  for (const i of [deadEnds[2], deadEnds[deadEnds.length - 1]]) if (i !== undefined) foods.push({ ...centre(i), eatenAt: null });

  const css = [
    `@keyframes fpga-swim { ${fishFrames.join(' ')} }`,
    ...(['up', 'down', 'left', 'right'] as Dir[]).map(
      (d) => `@keyframes fpga-btn-${d} { 0%, 100% { opacity: 0; } ${btnFrames[d].join(' ')} }`
    ),
    ...foods.flatMap((f, i) =>
      f.eatenAt === null
        ? []
        : [`@keyframes fpga-food-${i} { 0%, ${f.eatenAt}% { opacity: 1; } ${(f.eatenAt + 0.5).toFixed(2)}%, 99% { opacity: 0; } 100% { opacity: 1; } }`]
    ),
  ].join('\n');

  return { cols, rows, cell, walls, route, css, foods, duration };
}
