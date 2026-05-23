import express from "express";
import { loginController, tripController, roundController, roundDetailController, checkInController, getScheduleController, profileController, updateProfileController, updatePasswordController} from "../controller/userController";
import { middlewareAuth } from "../middleware/authmiddleware"
const router = express.Router(); // tao router
router.post("/login", loginController); // khi frontend
router.get("/trips", tripController); // khi frontend
router.get("/rounds", roundController);
router.get("/rounds/:roundId",middlewareAuth, roundDetailController as any);
router.post("/rounds/:roundId/check-in", middlewareAuth, checkInController as any);
router.get("/Schedule",middlewareAuth,getScheduleController as any);
router.get("/profile", middlewareAuth, profileController as any);
router.put("/profile", middlewareAuth, updateProfileController as any);
router.put("/profile/password", middlewareAuth,updatePasswordController as any)
export default router;