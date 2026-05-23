import { Request, Response } from "express";
import { login } from "../services/auth";
import { getTrips } from "../models/userModel";
import { getRounds } from "../models/userModel";
import { getRoundById } from "../models/userModel";
import { savePassengerCheckin } from "../models/userModel";
import { getSchedule } from "../models/userModel";
import { getProfile, updateProfile,updateNewPassword } from "../models/userModel";
import { io } from "../index"; // Import io từ index.ts
interface AuthRequest extends Request { // tạm thời 
  user: {
    id: number;
    role: number;
  };
}
export const loginController = async(req:Request, res:Response)=>{
    try{
        const {username, password} = req.body; // lay username, password tu frontend
        const result = await login(username , password);

        res.json({
            message:" Login success",
            token: result,
        });

    }catch(error: any){
        res.status(401).json({
            message: error.message,
        });
    }
};
export const tripController = async(req:Request, res:Response)=>{
    try{
        const tripData = await getTrips(); // lay du lieu tu frontend
        res.json({
            message:" Trip success",
            data: tripData
        });

    }catch(error: any){
        res.status(401).json({
            message: error.message,
        });
    }
}
export const roundController = async(req:Request, res:Response)=>{
    try{
        const roundData = await getRounds(); // lay du lieu tu frontend
        const tripData = await getTrips();
        res.json({
            message:" Round success",
            Tripdata: tripData,
            Rounddata: roundData
        });

    }catch(error: any){
        res.status(401).json({
            message: error.message,
        });
    }
}
export const roundDetailController = async(req:AuthRequest, res:Response)=>{
    try{
        const { roundId } = req.params; // lay du lieu tu frontend
        const userID = req.user.id; // lấy từ authmiddleware check role id
        console.log(userID);
        if(userID == null){
            return res.status(400).json({
                message: "Unauthorized",
            });
        }
        const roundIdNumber = Number(roundId);
        if (isNaN(roundIdNumber)) {
            return res.status(400).json({
                message: "Invalid round ID",
            });
        } 
        const roundDetail = await getRoundById(roundIdNumber, userID);
        if(!roundDetail){
            return res.status(404).json({
                message: "Round not found",
            });
        }
        res.json({roundDetail});

    }catch(error: any){
        console.log("ERROR:", error);
        res.status(401).json({
            message: error.message,
        });
    }
}   
export const checkInController = async(req:AuthRequest, res:Response)=>{
    try{
        const roundID = Number(req.body.roundId);
        const { busId, passengerId, note, checkedIn } = req.body; // lay du lieu tu frontend
        console.log("params:", req.params);
        console.log("body:", req.body);
        console.log("user:", req.user);
        if(isNaN(roundID)){
            return res.status(400).json({
                message: "Invalid input data",
            });
        }
        if(!busId || !passengerId|| typeof(checkedIn) !== "boolean"){
            return res.status(400).json({
                message: "Missing required fields",
            });
        }
        const saved = await savePassengerCheckin({roundId: Number(roundID), busId : Number(busId), passengerId : Number(passengerId), note: note ?? "", checkedIn});
        io.emit("passenger_checkin_updated", {
            roundId: Number(roundID),
            busId: Number(busId),
            passengerId: Number(passengerId),
            note: note ?? "",
            checkedIn,
            checkInTime: saved.checkInTime,
        });
        res.json({
            message: "Check-in successful",
            data: saved
        });
    }catch(error: any){
        console.log("ERROR:", error);
        res.status(500).json({
            message: error.message,
        });
    }
}
export const getScheduleController = async(req:AuthRequest, res:Response)=>{
    try{
    
    const userId = req.user.id;
    const ScheduleData = await getSchedule(userId);
    res.json({
        message: " DATA SUCCESS",
        data: ScheduleData,
    })
    }catch(error: any ){
        console.log("Error: ", error);
        res.status(500).json({
            message: error.message,
        })
    }

}
export const profileController = async(req:AuthRequest, res:Response)=>{
    try{
        if (!req.user?.id) {
            return res.status(401).json({ message: "Unauthorized" });
        }
        const userId = req.user.id;
        const profile = await getProfile(userId);

        if (!profile) {
            return res.status(404).json({
                message: "User not found",
            });
        }

        res.json({
            message: "Success",
            data: profile,
        });
    }catch(error: any ){
        console.log("Error: ", error);
        res.status(500).json({
            message: error.message,
        });
    }
};

export const updateProfileController = async(req:AuthRequest, res:Response)=>{
    try{
        if (!req.user?.id) {
            return res.status(401).json({ message: "Unauthorized" });
        }
        const userId = req.user.id;
        const { name, username, dateOfBirth, hometown } = req.body;
        console.log(req.body)
        if (!name?.trim() || !username?.trim()) {
            return res.status(400).json({
                message: "Họ tên và tên đăng nhập là bắt buộc",
            });
        }

        const profile = await updateProfile(userId, {
            name: String(name).trim(),
            username: String(username).trim(),
            date_of_birth: dateOfBirth ? String(dateOfBirth) : null,
            hometown: hometown ? String(hometown).trim() : "",
        });

        if (!profile) {
            return res.status(404).json({
                message: "User not found",
            });
        }

        res.json({
            message: "Cập nhật hồ sơ thành công",
            data: profile,
        });
    }catch(error: any ){
        console.log("Error: ", error);
        res.status(500).json({
            message: error.message,
        });
    }
};
export const updatePasswordController = async(req:AuthRequest, res:Response)=>{
    try{
        const Newpassword = req.body.newPassword;
        const Oldpassword = req.body.oldPassword;
        const userId = req.user.id;
        console.log(userId);
        await updateNewPassword(Oldpassword,Newpassword, userId);
        return res.json({ message: "Password updated successfully" });
    }catch(error: any ){
        console.log("Error: ", error);
        res.status(500).json({
            message: error.message,
        });
    }
}