import sessionConfigs from "./session-configs.js";
import farazConfigs from "./faraz-configs.js";

const configs = {
    port: process.env.SERVER_PORT,
    siteUrl: process.env.WEBSITE_URL,
    mongoUrl: process.env.DATABASE_URL,
    public_directory: process.env.PUBLIC_DIRECTORY,     // Public Directory
    sessionConfigs,     // Mongo Session Configs,
    farazConfigs,
}

global.CONFIGS = configs;

