// Packages
import express from "express";
const router = express.Router();

// Middlewares
import {
    insertCandlesController,
    updateCandlesController,
    clearCandlesController,
    fetchMinCandlesController,
    fetchQuarterCandlesController,
} from "../controllers/candles-controllers.js";

import { configsMiddleware } from '../middlewares/configs-middlewares.js';

router.route('/insert')
    .get(configsMiddleware, insertCandlesController);

router.route('/update')
    .get(configsMiddleware, updateCandlesController);

router.route('/clear')
    .get(configsMiddleware, clearCandlesController);

router.route('/fetch-min-candles')
    .get(fetchMinCandlesController);

router.route('/fetch-quarter-candles')
    .get(fetchQuarterCandlesController);

export default router;