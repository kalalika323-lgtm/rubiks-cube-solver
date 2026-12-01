// Equivalent views of a cube: each of the 24 rotations applied to the cube and to its inverse (48 views).
// A solution of any view maps back to a solution of the original cube, so searching several views and
// keeping the shortest answer is deterministic work, never a clock. Pure: reads only its arguments.
import { Cube, FACES } from './cube.mjs';
import { ROTATIONS } from './rot.mjs';

// The facelet string s turned as a whole by rotation r.
export function rotateFacelets(s, r) {
  const out = new Array(54);
  for (let i = 0; i < 54; i++) out[r.to[i]] = r.colour[s[i]];
  return out.join('');
}

// The inverse cube: c times invert(c) is solved.
export function invert(c) {
  const r = new Cube();
  for (let i = 0; i < 8; i++) {
    r.cp[c.cp[i]] = i;
    r.co[c.cp[i]] = (3 - c.co[i]) % 3;
  }
  for (let i = 0; i < 12; i++) {
    r.ep[c.ep[i]] = i;
    r.eo[c.ep[i]] = c.eo[i];
  }
  return r;
}

// A move number mapped from a rotated view back to the base cube.
export const backMove = (m, r) => FACES.indexOf(r.back[FACES[Math.floor(m / 3)]]) * 3 + (m % 3);
// The inverse of a move number.
export const invMove = (m) => Math.floor(m / 3) * 3 + (2 - (m % 3));

// View v of cube c, in a fixed order. Even v: rotation v/2 of c. Odd v: rotation (v-1)/2 of the inverse of c.
// toBase maps a solution of the view to a solution of c.
export function view(c, v) {
  const r = ROTATIONS[Math.floor(v / 2)];
  const inverse = v % 2 === 1;
  const base = inverse ? invert(c) : c;
  const cube = Cube.fromFacelets(rotateFacelets(base.toFacelets(), r));
  if (cube === null) throw new Error('a rotated cube names no cube');
  const toBase = (moves) => {
    const m = moves.map((x) => backMove(x, r));
    return inverse ? m.reverse().map(invMove) : m;
  };
  return { cube: cube, toBase: toBase };
}

export const VIEW_COUNT = ROTATIONS.length * 2;
