const express = require('express');
const transactionController = require("../controllers/transaction.controller")
const router = express.Router();
const { authMiddleware, authSystemUserMiddleware } = require("../middleware/auth.middleware")
/**
 * post /api/transaction
 * create new transaction
 */
router.post("/", authMiddleware, transactionController.CreateTransactionController)

/**
 * get /api/transaction/system/initial-funds
 */

router.post("/system/initial-funds",authSystemUserMiddleware,transactionController.CreateInitialFundsTransaction)
    
module.exports=router;
