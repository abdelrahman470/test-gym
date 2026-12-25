

// [plan-exercise] added the missing AppError import
import { AppError } from "./errorHandling.js";

export const authorization = (roles)=>{
    return (req,res,next)=>{
        // [plan-exercise] req.user.role -> req.role, because authentication sets req.role (req.user is never set)
        if (!roles.includes(req.role)) {
            throw new AppError("unAuthorized",401)
        }
        next()
    }
}
