const express = require("express");
const router = express.Router();
const teacherController = require("../Controllers/teacher.js");

const {
    isLoggedin,
    validateDoubt,
    isTeacher
} = require("../middleware");

//TEACHER DASHBOARD

router.get("/dashboard", isLoggedin,isTeacher, teacherController.renderTeacherDashboard);

//TEACHER DOUBT

router.get("/doubts", isLoggedin,isTeacher, teacherController.TeacherDoubts);

//TEACHER ANSWERS

router.get("/answered", isLoggedin,isTeacher, teacherController.TeacherAnswers);

module.exports = router;