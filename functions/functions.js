export function formatCandleTimeCompact(timeValue) {

    const timestamp =
        typeof timeValue === "number" && timeValue.toString().length === 10
            ? timeValue * 1000
            : timeValue;

    const date = new Date(timestamp);

    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    const h = String(date.getHours()).padStart(2, "0");
    const min = String(date.getMinutes()).padStart(2, "0");

    return `${y}-${m}-${d} ${h}:${min}`;
}

export function transformCandlesToObjectArray(allCandles, lastIndex) {
    // اطمینان از اینکه همه آرایه‌ها طول یکسانی دارند
    const keys = ['o', 'h', 'l', 'c', 'v', 't'];
    const expectedLength = allCandles.t.length;

    if (!keys.every(key => allCandles[key] && allCandles[key].length === expectedLength)) {
        console.error("Error: All candle arrays must have the same length.");
        return [];
    }

    return allCandles.t.map((timestamp, index) => {
        return {
            index: lastIndex ? index + lastIndex + 1 : index,
            open: allCandles.o[index],
            high: allCandles.h[index],
            low: allCandles.l[index],
            close: allCandles.c[index],
            value: allCandles.v[index],
            time: timestamp,
            formattedTime: formatCandleTimeCompact(timestamp)
        };
    });
}


export function convertOneMinToFifty(oneMin) {
    return oneMin - (oneMin % 900);
}

export function makeChStructure(type, base = null, breakCandle = null, min = null, max = null, bearishCh = null, bullishCh = null, breakMin = false, breakMax = false) {
    return ({
        type,
        base,
        break: breakCandle,
        min,
        max,
        bullishCh,
        bearishCh,
        breakMin,
        breakMax
    })
}

export const makeBOSStructure = (type, open = null, update = null, close = null, min = null, max = null, percents50 = 0, standard = false, bosReturn = false, fvgs = []) => {
    return ({
        type,
        open,
        update,
        close,
        min,
        max,
        percents50,
        standard,
        return: bosReturn,
        fvgs: [],
    })
}

export function resetBOS (data, type) {
    data.type = type;
    data.open = null;
    data.update = null;
    data.close = null;
    data.min = null;
    data.max = null;
    data.percents50 = 0;
    data.standard = false;
    data.return = false;
    data.fvgs = [];
}


export function convertOneMinToFifty(oneMin) {
    return oneMin - (oneMin % 900);
}

export function getCandlesInRange(candles, fromTime, toTime) {
    return candles.filter(
        candle => candle.time >= fromTime && candle.time <= toTime
    );
}