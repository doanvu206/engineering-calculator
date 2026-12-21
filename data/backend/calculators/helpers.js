/**
 * Helper utilities for calculations
 */

function toNum(v) {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function fmt(val, maxDec = 6) {
  if (val === null || val === undefined || Number.isNaN(val)) return "";
  if (!Number.isFinite(val)) return "ERR";
  return Number(val.toFixed(maxDec)).toString();
}

module.exports = { toNum, fmt };
