const express = require("express");
const router = express.Router();
const studentcontroller = require("../Controllers/student.js");

const {
    isLoggedin,
} = require("../middleware");

//SHOW DOUBTS  

router.get("/", isLoggedin, studentcontroller.showDoubts);



 

module.exports = router;