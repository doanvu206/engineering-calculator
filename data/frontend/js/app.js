/**
 * Client-side UI only. All calculations go to the Node.js backend.
 * Debounced requests to avoid flooding the server while typing.
 */

const API_BASE = "/api";

// Debounce timers
const timers = {};
function scheduleCalc(type) {
  clearTimeout(timers[type]);
  timers[type] = setTimeout(() => {
    if (type === "range") calcRangeCalib();
    else if (type === "cv") calcCv();
    else if (type === "error") calcCalibError();
    else if (type === "scale") calcScale();
    else if (type === "pf") calcPF();
    else if (type === "fc") calcFlowComp();
    else if (type === "fcy") calcFlowCompYoko();
    else if (type === "droop") calcDroop();
  }, 280);
}

function val(id) {
  const el = document.getElementById(id);
  if (!el) return null;
  const v = el.value.trim();
  return v === "" ? null : v;
}

function setText(id, text) {
  const el = document.getElementById(id);
  if (!el) return;
  const prev = el.textContent;
  el.textContent = text ?? "";
  if (prev !== (text ?? "") && text) {
    el.classList.remove("flash");
    void el.offsetWidth;
    el.classList.add("flash");
  }
}

async function post(endpoint, body) {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const json = await res.json();
  if (!json.ok) throw new Error(json.error || "Unknown error");
  return json.data;
}

// ===== Tab navigation =====
document.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(btn.dataset.tab).classList.add("active");
  });
});

// ===== Build dynamic tables =====
const rcStdDefaults = [
  { tag: "B001", ma: "0" },
  { tag: "B002", ma: "0" },
  { tag: "B003", ma: "0" }
];

function buildRangeTables() {
  const stdBody = document.getElementById("rc_std_body");
  let html = "";
  for (let i = 0; i < 50; i++) {
    const def = rcStdDefaults[i] || { tag: "", ma: "" };
    html += `
      <tr>
        <td class="center">${i + 1}</td>
        <td><input type="text" class="txt-left" id="rc_tag_${i}" value="${def.tag}"></td>
        <td><input type="number" step="any" id="rc_ma_${i}" value="${def.ma}" oninput="scheduleCalc('range')"></td>
        <td class="out-cell" id="rc_pct_${i}"></td>
        <td class="out-cell" id="rc_val_${i}"></td>
      </tr>`;
  }
  stdBody.innerHTML = html;
}

function clearRangeInputs() {
  for (let i = 0; i < 50; i++) {
    document.getElementById(`rc_ma_${i}`).value = "";
  }
  scheduleCalc("range");
}

function buildFlowTables() {
  const fcBody = document.getElementById("fc_tbody");
  const fcyBody = document.getElementById("fcy_tbody");
  let fcHtml = "";
  let fcyHtml = "";

  for (let i = 0; i < 50; i++) {
    fcHtml += `
      <tr>
        <td class="center">${i + 1}</td>
        <td><input type="number" step="any" id="fc_tt_${i}" oninput="scheduleCalc('fc')"></td>
        <td><input type="number" step="any" id="fc_pt_${i}" oninput="scheduleCalc('fc')"></td>
        <td><input type="number" step="any" id="fc_dp_${i}" oninput="scheduleCalc('fc')"></td>
        <td class="out-cell" id="fc_mal_${i}"></td>
        <td class="out-cell" id="fc_mas_${i}"></td>
        <td class="out-cell" id="fc_fdp_${i}"></td>
        <td class="out-cell" id="fc_fckg_${i}"></td>
        <td class="out-cell" id="fc_fcton_${i}"></td>
      </tr>`;

    fcyHtml += `
      <tr>
        <td class="center">${i + 1}</td>
        <td><input type="number" step="any" id="fcy_ttd_${i}" oninput="${i === 0 ? "syncFromRow0()" : "scheduleCalc('fcy')"}"></td>
        <td><input type="number" step="any" id="fcy_tt_${i}" oninput="scheduleCalc('fcy')"></td>
        <td><input type="number" step="any" id="fcy_pt_${i}" oninput="scheduleCalc('fcy')"></td>
        <td><input type="number" step="any" id="fcy_dp_${i}" oninput="scheduleCalc('fcy')"></td>
        <td class="out-cell" id="fcy_mal_${i}"></td>
        <td class="out-cell" id="fcy_mas_${i}"></td>
        <td class="out-cell" id="fcy_fdp_${i}"></td>
        <td class="out-cell" id="fcy_fckg_${i}"></td>
        <td class="out-cell" id="fcy_fcton_${i}"></td>
      </tr>`;
  }

  fcBody.innerHTML = fcHtml;
  fcyBody.innerHTML = fcyHtml;
}

function syncYokoE4() {
  document.getElementById("fcy_ttd_0").value = document.getElementById("fcy_e4_master").value;
  scheduleCalc("fcy");
}
function syncFromRow0() {
  document.getElementById("fcy_e4_master").value = document.getElementById("fcy_ttd_0").value;
  scheduleCalc("fcy");
}

// ===== API calls =====

async function calcRangeCalib() {
  try {
    const maValues = [];
    for (let i = 0; i < 50; i++) maValues.push(val(`rc_ma_${i}`));

    const data = await post("/range-calib", {
      hrp: [val("rc_b3"), val("rc_c3"), val("rc_d3")],
      lrp: [val("rc_b4"), val("rc_c4"), val("rc_d4")],
      maValues
    });

    setText("rc_c5", data.slope.array2);
    setText("rc_d5", data.slope.array3);
    setText("rc_c6", data.offset.array2);
    setText("rc_d6", data.offset.array3);

    data.rows.forEach((row, i) => {
      setText(`rc_pct_${i}`, row.pct);
      setText(`rc_val_${i}`, row.val);
    });
  } catch (e) {
    console.error("range-calib", e);
  }
}

async function calcCv() {
  try {
    const data = await post("/valve-cv", {
      liq: {
        q: val("cv_liq_q"),
        p1: val("cv_liq_p1"),
        p2: val("cv_liq_p2"),
        sg: val("cv_liq_sg")
      },
      gas: {
        qg: val("cv_gas_qg"),
        g: val("cv_gas_g"),
        t: val("cv_gas_t"),
        p1: val("cv_gas_p1"),
        p2: val("cv_gas_p2")
      }
    });

    setText("cv_liq_dp", data.liquid.dp);
    setText("cv_liq_res", data.liquid.cv);
    setText("cv_gas_dp", data.gas.dp);
    setText("cv_gas_res", data.gas.cv);
  } catch (e) {
    console.error("valve-cv", e);
  }
}

async function calcCalibError() {
  try {
    const data = await post("/calib-error", {
      in: val("ce_in"),
      inLow: val("ce_in_low"),
      inHigh: val("ce_in_high"),
      outMeas: val("ce_out_meas"),
      outLow: val("ce_out_low"),
      outHigh: val("ce_out_high")
    });

    setText("ce_ideal", data.ideal);
    setText("ce_err_val", data.errVal);
    setText("ce_err_fs", data.errFs);
  } catch (e) {
    console.error("calib-error", e);
  }
}

async function calcScale() {
  try {
    const data = await post("/scale", {
      stage1: {
        x1: val("sc_c3"), x2: val("sc_c4"),
        y1: val("sc_c5"), y2: val("sc_c6"),
        inVal: val("sc_c7")
      },
      stage2: {
        x1: val("sc_d3"), x2: val("sc_d4"),
        y1: val("sc_d5"), y2: val("sc_d6")
      },
      stage3: {
        x1: val("sc_e3"), x2: val("sc_e4"),
        y1: val("sc_e5"), y2: val("sc_e6")
      }
    });

    setText("sc_d7", data.intermediate.d7);
    setText("sc_e7", data.intermediate.e7);

    const map = [
      ["c", data.stage1],
      ["d", data.stage2],
      ["e", data.stage3]
    ];
    map.forEach(([col, res]) => {
      setText(`sc_${col}8`, res.out);
      setText(`sc_${col}9`, res.a1);
      setText(`sc_${col}10`, res.a2);
      setText(`sc_${col}11`, res.a);
      setText(`sc_${col}12`, res.b1);
      setText(`sc_${col}13`, res.b);
      setText(`sc_${col}14`, res.cal_tmp);
      setText(`sc_${col}18`, res.calOutTemp);
    });
  } catch (e) {
    console.error("scale", e);
  }
}

async function calcPF() {
  try {
    const data = await post("/power-factor", {
      stage1: {
        x1: val("pf_c3"), x2: val("pf_c4"),
        y1: val("pf_c5"), y2: val("pf_c6"),
        inVal: val("pf_c7")
      },
      stage2: {
        x1: val("pf_d3"), x2: val("pf_d4"),
        y1: val("pf_d5"), y2: val("pf_d6")
      }
    });

    setText("pf_d7", data.intermediate.d7);

    [["c", data.stage1], ["d", data.stage2]].forEach(([col, res]) => {
      setText(`pf_${col}8`, res.out);
      setText(`pf_${col}9`, res.a1);
      setText(`pf_${col}10`, res.a2);
      setText(`pf_${col}11`, res.a);
      setText(`pf_${col}12`, res.b1);
      setText(`pf_${col}13`, res.b);
      setText(`pf_${col}14`, res.cal_tmp);
      setText(`pf_${col}18`, res.calOutTemp);
    });
  } catch (e) {
    console.error("power-factor", e);
  }
}

async function calcFlowComp() {
  try {
    const rows = [];
    for (let i = 0; i < 50; i++) {
      rows.push({
        tt: val(`fc_tt_${i}`),
        pt: val(`fc_pt_${i}`),
        dp: val(`fc_dp_${i}`)
      });
    }

    const data = await post("/flow-comp", {
      urp: {
        dp: val("fc_b4"),
        ma: val("fc_c4"),
        ft: val("fc_d4"),
        ttDes: val("fc_e4"),
        ptDes: val("fc_f4")
      },
      lrp: {
        dp: val("fc_b5"),
        ma: val("fc_c5"),
        ft: val("fc_d5")
      },
      rows
    });

    setText("fc_c6", data.slope.ma);
    setText("fc_d6", data.slope.ft);
    setText("fc_c7", data.offset.ma);
    setText("fc_d7", data.offset.ft);

    data.rows.forEach((row, i) => {
      setText(`fc_mal_${i}`, row.mal);
      setText(`fc_mas_${i}`, row.mas);
      setText(`fc_fdp_${i}`, row.fdp);
      setText(`fc_fckg_${i}`, row.fckg);
      setText(`fc_fcton_${i}`, row.fcton);
    });
  } catch (e) {
    console.error("flow-comp", e);
  }
}

async function calcFlowCompYoko() {
  try {
    const rows = [];
    for (let i = 0; i < 50; i++) {
      rows.push({
        ttd: val(`fcy_ttd_${i}`),
        tt: val(`fcy_tt_${i}`),
        pt: val(`fcy_pt_${i}`),
        dp: val(`fcy_dp_${i}`)
      });
    }

    const data = await post("/flow-comp-yoko", {
      urp: {
        dp: val("fcy_b4"),
        ma: val("fcy_c4"),
        ft: val("fcy_d4"),
        ptDes: val("fcy_f4")
      },
      lrp: {
        dp: val("fcy_b5"),
        ma: val("fcy_c5"),
        ft: val("fcy_d5")
      },
      rows
    });

    setText("fcy_c6", data.slope.ma);
    setText("fcy_d6", data.slope.ft);
    setText("fcy_c7", data.offset.ma);
    setText("fcy_d7", data.offset.ft);

    data.rows.forEach((row, i) => {
      setText(`fcy_mal_${i}`, row.mal);
      setText(`fcy_mas_${i}`, row.mas);
      setText(`fcy_fdp_${i}`, row.fdp);
      setText(`fcy_fckg_${i}`, row.fckg);
      setText(`fcy_fcton_${i}`, row.fcton);
    });
  } catch (e) {
    console.error("flow-comp-yoko", e);
  }
}

async function calcDroop() {
  try {
    const data = await post("/droop", {
      droop: val("dr_droop"),
      fStd: val("dr_f_std"),
      spdRate: val("dr_spd_rate"),
      spdNl: val("dr_spd_nl"),
      pMax: val("dr_p_max"),
      pOut: val("dr_p_out")
    });

    setText("dr_f_nl", data.fNl);
    setText("dr_f_50", data.f50);
    setText("dr_f_fl", data.fFl);
    setText("dr_spd_50", data.spd50);
    setText("dr_spd_fl", data.spdFl);
    setText("dr_f_sp", data.fSp);
    setText("dr_f_sp_tot", data.fSpTot);
    setText("dr_spd_sp", data.spdSp);
    setText("dr_spd_sp_tot", data.spdSpTot);
  } catch (e) {
    console.error("droop", e);
  }
}

function resetAll() {
  location.reload();
}

// Health check
async function checkApi() {
  const el = document.getElementById("apiStatus");
  try {
    const res = await fetch(`${API_BASE}/health`);
    if (res.ok) {
      el.textContent = "API: Online";
      el.classList.add("ok");
      el.classList.remove("err");
    } else {
      throw new Error();
    }
  } catch {
    el.textContent = "API: Offline";
    el.classList.add("err");
    el.classList.remove("ok");
  }
}

// Init
buildRangeTables();
buildFlowTables();
checkApi();
setInterval(checkApi, 10000);
