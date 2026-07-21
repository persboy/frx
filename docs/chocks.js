const baseURL = 'https://localhost:3000/';

/*********************** FETCH CHOCKS ***********************/
// %%% PUBLIC ROUTE %%%
// Route: /chocks/fetch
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

// EXAMPLE : baseURL/chocks/fetch?page=2&limit=20&sort=-1


/*********************** DETECT CHOCKS ***********************/
// %%% PUBLIC ROUTE %%%
// Route: /chocks/detect
// Method: GET

// success response = {
//     status: 200,
//     statusText: 'Success',
//     success: true,
//     message: 'Chocks detection completed.',
//     chocks : {},
// };

// EXAMPLE : baseURL/chocks/detect


/*********************** CLEAR CHOCKS ***********************/
// %%% PUBLIC ROUTE %%%
// Route: /chocks/clear
// Method: GET

// success response = {
//     success: true,
//     message: "chocks and all of their configs cleared successfully.",
//     deleted: {
//         chocks,
//         'temp-chocks',
//         bos,
//         'temp-bos',
//     }
// };

// EXAMPLE : baseURL/chocks/clear

