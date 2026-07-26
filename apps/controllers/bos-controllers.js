import minCandlesModel from '../models/min-candles-model.js';
import chocksModel from '../models/chocks-model.js';
import qChocksModel from '../models/q-chocks-model.js';
import tempBosModel from "../models/temp-bos-model.js";
import BosModel from "../models/bos-model.js";
import quarterCandlesModel from '../models/quarter-candles-model.js';

import {makeBOSStructure, resetBOS, getCandlesInRange, convertOneMinToFifty} from '../../functions/functions.js';

import detectFVG from '../../functions/detect-fvg.js';

export const fetchBosController = async (req, res) => {
    try {

        // گرفتن page و sort و limit از query string
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const sort = parseInt(req.query.sort) || 1;

        // تنظیمات paginate
        const options = {
            page,
            limit,
            sort: {index: sort},
            lean: true
        };

        const result = await BosModel.paginate({}, options);

        return res.status(200).json({
            success: true,
            data: result.docs,
            pagination: {
                totalDocs: result.totalDocs,
                totalPages: result.totalPages,
                currentPage: result.page,
                limit: result.limit,
                hasNextPage: result.hasNextPage,
                hasPrevPage: result.hasPrevPage,
                nextPage: result.nextPage,
                prevPage: result.prevPage
            }
        });

    } catch (error) {
        console.error('Error fetching bos:', error);
        return res.status(500).json({
            success: false,
            message: 'Failed to fetch chocks',
            error: error.message
        });
    }
};

export async function detectBosController(req, res, next) {

    try {

        const {bearishBOS, bullishBOS, configs} = req;

        const {lastBosCheckIndex} = configs;

        const candles = await minCandlesModel.find({});
        const length = candles.length;

        const quarterCandles = await quarterCandlesModel.find({});

        const chocks = await chocksModel.find({});

        const results = [];

        if (!bearishBOS || !bullishBOS) {
            throw new Error("bearishBOS or bullishBOS bos model data not found.");
        }

        let i = lastBosCheckIndex ? lastBosCheckIndex + 1 : 1;

        if (length >= 1) {

            while (i < length) {

                if (bearishBOS.open === null && bullishBOS.open === null) {

                    if (chocks[1].break) {
                        bullishBOS.open = chocks[0].max;
                        bearishBOS.open = chocks[1].min;
                    } else {
                        bearishBOS.open = chocks[1].min;
                    }

                    i = chocks[1].bullishCh.index;

                } else if (bearishBOS.open !== null && bullishBOS.open === null) {


                    let maxHigh = -Infinity;
                    let maxHighIndex = -1;

                    let startStep = results.length > 0 ? results[results.length - 1].close.index : bearishBOS.open.index;

                    // find maximum of highs
                    for (let k = startStep; k <= i; k++) {

                        if (candles[k].high > maxHigh) {
                            maxHigh = candles[k].high;
                            maxHighIndex = k;
                        }
                    }

                    const minLow = bearishBOS.open.low;

                    bullishBOS.percents50 = ((maxHigh - minLow) / 2) + minLow;


                    if (bullishBOS.percents50 >= candles[i].low && maxHighIndex !== i) { // this line is changed

                        bullishBOS.open = candles[maxHighIndex];
                        bullishBOS.standard = true;

                    } else {

                        const bearishCH = chocks.find(chock => chock.bearishCh?.index === i) ?? null;

                        if (bearishCH) bullishBOS.open = candles[bearishCH.max.index]
                    }

                    /////////////////////////////////////////////////////////////
                    //                 find bearish opens                      //
                    /////////////////////////////////////////////////////////////


                } else if (bearishBOS.open === null && bullishBOS.open !== null) {

                    let minLow = Infinity;
                    let minLowIndex = -1;

                    // find minimum of lows
                    for (let k = results[results.length - 1].close.index; k < i; k++) {
                        if (candles[k].low < minLow) {
                            minLow = candles[k].low;
                            minLowIndex = k;
                        }
                    }

                    const maxHigh = bullishBOS.open.high;

                    bearishBOS.percents50 = ((maxHigh - minLow) / 2) + minLow;

                    if (bearishBOS.percents50 <= candles[i].high && minLowIndex !== i) { // this line changed
                        bearishBOS.open = candles[minLowIndex];
                        bearishBOS.standard = true;
                    } else {

                        const bullishCH = chocks.find(chock => chock.bullishCh?.index === i) ?? null;

                        if (bullishCH) bearishBOS.open = candles[bullishCH.min.index];

                    }

                    /////////////////////////////////////////////////////////////
                    //                     find BOS close                      //
                    /////////////////////////////////////////////////////////////

                } else if (bearishBOS.open !== null && bullishBOS.open !== null) {

                    if (bullishBOS.open.index > bearishBOS.open.index) {

                        if (bullishBOS.standard === false) {

                            let maxHigh = -Infinity;
                            let maxHighIndex = -1;

                            /* find maximum of highs*/
                            for (let k = bearishBOS.open.index; k < i; k++) {

                                if (candles[k].high > maxHigh) {
                                    maxHigh = candles[k].high;
                                    maxHighIndex = k;
                                }
                            }

                            const minLow = bearishBOS.open.low;
                            bullishBOS.percents50 = ((maxHigh - minLow) / 2) + minLow;
                            if (bullishBOS.percents50 >= candles[i].low) {
                                bullishBOS.standard = true;
                            }
                        }

                    } else if (bullishBOS.open.index < bearishBOS.open.index) {
                        if (bearishBOS.standard === false) {
                            let minLow = Infinity;
                            let minLowIndex = -1;
                            // find minimum of lows
                            for (let k = bearishBOS.open.index; k <= i; k++) {
                                if (candles[k].low < minLow) {
                                    minLow = candles[k].low;
                                    minLowIndex = k;
                                }
                            }
                            const maxHigh = bullishBOS.open.high;
                            bearishBOS.percents50 = ((maxHigh - minLow) / 2) + minLow;
                            if (bearishBOS.percents50 <= candles[i].high) {
                                bearishBOS.standard = true;
                            }
                        }
                    }


                    /////////////////////////////////////////////////////////////
                    //                       DETECT FVG                       //
                    /////////////////////////////////////////////////////////////


                    if (results.length > 1 && results[results.length - 1].standard === true) {

                        if (bullishBOS.open.index > bearishBOS.open.index) {

                            /////////////////////////////////////////////////////////////
                            //                     DETECT Q Chocks                     //
                            /////////////////////////////////////////////////////////////

                            const fromTime = convertOneMinToFifty(bearishBOS.open.time - 900);
                            const toTime = convertOneMinToFifty(bullishBOS.open.time);

                            const result = await qChocksModel
                                .findOne({
                                    time: {
                                        $gte: fromTime,
                                        $lte: toTime,
                                    },
                                })
                                .sort({time: -1})
                                .select({_id: 0, type: 1})
                                .lean();

                            if (result.type === 'bullish') {

                                results[results.length - 1].isMatched = true;

                            } else {

                                const quarterCandlesInRange = getCandlesInRange(quarterCandles, fromTime, toTime);

                                results[results.length - 1].fvgs = await detectFVG('bullish', quarterCandlesInRange);

                                // if (results[results.length - 1].fvgs.length > 0) {
                                //     break;
                                // }

                            }

                        } else {

                            const fromTime = convertOneMinToFifty(bullishBOS.open.time - 900);
                            const toTime = convertOneMinToFifty(bearishBOS.open.time);

                            const result = await qChocksModel
                                .findOne({
                                    time: {
                                        $gte: fromTime,
                                        $lte: toTime,
                                    },
                                })
                                .sort({time: -1})
                                .select({_id: 0, type: 1})
                                .lean();

                            if (result.type === 'bullish') {

                                results[results.length - 1].isMatched = true;

                            } else {
                                const quarterCandlesInRange = getCandlesInRange(quarterCandles, fromTime, toTime);

                                results[results.length - 1].fvgs = await detectFVG('bearish', quarterCandlesInRange);

                                // if (results[results.length - 1].fvgs.length > 0) {
                                //     break;
                                // }
                            }

                        }

                    }

                    /////////////////////////////////////////////////////////////
                    //                       Bearish BOS                       //
                    /////////////////////////////////////////////////////////////

                    if (bearishBOS.update) {
                        if (bearishBOS.update.low > candles[i].low) {
                            if (bearishBOS.update.low > candles[i].close) {
                                bearishBOS.close = candles[i];

                                let maxHigh = -Infinity;
                                let maxHighIndex = -1;

                                // find maximum of highs
                                for (let k = ++bearishBOS.open.index; k <= i; k++) {
                                    if (candles[k].high > maxHigh) {
                                        maxHigh = candles[k].high;
                                        maxHighIndex = k;
                                    }
                                }

                                if (maxHighIndex !== -1) {
                                    bearishBOS.max = candles[maxHighIndex];
                                }

                                // .... find return & standard BOS .... //
                                if (results.length > 0 && results[results.length - 1].type === 'bullish') {

                                    if (results[results.length - 1].standard === true || results[results.length - 1].return === true) {

                                        bearishBOS.standard = true;
                                    }

                                    bearishBOS.return = true;
                                }


                                const {
                                    type,
                                    open,
                                    update,
                                    close,
                                    min,
                                    max,
                                    percents50,
                                    standard,
                                    return: bosReturn,
                                    isMatched,
                                    fvgs,
                                } = bearishBOS;
                                results.push(makeBOSStructure(type, open, update, close, min, max, percents50, standard, bosReturn, isMatched, fvgs));

                                bullishBOS.open = bearishBOS.max;

                                resetBOS(bearishBOS, 'bearish');
                                if (bullishBOS.update) {
                                    bullishBOS.update = null;
                                }

                            } else {
                                bearishBOS.update = candles[i];
                            }
                        }
                    } else {
                        if (bearishBOS.open.low > candles[i].low) {
                            if (bearishBOS.open.low > candles[i].close) {
                                bearishBOS.close = candles[i];

                                let maxHigh = -Infinity;
                                let maxHighIndex = -1;

                                // find maximum of highs
                                for (let k = ++bearishBOS.open.index; k <= i; k++) {
                                    if (candles[k].high > maxHigh) {
                                        maxHigh = candles[k].high;
                                        maxHighIndex = k;
                                    }
                                }

                                if (maxHighIndex !== -1) {
                                    bearishBOS.max = candles[maxHighIndex];
                                }

                                // .... find return & standard BOS .... //
                                if (results.length > 0 && results[results.length - 1].type === 'bullish') {

                                    if (results[results.length - 1].standard === true || results[results.length - 1].return === true) {

                                        bearishBOS.standard = true;
                                    }

                                    bearishBOS.return = true;
                                }

                                const {
                                    type,
                                    open,
                                    update,
                                    close,
                                    min,
                                    max,
                                    percents50,
                                    standard,
                                    return: bosReturn,
                                    isMatched,
                                    fvgs,
                                } = bearishBOS;
                                results.push(makeBOSStructure(type, open, update, close, min, max, percents50, standard, bosReturn, isMatched, fvgs));

                                bullishBOS.open = bearishBOS.max;

                                resetBOS(bearishBOS, 'bearish');
                                if (bullishBOS.update) {
                                    bullishBOS.update = null;
                                }

                            } else {
                                bearishBOS.update = candles[i];
                            }
                        }
                    }

                    ////////////////////////////////////////////////////////////
                    //                        Bullish                         //
                    ////////////////////////////////////////////////////////////

                    if (bullishBOS.update) {
                        if (bullishBOS.update.high < candles[i].high) {
                            if (bullishBOS.update.high < candles[i].close) {
                                bullishBOS.close = candles[i];

                                let minLow = Infinity;
                                let minLowIndex = -1;

                                // find minimum of lows
                                for (let k = ++bullishBOS.open.index; k <= i; k++) {
                                    if (candles[k].low < minLow) {
                                        minLow = candles[k].low;
                                        minLowIndex = k;
                                    }
                                }

                                if (minLowIndex !== -1) {
                                    bullishBOS.min = candles[minLowIndex];
                                }

                                // .... find return & standard BOS .... //
                                if (results.length > 0 && results[results.length - 1].type === 'bearish') {

                                    if (results[results.length - 1].standard === true || results[results.length - 1].return === true) {

                                        bullishBOS.standard = true;
                                    }
                                    bullishBOS.return = true;
                                }

                                const {
                                    type,
                                    open,
                                    update,
                                    close,
                                    min,
                                    max,
                                    percents50,
                                    standard,
                                    return: returnBOS,
                                    isMatched,
                                    fvgs
                                } = bullishBOS;
                                results.push(makeBOSStructure(type, open, update, close, min, max, percents50, standard, returnBOS, isMatched, fvgs));

                                bearishBOS.open = bullishBOS.min;

                                resetBOS(bullishBOS, 'bullish');
                                if (bearishBOS.update) {
                                    bearishBOS.update = null;
                                }
                            } else {
                                bullishBOS.update = candles[i];
                            }
                        }
                    } else {
                        if (bullishBOS.open.high < candles[i].high) {
                            if (bullishBOS.open.high < candles[i].close) {
                                bullishBOS.close = candles[i];

                                let minLow = Infinity;
                                let minLowIndex = -1;

                                // find minimum of lows
                                for (let k = ++bullishBOS.open.index; k <= i; k++) {
                                    if (candles[k].low < minLow) {
                                        minLow = candles[k].low;
                                        minLowIndex = k;
                                    }
                                }

                                if (minLowIndex !== -1) {
                                    bullishBOS.min = candles[minLowIndex];
                                }

                                // .... find return & standard BOS .... //
                                if (results.length > 0 && results[results.length - 1].type === 'bearish') {

                                    if (results[results.length - 1].standard === true || results[results.length - 1].return === true) {

                                        bullishBOS.standard = true;
                                    }
                                    bullishBOS.return = true;
                                }


                                const {
                                    type,
                                    open,
                                    update,
                                    close,
                                    min,
                                    max,
                                    percents50,
                                    standard,
                                    return: returnBOS,
                                    isMatched,
                                    fvgs,
                                } = bullishBOS;
                                results.push(makeBOSStructure(type, open, update, close, min, max, percents50, standard, returnBOS, isMAtched, fvgs));
                                bearishBOS.open = bullishBOS.min;

                                resetBOS(bullishBOS, 'bullish');
                                if (bearishBOS.update) {
                                    bearishBOS.update = null;
                                }

                            } else {
                                bullishBOS.update = candles[i];
                            }
                        }
                    }

                }

                i++;
            }
        }

        await bearishBOS.save();
        await bullishBOS.save();

        configs.lastBosCheckIndex = i - 1;
        await configs.save();

        if (results.length > 0) {

            const insertedBos = await BosModel.insertMany(results);

            if (insertedBos) {

                return res.json({
                    status: 200,
                    statusText: 'Success',
                    success: true,
                    message: 'BOS detection completed.',
                    bos: insertedBos,
                });

            }
        }

        if (results.length > 0) {

            return res.json({
                status: 200,
                statusText: 'Success',
                success: true,
                message: 'BOS detection completed.',
                bos: results,
            });
        }

        res.json({
            status: 200,
            statusText: 'Success',
            success: true,
            message: 'No more Bos detected',
            BOS: [],
        });


    } catch (error) {
        console.error("Error in detectBosController:", error);
        return res.status(500).json({
            status: 500,
            statusText: 'Internal Server Error',
            success: false,
            message: error.message
        });
    }
}

/**
 * Middleware to clear both temp-chock and chocks arrays collections at the same time.
 */
export async function clearBosController(req, res, next) {
    try {
        console.log("🔄 Starting clearBosController execution...");

        const [deletedTempBos, deletedBos] = await Promise.all([
            tempBosModel.deleteMany({}),
            BosModel.deleteMany({})
        ]);

        console.log(`✅ Collections cleared: Bos ( TempBos(${deletedTempBos.deletedCount}), Bos(${deletedBos.deletedCount}) )`);

        req.configs.lastBosCheckIndex = 0;
        await req.configs.save();

        return res.json({
            success: true,
            message: "bos and all of their configs cleared successfully.",
            deleted: {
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