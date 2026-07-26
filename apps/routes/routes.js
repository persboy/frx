// Packages
import express from "express";
const router = express.Router();

import candles from './candles-routes.js';
router.use('/candles', candles);

import chocks from './chocks-routes.js';
router.use('/chocks', chocks);

import qChocks from './q-chocks-routes.js';
router.use('/qChocks', qChocks);

import bos from './bos-routes.js';
router.use('/bos', bos);

export default router;