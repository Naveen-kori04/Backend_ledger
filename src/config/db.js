const mongoose = require("mongoose")
const dotenv = require("dotenv")

dotenv.config()

async function connectToDB() {
    const mongoUri = process.env.MONGO_URI
    if (!mongoUri) {
        console.error("MONGO_URI is not defined in environment variables")
        process.exit(1)
    }

    try {
        await mongoose.connect(mongoUri, {
            serverSelectionTimeoutMS: 5000,
            connectTimeoutMS: 10000,
            socketTimeoutMS: 45000,
        })
        console.log("Server is connected to DB")
    } catch (err) {
        console.error("Error connecting to DB:", err.message || err)
        process.exit(1)
    }
}

module.exports = connectToDB