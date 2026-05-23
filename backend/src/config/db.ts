import {Client} from "pg" // khoi tao client
import dotenv from "dotenv" // doc bien tu moi truong env
dotenv.config();

export const  db = new Client ({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    database:process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: Number(process.env.DB_PORT) || 5432
});

export const connectDB = async () => {
    try {
        await db.connect();
        console.log("Connect to db!");
    }catch(error){
        console.log(error);
    }
};
export const testDB = async () => {
    try{
        const result = await db.query("SELECT * FROM users");
        if(result.rowCount == 0){
            console.log("nothing");
        }
        else console.log(result.rows);
    }catch(error){
        console.log(error);
    }
}
