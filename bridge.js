const mqtt = require("mqtt");
const axios = require("axios");

// ===============================
// MQTT HiveMQ Cloud
// ===============================
const client = mqtt.connect(
"mqtts://9bc6b32fa5e146fd9343cdd0d913dd58.s1.eu.hivemq.cloud:8883",
{
    username:"Skripsi_ESP32",
    password:"BismillahS.T2026"
}
);

// ===============================
// Firebase URL
// ===============================
const firebaseURL =
"https://palang-kereta-iot-default-rtdb.asia-southeast1.firebasedatabase.app";

// ===============================
// CONNECT MQTT
// ===============================
client.on("connect",()=>{

    console.log("================================");
    console.log("MQTT CONNECTED");
    console.log("================================");

    client.subscribe("railway/status");
    client.subscribe("railway/direction");
    client.subscribe("railway/count");
    client.subscribe("railway/sensor1");
    client.subscribe("railway/sensor2");
    client.subscribe("railway/log");
    client.subscribe("railway/lastupdate");

});

// ===============================
// RECEIVE MQTT
// ===============================
client.on("message", async (topic, message) => {


const payload = message.toString();

console.log(topic, payload);

try {

    switch (topic) {

        case "railway/status":
            await axios.put(firebaseURL + "/status.json", JSON.stringify(payload), {
                headers: { "Content-Type": "application/json" }
            });
            break;

        case "railway/direction":
            await axios.put(firebaseURL + "/arah.json", JSON.stringify(payload), {
                headers: { "Content-Type": "application/json" }
            });
            break;

        case "railway/count":
            await axios.put(firebaseURL + "/total_melintas.json", Number(payload), {
                headers: { "Content-Type": "application/json" }
            });
            break;

        case "railway/sensor1":
            await axios.put(firebaseURL + "/sensor1_status.json", JSON.stringify(payload), {
                headers: { "Content-Type": "application/json" }
            });
            break;

        case "railway/sensor2":
            await axios.put(firebaseURL + "/sensor2_status.json", JSON.stringify(payload), {
                headers: { "Content-Type": "application/json" }
            });
            break;

        case "railway/lastupdate":
            await axios.put(firebaseURL + "/last_update.json", JSON.stringify(payload), {
                headers: { "Content-Type": "application/json" }
            });
            break;

        case "railway/log":

    await axios.post(
        firebaseURL + "/log_aktivitas.json",
        JSON.stringify(payload),
        {
            headers: {
                "Content-Type": "application/json"
            }
        }
    );

    break;

    }

}

catch (err) {

    console.log(err.response ? err.response.data : err.message);

}


});
