//these functions are used in userAuth Router apis (models/user)
//validators are stored in utils->validator.js

const User = require("../models/user");
const validate = require("../utils/validate");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const redisClient = require("../config/redis");
const Submission = require("../models/submission");
const cookieOptions = require("../utils/cookieOptions");

const register = async (req,res) => {
    try{
        validate(req.body); //api level validatation (utils/validator.js)
        const { firstName , emailId , password } = req.body;
        req.body.password = await bcrypt.hash(password,10);
        req.body.role = "user";

        const user = await User.create(req.body); //it already checks if emailid is available thus no need to call db for verification
        const reply = {
            firstName: user.firstName,
            emailId: user.emailId,
            _id: user._id,
            role: user.role
        }
        const token = jwt.sign( {_id:user._id , emailId: emailId , role:"user"} , process.env.JWT_SECRET_KEY , {expiresIn: 60*60} );
        res.cookie("token", token, cookieOptions);
        res.status(201).json({
            user:reply,
            message:"User Logged in successfully"
        });
    }catch(err){
        console.log("error iss:"+err.message);
        if(err.code === 11000){ // unique emailId
            return res.status(409).send("An account with this email already exists. Please log in.");
        }
        res.status(400).send("error is:"+err.message);
    }
}

const login = async (req,res) => {
    try{
        const { emailId , password } = req.body;
        if(!emailId){
            throw new Error("invalid emailId or password")
        }
        if(!password){
            throw new Error("invalid emailId or password")
        }
        const user = await User.findOne({emailId}); //calls db to find user with given emailid in req.body
        if(!user){
        throw new Error("Invalid emailId or password");
        }
        const passMatchCheck = await bcrypt.compare(password,user.password);
        if(!passMatchCheck){
        throw new Error("Invalid emailId or password");
        }
        const reply = {
            firstName: user.firstName,
            emailId: user.emailId,
            _id: user._id,
            role: user.role
        }
        const token = jwt.sign( {_id:user._id , emailId, role:user.role} , process.env.JWT_SECRET_KEY , {expiresIn: 60*60} );
        res.cookie("token", token, cookieOptions);
        res.status(201).json({
            user:reply,
            message:"User Logged in successfully"
        });       
    }catch(err){
        res.status(401).send("error occured:"+err.message);
    }
}

const logout = async (req,res) => {
    try{
        // Validate the JWT. If it's valid, add it to the Redis blocklist
        // until its expiration time. This prevents a logged-out token from
        // being reused if someone attempts to access protected routes.
        // clear the cookie afterwards
        const {token} = req.cookies;
        const payload = jwt.decode(token);
        if (redisClient.isReady && payload?.exp) {
            await redisClient.set(`token:${token}` ,"blocklist");
            await redisClient.expireAt(`token:${token}`,payload.exp);
        }
        res.clearCookie("token", { ...cookieOptions, maxAge: undefined });
        res.send("Logged Out Successfully");
        
    }catch(err){
        res.status(401).send("error is:"+err.message);
    }
}

const adminRegister = async (req,res) => {
    try{
        validate(req.body); //api level validatation (utils/validator.js)
        const { firstName , emailId , password } = req.body;
        req.body.password = await bcrypt.hash(password,10);
        req.body.role = "admin";

        const user = await User.create(req.body); //it already checks if emailid is available thus no need to call db for verification
        const token = jwt.sign( {_id:user._id , emailId: emailId , role: "admin"} , process.env.JWT_SECRET_KEY , {expiresIn: 60*60} );
        // NOTE: don't overwrite the logged-in admin's own cookie with the new admin's token
        res.status(201).send("admin registered successfully");

    }catch(err){
        res.status(400).send("error is:"+err.message);
    }
}
const deleteUser = async (req,res) => {
    try{
        //delete user ka account and their submissions 
        const userId = req.result._id;
        await User.findByIdAndDelete(userId);
        await Submission.deleteMany({userId});
        res.status(200).send("user deleted successfully");
    }catch(err){
        console.log(err);
        res.status(500).send("some error occurred: "+ err);
    }
}

module.exports = { register , login , logout , adminRegister , deleteUser };