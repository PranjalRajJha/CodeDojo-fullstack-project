const jwt = require("jsonwebtoken");
const User = require("../models/user");
const redisClient = require("../config/redis");

const adminMiddleware = async (req, res, next) => {
    try {
        console.log("ADMIN COOKIES:", req.cookies);

        const { token } = req.cookies;

        if (!token) {
            throw new Error("invalid token");
        }

        const payload = await jwt.verify(token,process.env.JWT_SECRET_KEY);

        const {_id} = payload;
        if(!_id){
            throw new Error("invalid token");
        }

        const result = await User.findById(_id);
        if(result.role !== "admin"){
            return res.status(403).send("Admin access required");
        }
        if(!result){
            throw new Error("user doesnot exists");
        }
        //check redis blocklist
        const isBlocked = await redisClient.exists(`token:${token}`);
        if(isBlocked){
            throw new Error("access to this token denied");
        }
        req.result = result;
        next();
    }catch (err) {
    console.error(err);
    res.status(500).send(err.message);
    }
}

module.exports = adminMiddleware;