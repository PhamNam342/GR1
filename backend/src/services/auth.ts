import { error } from "node:console"
import { findUser } from "../models/userModel"
import jwt from "jsonwebtoken";
import brcrypt from "bcrypt";
export const login = async ( username : string, password: string) =>{
    const user = await findUser(username);
    if(!user){
        throw new Error("User not found");
    }
    if(!brcrypt.compareSync(password, user.password)){
        throw new Error("Wrong password");
    }
    const token = jwt.sign(
        {id: user.id, role_id: user.role_id, name: user.name},
        "secret_key",
        {expiresIn: "1h"}
    );
    return token;
};
