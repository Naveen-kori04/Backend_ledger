const mongoose = require("mongoose")
const ledgerModel = require("../models/ledger.model")
const transactionModel = require("../models/transaction.model")
const accountModel = require("../models/account.model")
const authMiddleware = require("../middleware/auth.middleware")





async function CreateTransactionController(req, res) {

/**
 * validate request 
 */
    const { fromAccount, toAccount, amount, idempotencyKey } = req.body;

    if (!fromAccount || !toAccount || !amount || !idempotencyKey) {
    return res.status(400)
    .json({mess: "Missing required fields" })};


    const fromUserAccount = await accountModel.findById(fromAccount );
    const toUserAccount = await accountModel.findById(toAccount );

    if (!fromUserAccount || !toUserAccount) {
    return res.status(404)
    .json({mess: "Account not found" })};


    /**
     * validating idempotency key
     */

    const isTransactionalreyexist = await transactionModel.findOne({ idempotencyKey });

    if (isTransactionalreyexist) {  
        if (isTransactionalreyexist.status === "COMPLETED") {
            return res.status(200)
            .json({mess: "Transaction already completed" })
        }

        if (isTransactionalreyexist.status === "PENDING") {
            return res.status(200)
            .json({mess: "Transaction is pending" })
        }
        
        if (isTransactionalreyexist.status === "FAILED") {
            return res.status(500)
            .json({mess: "Transaction failed previously, please try again" })
        }
        
        if (isTransactionalreyexist.status === "REVERSED") {
            return res.status(200)
            .json({mess: "Transaction reversed" })
        }
    }


    /**
     * from account and to account status
     */

    if (fromUserAccount.status !== "ACTIVE" || toUserAccount.status !== "ACTIVE") {
        return res.status(400)
        .json({mess: "One or both accounts are not active" })
    }


    /** 
     * check sufficient balance
     */

    const balance = await fromUserAccount.getBalance();
    if (balance < amount) {
        return res.status(400)
        .json({ mess: "Insufficient balance" })
    }

    /**
     * sesssion create and transaction start 
     */
    const session = await mongoose.startSession()
    session.startTransaction()

    const transaction = (await transactionModel.create([ {
        fromAccount,
        toAccount,
        amount,
        idempotencyKey,
        status: "PENDING"
    } ], { session }))[ 0 ]

    const debitLedgerEntry = await ledgerModel.create([ {
        account: fromAccount,
        amount: amount,
        transaction: transaction._id,
        type: "DEBIT"
    } ], { session })

    await (() => {
        return new Promise((resolve) => setTimeout(resolve, 15 * 1000));
    })()

        const creditLedgerEntry = await ledgerModel.create([ {
            account: toAccount,
            amount: amount,
            transaction: transaction._id,
            type: "CREDIT"
        } ], { session })

        await transactionModel.findOneAndUpdate(
            { _id: transaction._id },
            { status: "COMPLETED" },
            { session }
        )

        await session.commitTransaction()
        session.endSession()

        return res.status(201)
        .json({ mess: "Transaction completed successfully", data: transaction })
}

async function CreateInitialFundsTransaction(req, res) {

    const { toAccount, amount, idempotencyKey } = req.body;

    if (!toAccount || !amount || !idempotencyKey) {
        return res.status(400).json({ mess: "Missing required fields" });
    }

    const toUserAccount = await accountModel.findById(toAccount);

    if (!toUserAccount) {
        return res.status(400).json({ mess: "Account not found" });
    }

    // ✅ FIXED NAME
    const fromUserAccount = await accountModel.findOne({
        user: req.user._id
    });

    if (!fromUserAccount) {
        return res.status(400).json({ mess: "System account not found" });
    }

    const session = await mongoose.startSession();
    session.startTransaction();

    const transaction = new transactionModel({
        fromAccount: fromUserAccount._id,
        toAccount,
        amount,
        idempotencyKey,
        status: "PENDING"
    });

    await ledgerModel.create([{
        account: fromUserAccount._id,
        amount,
        transaction: transaction._id,
        type: "DEBIT"
    }], { session });

    await ledgerModel.create([{
        account: toAccount,
        amount,
        transaction: transaction._id,
        type: "CREDIT"
    }], { session });

    transaction.status = "COMPLETED";
    await transaction.save({ session });

    await session.commitTransaction();
    session.endSession();

    return res.status(201).json({
        mess: "Initial funds transaction completed successfully",
        transaction: transaction
    });
}


module.exports={CreateTransactionController, CreateInitialFundsTransaction};





