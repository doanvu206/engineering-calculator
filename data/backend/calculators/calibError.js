const { toNum, fmt } = require("./helpers");

/**
 * Calibration Error Calculator
 */
function calcCalibError(data) {
  const x = toNum(data.in);
  const x1 = toNum(data.inLow);
  const x2 = toNum(data.inHigh);
  const ym = toNum(data.outMeas);
  const y1 = toNum(data.outLow);
  const y2 = toNum(data.outHigh);

  if (
    [x, x1, x2, ym, y1, y2].includes(null) ||
    x2 === x1 ||
    y2 === y1
  ) {
    return {
      ideal: "",
      errVal: "",
      errFs: ""
    };
  }

  const ideal = ((x - x1) / (x2 - x1)) * (y2 - y1) + y1;
  const errVal = ym - ideal;
  const errFs = (errVal / (y2 - y1)) * 100;

  return {
    ideal: fmt(ideal, 6),
    errVal: fmt(errVal, 6),
    errFs: fmt(errFs, 6) + " %"
  };
}

module.exports = { calcCalibError };
