// [plan-exercise] TEMPORARY model: the file was empty, and authentication.js imports it,
// so the server couldn't start. The owner of User should replace it with the full model,
// keeping: export default, model name "User", and email, role, planId, currentDayNumber.
import mongoose from "mongoose";
import { roleEnum } from "../utils/common/enums/enum.js";

const userSchema = new mongoose.Schema({
    email: { type: String, required: true, unique: true },
    role: { type: String, enum: Object.values(roleEnum), default: roleEnum.client },
    planId: { type: mongoose.Schema.Types.ObjectId, ref: "Plan" },
    currentDayNumber: Number
}, { collection: "users", timestamps: true });

export default mongoose.model("User", userSchema);
