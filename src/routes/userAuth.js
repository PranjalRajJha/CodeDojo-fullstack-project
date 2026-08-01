const express = require("express");
const authRouter = express.Router();

// Api endpoints for authentication of user in this file
// functions are kept in controllers -> userAuthentication.js
// Register , Login , Logout , GetProfile 

authRouter.post("/register",register);
authRouter.post("/login",login);
authRouter.post("/logout",logout);
authRouter.get("/profile",getProfile);