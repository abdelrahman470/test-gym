import express from "express"
import { getAllPlans } from "../controller/planController.js";


const router = express.Router();




router.get("/",getAllPlans);










export default router;