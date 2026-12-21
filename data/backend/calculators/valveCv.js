const { toNum, fmt } = require("./helpers");

/**
 * Valve Cv calculation (Liquid + Gas)
 */
function calcValveCv(data) {
  // Liquid
  const q = toNum(data.liq?.q);
  const p1 = toNum(data.liq?.p1);
  const p2 = toNum(data.liq?.p2);
  const sg = toNum(data.liq?.sg);

  const dpLiq = p1 !== null && p2 !== null ? p1 - p2 : null;
  const cvLiq =
    q !== null && dpLiq > 0 && sg > 0
      ? q / Math.sqrt(dpLiq / sg)
      : null;

  // Gas
  const qg = toNum(data.gas?.qg);
  const g = toNum(data.gas?.g);
  const t = toNum(data.gas?.t);
  const gp1 = toNum(data.gas?.p1);
  const gp2 = toNum(data.gas?.p2);

  const dpGas = gp1 !== null && gp2 !== null ? gp1 - gp2 : null;
  const cvGas =
    qg !== null &&
    g > 0 &&
    t > 0 &&
    gp1 > 0 &&
    dpGas > 0 &&
    gp1 - dpGas > 0
      ? (qg * Math.sqrt(g * t)) / (gp1 * Math.sqrt(dpGas / (gp1 - dpGas)))
      : null;

  return {
    liquid: {
      dp: fmt(dpLiq),
      cv: fmt(cvLiq, 6)
    },
    gas: {
      dp: fmt(dpGas),
      cv: fmt(cvGas, 6)
    }
  };
}

module.exports = { calcValveCv };
