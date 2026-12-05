const express = require("express");
const router = express.Router();
const userController = require("../Controllers/user.js");

const {
    isLoggedin,
    validateDoubt
} = require("../middleware");

//LOGIN PAGE RENDER

router.get("/login", userController.LoginForm);

//LOGIN POST

router.post("/login", userController.LoginPost);

//SIGNUP PAGE RENDER

router.get("/signup", userController.SignupForm);

//SIGNUP POST

router.post("/signup", userController.SignupPost);

//LOGOUT

router.get("/logout", userController.Logout);



module.exports = router;