export default function detectOB(type, quarterCandles, fvgs) {

    const obs = [];

    for (const fvg of fvgs) {

        // FVG استفاده شده دیگر معتبر نیست
        if (fvg.use) continue;

        // جستجوی آخرین کندل مخالف قبل از FVG
        for (let i = fvg.arrayIndex - 1; i >= 0; i--) {

            const candle = quarterCandles[i];

            // ---------------- Bullish ----------------

            if (
                type === "bullish" &&
                candle.close < candle.open
            ) {

                let use = false;

                // آیا Order Block استفاده شده؟
                for (let j = fvg.arrayIndex + 1; j < quarterCandles.length; j++) {

                    if (quarterCandles[j].low <= candle.high) {
                        use = true;
                        break;
                    }

                }

                obs.push({

                    type,

                    arrayIndex: i,

                    index: candle.index,

                    high: candle.high,

                    low: candle.low,

                    time: candle.time,

                    formattedTime: candle.formattedTime,

                    fvgArrayIndex: fvg.arrayIndex,

                    use

                });

                break;

            }

            // ---------------- Bearish ----------------

            if (
                type === "bearish" &&
                candle.close > candle.open
            ) {

                let use = false;

                for (let j = fvg.arrayIndex + 1; j < quarterCandles.length; j++) {

                    if (quarterCandles[j].high >= candle.low) {
                        use = true;
                        break;
                    }

                }

                obs.push({

                    type,

                    arrayIndex: i,

                    index: candle.index,

                    high: candle.high,

                    low: candle.low,

                    time: candle.time,

                    formattedTime: candle.formattedTime,

                    fvgArrayIndex: fvg.arrayIndex,

                    use

                });

                break;

            }

        }

    }

    return obs;

}