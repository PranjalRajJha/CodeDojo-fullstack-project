//these functions are used in userAuth Router apis (models/user)
//validators are stored in utils->validator.js

const User = require("../models/user");
const validate = require("../utils/validate");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const register = async (req,res) => {
    try{
        validate(req.body); //api level validatation (utils/validator.js)
        const { emailId , password } = req.body;
        req.body.password = await bcrypt.hash(password,10);

        const user = await User.create(req.body); //it already checks if emailid is available thus no need to call db for verification
        const token = jwt.sign( {_id:user._id , emailId: emailId} , process.env.JWT_SECRET_KEY , {expiresIn: 60*60} );
        res.cookie("token",token,{maxAge: 60*60*1000});
        res.status(201).send("user registered successfully");
    }catch(err){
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
        const token = jwt.sign( {_id:user._id , emailId} , process.env.JWT_SECRET_KEY , {expiresIn: 60*60} );
        res.cookie("token",token,{maxAge: 60*60*1000});
        res.status(200).send("user logged in successfully");       
    }catch(err){
        res.status(401).send("error occured:"+err.message);
    }
}

const logout = async (req,res) => {
    try{

    }catch(err){
        res.status(400).send("error is:"+err.message);
    }
}