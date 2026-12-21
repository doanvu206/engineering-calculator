const { toNum, fmt } = require("./helpers");

/**
 * Range Calibration calculation
 * Input:
 * {
 *   hrp: [b3, c3, d3],   // High Range Point for array 1,2,3
 *   lrp: [b4, c4, d4],   // Low Range Point
 *   maValues: number[]   // up to 50 mA values
 * }
 */
function calcRangeCalib(data) {
  const hrp = (data.hrp || []).map(toNum);
  const lrp = (data.lrp || []).map(toNum);
  const maValues = (data.maValues || []).map(toNum);

  const b3 = hrp[0], c3 = hrp[1], d3 = hrp[2];
  const b4 = lrp[0], c4 = lrp[1], d4 = lrp[2];

  // Slope a for array 2 and 3
  const c5 =
    b3 !== null && b4 !== null && c3 !== null && c4 !== null && c3 - c4 !== 0
      ? (b3 - b4) / (c3 - c4)
      : null;
  const d5 =
    b3 !== null && b4 !== null && d3 !== null && d4 !== null && d3 - d4 !== 0
      ? (b3 - b4) / (d3 - d4)
      : null;

  // Offset b
  const c6 =
    c5 !== null ? (c3 * b4 - c4 * b3) / (c3 - c4) : null;
  const d6 =
    d5 !== null ? (d3 * b4 - d4 * b3) / (d3 - d4) : null;

  const results = maValues.map((g) => {
    if (g === null) {
      return { pct: "", val: "" };
    }
    const pct = c5 !== null && c6 !== null ? fmt((g - c6) / c5, 6) : "";
    const val = d5 !== null && d6 !== null ? fmt((g - d6) / d5, 6) : "";
    return { pct, val };
  });

  return {
    slope: { array2: fmt(c5), array3: fmt(d5) },
    offset: { array2: fmt(c6), array3: fmt(d6) },
    rows: results
  };
}

module.exports = { calcRangeCalib };
