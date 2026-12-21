const { toNum, fmt } = require("./helpers");

/**
 * Generator / Turbine Droop Mode
 * data: {
 *   droop, fStd, spdRate, spdNl, pMax, pOut
 * }
 */
function calcDroop(data) {
  const c2 = toNum(data.droop);
  const c3 = toNum(data.fStd);
  const c4 = toNum(data.spdRate);
  const c8 = toNum(data.spdNl);
  const c11 = toNum(data.pMax);
  const c12 = toNum(data.pOut);

  if ([c2, c3, c4, c8, c11, c12].includes(null) || c11 === 0) {
    return {
      fNl: "",
      f50: "",
      fFl: "",
      spd50: "",
      spdFl: "",
      fSp: "",
      fSpTot: "",
      spdSp: "",
      spdSpTot: ""
    };
  }

  const c5 = c3 * c2 + c3;                 // No Load Frequency
  const c6 = c3 * (c2 / 2) + c3;           // 50% Load Frequency
  const c7 = c3;                           // Full Load Frequency
  const c9 = c4 * (c2 / 2) + c4;           // Speed 50%
  const c10 = c4;                          // Speed Full Load
  const c13 = (c12 / c11) * (c5 - c3);     // Frequency Setpoint
  const c14 = c3 + c13;                    // Frequency Setpoint Total
  const c15 = (c12 / c11) * (c8 - c10);    // Speed Setpoint
  const c16 = c4 + c15;                    // Speed Setpoint Total

  return {
    fNl: fmt(c5, 6),
    f50: fmt(c6, 6),
    fFl: fmt(c7, 6),
    spd50: fmt(c9, 6),
    spdFl: fmt(c10, 6),
    fSp: fmt(c13, 6),
    fSpTot: fmt(c14, 6),
    spdSp: fmt(c15, 6),
    spdSpTot: fmt(c16, 6)
  };
}

module.exports = { calcDroop };
