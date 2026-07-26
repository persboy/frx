import TempBosModel from "../models/temp-bos-model.js";

/**
 * Middleware to ensure bearish and bullish BOS data exists, creating them if necessary.
 * Attaches the found or created BOS data to the request object.
 */

export async function tempBosMiddleware(req, res, next) {
    try {
        console.log("🔄 Starting tempBosMiddleware execution...");

        // Find or create bearish BOS data
        let bearishBOS = await TempBosModel.findOne({ type: 'bearish' });
        if (!bearishBOS) {
            bearishBOS = await TempBosModel.create({
                type: 'bearish',
                open: null,
                update: null,
                close: null,
                min: null,
                max: null,
                percents50: 0,
                standard: false,
                return: false,
                isMatched: false,
                fvgs: []
            });
            console.log("🟩 Bearish BOS record created as it did not exist.");
        } else {
            console.log("🐻 Bearish BOS record found. No creation needed.");
        }

        // Find or create bullish BOS data
        let bullishBOS = await TempBosModel.findOne({ type: 'bullish' });
        if (!bullishBOS) {
            bullishBOS = await TempBosModel.create({
                type: 'bullish',
                open: null,
                update: null,
                close: null,
                min: null,
                max: null,
                percents50: 0,
                standard: false,
                return: false,
                isMatched: false,
                fvgs: []
            });
            console.log("🟩 Bullish BOS record created as it did not exist.");
        } else {
            console.log("🐂 Bullish BOS record found. No creation needed.");
        }

        // Attach the BOS data to the request object
        req.bearishBOS = bearishBOS;
        req.bullishBOS = bullishBOS;

        next();

    } catch (error) {
        console.error("❌ Error in tempBosMiddleware:", error);
        return res.status(500).json({
            status: 500,
            statusText: 'Internal Server Error',
            success: false,
            message: error.message
        });
    }
}
