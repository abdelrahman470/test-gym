import mongoose from "mongoose";
import planModel from "../models/plan.model.js";
import exerciseModel from "../models/exercise.model.js";
import { AppError } from "../utils/common/middleware/errorHandling.js";
import { PlanStatusEnum, roleEnum } from "../utils/common/enums/enum.js";

// the only fields the coach can send (coachId and status are set by the server)
const allowedFields = ["PlanName", "description", "goal", "level", "durationInWeeks", "image"];

let pickFields = (body = {}) =>
    Object.fromEntries(Object.entries(body).filter(([key]) => allowedFields.includes(key)));

let findPlan = async (id) => {
    if (!mongoose.isValidObjectId(id)) throw new AppError("invalid plan id", 400);

    let plan = await planModel.findById(id);
    if (!plan) throw new AppError("plan not found", 404);

    return plan;
};

// req.userId & req.role come from the authentication middleware
let isOwner = (req, plan) =>
    req.role === roleEnum.coach && plan.coachId.equals(req.userId);

let findMyPlan = async (id, req) => {
    let plan = await findPlan(id);
    if (!isOwner(req, plan)) throw new AppError("you do not have permission", 403);

    return plan;
};


let createPlan = async (req, res) => {
    let plan = await planModel.create({
        ...pickFields(req.body),
        coachId: req.userId
    });

    res.status(201).json({ message: "plan was created successfully", plan });
};

let getAllPlans = async (req, res) => {
    let plans = await planModel.find({ status: PlanStatusEnum.published });

    res.status(200).json(plans);
};

let getCoachPlans = async (req, res) => {
    let plans = await planModel.find({ coachId: req.userId });

    res.status(200).json(plans);
};

let getPlanById = async (req, res) => {
    let plan = await findPlan(req.params.id);

    // draft & archived plans are visible to their coach only
    if (plan.status !== PlanStatusEnum.published && !isOwner(req, plan)) {
        throw new AppError("plan not found", 404);
    }

    res.status(200).json(plan);
};

let editPlan = async (req, res) => {
    let plan = await findMyPlan(req.params.id, req);
    plan.set(pickFields(req.body));
    await plan.validate();

    if (plan.isModified("durationInWeeks") && plan.durationInWeeks) {
        let outside = await exerciseModel.exists({
            planId: plan._id,
            dayNumber: { $gt: plan.durationInWeeks * 7 }
        });
        if (outside) throw new AppError("some exercises are outside the new duration", 409);
    }

    await plan.save();

    res.status(200).json({ message: "plan was edited successfully", plan });
};

let changePlanStatus = async (req, res) => {
    let { status } = req.body || {};
    if (!status) throw new AppError("status is required", 400);
    if (!Object.values(PlanStatusEnum).includes(status)) throw new AppError("invalid status", 400);

    let plan = await findMyPlan(req.params.id, req);
    plan.status = status;
    await plan.save();

    res.status(200).json({ message: "plan status was updated successfully", plan });
};

let deletePlan = async (req, res) => {
    let plan = await findMyPlan(req.params.id, req);

    // Package model isn't added yet, the check works once it's registered as "Package"
    if (await mongoose.models.Package?.exists({ planId: plan._id })) {
        throw new AppError("plan is used in a package, edit the package first", 409);
    }
    if (await mongoose.model("User").exists({ planId: plan._id })) {
        throw new AppError("plan is assigned to clients, archive it instead", 409);
    }

    await exerciseModel.deleteMany({ planId: plan._id });
    await plan.deleteOne();

    res.status(200).json({ message: "plan was deleted successfully", plan });
};

let getMyPlan = async (req, res) => {
    let user = await mongoose.model("User").findById(req.userId);
    if (!user) throw new AppError("user not found", 404);

    let plan = user.get("planId") && await planModel.findOne({
        _id: user.get("planId"),
        status: PlanStatusEnum.published
    });
    if (!plan) throw new AppError("you do not have an active plan", 404);

    let exercises = await exerciseModel.find({ planId: plan._id }).sort({ dayNumber: 1, order: 1 });

    res.status(200).json({ plan, currentDayNumber: user.get("currentDayNumber"), exercises });
};

export {
    createPlan, getAllPlans, getCoachPlans, getPlanById, editPlan,
    changePlanStatus, deletePlan, getMyPlan,
    findPlan, findMyPlan, isOwner
};
