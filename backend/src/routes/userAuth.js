const express = require("express");
const authRouter = express.Router();
const { register , login , logout , adminRegister , deleteUser } = require("../controllers/userAuthentication");
const userMiddleware = require("../middleware/userMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

// Api endpoints for authentication of user in this file
// functions are kept in controllers -> userAuthentication.js
// Register , Login , Logout , GetProfile 
// userMiddleware used for token verification then passed to /logout

authRouter.post("/register",register);
authRouter.post("/login",login);
authRouter.post("/logout", userMiddleware ,logout);
authRouter.post("/admin/register", adminMiddleware ,adminRegister);
authRouter.delete("/delete",userMiddleware, deleteUser)
authRouter.get("/checkUser",userMiddleware ,(req,res)=>{
    try{
        const reply = {
        firstName:req.result.firstName,
        emailId:req.result.emailId,
        _id:req.result._id,
        role: req.result.role
    }
    res.status(200).json({
        user:reply,
        message:"Valid User"
    })
    }catch(err){
        res.status(400).send(err);
    }
});

module.exports = authRouter;