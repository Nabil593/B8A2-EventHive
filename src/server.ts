import app from "./app";
import { initDB } from "./config/db";
import config from "./config/env";

const startServer = async () => {
  try {
    await initDB();
    app.listen(config.port, () => {
        console.log(`EventHive API is running on port ${config.port}`);
    });
  } catch (error) {
    console.error("Faild to connect server", error);
  }
}

startServer();