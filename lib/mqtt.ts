import mqtt from "mqtt";

const MQTT_HOST = process.env.MQTT_HOST;
const MQTT_PORT = process.env.MQTT_PORT;
const MQTT_USERNAME = process.env.MQTT_USERNAME;
const MQTT_PASSWORD = process.env.MQTT_PASSWORD;

const MQTT_COMMAND_TOPIC = process.env.MQTT_COMMAND_TOPIC;
const MQTT_STATUS_TOPIC = process.env.MQTT_STATUS_TOPIC;

function checkConfig() {
  if (
    !MQTT_HOST ||
    !MQTT_PORT ||
    !MQTT_USERNAME ||
    !MQTT_PASSWORD ||
    !MQTT_COMMAND_TOPIC ||
    !MQTT_STATUS_TOPIC
  ) {
    throw new Error("MQTT environment variables are not fully configured");
  }
}

export async function publishCommand(command: string) {
  checkConfig();

  const port = Number(MQTT_PORT);

  if (!port) {
    throw new Error("Invalid MQTT_PORT");
  }

  const client = mqtt.connect(`mqtts://${MQTT_HOST}:${port}`, {
    username: MQTT_USERNAME,
    password: MQTT_PASSWORD,

    protocol: "mqtts",

    reconnectPeriod: 0,

    connectTimeout: 10_000,
  });

  try {
    await new Promise<void>((resolve, reject) => {
      client.once("connect", () => {
        resolve();
      });

      client.once("error", (error) => {
        reject(error);
      });
    });

    await new Promise<void>((resolve, reject) => {
      client.publish(
        MQTT_COMMAND_TOPIC!,
        command,
        {
          qos: 1,
        },
        (error) => {
          if (error) {
            reject(error);
          } else {
            resolve();
          }
        }
      );
    });
  } finally {
    client.end();
  }
}