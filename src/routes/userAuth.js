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
// authRouter.get("/profile",getProfile);

module.exports = authRouter;