import minCandlesModel from "../models/min-candles-model.js";
import quarterCandlesModel from "../models/quarter-candles-model.js";

import fetchMinCandles from "../../functions/fetch-min-candles.js";
import fetchQuarterCandles from "../../functions/fetch-quarter-candles.js";


/**
 * Parallel update for min & quarter candles
 */
export async function updateCandlesMiddleware(req, res, next) {
    try {
        console.log("🚀 Starting PARALLEL updateCandlesMiddleware...");

        // const countback = parseInt(req.query.countback ?? 24, 10);
        const countback = 0;


        /* ---------- STEP 1: read last candles (parallel) ---------- */
        const [lastMin, lastQuarter] = await Promise.all([
            minCandlesModel.findOne().sort({index: -1}),
            quarterCandlesModel.findOne().sort({index: -1})
        ]);

        /* ---------- STEP 2: build configs ---------- */
        const nowSec = Math.floor(Date.now() / 1000);

        const minConfig = {countback, lastIndex: 0};
        if (lastMin) {
            // const minutesPassed = Math.floor((nowSec - lastMin.time) / 60);
            minConfig.beginTime = lastMin.time + 60;
            minConfig.lastIndex = lastMin.index;
            // minConfig.countback = Math.min(minutesPassed, countback);
        }

        const quarterConfig = {countback, lastIndex: 0};
        if (lastQuarter) {
            // const quartersPassed = Math.floor((nowSec - lastQuarter.time) / (15 * 60));
            quarterConfig.beginTime = lastQuarter.time + 900;
            quarterConfig.lastIndex = lastQuarter.index;
            // quarterConfig.countback = Math.min(quartersPassed, countback);
        }

        /* ---------- STEP 3: fetch candles (parallel) ---------- */
        const [minCandles, quarterCandles] = await Promise.all([
            fetchMinCandles(minConfig),
            fetchQuarterCandles(quarterConfig)
        ]);

        /* ---------- STEP 4: insert candles (parallel) ---------- */
        const [insertedMin, insertedQuarter] = await Promise.all([
            Array.isArray(minCandles) && minCandles.length > 0
                ? minCandlesModel.insertMany(minCandles)
                : Promise.resolve([]),

            Array.isArray(quarterCandles) && quarterCandles.length > 0
                ? quarterCandlesModel.insertMany(quarterCandles)
                : Promise.resolve([])
        ]);

        /* ---------- STEP 5: response ---------- */
        const configs = req.configs;

        if (insertedMin.length !== 0) {
            configs.lastminCandleIndex = insertedMin[insertedMin.length - 1].index;
        }

        if (insertedQuarter.length !== 0) {
            configs.lastQuarterCandleIndex = insertedQuarter[insertedQuarter.length - 1].index;
        }

        await configs.save();

        console.log(`✅ Candles Updated: { min: ${insertedMin.length} , quarter: ${insertedQuarter.length}}`);

        next();

    } catch (error) {
        console.error("❌ Error in updateCandlesMiddleware:", error);
        return res.status(500).json({
            status: 500,
            statusText: "Internal Server Error",
            success: false,
            message: error.message
        });
    }
}
