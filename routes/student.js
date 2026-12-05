const express = require("express");
const router = express.Router();
const studentcontroller = require("../Controllers/student.js");

const {
    isLoggedin,
    isStudent
} = require("../middleware");

//SHOW DOUBTS  

router.get("/", isLoggedin, studentcontroller.showDoubts);

//STUDENT PROFILE

router.get("/profile", isLoggedin,isStudent, studentcontroller.renderStudentProfile);

 

module.exports = router;