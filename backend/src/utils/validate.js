//api level validations of data is done in this file
//notes: here we get our data from (data) no need to import User schema

const validator = require("validator");

const validate = (data) => {

    const mandatoryField = ["firstName","emailId","password"];

    const isAllowed = mandatoryField.every((k)=>Object.keys(data).includes(k));

    if(!isAllowed){
        throw new Error("required fields are missing");
    }
    if(!validator.isEmail(data.emailId)){
        throw new Error("invalid emailid");
    }
    if(!validator.isStrongPassword(data.password , {
    minLength: 8,
    minLowercase: 1,
    minUppercase: 1,
    minNumbers: 1,
    minSymbols: 1
  })){
        throw new Error("choose strong password that consists caps letter,small letter,numbers and special symbols all together");
    }
    if(data.firstName.length < 3){
        throw new Error("name is too short");
    }
    if(data.firstName.length > 20){
        throw new Error("name is too large");
    }

}
module.exports = validate;