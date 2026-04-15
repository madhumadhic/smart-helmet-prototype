const express = require("express");
const fs = require("fs-extra");
const path = require("path");

const app = express();
const PORT = 5000;

const DATA_DIR = path.join(__dirname, "data");
const DATA_FILE = path.join(DATA_DIR, "accidents.json");

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

async function ensureDataFile() {
  await fs.ensureDir(DATA_DIR);
  const exists = await fs.pathExists(DATA_FILE);
  if (!exists) {
    await fs.writeJson(DATA_FILE, []);
  }
}

async function readAccidents() {
  await ensureDataFile();
  return fs.readJson(DATA_FILE);
}

async function writeAccidents(accidents) {
  await fs.writeJson(DATA_FILE, accidents, { spaces: 2 });
}

app.get("/api/accidents", async (req, res) => {
  try {
    const accidents = await readAccidents();
    res.json(accidents.sort((a, b) => b.id - a.id));
  } catch (error) {
    res.status(500).json({ error: "Failed to load accidents" });
  }
});

app.post("/api/accidents", async (req, res) => {
  try {
    const body = req.body || {};

    const accident = {
      id: Date.now(),
      helmetId: body.helmetId || "Helmet-01",
      riderName: body.riderName || "Demo Rider",
      impactValue: Number(body.impactValue || 0),
      latitude: Number(body.latitude || 10.7905),
      longitude: Number(body.longitude || 78.7047),
      locationName: body.locationName || "Trichy, Tamil Nadu",
      status: body.status || "Emergency",
      emergencySent: body.emergencySent ?? true,
      resolved: false,
      timestamp: body.timestamp || new Date().toISOString()
    };

    const accidents = await readAccidents();
    accidents.push(accident);
    await writeAccidents(accidents);

    res.status(201).json({
      message: "Accident stored successfully",
      data: accident
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to save accident" });
  }
});

app.patch("/api/accidents/:id/resolve", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const accidents = await readAccidents();

    const index = accidents.findIndex(item => item.id === id);
    if (index === -1) {
      return res.status(404).json({ error: "Accident not found" });
    }

    accidents[index].resolved = true;
    accidents[index].status = "Resolved";

    await writeAccidents(accidents);

    res.json({
      message: "Accident marked as resolved",
      data: accidents[index]
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to update accident" });
  }
});

app.delete("/api/accidents/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const accidents = await readAccidents();
    const filtered = accidents.filter(item => item.id !== id);

    await writeAccidents(filtered);

    res.json({ message: "Accident deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete accident" });
  }
});

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, async () => {
  await ensureDataFile();
  console.log(`Server running at http://localhost:${PORT}`);
});