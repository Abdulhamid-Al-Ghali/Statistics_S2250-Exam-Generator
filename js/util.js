// ---------- Math + helper utilities ----------
"use strict";

function phi(z) { // standard normal CDF (Zelen & Severo approximation, ~1e-7)
  if (z < 0) return 1 - phi(-z);
  const t = 1 / (1 + 0.2316419 * z);
  const d = Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
  const p = d * t * (0.319381530 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return 1 - p;
}

function invPhi(p) { // inverse CDF by bisection
  if (p <= 0) return -Infinity;
  if (p >= 1) return Infinity;
  let lo = -6, hi = 6;
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    if (phi(mid) < p) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2;
}

function comb(n, k) {
  if (k < 0 || k > n) return 0;
  k = Math.min(k, n - k);
  let r = 1;
  for (let i = 0; i < k; i++) r = r * (n - i) / (i + 1);
  return Math.round(r);
}

function fact(n) { let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; }

function poissonPmf(lam, k) { return Math.exp(-lam) * Math.pow(lam, k) / fact(k); }
function poissonCdf(lam, k) { let s = 0; for (let i = 0; i <= k; i++) s += poissonPmf(lam, i); return s; }
function binomPmf(n, p, k) { return comb(n, k) * Math.pow(p, k) * Math.pow(1 - p, n - k); }
function binomCdf(n, p, k) { let s = 0; for (let i = 0; i <= k; i++) s += binomPmf(n, p, i); return s; }

function fmt(x, d) { // pretty number
  if (d === undefined) d = 4;
  if (!isFinite(x)) return String(x);
  if (Number.isInteger(x) && Math.abs(x) < 1e15) return String(x);
  let s = x.toFixed(d);
  s = s.replace(/(\.\d*?)0+$/, "$1").replace(/\.$/, "");
  return s;
}

function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Build 4 unique option strings from a correct value + candidate mistake values.
// Returns {opts:[...4 strings], ans:index}
function buildOpts(correct, candidates, formatter) {
  const f = formatter || (v => fmt(v));
  const seen = new Set([f(correct)]);
  const distractors = [];
  for (const c of candidates) {
    const s = f(c);
    if (!seen.has(s)) { seen.add(s); distractors.push(s); }
    if (distractors.length === 3) break;
  }
  let bump = 1;
  while (distractors.length < 3) {
    const v = typeof correct === "number" ? correct * (1 + 0.35 * bump) + 0.01 * bump : correct;
    const s = f(v);
    if (!seen.has(s)) { seen.add(s); distractors.push(s); }
    bump++;
    if (bump > 30) { distractors.push("no answer"); break; }
  }
  const all = shuffle([f(correct)].concat(distractors));
  return { opts: all, ans: all.indexOf(f(correct)) };
}

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function el(sel) { return document.querySelector(sel); }
function els(sel) { return Array.from(document.querySelectorAll(sel)); }
