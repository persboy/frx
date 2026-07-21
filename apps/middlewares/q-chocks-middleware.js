import {makeChStructure} from "../../functions/functions.js";
import qTempChockModels from "../models/quarter-candles-model.js";
import qChockModels from "../models/q-chocks-model.js";

export async function detectQChocksMiddleware(req, res, next) {

    try {

        const results = [];

        const candles = await qTempChockModels.find({});

        const {primaryData: primary, secondaryData: secondary, configs} = req;
        const {lastChockCheckIndex} = configs;

        if (!primary || !secondary) {
            throw new Error("Primary or Secondary chock model data not found.");
        }

        let i = lastChockCheckIndex ? lastChockCheckIndex + 1 : 1;

        while (i < candles.length) {

            if (primary.type === 'bearish' && primary.base === null) {

                const j = i - 1;

                if (candles[j].high >= candles[i].high) primary.base = candles[j];

                //-----------------------------------------------------------------------//
                //                         find special CH                               //
                //-----------------------------------------------------------------------//

                let lastCircle = null;

                if (results.length > 0) {

                    lastCircle = results[results.length - 1];

                } else {

                    lastCircle = await qChockModels.findOne().sort({index: -1});

                }


                if (lastCircle) {

                    if (lastCircle.min.low > candles[i].low) {

                        let maxHigh = -Infinity;
                        let maxHighIndex = -1;

                        for (let k = lastCircle.bullishCh.index; k < i; k++) {

                            if (candles[k].high > maxHigh) {
                                maxHigh = candles[k].high;
                                maxHighIndex = k;
                            }

                        }

                        primary.base = null;
                        primary.bullishCh = lastCircle.bullishCh;
                        primary.bearishCh = candles[i];
                        primary.max = candles[maxHighIndex];

                        const {
                            type,
                            base,
                            break: breakCandle,
                            min,
                            max,
                            bearishCh: bearishCh_,
                            bullishCh,
                            breakMin,
                            breakMax
                        } = primary;

                        results.push(makeChStructure(type, base, breakCandle, min, max, bearishCh_, bullishCh, breakMin, breakMax));

                        await resetPrimary(primary, 'bullish');

                    }
                }

            } else if (primary.type === 'bearish' && primary.base !== null && primary.break === null) {

                if (candles[i].high > primary.base.high) {

                    primary.break = candles[i];

                } else {

                    //-----------------------------------------------------------------------//
                    //                         find special CH                               //
                    //-----------------------------------------------------------------------//

                    let lastCircle = null;

                    if (results.length > 0) {

                        lastCircle = results[results.length - 1];

                    } else {

                        lastCircle = await qChockModels.findOne().sort({index: -1});

                    }

                    if (lastCircle) {

                        if (lastCircle.min.low > candles[i].low) {

                            let maxHigh = -Infinity;
                            let maxHighIndex = -1;


                            for (let k = lastCircle.bullishCh.index; k < i; k++) {

                                if (candles[k].high > maxHigh) {
                                    maxHigh = candles[k].high;
                                    maxHighIndex = k;
                                }

                            }

                            primary.base = null;
                            primary.bullishCh = lastCircle.bullishCh;
                            primary.bearishCh = candles[i];
                            primary.max = candles[maxHighIndex];

                            const {
                                type,
                                base,
                                break: breakCandle,
                                min,
                                max,
                                bearishCh: bearishCh_,
                                bullishCh,
                                breakMin,
                                breakMax
                            } = primary;

                            results.push(makeChStructure(type, base, breakCandle, min, max, bearishCh_, bullishCh, breakMin, breakMax));

                            await resetPrimary(primary, 'bullish');

                        }
                    }
                }

                //-----------------------------------------------------------------------//
                //                         find primary min                              //
                //-----------------------------------------------------------------------//

                if (primary.break !== null) {

                    let minLow = Infinity;
                    let minLowIndex = -1;

                    // find minimum of lows
                    for (let k = primary.base.index + 1; k < primary.break.index; k++) {

                        if (candles[k].low < minLow) {
                            minLow = candles[k].low;
                            minLowIndex = k;
                        }

                    }

                    // comparison min vs base low
                    if (minLow < primary.base.low) {

                        if (minLow > primary.break.low) {

                            primary.min = primary.break;
                            primary.breakMin = true;

                        } else {

                            primary.min = candles[minLowIndex];

                        }

                    } else {

                        primary.base = null;
                        primary.break = null;

                    }

                }

            } else if (primary.type === 'bearish' && primary.base !== null && primary.break !== null && primary.min !== null && primary.bearishCh === null) {

                // find secondary base
                if (secondary.base === null && primary.break.index < i) {

                    const j = i - 1;

                    if (candles[j].high >= candles[i].high) {
                        secondary.base = candles[j];
                        secondary.type = 'bearish';
                    }
                }


                // find secondary break
                if (secondary.base) {

                    if (candles[i].high > secondary.base.high) {
                        secondary.break = candles[i];
                    }

                    // find secondary min
                    if (secondary.base && secondary.break) {

                        let minLow = Infinity;
                        let minLowIndex = -1;


                        // find secondary minimum of lows
                        for (let k = secondary.base.index + 1; k < secondary.break.index; k++) {

                            if (candles[k].low < minLow) {
                                minLow = candles[k].low;
                                minLowIndex = k;
                            }

                        }


                        // comparison secondary minimum vs secondary base low  &  find secondary min
                        if (minLow < secondary.base.low) {

                            if (minLow > secondary.break.low) {

                                secondary.min = secondary.break;
                                secondary.breakMin = true;

                            } else {
                                secondary.min = candles[minLowIndex];
                            }

                        } else {
                            secondary.base = null;
                            secondary.break = null;
                        }


                        if (secondary.base && secondary.break && secondary.min) {

                            await resetPrimary(primary, 'bearish');
                            primary.base = secondary.base;
                            primary.break = secondary.break;
                            primary.min = secondary.min;

                            await resetSecondary(secondary, 'bearish');
                        }

                    }

                }

                //-----------------------------------------------------------------------//
                //                              find CH                                  //
                //-----------------------------------------------------------------------//

                if (primary.min.low > candles[i].low) { // this line changed 31 / 2 / 1405

                    primary.bearishCh = candles[i];

                    let maxHigh = -Infinity;
                    let maxHighIndex = -1;

                    // find maximum of highs
                    for (let y = primary.break.index; y <= i; y++) {

                        if (candles[y].high > maxHigh) {
                            maxHigh = candles[y].high;
                            maxHighIndex = y;
                        }

                    }
                    primary.max = candles[maxHighIndex];

                    const {
                        type,
                        base,
                        break: breakCandle,
                        min,
                        max,
                        bearishCh: bearishCh_,
                        bullishCh,
                        breakMin,
                        breakMax
                    } = primary;

                    results.push(makeChStructure(type, base, breakCandle, min, max, bearishCh_, bullishCh, breakMin, breakMax));

                    await resetPrimary(primary, 'bullish');
                    await resetSecondary(secondary, '');

                }

            } else if (primary.type === 'bullish' && primary.base === null) {

                const j = i - 1;

                if (candles[j].low <= candles[i].low) primary.base = candles[j];

                //-----------------------------------------------------------------------//
                //                         find special CH                               //
                //-----------------------------------------------------------------------//

                let lastCircle = null;

                if (results.length > 0) {

                    lastCircle = results[results.length - 1];

                } else {

                    lastCircle = await qChockModels.findOne().sort({index: -1});

                }

                if (lastCircle) {

                    if (lastCircle.max.high < candles[i].high) {

                        let minLow = Infinity;
                        let minLowIndex = -1;

                        // find primary minimum of lows
                        for (let k = lastCircle.bearishCh.index; k <= i; k++) {

                            if (candles[k].low < minLow) {
                                minLow = candles[k].low;
                                minLowIndex = k;
                            }

                        }

                        primary.base = null;
                        primary.bearishCh = lastCircle.bearishCh;
                        primary.bullishCh = candles[i];
                        primary.min = candles[minLowIndex];

                        const {
                            type,
                            base,
                            break: breakCandle,
                            min,
                            max,
                            bearishCh: bearishCh_,
                            bullishCh,
                            breakMin,
                            breakMax
                        } = primary;

                        results.push(makeChStructure(type, base, breakCandle, min, max, bearishCh_, bullishCh, breakMin, breakMax));

                        await resetPrimary(primary, 'bearish');

                    }
                }

            } else if (primary.type === 'bullish' && primary.base !== null && primary.break === null) {

                if (candles[i].low < primary.base.low) {

                    primary.break = candles[i];

                } else {

                    //-----------------------------------------------------------------------//
                    //                         find special CH                               //
                    //-----------------------------------------------------------------------//

                    let lastCircle = null;

                    if (results.length > 0) {

                        lastCircle = results[results.length - 1];

                    } else {

                        lastCircle = await qChockModels.findOne().sort({index: -1});

                    }

                    if (lastCircle) {

                        if (lastCircle.max.high < candles[i].high) {

                            let minLow = Infinity;
                            let minLowIndex = -1;

                            // find primary minimum of lows
                            for (let k = lastCircle.bearishCh.index; k <= i; k++) {
                                if (candles[k].low < minLow) {
                                    minLow = candles[k].low;
                                    minLowIndex = k;
                                }
                            }

                            primary.base = null;
                            primary.bearishCh = lastCircle.bearishCh;
                            primary.bullishCh = candles[i];
                            primary.min = candles[minLowIndex];

                            const {
                                type,
                                base,
                                break: breakCandle,
                                min,
                                max,
                                bearishCh: bearishCh_,
                                bullishCh,
                                breakMin,
                                breakMax
                            } = primary;

                            results.push(makeChStructure(type, base, breakCandle, min, max, bearishCh_, bullishCh, breakMin, breakMax));

                            await resetPrimary(primary, 'bearish');

                        }
                    }
                }

                //-----------------------------------------------------------------------//
                //                         find primary max                              //
                //-----------------------------------------------------------------------//

                if (primary.break !== null) {

                    let maxHigh = -Infinity;
                    let maxHighIndex = -1;

                    // find maximum of highs
                    for (let k = primary.base.index + 1; k < primary.break.index; k++) {

                        if (candles[k].high > maxHigh) {
                            maxHigh = candles[k].high;
                            maxHighIndex = k;
                        }

                    }

                    // comparison maxHigh vs base high
                    if (maxHigh > primary.base.high) {

                        if (maxHigh < primary.break.high) {

                            primary.max = primary.break;
                            primary.breakMax = true;

                        } else {

                            primary.max = candles[maxHighIndex];

                        }
                    } else {

                        primary.base = null;
                        primary.break = null;

                    }

                }

            } else if (primary.type === 'bullish' && primary.base !== null && primary.break !== null && primary.max !== null && primary.bullishCh === null) {

                // find secondary base
                if (secondary.base === null && primary.break.index < i) {

                    const j = i - 1;

                    if (candles[j].low <= candles[i].low) {
                        secondary.base = candles[j];
                        secondary.type = 'bullish';
                    }

                }

                // find secondary break
                if (secondary.base) {
                    if (candles[i].low < secondary.base.low) {
                        secondary.break = candles[i];
                    }

                    // find secondary max
                    if (secondary.base && secondary.break) {

                        let maxHigh = -Infinity;
                        let maxHighIndex = -1;

                        // find secondary maximum of highs
                        for (let k = secondary.base.index + 1; k < secondary.break.index; k++) {

                            if (candles[k].high > maxHigh) {
                                maxHigh = candles[k].high;
                                maxHighIndex = k;
                            }

                        }

                        // comparison secondary maximum vs secondary base high  &  find secondary max
                        if (maxHigh > secondary.base.high) {

                            if (maxHigh < secondary.break.high) {
                                secondary.max = secondary.break;
                                secondary.breakMax = true;
                            } else {
                                secondary.max = candles[maxHighIndex];
                            }

                        } else {

                            secondary.base = null;
                            secondary.break = null;
                        }

                        // replace secondary in primary
                        if (secondary.base && secondary.break && secondary.max) {

                            await resetPrimary(primary, 'bullish');
                            primary.base = secondary.base;
                            primary.break = secondary.break;
                            primary.max = secondary.max;

                            await resetSecondary(secondary, 'bullish');
                        }

                        //-----------------------------------------------------------------------//
                        //                               find CH                                 //
                        //-----------------------------------------------------------------------//

                    } else if (primary.max.high < candles[i].high) {

                        primary.bullishCh = candles[i];

                        let minLow = Infinity;
                        let minLowIndex = -1;

                        // find minimum of lows
                        for (let y = primary.break.index; y <= i; y++) {

                            if (candles[y].low < minLow) {
                                minLow = candles[y].low;
                                minLowIndex = y;
                            }

                        }

                        primary.min = candles[minLowIndex];

                        const {
                            type,
                            base,
                            break: breakCandle,
                            min,
                            max,
                            bearishCh: bearishCh_,
                            bullishCh,
                            breakMin,
                            breakMax
                        } = primary;

                        results.push(makeChStructure(type, base, breakCandle, min, max, bearishCh_, bullishCh, breakMin, breakMax));

                        await resetPrimary(primary, 'bearish');
                        await resetSecondary(secondary, '');

                    }
                }
            }

            i++;
        }

        await primary.save();
        await secondary.save();

        configs.lastQChockCheckIndex = i - 1;

        if (results.length > 0) {

            const insertedChocks = await qChockModels.insertMany(results);

            await configs.save();

            if (insertedChocks) {

                console.log(`✅ Q chocks Updated: chocks : ${insertedChocks.length} `);

            }
        }

        next();

    } catch (error) {
        console.error("Error in detectQChocksController:", error);
        return res.status(500).json({
            status: 500,
            statusText: 'Internal Server Error',
            success: false,
            message: error.message
        });
    }
}

async function resetPrimary(primary, type) {
    try {

        primary.type = type;
        primary.base = null;
        primary.break = null;
        primary.min = null;
        primary.max = null;
        primary.bearishCh = null;
        primary.bullishCh = null;
        primary.breakMin = false;
        primary.breakMax = false;

        await primary.save();

    } catch (error) {
        throw new Error(`Error resetting Q primary model: ${error.message}`);
    }
}

async function resetSecondary(secondary, type) {
    try {

        secondary.type = type;
        secondary.base = null;
        secondary.break = null;
        secondary.min = null;
        secondary.max = null;
        secondary.bearishCh = null;
        secondary.bullishCh = null;
        secondary.breakMin = false;
        secondary.breakMax = false;

        await secondary.save();

    } catch (error) {
        throw new Error(`Error resetting Q secondary model: ${error.message}`);
    }
}