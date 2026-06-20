require("dotenv").config();
const mqtt = require("mqtt");
const axios = require("axios");

// ===============================
// MQTT HiveMQ Cloud
// ===============================
const BROKER_URL = process.env.MQTT_BROKER_URL;
const USERNAME   = process.env.MQTT_USERNAME;
const PASSWORD   = process.env.MQTT_PASSWORD;

const client = mqtt.connect(BROKER_URL, {
    username: USERNAME,
    password: PASSWORD,
    reconnectPeriod: 5000,      // auto-reconnect setiap 5 detik jika putus
    connectTimeout: 30 * 1000,  // timeout 30 detik
});

// ===============================
// Firebase URL
// ===============================
const firebaseURL = process.env.FIREBASE_URL;

// ===============================
// CONNECT MQTT
// ===============================
client.on("connect", () => {

    console.log("================================");
    console.log("✅  MQTT CONNECTED");
    console.log("    Broker  :", BROKER_URL);
    console.log("    Time    :", new Date().toLocaleString("id-ID"));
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
// RECONNECT LOG
// ===============================
client.on("reconnect", () => {
    console.log("🔄 Reconnecting to MQTT broker...");
});

client.on("error", (err) => {
    console.error("❌ MQTT Error:", err.message);
});

client.on("offline", () => {
    console.warn("⚠️  MQTT client went offline");
});

// ===============================
// RECEIVE MQTT
// ===============================
client.on("message", async (topic, message) => {

    const payload = message.toString();

    console.log(`[${new Date().toLocaleString("id-ID")}] ${topic} => ${payload}`);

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
        console.error("❌ Firebase error:", err.response ? err.response.data : err.message);
    }

});
