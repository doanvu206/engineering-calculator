const { toNum, fmt } = require("./helpers");

/**
 * Flow Compensation Yokogawa type
 * data: {
 *   urp: { dp, ma, ft, ptDes },
 *   lrp: { dp, ma, ft },
 *   rows: [ { ttd, tt, pt, dp }, ... ]
 * }
 */
function calcFlowCompYoko(data) {
  const urp = data.urp || {};
  const lrp = data.lrp || {};
  const rows = data.rows || [];

  const b4 = toNum(urp.dp);
  const c4 = toNum(urp.ma);
  const d4 = toNum(urp.ft);
  const f4 = toNum(urp.ptDes);

  const b5 = toNum(lrp.dp);
  const c5 = toNum(lrp.ma);
  const d5 = toNum(lrp.ft);

  const c6 = c4 !== c5 ? (b4 - b5) / (c4 - c5) : null;
  const d6 = d4 !== d5 ? (c4 - c5) / (d4 - d5) : null;
  const c7 = c4 !== c5 ? (c4 * b5 - b4 * c5) / (c4 - c5) : null;
  const d7 = d4 !== d5 ? (d4 * c5 - c4 * d5) / (d4 - d5) : null;

  const resultRows = rows.map((r) => {
    const ttd = toNum(r.ttd) ?? 0;
    const tt = toNum(r.tt);
    const pt = toNum(r.pt);
    const dp = toNum(r.dp);

    if (dp === null || c6 === null || d6 === null) {
      return {
        mal: "",
        mas: "",
        fdp: "",
        fckg: "",
        fcton: ""
      };
    }

    const mal = (dp - c7) / c6;
    const mas = mal >= 4 ? 4 + 4 * Math.sqrt(mal - 4) : NaN;
    const fdp = (mas - d7) / d6;
    const fckg =
      fdp *
      (((pt + 1.0332) / (f4 + 1.0332)) *
        ((ttd + 273.15) / (tt + 273.15)));
    const fcton = fckg / 1000;

    return {
      mal: fmt(mal, 4),
      mas: fmt(mas, 4),
      fdp: fmt(fdp, 2),
      fckg: fmt(fckg, 2),
      fcton: fmt(fcton, 4)
    };
  });

  return {
    slope: {
      ma: fmt(c6, 6),
      ft: fmt(d6, 8)
    },
    offset: {
      ma: fmt(c7, 6),
      ft: fmt(d7, 6)
    },
    rows: resultRows
  };
}

module.exports = { calcFlowCompYoko };
