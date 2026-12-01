// Search driver: Kociemba two-phase search (twophase.mjs) run over equivalent views of a cube (sym.mjs),
// each under a node budget, keeping the shortest verified solution. Work is counted in search nodes, never
// in time, so two executions answer the same bytes.
import { Cube } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';
import { VIEW_COUNT, view } from './sym.mjs';

// Returns the shortest solution (move numbers) found over the first `views` views, each searched for at most
// `nodes` nodes. A later view is only asked for a solution shorter than the best so far. Every candidate is
// replayed on the cube before it is kept. Returns null when nothing of at most maxLength moves is found.
export { solve };

export function solveBest(cube, opts = {}) {
  const views = opts.views === undefined ? VIEW_COUNT : opts.views;
  const nodes = opts.nodes === undefined ? 2000000 : opts.nodes;
  const maxLength = opts.maxLength === undefined ? 22 : opts.maxLength;
  initTables();
  let best = null;
  let bound = maxLength;
  for (let v = 0; v < Math.min(views, VIEW_COUNT); v++) {
    if (bound < 0) break;
    const vw = view(cube, v);
    const res = solve(vw.cube, { maxLength: bound, nodes: nodes, twistFlip: opts.twistFlip === true });
    if (res.moves === null) continue;
    const mine = vw.toBase(res.moves);
    if (!new Cube(cube).apply(mine).isSolved()) continue;
    if (best === null || mine.length < best.length) {
      best = mine;
      bound = mine.length - 1;
    }
  }
  return best;
}
