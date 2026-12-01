// Rubik cube solver for rubiks-cube-solver-01: Kociemba two-phase search (twophase.mjs and cube.mjs, MIT, see
// NOTICE) run over the 24 rotations of each cube and of its inverse under a fixed node budget, keeping the
// shortest solution that the cube move model verifies. Work is counted in search nodes, never in time, so two
// executions write the same bytes. Local run on the practice set:
//   mkdir -p out && MAKEFUN_INPUT_DIR=practice/input MAKEFUN_OUTPUT_DIR=out node main.ts
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { solveBest } from './solver.mjs';

// Views searched per cube and search nodes per view: the whole run's work, fixed.
const VIEWS = 12;
const { solve } = await import('./solver.mjs');
const NODES_PER_VIEW = 600000;
const NL = String.fromCharCode(10);

// The answer for one cube: the multi-view search, else (null or a throw) a rescue first-solution search on the base
// view. Every answer is replayed on the cube before it is returned; null when nothing verified was found.
function solveInstance(cube) {
  if (cube.isSolved()) return [];
  const verified = (m) => Array.isArray(m) && new Cube(cube).apply(m).isSolved();
  try {
    const moves = solveBest(cube, { views: VIEWS, nodes: NODES_PER_VIEW, maxLength: 22, twistFlip: true });
    if (verified(moves)) return moves;
  } catch (e) {
    console.error('solveBest failed: ' + (e && e.message));
  }
  try {
    const res = solve(cube, { first: true, maxLength: 30, nodes: 5e7 });
    if (verified(res.moves)) return res.moves;
  } catch (e) {
    console.error('rescue solve failed: ' + (e && e.message));
  }
  return null;
}

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
for (const id of readdirSync(I).sort()) {
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  if (cube === null) throw new Error(id + '/cube.txt names no cube');
  const moves = solveInstance(cube);
  if (moves === null) {
    console.error(id + ': no verified solution found');
    continue;
  }
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), moves.map(moveName).join(' ') + NL);
}
