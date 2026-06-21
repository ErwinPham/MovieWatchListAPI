const express = require('express');
const { config } = require('dotenv');

config();

const { connectDB, disconnectDB } = require('./config/db.js');
const movieRoutes = require('./routes/movieRoutes.js');
const authRoutes = require('./routes/authRoutes.js');
const watchlistRoutes = require('./routes/watchlistRoutes.js');

//Connect to DB
connectDB();

const app = express();

//middleware cho express
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const PORT = 5001;

//Middleware => {Movie, Auth, Watchlist}
app.use('/movie', movieRoutes);
app.use('/auth', authRoutes);
app.use('/watchlist', watchlistRoutes);


const server = app.listen(PORT, () => {
    console.log("Server is running...");
});

// error handling => disconnect database
process.on('unhandledRejection', (err) => {
    console.log('Unhandled Rejection:', err);
    server.close(async () => {
        await disconnectDB();
        process.exit(1);
    });
});

process.on('uncaughtException', async (err) => {
    console.log('Uncaught Exception:', err);
    await disconnectDB();
    process.exit(1);
});

process.on('SIGTERM', (err) => {
    console.log('SIGTERM recieved, shutting down gracefully');
    server.close(async () => {
        await disconnectDB();
        process.exit(1);
    });
});