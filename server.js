// Import necessary packages
import 'dotenv/config';

import express from 'express';
import mongoose from 'mongoose';
import session from 'express-session';
import chalk from "chalk";

// Configs
import './configs/configs.js';

// Routes
import routes from "./apps/routes/routes.js";

// Configs extraction
const {
    siteUrl,
    port,
    mongoUrl,
    sessionConfigs,
} = CONFIGS;

const app = express();
app.listen(port, () => {
    console.log(`Server is running on ${siteUrl}:${port}`);
});

mongoose
    .connect(mongoUrl, {
        authSource: 'admin',
    })
    .then(() => {
        console.log('Connected to MongoDB');
    })
    .catch((err) => {
        console.error('Error connecting to MongoDB:', err.message);
    });

// Body parser
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Mongo Session
app.get('/' , (req , res) => res.json('hello Milad & Mohamad !'));
app.use(session(sessionConfigs));

// Include the routes.js
app.use(routes);