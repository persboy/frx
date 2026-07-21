import qTempChockModel from "../models/q-temp-chock-model.js";

export async function qTempChockMiddleware(req, res, next) {
    try {

        console.log("🔄 Starting qTempChockMiddleware execution...");

        // Check and create primary record if it doesn't exist
        let primary = await qTempChockModel.findOne({ name: 'primary' });
        if (!primary) {
            primary = await qTempChockModel.create({
                name: 'primary',
                type: 'bearish',
                base: null,
                break: null,
                min: null,
                max: null,
                bullishCh: null,
                bearishCh: null,
                breakMin: false,
                breakMax: false
            });
            console.log("🟩 Quarter primary record created as it did not exist.");
        } else {
            console.log("🐻 Quarter primary record found. No creation needed.");
        }

        // Check and create secondary record if it doesn't exist
        let secondary = await qTempChockModel.findOne({ name: 'secondary' });
        if (!secondary) {
            secondary = await qTempChockModel.create({
                name: 'secondary',
                type: '',
                base: null,
                break: null,
                min: null,
                max: null,
                bullishCh: null,
                bearishCh: null,
                breakMin: false,
                breakMax: false
            });
            console.log("🟨 Quarter secondary record created as it did not exist.");
        } else {
            console.log("🟡 Quarter secondary record found. No creation needed.");
        }

        // Attach found or newly created data to the request object
        req.primaryData = primary;
        req.secondaryData = secondary;

        // res.json("✅ tempChockMiddleware completed successfully.");
        next(); // Proceed to the next middleware/controller

    } catch (error) {
        console.error("❌ Error in qTempChockMiddleware:", error);
        // Send a 500 Internal Server Error response
        return res.status(500).json({
            status: 500,
            statusText: 'Internal Server Error',
            success: false,
            message: error.message
        });
    }
}
