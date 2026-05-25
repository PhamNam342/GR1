import { Request, Response } from "express";
import { fetchUsersFromDatabase } from "../models/adminModel";
import { User } from "../types/user";
import { addNewUser } from "../models/adminModel";
import { EditUser } from "../models/adminModel";
import { ActivateUser } from "../models/adminModel";
import { getTripInfo } from "../models/adminModel";
import { addTrip } from "../models/adminModel";
import { deleteTrip } from "../models/adminModel";
import { updateTripStatus } from "../models/adminModel";
export const userManagementController = async(req:Request, res:Response)=>{
    try{
        const users : User[] = await fetchUsersFromDatabase();
        const formattedUsers = users.map(user => ({
            id: user.id,
            name: user.name,
            username: user.username,
            role_name: user.role_name, // nếu chưa có
            date_of_birth: user.date_of_birth,
            hometown: user.hometown,
            status: user.status,
        })); 
        console.log(formattedUsers);

        res.json({
            data: formattedUsers,
        });

    }catch(error: any){
        res.status(500).json({
            message: error.message,
        });
    }
};
export const addUserController = async(req:Request, res:Response)=>{
    try{
        const { name,username, role, date_of_birth, hometown, password } = req.body;
        if (!name ||!username || !role || !date_of_birth || !hometown || !password) {
            return res.status(400).json({ message: "All fields are required" });
        }
        await addNewUser(name, username, role, date_of_birth, hometown, password);
        res.status(201).json({ message: "User added successfully" });
    }catch(error: any){
        res.status(500).json({
            message: error.message,
        });
    }
}
export const editUserController = async(req:Request, res:Response)=>{
    try{
        const { id } = req.params;
        const userid = Number(id);
        const { name,username, date_of_birth, hometown, password } = req.body;
        if (!name ||!username || !date_of_birth || !hometown) {
            return res.status(400).json({ message: "All fields except password are required" });
        }
        await EditUser(name, username, date_of_birth, hometown, password || null , userid);
        res.status(200).json({ message: "User updated successfully" });
    }catch(error: any){
        res.status(500).json({
            message: error.message,
        });
    }
}
export const activateUserController = async(req:Request, res:Response)=>{
    try{
        const { id } = req.params;
        const userid = Number(id);
        await ActivateUser(userid);
        res.status(200).json({ message: "User activated successfully" });
    }catch(error: any){
        res.status(500).json({
            message: error.message,
        });
    }
}
export const tripInfoController = async(req:Request, res:Response)=>{
    try{
        const tripInfo = await getTripInfo(); // lay du lieu tu frontend
        res.json({
                message:" Trip info fetched successfully",
                data:tripInfo,
        });

    }catch(error: any){
        res.status(401).json({
            message: error.message,
        });
    }
}
export const addTripController = async (
  req: Request,
  res: Response
) => {
  try {
    const {
      tripName,
      startDate,
      endDate,
      rounds,
      passengers,
      tripBuses,
      description
    } = req.body;
    console.log("BODY RECEIVED:", req.body);
    if (
      !tripName ||
      !startDate ||
      !endDate
    ) {
      return res.status(400).json({
        message: "Missing required fields",
      });
    }

    const trip = await addTrip({
      tripName,
      startDate,
      endDate,
      rounds,
      passengers,
      tripBuses,
      description
    });

    return res.status(201).json({
      message: "Trip created successfully",
      data: trip,
    });

  } catch (error: any) {
    console.log(error);
    return res.status(500).json({
      message: error.message,
    });
  }
};
export const deleteTripController = async (req:Request, res:Response ) =>{
    try{
        const tripId = Number(req.params.id);
        await deleteTrip( tripId )
        res.json({
            message: "Delete Successful"
        })
    }catch(error: any){
        res.status(500).json({
            message: error.message,
        });
    }

}

export const updateTripStatusController = async (req:Request, res:Response ) =>{
    try{
        const tripId = Number(req.params.id);
        const { status } = req.body;
        
        if (!status) {
            return res.status(400).json({
                message: "Status is required"
            });
        }

        const result = await updateTripStatus(tripId, status);
        res.json(result);
    }catch(error: any){
        res.status(500).json({
            message: error.message,
        });
    }
}