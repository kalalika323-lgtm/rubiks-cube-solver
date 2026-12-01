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
const NODES_PER_VIEW = 600000;
const NL = String.fromCharCode(10);

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
for (const id of readdirSync(I).sort()) {
  const cube = Cube.fromFacelets(readFileSync(join(I, id, 'cube.txt'), 'utf8').trim());
  if (cube === null) throw new Error(id + '/cube.txt names no cube');
  const moves = cube.isSolved() ? [] : solveBest(cube, { views: VIEWS, nodes: NODES_PER_VIEW, maxLength: 22, twistFlip: true });
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), (moves ?? []).map(moveName).join(' ') + NL);
}
