const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema({
  title: String,
  department: String,
  status: {
    type: String,
    default: "Pending"
  },
  assignedTo: {
    type: String,
    default: "staff"
  },
  createdBy: String
});

module.exports = mongoose.model("Task", taskSchema);
