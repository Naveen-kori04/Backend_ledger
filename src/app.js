const express = require('express');
const authrouter = require("./routes/auth.routes")
const accountrouter = require("./routes/account.routes")
const transactionrouter = require("./routes/transaction.routes")
const cookies = require("cookie-parser")
const app=express();


/**
 * Middleware
 * express by default it cannot access the req.body so we use,
 this middleware so expresss alowws us to acces req.body 
 */
app.use(express.json());

app.use(cookies())


/**
 * routes
 * all the routes will be here
 */
app.use("/api/auth",authrouter)
app.use("/api/account",accountrouter)
app.use("/api/transaction",transactionrouter)



module.exports = app;