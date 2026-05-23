import { Request, Response, NextFunction } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
interface JwtUserPayload extends JwtPayload {
  id: number;
  role_id: number;
}
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: number;
        role: number;
      };
    }
  }
}

export const middlewareAuth = (
  req: Request,
  res: Response,
  next: NextFunction 
) => {
  const authHeader = req.headers.authorization;
 console.log("HEADER:", authHeader); 
  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const token = authHeader.split(" ")[1];

  try {
    console.log("VERIFY START");
    const decoded = jwt.verify(
      token,
      "secret_key"
    ) as JwtUserPayload;
    console.log("DECODED:", decoded); 
    if (!decoded.id || !decoded.role_id) {
      return res.status(401).json({ message: "Invalid token payload" });
    }
    req.user = {
      id: decoded.id,
      role: decoded.role_id,
    };

    next();
  } catch(err){
    console.log("JWT ERROR:", err);
    return res.status(401).json({ message: "Invalid token" });
  }
};
export const requireRole = (roles: number[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const userRole = req.user?.role;

    if (!userRole || !roles.includes(userRole)) {
      return res.status(403).json({ message: "Forbidden" });
    }

    next();
  };
};
export {};　// tachs thành module