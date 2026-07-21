import ConfigModel from '../models/configs-model.js';

export async function configsMiddleware(req, res, next) {
    try {

        // Check and create configs record if it doesn't exist
        let configs = await ConfigModel.findOne({});
        if (!configs) {
            configs = await ConfigModel.create({
                lastMinCandleIndex: 0,
                lastQuarterCandleIndex: 0,
                lastChockCheckIndex: 0,
                lastQChockCheckIndex:0,
                lastBosCheckIndex: 0,
            });
            console.log("🟩 Configs record created as it did not exist.");
        } else {
            console.log("🐻 Configs record found. No creation needed.");
        }

        req.configs = configs;

        next();

    } catch (error) {
        console.error("❌ Error in configsMiddleware:", error);
        return res.status(500).json({
            status: 500,
            statusText: "Internal Server Error",
            success: false,
            message: error.message
        });
    }
}