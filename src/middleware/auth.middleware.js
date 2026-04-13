const userModel = require("../models/user.model")
const jwt = require("jsonwebtoken")


async function authMiddleware(req, res, next) {

    const token = req.cookies.token || req.headers.authorization?.split(" ")[ 1 ]
    if (!token) {
        return res.status(401).json({ message: "Unauthorized access" })}
    
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET)

        const user = await userModel.findById(decoded.userid)
         if (!user) {
            return res.status(401).json({ message: "User not found" });
        }


        req.user = user
        next()
    }
    catch (error) {
        return res.status(401).json({ message: "Invalid token" })}
    }


async function authSystemUserMiddleware(req, res, next) {
      const token = req.cookies.token || req.headers.authorization?.split(" ")[ 1 ]
    if (!token) {
        return res.status(401).json({ message: "Unauthorized access" })}
    
    try{
        const decoded = jwt.verify(token, process.env.JWT_SECRET)

        const user = await userModel.findById(decoded.userid).select("+systemUser")
        if (!user.systemUser) {
            return res.status(403)
            .json({ message: "Forbidden access" })}

        req.user = user

        return next()

    } 
    catch (error) {
        return res.status(401)
        .json({ message: "Invalid token" })}


}




module.exports={authMiddleware, authSystemUserMiddleware}