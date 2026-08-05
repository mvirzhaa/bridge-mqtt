const mqtt = require("mqtt");
const axios = require("axios");

// ===============================
// MQTT HiveMQ Cloud
// ===============================
const client = mqtt.connect("mqtt://broker.hivemq.com:1883");

// ===============================
// Firebase URL
// ===============================
const firebaseURL =
"https://palang-kereta-iot-default-rtdb.asia-southeast1.firebasedatabase.app";
const PREFIX = "railway/zidan";
// ===============================
// CONNECT MQTT
// ===============================
client.on("connect",()=>{

    console.log("================================");
    console.log("MQTT CONNECTED");
    console.log("================================");

   client.subscribe(`${PREFIX}/status`);
   client.subscribe(`${PREFIX}/direction`);
    client.subscribe(`${PREFIX}/count`);
    client.subscribe(`${PREFIX}/sensor1`);
    client.subscribe(`${PREFIX}/sensor2`);
    client.subscribe(`${PREFIX}/log`);
    client.subscribe(`${PREFIX}/lastupdate`);
    client.subscribe(`${PREFIX}/timestamp`); // [BARU] untuk pengukuran delay monitoring

});

// ===============================
// RECEIVE MQTT
// ===============================
client.on("message", async (topic, message) => {


const payload = message.toString();

console.log(topic, payload);

try {

    switch (topic) {

        case `${PREFIX}/status`:
            await axios.put(firebaseURL + "/status.json", JSON.stringify(payload), {
                headers: { "Content-Type": "application/json" }
            });
            break;

        case `${PREFIX}/direction`:
            await axios.put(firebaseURL + "/arah.json", JSON.stringify(payload), {
                headers: { "Content-Type": "application/json" }
            });
            break;

        case `${PREFIX}/count`:
            await axios.put(firebaseURL + "/total_melintas.json", Number(payload), {
                headers: { "Content-Type": "application/json" }
            });
            break;

        case `${PREFIX}/sensor1`:
            await axios.put(firebaseURL + "/sensor1_status.json", JSON.stringify(payload), {
                headers: { "Content-Type": "application/json" }
            });
            break;

        case `${PREFIX}/sensor2`:
            await axios.put(firebaseURL + "/sensor2_status.json", JSON.stringify(payload), {
                headers: { "Content-Type": "application/json" }
            });
            break;

        case `${PREFIX}/lastupdate`:
            await axios.put(firebaseURL + "/last_update.json", JSON.stringify(payload), {
                headers: { "Content-Type": "application/json" }
            });
            break;

        case `${PREFIX}/log`:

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

        case `${PREFIX}/timestamp`:
            // [BARU] Timestamp epoch (ms) dari ESP32, dipakai website untuk
            // menghitung delay monitoring real-time (ESP32 -> Website).
            await axios.put(firebaseURL + "/timestamp_esp32.json", Number(payload), {
                headers: { "Content-Type": "application/json" }
            });
            break;

    }

}

catch (err) {

    console.log(err.response ? err.response.data : err.message);

}


});