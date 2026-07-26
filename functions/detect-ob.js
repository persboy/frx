export default function detectOB(type, candles, fvgs) {

    const length = candles.length;
    const obs = [];
    const ob = {index: 0, base: null, update: null, break: null, use: null , fvgs:[]};

    let i = candles[0].index;

    while (i < candles[length - 1].index) {

        if (type === 'bullish') {

            ob.base = candles.reduce((lowestCandle, candle) => {

                if (candle.low < lowestCandle.low) {

                    if (candle.close >= candle.open) return lowestCandle;

                }

                if (!lowestCandle) return candle;

            }, null);

            if (ob.base) {

                for (let k = ob.base.index + 1; k < candles[length-1].index; k++) {

                    if (ob.update) {

                        if (candles[k].high > ob.update.high) {

                            if (candles[k].close > ob.update.high) {
                                ob.break = candles[k];
                                break;
                            } else {
                                ob.update = candles[k];
                            }

                        }
                    } else {

                        if (candles[k].high > ob.base.high) {

                            if (candles[k].close > ob.base.high) {
                                ob.break = candles[k];
                                break;
                            } else {
                                ob.update = candles[k];
                            }

                        }

                    }

                }

            }

            if (ob.break && ob.update === null && fvgs.length !== 0 ) {

                const nextFVGs = fvgs.filter(fvg => fvg.index > ob.break.index);

                for (const fvg of nextFVGs) {

                    if ( fvg.high > ob.base.low || fvg.low < ob.base.high) { // && OR || ??
                        ob.fvgs.push = fvg;
                        break;
                    }

                }

                if (ob.fvgs.length !== 0) {

                    for (let x = close.index + 1; x < candles.length; x++) {

                        if (candles[x].low < ob.base.high) {
                            ob.use = true;
                            break;
                        }

                    }

                }

            } else if (ob.break && ob.update){

                for (let x = close.index + 1; x < candles.length; x++) {

                    if (candles[x].low < ob.base.open) {
                        ob.use = true;
                        break;
                    }

                }

            }

            if (ob.break) i= ob.break.index;

            obs.push(ob);

            ob.index = 0;
            ob.base = ob.update = ob.break = null;
            ob.use = false;
            ob.fvgs = [];

        } else {

            ob.base = candles.reduce((highestCandle, candle) => {

                if (candle.high > highestCandle.high) {

                    if (candle.close <= candle.open) return highestCandle;

                }

                if (!highestCandle) return candle;

            }, null);

            if (ob.base) {

                for (let k = ob.base.index + 1; k < candles[length-1].index; k++) {

                    if (ob.update) {

                        if (candles[k].low < ob.update.low) {

                            if (candles[k].close < ob.update.low) {
                                ob.break = candles[k];
                                break;
                            } else {
                                ob.update = candles[k];
                            }

                        }
                    } else {

                        if (candles[k].low < ob.base.low) {

                            if (candles[k].close < ob.base.low) {
                                ob.break = candles[k];
                                break;
                            } else {
                                ob.update = candles[k];
                            }

                        }

                    }

                }

            }

            if (ob.break && ob.update === null && fvgs.length !== 0 ) {

                const nextFVGs = fvgs.filter(fvg => fvg.index > ob.break.index);

                for (const fvg of nextFVGs) {

                    if ( fvg.high > ob.base.low || fvg.low < ob.base.high) { // && OR || ??
                        ob.fvgs.push = fvg;
                        break;
                    }

                }

                if (ob.fvgs.length !== 0) {

                    for (let x = close.index + 1; x < candles.length; x++) {

                        if (candles[x].high > ob.base.low) {
                            ob.use = true;
                            break;
                        }

                    }

                }

            } else if(ob.break && ob.update){

                for (let x = close.index + 1; x < candles.length; x++) {

                    if (candles[x].high > ob.base.open) {
                        ob.use = true;
                        break;
                    }

                }
            }

            if (ob.break) i= ob.break.index;

            obs.push(ob);

            ob.index = 0;
            ob.base = ob.update = ob.break = null;
            ob.use = false;
            ob.fvgs = [];

        }

    }

    return obs;

}