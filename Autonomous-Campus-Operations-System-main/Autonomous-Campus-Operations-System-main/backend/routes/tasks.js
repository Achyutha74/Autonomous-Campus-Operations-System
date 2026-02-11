const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");

/* ---------------- TASK SCHEMA ---------------- */
const taskSchema = new mongoose.Schema({
  title: String,
  department: String,
  priority: {
    type: String,
    enum: ["Low", "Medium", "High"],
    default: "Medium",
  },
  status: {
    type: String,
    default: "Pending",
  },
  createdBy: String,
});

const Task = mongoose.model("Task", taskSchema);

/* ---------------- CREATE TASK ---------------- */
router.post("/", async (req, res) => {
  try {
    const task = new Task(req.body);
    await task.save();
    res.json(task);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* ---------------- GET ALL TASKS ---------------- */
router.get("/", async (req, res) => {
  try {
    const tasks = await Task.find();
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* ---------------- UPDATE TASK STATUS ---------------- */
router.put("/:id", async (req, res) => {
  try {
    await Task.findByIdAndUpdate(req.params.id, {
      status: "Completed",
    });
    res.json({ message: "Task completed" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* ---------------- DELETE TASK (ADMIN) ---------------- */
router.delete("/:id", async (req, res) => {
  try {
    const deletedTask = await Task.findByIdAndDelete(req.params.id);

    if (!deletedTask) {
      return res.status(404).json({ message: "Task not found" });
    }

    res.json({ message: "Task deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
// ================= TASK COUNTS API =================
router.get("/counts", async (req, res) => {
  try {
    const total = await Task.countDocuments();
    const pending = await Task.countDocuments({ status: "Pending" });
    const completed = await Task.countDocuments({ status: "Completed" });

    res.json({
      total,
      pending,
      completed,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


module.exports = router;
