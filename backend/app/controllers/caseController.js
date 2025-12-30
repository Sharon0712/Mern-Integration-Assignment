const Case = require("../models/Case");

const VALID_PRIORITIES = ["low", "medium", "high"];
const VALID_STATUSES = ["open", "in_progress", "closed"];

exports.createCase = async (req, res) => {
  const { customer_id, assigned_to, priority = "medium", status = "open" } = req.body;

  if (!customer_id) {
    return res.status(400).json({ error: "customer_id is required" });
  }
  if (!VALID_PRIORITIES.includes(priority)) {
    return res.status(400).json({ error: "Invalid priority" });
  }
  if (!VALID_STATUSES.includes(status)) {
    return res.status(400).json({ error: "Invalid status" });
  }

  try {
    const newCase = new Case({ customer_id, assigned_to, priority, status });
    await newCase.save();
    return res.status(201).json({ message: "Case created successfully", data: newCase });
  } catch (err) {
    console.error("Error creating case:", err);
    return res.status(500).json({ error: "Failed to create case" });
  }
};

exports.updateCase = async (req, res) => {
  const caseId = req.params.id;
  const { priority, status } = req.body;

  if (priority && !VALID_PRIORITIES.includes(priority)) {
    return res.status(400).json({ error: "Invalid priority" });
  }
  if (status && !VALID_STATUSES.includes(status)) {
    return res.status(400).json({ error: "Invalid status" });
  }

  try {
    const update = {};
    if (priority) update.priority = priority;
    if (status) update.status = status;

    const updatedCase = await Case.findByIdAndUpdate(caseId, update, { new: true });
    if (!updatedCase) {
      return res.status(404).json({ error: "Case not found" });
    }
    return res.status(200).json({ message: "Case updated successfully", data: updatedCase });
  } catch (err) {
    console.error("Error updating case:", err);
    return res.status(500).json({ error: "Failed to update case" });
  }
};
