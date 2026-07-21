// Packages
import express from "express";
const router = express.Router();

import { fetchBosController, clearBosController, detectBosController } from '../controllers/bos-controllers.js';
import { configsMiddleware } from '../middlewares/configs-middlewares.js';
import {updateCandlesMiddleware} from '../middlewares/candles-middlewares.js';
import { tempChockMiddleware } from '../middlewares/temp-chock-middleware.js';
import {detectChocksMiddleware} from '../middlewares/chocks-middleware.js';
import { qTempChockMiddleware } from '../middlewares/q-temp-chock-middleware.js';
import {detectQChocksMiddleware} from '../middlewares/q-chocks-middleware.js';
import { tempBosMiddleware } from '../middlewares/temp-bos-middleware.js';

router.route('/fetch')
    .get(fetchBosController);

router.route('/detect')
    .get(
        configsMiddleware,
        // updateCandlesMiddleware,
        tempChockMiddleware,
        detectChocksMiddleware,
        qTempChockMiddleware,
        detectQChocksMiddleware,
        tempBosMiddleware,
        detectBosController,
    );

router.route('/clear')
    .get(configsMiddleware, clearBosController);

export default router;