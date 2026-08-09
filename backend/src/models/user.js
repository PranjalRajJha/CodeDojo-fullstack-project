const mongoose = require("mongoose");
const { Schema } = mongoose;

//user schema 

const userSchema = new Schema({
    firstName: {
        type:String,
        minLength:3,
        maxLength:20,
        required: true
    },
    lastName: {
        type:String,
        minLength:3,
        maxLength:20
    },
    emailId: {
        type:String,
        required:true,
        unique:true,
        trim:true,
        lowercase:true,
        immutable:true
    },
    age: {
        type:Number,
        min:6,
        max:80
    },
    role: {
        type:String,
        enum:["user","admin"],
        default:"user"
    },
    problemSolved: {
        type:[{
            type:Schema.Types.ObjectId,
            ref:"problem"
        }],
        // unique:true
    },
    password: {
        type:String,
        required:true
    }
}, { timestamps:true })

const User = mongoose.model("user",userSchema);
module.exports = User;

