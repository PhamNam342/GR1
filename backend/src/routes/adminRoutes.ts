import express from 'express';
import {  activateUserController, addUserController, userManagementController } from "../controller/adminController";
import { editUserController } from "../controller/adminController";
import { tripInfoController } from "../controller/adminController";
import { addTripController } from "../controller/adminController";
import { deleteTripController } from "../controller/adminController";
import { updateTripStatusController } from "../controller/adminController";
const router = express.Router(); // tao router
router.get("/users", userManagementController); 
router.post("/add-user", addUserController);
router.put("/edit-user/:id", editUserController); // id là id của user cần chỉnh sửa, sẽ được truyền qua params
router.put("/activate-user/:id", activateUserController); // id là id của user cần kích hoạt, sẽ được truyền qua params
router.get("/tripInfo", tripInfoController);
router.post("/createTrip", addTripController);
router.delete("/deleteTrip/:id", deleteTripController);
router.put("/updateTripStatus/:id", updateTripStatusController);
export default router;