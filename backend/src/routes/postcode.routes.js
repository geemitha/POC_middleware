import express from "express";
import { searchPostcode } from "../controllers/postcode.controller.js";

const router = express.Router();

router.get("/", searchPostcode);

export default router;