// Import necessary packages
import 'dotenv/config';

const FARAZ_SESSION = process.env.FARAZ_SESSION;
const FARAZ_X_ACCESS_TOKEN = process.env.FARAZ_X_ACCESS_TOKEN;

const headers = {
    "Host": "faraz.io",
    "User-Agent": "Mozilla/5.0",
    "Accept": "application/json, text/plain, */*",
    "Connection": "keep-alive",
    "host": "faraz.io",
    "Cookie": `farazSession=${FARAZ_SESSION}; x-access-token=${FARAZ_X_ACCESS_TOKEN}`,
}

const farazConfigs =  {
    headers,
    symbol : process.env.FARAZ_SYMBOL,

    url:process.env.FARAZ_URL,
    min_countback : process.env.FARAZ_MIN_COUNT_BACK,
    min_begin_hours:process.env.FARAZ_MIN_BEGIN_HOURS,
    min_hours_count : process.env.FARAZ_MIN_HOURS_COUNT,

    quarter_countback:process.env.FARAZ_QUARTER_COUNT_BACK,
    quarter_begin_hours: process.env.FARAZ_QUARTER_BEGIN_HOURS,
    quarter_hours_count: process.env.FARAZ_QUARTER_HOURS_COUNT,

}

export default farazConfigs;
