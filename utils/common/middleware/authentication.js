import jwt from "jsonwebtoken";
// [plan-exercise] fixed the path: it was "../../models" which points to utils/models (server crashed)
import UserModel from "../../../models/user.model.js";
import { AppError } from "./errorHandling.js";




export const authentication = async (req, res, next) => {
  const { authorization } = req.headers;
  if (!authorization) {
    throw new AppError("Token Not Found");
  }

  
  const decoded = jwt.verify( authorization , process.env.SECRET );
  if (!decoded || !decoded?.id) {
    throw new AppError("inValid Token");
  }

  
  const user = await UserModel.findOne( {email: decoded.email} );

  
  if (!user) {
    throw new AppError("User Not Found", 409 );
  }

  req.role = user.role;
  req.email = user.email
  req.userId = user._id
  next();
};
