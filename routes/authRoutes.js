import express from "express";
import {
  registerDonor,
  registerHospital,
  loginUser,
  approveHospital,   // ✅ correct name now
} from "../controllers/authController.js";

const router = express.Router();

router.post("/register-donor", registerDonor);
router.post("/register-hospital", registerHospital);
router.post("/login", loginUser);
router.put("/approve-hospital/:id", approveHospital); // ✅ updated

export default router;
