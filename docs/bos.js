const baseURL = 'https://localhost:3000/';

/*********************** FETCH CHOCKS ***********************/
// %%% PUBLIC ROUTE %%%
// Route: /bos/fetch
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

// EXAMPLE : baseURL/bos/fetch?page=2&limit=20&sort=-1

/*********************** DETECT CHOCKS ***********************/
// %%% PUBLIC ROUTE %%%
// Route: /bos/detect
// Method: GET

// success response = {
//     status: 200,
//     statusText: 'Success',
//     success: true,
//     message: 'BOS detection completed.',
//     bos: {},
// }

// EXAMPLE : baseURL/bos/detect

/*********************** CLEAR CHOCKS ***********************/
// %%% PUBLIC ROUTE %%%
// Route: /bos/clear
// Method: GET

// success response = {
//     success: true,
//     message: "bos and all of their configs cleared successfully.",
//     deleted: {
//         bos,
//         'temp-bos',
//     }
// };

// EXAMPLE : baseURL/bos/clear


