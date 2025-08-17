const express = require("express");
const fs = require("fs");
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = 5000;

app.use(cors({ origin: "*" }));
app.use(express.json());

// ✅ Serve frontend files
app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// ✅ Parse messages
function parseMessages() {
  if (!fs.existsSync("Rohan.txt")) return [];
  const data = fs.readFileSync("Rohan.txt", "utf-8").trim().split("\n\n");
  return data
    .map((line) => {
      const match = line.match(/^\[(.*?)\]\s(.+?):\s(.+)$/);
      if (!match) return null;
      return {
        time: match[1],
        sender: match[2],
        text: match[3],
      };
    })
    .filter(Boolean);
}

// ✅ Messages API
app.get("/messages", (req, res) => {
  const offset = parseInt(req.query.offset || 0);
  const limit = parseInt(req.query.limit || 10);

  const messages = parseMessages();
  const start = Math.max(messages.length - offset - limit, 0);
  const end = messages.length - offset;

  res.json(messages.slice(start, end));
});

// ✅ Append new message
app.post("/messages", (req, res) => {
  const { sender, text } = req.body;
  if (!sender || !text) return res.status(400).send("Invalid request");

  const timestamp = new Date().toLocaleString("en-US", { hour12: true });
  const line = `[${timestamp}] ${sender}: ${text}\n\n`;

  fs.appendFileSync("Rohan.txt", line);
  res.send("Message saved");
});

// ✅ Extract latest health metrics from messages
function extractMetrics(messages) {
  const metrics = {
    healthScore: 82,
    hrv: 68,
    recovery: 65,
    restingHR: 64,
    apob: 90,
    hscrp: 1.6,
  };

  messages.forEach((m) => {
    const text = m.text;

    if (/health score[:\s]/i.test(text)) {
      metrics.healthScore = parseInt(text.match(/\d+/)?.[0] || metrics.healthScore);
    }
    if (/hrv[:\s]/i.test(text)) {
      metrics.hrv = parseInt(text.match(/\d+/)?.[0] || metrics.hrv);
    }
    if (/recovery[:\s]/i.test(text)) {
      metrics.recovery = parseInt(text.match(/\d+/)?.[0] || metrics.recovery);
    }
    if (/resting hr|resting heart rate/i.test(text)) {
      metrics.restingHR = parseInt(text.match(/\d+/)?.[0] || metrics.restingHR);
    }
    if (/apob/i.test(text)) {
      metrics.apob = parseInt(text.match(/\d+/)?.[0] || metrics.apob);
    }
    if (/hs-?crp/i.test(text)) {
      metrics.hscrp = parseFloat(text.match(/[\d.]+/)?.[0] || metrics.hscrp);
    }
  });

  return metrics;
}

// ✅ Metrics API
app.get("/metrics", (req, res) => {
  const messages = parseMessages();
  const metrics = extractMetrics(messages);
  res.json(metrics);
});

// ✅ Start server
app.listen(PORT, () =>
  console.log(`✅ Server running at http://localhost:${PORT}`)
);
