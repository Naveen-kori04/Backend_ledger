const UserModel = require("../models/user.model");
const jwt = require("jsonwebtoken")
const tokenBlacklistModel = require("../models/blacklist.model")

/**
 * User Registration Controller
 * POST /api/auth/register
 * Controller for handling user registration
 */

async function UserRegisterController(req, res) {

    const {email,name,password}= req.body

    const isexist = await UserModel.findOne({email})

    if (isexist) {
        return res.status(422).json({mess:"Email already exists"})}
    const User = await UserModel.create({email,name,password})
        
    const token = jwt.sign({userid:User._id}, process.env.JWT_SECRET, {expiresIn:"3d"})
    
    res.cookie("token", token)
    return res.status(201).json({
        User:{ _id: User._id,
            email: User.email,
            name: User.name,},

        token: token

    })
}


/**
 * user login controller
 * POST /api/auth/login
 * Controller for handling user login
 */
async function UserLoginController(req, res) {
    const {email,password}= req.body

    const User = await UserModel.findOne({email}).select("+password")

    if (!User) {
        return res.status(401)
        .json({mess:"Invalid email or password"})}

    const isValidpassword = await User.comparePassword(password)

    if (!isValidpassword) {
        return res.status(401)
        .json({mess:"Invalid email or password"})}


    const token = jwt.sign({userid:User._id}, process.env.JWT_SECRET, {expiresIn:"3d"})
    
    res.cookie("token", token)  

    res.status(200).json({
        User:{ _id: User._id,
            email: User.email,
            name: User.name,},  

        token: token
    })

}

/**
 * user logout controller
 * POST /api/auth/logout
 * Controller for handling user logout
 * Clears the authentication token cookie
*/


async function UserLogoutController(req,res){


    const token = req.cookies.token || req.headers.authorization?.split(" ")[ 1 ]

    if (!token) {
        res.status(400).json({mess:"No token provided"})}

    await tokenBlacklistModel.create({token:token})

    res.clearCookie("token" ,"")

    return res.status(200).json({mess:"Logged out successfully"})
}



module.exports={UserRegisterController
    ,UserLoginController,UserLogoutController}