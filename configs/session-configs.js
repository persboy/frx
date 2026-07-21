import MongoStore from 'connect-mongo';

const COOKIE_EXPIRES_TIME = process.env.COOKIE_EXPIRES_TIME || 1000 * 60 * 60 * 24; // 1 day
const SESSION_SECRETKEY = process.env.SESSION_SECRETKEY || 'secret';

const sessionStore = MongoStore.create({
    mongoUrl: process.env.DATABASE_URL,
    ttl: Math.floor(COOKIE_EXPIRES_TIME / 1000), // Convert to seconds for Mongo TTL
    collection: 'sessions',
});

export default {
    secret: SESSION_SECRETKEY,
    resave: false,
    saveUninitialized: true,
    store: sessionStore,
    cookie: { secure: process.env.NODE_ENV === 'production' } // Only secure in production
};
