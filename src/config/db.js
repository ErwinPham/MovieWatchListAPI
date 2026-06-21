const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');

const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
});

//Connect to DB
const connectDB = async () => {
    try {
        await prisma.$connect();
        console.log('Connected to DB');
    } catch (err) {
        console.log(`Connection err ${err}`);
        process.exit(1);
    }
}

//Disconnect to DB
const disconnectDB = async () => {
    await prisma.$disconnect();
}

module.exports = {
    prisma,
    connectDB,
    disconnectDB
}