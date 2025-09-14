// controllers/requestController.js
import Request from "../models/Request.js";

// Create new blood request (hospital)
export const createRequest = async (req, res) => {
  try {
    const { bloodType, quantity, urgency } = req.body;

    const newRequest = new Request({
      hospital: req.user.id,
      bloodType,
      quantity,
      urgency,
      status: "pending",
    }); 

    await newRequest.save();
    res.status(201).json({ message: "Blood request created", newRequest });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Get all requests
export const getAllRequests = async (req, res) => {
  try {
    let requests;

    if (req.user.role === "admin") {
      requests = await Request.find().populate("hospital", "name email");
    } else if (req.user.role === "hospital") {
      requests = await Request.find({ hospital: req.user.id });
    }

    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Get single request by ID
export const getRequestById = async (req, res) => {
  try {
    const request = await Request.findById(req.params.id).populate(
      "hospital",
      "name email"
    );

    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    // Hospital can only view their own requests
    if (req.user.role === "hospital" && request.hospital._id.toString() !== req.user.id) {
      return res.status(403).json({ message: "Access denied" });
    }

    res.json(request);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Update request status (admin only)
export const updateRequestStatus = async (req, res) => {
  try {
    const { status } = req.body; // e.g., approved, rejected, completed

    const request = await Request.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    request.status = status;
    await request.save();

    res.json({ message: "Request status updated", request });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
