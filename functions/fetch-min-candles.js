import axios from "axios";
import farazConfigs from "../configs/faraz-configs.js";
import {transformCandlesToObjectArray} from "./functions.js";

// import '../configs/configs.js';
// const {farazConfigs} = CONFIGS;

const {headers, symbol: farazSymbol, url: farazURL, min_countback, min_begin_hours, min_hours_count} = farazConfigs;

export default async function fetchMinCandles(
    {
        symbol = farazSymbol,
        countback = min_countback,
        beginTime = Math.floor(Date.now() / 1000) -1 ,
        lastIndex = 0 ,
    } = {}) {


    const now = Math.floor(Date.now() / 1000);

    const url = `${farazURL}?symbolName=${symbol}&resolution=1&from=${beginTime}&to=${now}&countback=${countback}&firstDataRequest=true&latest=true&adjustType=2&json=true`


    try {
        
        const res = await axios.get(url, {
            headers, withCredentials: true
        });

        return transformCandlesToObjectArray(res.data.result , lastIndex);

    } catch (error) {
        console.error("Error fetching data:", error.message);
        throw error;
    }

}