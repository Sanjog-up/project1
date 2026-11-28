import express from "express";
import {
  beWorker,
  login,
  logout,
  me,
  Register,
} from "../controllers/auth.controller";
import { authenticate } from "../middlewares/auth.middleware";
import { multerUploader } from "../middlewares/multer.middleware";
import rateLimit from "express-rate-limit";
import { Role } from "../types/enum.types";

const router = express.Router();

const upload = multerUploader({ allowPdf: false, maxSizeMB: 5 });
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skip: () => process.env.NODE_ENV === "test",
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    status: "fail",
    success: false,
    message:
      "Too many requests from this IP, please try again after 15 minutes",
  },
});

//! Register
router.post("/register", authLimiter, upload.single("image"), Register);

//! Login
router.post("/login", authLimiter, login);

//! Logout
router.post("/logout", logout);

//! be worker
router.post(
  "/be-worker",
  authenticate([Role.USER]),
  upload.fields([
    { name: "citizenship_front", maxCount: 1 },
    { name: "citizenship_back", maxCount: 1 },
    { name: "license", maxCount: 1 },
    { name: "nid", maxCount: 1 },
  ]),
  beWorker,
);
//! Get current user profile
router.get("/me", authenticate(), me); 

export default router;
