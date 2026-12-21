const { toNum, fmt } = require("./helpers");

/**
 * Generic linear scaling block: y = a*x + b
 */
function computeLinearBlock(x1, x2, y1, y2, inv) {
  if ([x1, x2, y1, y2, inv].includes(null) || x2 === x1) return null;
  const a1 = x2 - x1;
  const a2 = y2 - y1;
  const a = a2 / a1;
  const b1 = x1 * a;
  const b = y1 - b1;
  const cal_tmp = inv * a;
  const out = cal_tmp + b;
  return { a1, a2, a, b1, b, cal_tmp, out };
}

/**
 * Scale SCL_I (3 stages chain)
 * data: {
 *   stage1: { x1, x2, y1, y2, inVal },
 *   stage2: { x1, x2, y1, y2 },
 *   stage3: { x1, x2, y1, y2 }
 * }
 */
function calcScale(data) {
  const s1In = data.stage1 || {};
  const s2In = data.stage2 || {};
  const s3In = data.stage3 || {};

  const s1 = computeLinearBlock(
    toNum(s1In.x1),
    toNum(s1In.x2),
    toNum(s1In.y1),
    toNum(s1In.y2),
    toNum(s1In.inVal)
  );
  const out1 = s1 ? s1.out : null;

  const s2 = computeLinearBlock(
    toNum(s2In.x1),
    toNum(s2In.x2),
    toNum(s2In.y1),
    toNum(s2In.y2),
    out1
  );
  const out2 = s2 ? s2.out : null;

  const s3 = computeLinearBlock(
    toNum(s3In.x1),
    toNum(s3In.x2),
    toNum(s3In.y1),
    toNum(s3In.y2),
    out2
  );

  function pack(res) {
    if (!res) {
      return {
        out: "",
        a1: "",
        a2: "",
        a: "",
        b1: "",
        b: "",
        cal_tmp: "",
        calOutTemp: ""
      };
    }
    return {
      out: fmt(res.out),
      a1: fmt(res.a1),
      a2: fmt(res.a2),
      a: fmt(res.a, 8),
      b1: fmt(res.b1),
      b: fmt(res.b),
      cal_tmp: fmt(res.cal_tmp),
      calOutTemp: fmt(res.out)
    };
  }

  return {
    stage1: pack(s1),
    stage2: pack(s2),
    stage3: pack(s3),
    // intermediate values for UI chaining
    intermediate: {
      d7: fmt(out1),
      e7: fmt(out2)
    }
  };
}

/**
 * Power Factor scaling (special rule on stage 2 input)
 * data: {
 *   stage1: { x1, x2, y1, y2, inVal },
 *   stage2: { x1, x2, y1, y2 }
 * }
 */
function calcPowerFactor(data) {
  const s1In = data.stage1 || {};
  const s2In = data.stage2 || {};

  const c7 = toNum(s1In.inVal);
  const s1 = computeLinearBlock(
    toNum(s1In.x1),
    toNum(s1In.x2),
    toNum(s1In.y1),
    toNum(s1In.y2),
    c7
  );
  const c8 = s1 ? s1.out : null;

  // Special: IF(C7 < 0, -1 - C8, 1 - C8)
  const d7 =
    c7 !== null && c8 !== null
      ? c7 < 0
        ? -1 - c8
        : 1 - c8
      : null;

  const s2 = computeLinearBlock(
    toNum(s2In.x1),
    toNum(s2In.x2),
    toNum(s2In.y1),
    toNum(s2In.y2),
    d7
  );

  function pack(res) {
    if (!res) {
      return {
        out: "",
        a1: "",
        a2: "",
        a: "",
        b1: "",
        b: "",
        cal_tmp: "",
        calOutTemp: ""
      };
    }
    return {
      out: fmt(res.out),
      a1: fmt(res.a1),
      a2: fmt(res.a2),
      a: fmt(res.a, 8),
      b1: fmt(res.b1),
      b: fmt(res.b),
      cal_tmp: fmt(res.cal_tmp),
      calOutTemp: fmt(res.out)
    };
  }

  return {
    stage1: pack(s1),
    stage2: pack(s2),
    intermediate: {
      d7: fmt(d7)
    }
  };
}

module.exports = { calcScale, calcPowerFactor, computeLinearBlock };
