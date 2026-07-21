// Packages
import express from "express";
const router = express.Router();

// Controllers
import { fetchChocksController, detectChocksController, clearChocksController } from './../controllers/chocks-controllers.js';
import { configsMiddleware } from '../middlewares/configs-middlewares.js';
import { tempChockMiddleware } from '../middlewares/temp-chock-middleware.js';

router.route('/fetch')
    .get(fetchChocksController);

router.route('/detect')
    .get(
        configsMiddleware,
        tempChockMiddleware,
        detectChocksController,
    );

router.route('/clear')
    .get(
        configsMiddleware,
        clearChocksController,
    );

export default router;