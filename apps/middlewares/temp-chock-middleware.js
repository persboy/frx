import tempChockModel from "../models/temp-chock-model.js";
import chocksModel from "../models/chocks-model.js";
import tempBosModel from "../models/temp-bos-model.js";
import BosModel from "../models/bos-model.js";

export async function tempChockMiddleware(req, res, next) {
    try {

        console.log("🔄 Starting tempChockMiddleware execution...");

        // --- REMOVED: Concurrent deletion of all collections ---
        // If you need to clear data, consider a separate script or endpoint
        // for development/testing environments only.
        // const [deletedChocks, deletedTempChocks, deletedTempBos, deletedBos] = await Promise.all([
        //     chocksModel.deleteMany({}),
        //     tempChockModel.deleteMany({}),
        //     tempBosModel.deleteMany({}),
        //     BosModel.deleteMany({})
        // ]);
        // console.log(`✅ Collections cleared: Chocks(${deletedChocks.deletedCount}), TempChocks(${deletedTempChocks.deletedCount}), TempBos(${deletedTempBos.deletedCount}), Bos(${deletedBos.deletedCount})`);
        // --- END REMOVED ---

        // Check and create primary record if it doesn't exist
        let primary = await tempChockModel.findOne({ name: 'primary' });
        if (!primary) {
            primary = await tempChockModel.create({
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
            console.log("🟩 Primary record created as it did not exist.");
        } else {
            console.log("🐻 Primary record found. No creation needed.");
        }

        // Check and create secondary record if it doesn't exist
        let secondary = await tempChockModel.findOne({ name: 'secondary' });
        if (!secondary) {
            secondary = await tempChockModel.create({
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
            console.log("🟨 Secondary record created as it did not exist.");
        } else {
            console.log("🟡 Secondary record found. No creation needed.");
        }

        // Attach found or newly created data to the request object
        req.primaryData = primary;
        req.secondaryData = secondary;

        // res.json("✅ tempChockMiddleware completed successfully.");
        next(); // Proceed to the next middleware/controller

    } catch (error) {
        console.error("❌ Error in tempChockMiddleware:", error);
        // Send a 500 Internal Server Error response
        return res.status(500).json({
            status: 500,
            statusText: 'Internal Server Error',
            success: false,
            message: error.message
        });
    }
}
