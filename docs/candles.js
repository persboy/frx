const baseURL = 'https://localhost:3000/';

/*********************** FETCH MIN CANDLES ***********************/
// %%% PUBLIC ROUTE %%%
// Route: /candles/fetch-min-candles
// Method: GET

// Query: {
//     page: optional,         // Integer
//     sort: optional,         // String, values: ['1', '-1'], default: '1'
//     limit: optional,        // Numeric
// }

// success response = {
//     success: true,
//     data,
//     pagination: {
//         totalDocs,
//         totalPages,
//         currentPage,
//         limit,
//         hasNextPage,
//         hasPrevPage,
//     }
// };

// EXAMPLE : baseURL/candles/fetch-min-candles?page=2&limit=20&sort=-1


/*********************** FETCH QUARTER CANDLES ***********************/
// %%% PUBLIC ROUTE %%%
// Route: /candles/fetch-quarter-candles
// Method: GET

// Query: {
//     page: optional,         // Integer
//     sort: optional,         // String, values: ['1', '-1'], default: '1'
//     limit: optional,        // Numeric
// }

// success response = {
//     success: true,
//     data,
//     pagination: {
//         totalDocs,
//         totalPages,
//         currentPage,
//         limit,
//         hasNextPage,
//         hasPrevPage,
//     }
// };

// EXAMPLE : baseURL/candles/fetch-quarter-candles?page=2&limit=20&sort=-1


/*********************** INSERT CANDLES ***********************/
// %%% PUBLIC ROUTE %%%
// Route: /candles/insert
// Method: GET

// Query: {
//     countback: optional,         // Integer , default: '1440'
// }

// Success response = {
//     success: true,
//     min: {
//         previousCount,
//         deletedCount,
//         insertedCount,
//     },
//     quarter: {
//         previousCount,
//     }
// }

// EXAMPLE : baseURL/candles/detect?countback=1000


/*********************** CLEAR CANDLES ***********************/
// %%% PUBLIC ROUTE %%%
// Route: /candles/clear
// Method: GET

// success response = {
//     success: true,
//     message: "Min and quarter candles & all of their configs cleared successfully.",
//     deleted: {
//         min,
//         quarter,
//         chocks,
//         'temp-chocks',
//         bos,
//         'temp-bos',
//     }
// }

// EXAMPLE : baseURL/candles/clear


