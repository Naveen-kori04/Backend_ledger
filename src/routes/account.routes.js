const express = require('express');
const {CreateAccountController,getAccountBalanceController} = require("../controllers/account.controller")
const authMiddleware = require("../middleware/auth.middleware");
const { get } = require('node:http');
const router = express.Router();


/**
 * post /api/account
 */
router.post("/",authMiddleware.authMiddleware,CreateAccountController) 


/**
 * get/api/account/balance/:accountId
 */

router.get("/balance/:accountId",authMiddleware.authMiddleware,getAccountBalanceController)

module.exports=router;