import axios from "axios";
import farazConfigs from "../configs/faraz-configs.js";
import { transformCandlesToObjectArray } from "./functions.js";

// import '../configs/configs.js';
// const {farazConfigs} = CONFIGS;

const { headers, symbol: farazSymbol, url: farazURL, quarter_begin_hours, quarter_hours_count, quarter_countback } = farazConfigs;

export default async function fetchQuarterCandles(
    {
        symbol = farazSymbol,
        countback = min_countback,
        beginTime = Math.floor(Date.now() / 1000) -1 ,
        lastIndex = 0 ,
    } = {}) {


    const now = Math.floor(Date.now() / 1000);

    const url = `${farazURL}?symbolName=${farazSymbol}&resolution=15&from=${beginTime}&to=${now}&firstDataRequest=false&latest=false&adjustType=0&json=true&cc=2`;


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