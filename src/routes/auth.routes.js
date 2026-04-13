const express = require('express');
const {UserRegisterController,UserLoginController,UserLogoutController} = require("../controllers/auth.controller")

const router = express.Router();

/**
 * post /api/auth/register
 */
router.post("/register", UserRegisterController)

/**
 * post api/auth/login
 */
router.post("/login", UserLoginController)

/**
 * post /api/auth/logout
 */
router.post("/logout", UserLogoutController)

module.exports=router;
