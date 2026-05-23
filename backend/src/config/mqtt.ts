import mqtt, { MqttClient } from "mqtt";
import dotenv from "dotenv" 
import { Server } from "socket.io";
dotenv.config();
let client : MqttClient ;
const url = process.env.MQTT_BROKER_URL !;
const username = process.env.MQTT_USERNAME;
const password = process.env.MQTT_PASSWORD;
const topic = process.env.MQTT_TOPIC !;
interface MqttCheckInPayload {
    roundID: number;
    busID: number;
    passengerID: number;
    note?: string;
    checkInTime: string;
}
export const connectMQTT = (io: Server) => {
    client = mqtt.connect(url,{
        clientId: 'web_client_' + Math.random().toString(16).substr(2, 8),
        username: username,
        password: password
    })
    client.on("connect", () => { // connect thanh cong 
        console.log("connect đến mqtt");
        client.subscribe(topic);
        console.log("Topic", topic);
    });
    client.on("message", (topic,message) =>{
        try{
            const payload = JSON.parse(message.toString());

            console.log("Received:", message.toString()); // đoạn naỳ cần sửa chuyển đổi string
        } catch (error) {
            console.error("Error processing MQTT message:", error);
        }
    });
};