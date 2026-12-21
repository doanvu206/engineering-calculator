const express = require("express");
const cors = require("cors");
const path = require("path");
const os = require('os');
const cluster = require("cluster")

const { calcRangeCalib } = require("./calculators/rangeCalib");
const { calcValveCv } = require("./calculators/valveCv");
const { calcCalibError } = require("./calculators/calibError");
const { calcScale, calcPowerFactor } = require("./calculators/linearScale");
const { calcFlowComp } = require("./calculators/flowComp");
const { calcFlowCompYoko } = require("./calculators/flowCompYoko");
const { calcDroop } = require("./calculators/droop");

const app = express();
const PORT = process.env.PORT || 3000; // Tất cả worker dùng chung cổng này

app.use(cors());
app.use(express.json({ limit: "1mb" }));

if (cluster.isPrimary) {
  console.log(`Primary process ${process.pid} is running`);
  const numCPUs = os.cpus().length;
  // Tạo worker cho mỗi CPU
  for (let i = 0; i < numCPUs; i++) {
    cluster.fork();
  }
  cluster.on('exit', (worker, code, signal) => {
    console.log(`Worker ${worker.process.pid} died. Spawning a new worker...`);
    cluster.fork(); // Tự động khởi động lại worker nếu crash
  });
} else {
  // Tất cả worker cùng lắng nghe trên PORT
  app.listen(PORT, () => {
    console.log(`Worker ${process.pid} started and listening on port ${PORT}`);
  });
}


// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// ===== Calculation endpoints =====

app.post("/api/range-calib", (req, res) => {
  try {
    const result = calcRangeCalib(req.body);
    res.json({ ok: true, data: result });
  } catch (err) {
    res.status(400).json({ ok: false, error: err.message });
  }
});

app.post("/api/valve-cv", (req, res) => {
  try {
    const result = calcValveCv(req.body);
    res.json({ ok: true, data: result });
  } catch (err) {
    res.status(400).json({ ok: false, error: err.message });
  }
});

app.post("/api/calib-error", (req, res) => {
  try {
    const result = calcCalibError(req.body);
    res.json({ ok: true, data: result });
  } catch (err) {
    res.status(400).json({ ok: false, error: err.message });
  }
});

app.post("/api/scale", (req, res) => {
  try {
    const result = calcScale(req.body);
    res.json({ ok: true, data: result });
  } catch (err) {
    res.status(400).json({ ok: false, error: err.message });
  }
});

app.post("/api/power-factor", (req, res) => {
  try {
    const result = calcPowerFactor(req.body);
    res.json({ ok: true, data: result });
  } catch (err) {
    res.status(400).json({ ok: false, error: err.message });
  }
});

app.post("/api/flow-comp", (req, res) => {
  try {
    const result = calcFlowComp(req.body);
    res.json({ ok: true, data: result });
  } catch (err) {
    res.status(400).json({ ok: false, error: err.message });
  }
});

app.post("/api/flow-comp-yoko", (req, res) => {
  try {
    const result = calcFlowCompYoko(req.body);
    res.json({ ok: true, data: result });
  } catch (err) {
    res.status(400).json({ ok: false, error: err.message });
  }
});

app.post("/api/droop", (req, res) => {
  try {
    const result = calcDroop(req.body);
    res.json({ ok: true, data: result });
  } catch (err) {
    res.status(400).json({ ok: false, error: err.message });
  }
});

// Optional: serve static in development (when not using Nginx)
app.use(express.static(path.join(__dirname, "../public")));
