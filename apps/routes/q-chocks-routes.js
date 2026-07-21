// Packages
import express from "express";
const router = express.Router();

// Controllers
import { fetchQChocksController, detectQChocksController, clearQChocksController } from './../controllers/q-chocks-controllers.js';
import { configsMiddleware } from '../middlewares/configs-middlewares.js';
import { qTempChockMiddleware } from '../middlewares/q-temp-chock-middleware.js';

router.route('/fetch')
    .get(fetchQChocksController);

router.route('/detect')
    .get(
        configsMiddleware,
        qTempChockMiddleware,
        detectQChocksController,
    );

router.route('/clear')
    .get(
        configsMiddleware,
        clearQChocksController,
    );

export default router;