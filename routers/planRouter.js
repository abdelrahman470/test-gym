import express from "express";
import { authentication } from "../utils/common/middleware/authentication.js";
import { authorization } from "../utils/common/middleware/authorization.js";
import { roleEnum } from "../utils/common/enums/enum.js";
import {
    createPlan, getAllPlans, getCoachPlans, getPlanById, editPlan,
    changePlanStatus, deletePlan, getMyPlan
} from "../controller/planController.js";

const router = express.Router();
const coachOnly = [authentication, authorization([roleEnum.coach])];

// visitors can see published plans, the coach can also see his drafts
const optionalAuth = (req, res, next) =>
    req.headers.authorization ? authentication(req, res, next) : next();


router.get("/", getAllPlans);
router.post("/", coachOnly, createPlan);

// must be before "/:id"
router.get("/me", authentication, authorization([roleEnum.client]), getMyPlan);
router.get("/coach", coachOnly, getCoachPlans);

router.get("/:id", optionalAuth, getPlanById);
router.patch("/:id", coachOnly, editPlan);
router.patch("/:id/status", coachOnly, changePlanStatus);
router.delete("/:id", coachOnly, deletePlan);

export default router;
