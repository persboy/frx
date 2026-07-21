import minCandlesModel from "../models/min-candles-model.js";
import quarterCandlesModel from "../models/quarter-candles-model.js";
import chocksModel from '../models/chocks-model.js';
import tempChockModel from "../models/temp-chock-model.js";
import tempBosModel from "../models/temp-bos-model.js";
import BosModel from "../models/bos-model.js";

import fetchMinCandles from "../../functions/fetch-min-candles.js";
import fetchQuarterCandles from "../../functions/fetch-quarter-candles.js";
import { convertOneMinToFifty } from "../../functions/functions.js";

/**
 * GET candles (min) and optionally refresh.
 *
 * Query params:
 * - countback (default 1440)
 * - refresh (boolean-like: "1", "true", true) -> if true, delete existing before insert
 */

export async function insertCandlesController(req, res, next) {
    try {

        console.log("🔄 Starting insertCandlesController execution...");

        const countback = req.query.countback ? Number(req.query.countback) : 1440;
        // const refresh =
        //     req.query.refresh === true ||
        //     req.query.refresh === "true" ||
        //     req.query.refresh === "1";

        // Current counts (optional, useful for logging)
        const minCandlesCount = await minCandlesModel.countDocuments({});
        const quarterCandlesCount = await quarterCandlesModel.countDocuments({});

        // Fetch min candles from source (API/external)
        const minCandles = await fetchMinCandles({ countback });

        if (!Array.isArray(minCandles) || minCandles.length === 0) {
            return res.json({
                success: false,
                message: "No new min candles found to insert."
            });
        }

        // If refresh is requested, clear first
        let deletedMinCount = 0;
        // if (refresh) {
        //     const deleted = await minCandlesModel.deleteMany({});
        //     deletedMinCount = deleted.deletedCount ?? 0;
        // }

        const deleted = await minCandlesModel.deleteMany({});
        deletedMinCount = deleted.deletedCount ?? 0;

        // Insert new candles
        const inserted = await minCandlesModel.insertMany(minCandles);

        // Fetch quarter candles only if you need them.
        // (Your original code computed beginTime and fetched quarter candles,
        // but it never used the result.)
        //
        // If you want to also refresh quarter candles, you can do it here similarly.
        let quarterInfo = null;
        if (minCandles.length > 0) {
            // Original logic: beginTime = convertOneMinToFifty(first.time)
            // Then fetchQuarterCandles with beginTime
            const beginTime = convertOneMinToFifty(minCandles[0].time);
            const quarterCandles = await fetchQuarterCandles({ beginTime, countback: 0 });

            if (Array.isArray(quarterCandles) && quarterCandles.length > 0) {
                // if (refresh) {
                //     const deletedQuarter = await quarterCandlesModel.deleteMany({});
                //     quarterInfo = {
                //         quarterDeletedCount: deletedQuarter.deletedCount ?? 0,
                //         quarterInsertedCount: 0
                //     };
                // } else {
                //     quarterInfo = {
                //         quarterDeletedCount: 0,
                //         quarterInsertedCount: 0
                //     };
                // }

                const deletedQuarter = await quarterCandlesModel.deleteMany({});
                quarterInfo = {
                    quarterDeletedCount: deletedQuarter.deletedCount ?? 0,
                    quarterInsertedCount: 0
                };

                // WARNING:
                // If your schema differs from quarterCandlesModel expected fields,
                // you may need mapping here.
                const qInserted = await quarterCandlesModel.insertMany(quarterCandles);

                quarterInfo.quarterInsertedCount = qInserted.length ?? 0;
            }
        }

        const configs = req.configs;
        configs.lastminCandleIndex = inserted.length - 1;
        configs.lastQuarterCandleIndex = quarterInfo.quarterInsertedCount - 1;
        await configs.save();

        return res.json({
            success: true,
            min: {
                previousCount: minCandlesCount,
                deletedCount: deletedMinCount,
                insertedCount: inserted.length ?? 0
            },
            quarter: {
                previousCount: quarterCandlesCount,
                ...(quarterInfo || {})
            }
        });
    } catch (error) {
        console.error("❌ Error in insertCandlesController:", error);
        return res.status(500).json({
            status: 500,
            statusText: "Internal Server Error",
            success: false,
            message: error.message
        });
    }
}


/**
 * Parallel update for min & quarter candles
 */
export async function updateCandlesController(req, res, next) {
    try {
        console.log("🚀 Starting PARALLEL updateCandlesController...");

        // const countback = parseInt(req.query.countback ?? 24, 10);
        const countback = 0;


        /* ---------- STEP 1: read last candles (parallel) ---------- */
        const [lastMin, lastQuarter] = await Promise.all([
            minCandlesModel.findOne().sort({ index: -1 }),
            quarterCandlesModel.findOne().sort({ index: -1 })
        ]);

        /* ---------- STEP 2: build configs ---------- */
        const nowSec = Math.floor(Date.now() / 1000);

        const minConfig = { countback, lastIndex: 0 };
        if (lastMin) {
            // const minutesPassed = Math.floor((nowSec - lastMin.time) / 60);
            minConfig.beginTime = lastMin.time + 60;
            minConfig.lastIndex = lastMin.index;
            // minConfig.countback = Math.min(minutesPassed, countback);
        }

        const quarterConfig = { countback, lastIndex: 0 };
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
        if (insertedMin.length === 0 && insertedQuarter.length === 0) {
            return res.json({
                success: true,
                message: "ℹ️ No new data available to add.",
                inserted: { min: 0, quarter: 0 }
            });
        }

        const configs = req.configs;

        if(insertedMin.length !== 0 ){
            configs.lastminCandleIndex = insertedMin[insertedMin.length - 1].index;
        }

        if(insertedQuarter.length !== 0 ){
            configs.lastQuarterCandleIndex = insertedQuarter[insertedQuarter.length - 1].index;
        }

        await configs.save();

        return res.json({
            success: true,
            message: "✅ Simultaneous update of min and quarter completed successfully.",
            inserted: {
                min: insertedMin.length,
                quarter: insertedQuarter.length
            }
        });
    } catch (error) {
        console.error("❌ Error in updateCandlesController:", error);
        return res.status(500).json({
            status: 500,
            statusText: "Internal Server Error",
            success: false,
            message: error.message
        });
    }
}


/**
 * Controller to clear both min and quarter candles collections at the same time.
 */
export async function clearCandlesController(req, res, next) {
    try {
        console.log("🔄 Starting clearCandlesController execution...");

        const [deletedMin, deletedQuarter, deletedChocks, deletedTempChocks, deletedTempBos, deletedBos] = await Promise.all([
            minCandlesModel.deleteMany({}),
            quarterCandlesModel.deleteMany({}),
            chocksModel.deleteMany({}),
            tempChockModel.deleteMany({}),
            tempBosModel.deleteMany({}),
            BosModel.deleteMany({})
        ]);

        console.log(
            `✅ Candles cleared: min(${deletedMin.deletedCount}), quarter(${deletedQuarter.deletedCount})`
        );

        console.log(`✅ Collections cleared: Chocks(${deletedChocks.deletedCount}), TempChocks(${deletedTempChocks.deletedCount}), TempBos(${deletedTempBos.deletedCount}), Bos(${deletedBos.deletedCount})`);

        const configs = req.configs;
        configs.lastminCandleIndex = 0;
        configs.lastQuarterCandleIndex = 0;
        await configs.save();

        return res.json({
            success: true,
            message: "Min and quarter candles & all of their configs cleared successfully.",
            deleted: {
                min: deletedMin.deletedCount ?? 0,
                quarter: deletedQuarter.deletedCount ?? 0,
                chocks: deletedChocks.deletedCount ?? 0,
                'temp-chocks': deletedTempChocks.deletedCount ?? 0,
                bos: deletedBos.deletedCount ?? 0,
                'temp-bos': deletedTempBos.deletedCount ?? 0,
            }
        });
    } catch (error) {
        console.error("❌ Error in clearCandlesController:", error);
        return res.status(500).json({
            status: 500,
            statusText: "Internal Server Error",
            success: false,
            message: error.message
        });
    }
}

export const fetchMinCandlesController = async (req, res) => {
    try {
        // گرفتن page و limit از query string
        const page = parseInt(req.query.page) || 1;
        const sort = parseInt(req.query.page) || 1;
        const limit = Math.min(parseInt(req.query.limit) || 10, 100);

        // تنظیمات paginate
        const options = {
            page,
            limit,
            sort: { index: sort },
            lean: true
        };

        const result = await minCandlesModel.paginate({}, options);

        return res.status(200).json({
            success: true,
            data: result.docs,
            pagination: {
                totalDocs: result.totalDocs,
                totalPages: result.totalPages,
                currentPage: result.page,
                limit: result.limit,
                hasNextPage: result.hasNextPage,
                hasPrevPage: result.hasPrevPage
            }
        });

    } catch (error) {
        console.error('Error fetching min candles:', error);
        return res.status(500).json({
            success: false,
            message: 'Failed to fetch min candles',
            error: error.message
        });
    }
};

export const fetchQuarterCandlesController = async (req, res) => {
    try {
        // گرفتن page و limit از query string
        const page = parseInt(req.query.page) || 1;
        const sort = parseInt(req.query.page) || 1;
        const limit = Math.min(parseInt(req.query.limit) || 10, 100);

        // تنظیمات paginate
        const options = {
            page,
            limit,
            sort: { index: sort },
            lean: true
        };

        const result = await quarterCandlesModel.paginate({}, options);

        return res.status(200).json({
            success: true,
            data: result.docs,
            pagination: {
                totalDocs: result.totalDocs,
                totalPages: result.totalPages,
                currentPage: result.page,
                limit: result.limit,
                hasNextPage: result.hasNextPage,
                hasPrevPage: result.hasPrevPage
            }
        });

    } catch (error) {
        console.error('Error fetching quarter candles:', error);
        return res.status(500).json({
            success: false,
            message: 'Failed to fetch querter candles',
            error: error.message
        });
    }
};