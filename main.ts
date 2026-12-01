// Rubik cube solver for rubiks-cube-solver-01. Primary engine: min2phase.js (cs0x7f, used under its MIT option, see
// NOTICE-min2phase), driven with a fixed probe budget. Work is counted in probes, never in time, and the solve path
// uses no clock and no random numbers, so two executions write the same bytes. Safety net: if min2phase returns no
// verified solution, the v4 solver (12-view two-phase search, then a first-solution rescue) answers instead. Every
// answer is replayed on the cube before it is written; when nothing verifies, no file is written for that instance.
//   mkdir -p out && MAKEFUN_INPUT_DIR=practice/input MAKEFUN_OUTPUT_DIR=out node main.ts
import { createRequire } from 'node:module';
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName, parseMoves } from './cube.mjs';
import { solve, solveBest } from './solver.mjs';

const require = createRequire(import.meta.url);
const NL = String.fromCharCode(10);

// min2phase: keep searching until PROBE_MIN phase-2 probes are spent, accept solutions up to PRIMARY_MAX_DEPTH moves.
const PROBE_MIN = 8000;
const PROBE_MAX = 1e9;
const PRIMARY_MAX_DEPTH = 21;
// Fallback (the v4 entry, unchanged): views searched per cube and search nodes per view.
const VIEWS = 12;
const NODES_PER_VIEW = 600000;

let m2p = null;
let m2pReady = false;
function primaryEngine() {
  if (m2pReady) return m2p;
  m2pReady = true;
  try {
    m2p = require('./min2phase.js');
    m2p.initFull();
  } catch (e) {
    m2p = null;
    console.error('min2phase init failed: ' + (e && e.message));
  }
  return m2p;
}

// Verified move list from min2phase, or null (error string, unparsable text, throw, or a replay that does not solve).
function primarySolve(cube, facelets, maxDepth) {
  const engine = primaryEngine();
  if (engine === null) return null;
  try {
    const out = new engine.Search().solution(facelets, maxDepth, PROBE_MAX, PROBE_MIN);
    if (typeof out !== 'string' || out.startsWith('Error')) return null;
    const moves = parseMoves(out);
    if (moves === null) return null;
    return new Cube(cube).apply(moves).isSolved() ? moves : null;
  } catch (e) {
    console.error('min2phase failed: ' + (e && e.message));
    return null;
  }
}

// The answer for one cube: min2phase, else the v4 multi-view search, else the v4 rescue first-solution search.
function solveInstance(cube, facelets, maxDepth = PRIMARY_MAX_DEPTH) {
  if (cube.isSolved()) return [];
  const verified = (m) => Array.isArray(m) && new Cube(cube).apply(m).isSolved();
  const first = primarySolve(cube, facelets, maxDepth);
  if (first !== null) return first;
  console.error('min2phase gave no verified solution; using the v4 fallback');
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
  const facelets = readFileSync(join(I, id, 'cube.txt'), 'utf8').trim();
  const cube = Cube.fromFacelets(facelets);
  if (cube === null) throw new Error(id + '/cube.txt names no cube');
  const moves = solveInstance(cube, facelets);
  if (moves === null) {
    console.error(id + ': no verified solution found');
    continue;
  }
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), moves.map(moveName).join(' ') + NL);
}
