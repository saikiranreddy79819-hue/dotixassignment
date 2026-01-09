
import express from "express";
import mysql from "mysql2/promise";
import cors from "cors";
import axios from "axios";

const app = express();
app.use(cors());
app.use(express.json());

const db = await mysql.createPool({
  host: "localhost",
  user: "root",
  password: "password",
  database: "dotix_jobs"
});

app.post("/jobs", async (req, res) => {
  const { taskName, payload, priority } = req.body;
  const [result] = await db.query(
    "INSERT INTO jobs (taskName, payload, priority, status) VALUES (?, ?, ?, 'pending')",
    [taskName, JSON.stringify(payload), priority]
  );
  res.json({ id: result.insertId });
});

app.get("/jobs", async (req, res) => {
  const [rows] = await db.query("SELECT * FROM jobs ORDER BY createdAt DESC");
  res.json(rows);
});

app.get("/jobs/:id", async (req, res) => {
  const [rows] = await db.query("SELECT * FROM jobs WHERE id=?", [req.params.id]);
  res.json(rows[0]);
});

app.post("/run-job/:id", async (req, res) => {
  const jobId = req.params.id;
  await db.query("UPDATE jobs SET status='running' WHERE id=?", [jobId]);

  setTimeout(async () => {
    await db.query("UPDATE jobs SET status='completed' WHERE id=?", [jobId]);
    const [rows] = await db.query("SELECT * FROM jobs WHERE id=?", [jobId]);

    await axios.post("https://webhook.site/your-id", {
      jobId: rows[0].id,
      taskName: rows[0].taskName,
      priority: rows[0].priority,
      payload: JSON.parse(rows[0].payload),
      completedAt: new Date()
    });
  }, 3000);

  res.json({ message: "Job started" });
});

app.listen(5000, () => console.log("Backend running on port 5000"));
