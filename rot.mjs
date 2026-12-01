// The 24 whole-cube rotations as facelet permutations. Pure: reads only its arguments.
import { FACES } from './cube.mjs';

const NORMAL = { U: [0, 1, 0], R: [1, 0, 0], F: [0, 0, 1], D: [0, -1, 0], L: [-1, 0, 0], B: [0, 0, -1] };
// Direction of a face's columns (RIGHT) and rows (DOWN) in the net drawn in cube.mjs, as 3D vectors.
const RIGHT = { U: [1, 0, 0], R: [0, 0, -1], F: [1, 0, 0], D: [1, 0, 0], L: [0, 0, 1], B: [-1, 0, 0] };
const DOWN = { U: [0, 0, 1], R: [0, -1, 0], F: [0, -1, 0], D: [0, 0, -1], L: [0, -1, 0], B: [0, -1, 0] };

// Position of each facelet in 3D: cubies sit 2 apart, facelets 3 out from the centre.
const POS = [];
for (const f of FACES) {
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      POS.push([0, 1, 2].map((k) => 3 * NORMAL[f][k] + 2 * (c - 1) * RIGHT[f][k] + 2 * (r - 1) * DOWN[f][k]));
    }
  }
}
const key = (v) => v.join(',');
const AT = new Map(POS.map((p, i) => [key(p), i]));

const mul = (M, v) => [0, 1, 2].map((r) => M[r][0] * v[0] + M[r][1] * v[1] + M[r][2] * v[2]);
const matMul = (A, B) => [0, 1, 2].map((r) => [0, 1, 2].map((c) => A[r][0] * B[0][c] + A[r][1] * B[1][c] + A[r][2] * B[2][c]));
const matKey = (M) => M.flat().join(',');

// The 24 rotations in a fixed order: breadth first from the identity under a quarter turn about y, then x.
function rotations() {
  const I = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  const Y = [[0, 0, 1], [0, 1, 0], [-1, 0, 0]];
  const X = [[1, 0, 0], [0, 0, -1], [0, 1, 0]];
  const out = [I];
  const seen = new Set([matKey(I)]);
  for (let i = 0; i < out.length; i++) {
    for (const G of [Y, X]) {
      const N = matMul(G, out[i]);
      if (!seen.has(matKey(N))) {
        seen.add(matKey(N));
        out.push(N);
      }
    }
  }
  return out;
}

const faceOfNormal = (v) => FACES.split('').find((f) => key(NORMAL[f]) === key(v));

// to[i]: index the facelet i moves to. colour[f]: letter that face f colour becomes.
// back[g]: a move on face g of the rotated cube is a move on face back[g] of the original.
export const ROTATIONS = rotations().map((M) => {
  const to = POS.map((p) => AT.get(key(mul(M, p))));
  const colour = {};
  const back = {};
  for (const f of FACES) {
    const g = faceOfNormal(mul(M, NORMAL[f]));
    colour[f] = g;
    back[g] = f;
  }
  return { to: to, colour: colour, back: back };
});
