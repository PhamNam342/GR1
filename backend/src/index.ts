import express from "express";
import cors from "cors";
import { Server } from "socket.io";
import http from "http";
import { connectDB, testDB } from "./config/db"; // khong can ten duoi file voi ts
import { connectMQTT} from "./config/mqtt"; 
import userRoutes from "./routes/userRoutes"
import adminRoutes from "./routes/adminRoutes";
const app = express();
const PORT = Number(process.env.PORT) || 3000;
const corsOrigin = process.env.CORS_ORIGIN ?? "http://localhost:5173";

app.use(cors({ origin: corsOrigin }));
app.use(express.json()); // doc json tu request
app.use("/api", userRoutes) // /api + route ben trong auth
app.use("/api/admin", adminRoutes)

app.get("/", (req, res) => {
  res.send("Backend is running 🚀");
});
const httpServer = http.createServer(app);
export const io = new Server(httpServer, {
  cors: {
    origin: corsOrigin,
    methods: ["GET", "POST"],
  },
});
io.on("connection", (socket) => {
  console.log("New client connected:", socket.id);
  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});
connectDB();
connectMQTT(io);
testDB();
httpServer.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
