const Customer = require("../models/Customer");

const VALID_STATUSES = ["active", "inactive", "pending"];

exports.createCustomer = async (req, res) => {
  const { name, contact_info = {}, status = "active" } = req.body;

  if (!name) {
    return res.status(400).json({ error: "name is required" });
  }
  if (status && !VALID_STATUSES.includes(status)) {
    return res.status(400).json({ error: "Invalid status" });
  }

  try {
    const newCustomer = new Customer({ name, contact_info, status });
    await newCustomer.save();
    return res
      .status(201)
      .json({ message: "Customer created successfully", data: newCustomer });
  } catch (err) {
    console.error("Error creating customer:", err);
    return res.status(500).json({ error: "Failed to create customer" });
  }
};

exports.getAllCustomers = async (req, res) => {
  try {
    const customers = await Customer.find();
    return res.status(200).json({ data: customers });
  } catch (error) {
    console.error("Error fetching customers:", error);
    return res.status(500).json({ error: "Failed to fetch customers" });
  }
};

exports.getCustomerById = async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id);
    if (!customer) {
      return res.status(404).json({ error: "Customer not found" });
    }
    return res.status(200).json({ data: customer });
  } catch (error) {
    console.error("Error fetching customer:", error);
    return res.status(500).json({ error: "Failed to fetch customer" });
  }
};

exports.updateCustomer = async (req, res) => {
  const { name, contact_info, status } = req.body;
  if (status && !VALID_STATUSES.includes(status)) {
    return res.status(400).json({ error: "Invalid status" });
  }

  try {
    const update = {};
    if (typeof name !== "undefined") update.name = name;
    if (typeof contact_info !== "undefined") update.contact_info = contact_info;
    if (typeof status !== "undefined") update.status = status;

    const updatedCustomer = await Customer.findByIdAndUpdate(req.params.id, update, {
      new: true,
    });

    if (!updatedCustomer) {
      return res.status(404).json({ error: "Customer not found" });
    }

    return res
      .status(200)
      .json({ message: "Customer updated successfully", data: updatedCustomer });
  } catch (error) {
    console.error("Error updating customer:", error);
    return res.status(500).json({ error: "Failed to update customer" });
  }
};

exports.deleteCustomer = async (req, res) => {
  try {
    const deleted = await Customer.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: "Customer not found" });
    }
    return res.status(200).json({ message: "Customer deleted successfully" });
  } catch (error) {
    console.error("Error deleting customer:", error);
    return res.status(500).json({ error: "Failed to delete customer" });
  }
};
