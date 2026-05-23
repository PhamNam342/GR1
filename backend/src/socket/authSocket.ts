import { Socket } from "socket.io";
import jwt, { JwtPayload} from "jsonwebtoken";
interface JwtPayloadWithUserId extends JwtPayload {
  userId: number;
  role_id:number;
}
export interface SocketUser{
    id: number;
    role_id: number;
}
export const SocketAuth =( socket:Socket, next: (err?: Error) => void) => {
    try{
        const token= socket.handshake.auth.token;
        if(!token){
            return next(new Error("No token provided"));
        }
        const decode = jwt.verify(token, "secret_key") as JwtPayloadWithUserId;
        if(!decode.userId || !decode.role_id){
            return next(new Error("Invalid token payload"));
        }
        socket.data.user = {
            id: decode.userId,
            role_id: decode.role_id
        }satisfies SocketUser;
        next(); 
    }catch (error) {
        console.error("Socket authentication error:", error);
        next(new Error("Authentication failed"));
    }
};
