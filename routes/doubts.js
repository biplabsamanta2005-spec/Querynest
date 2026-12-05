
const express = require("express");
const router = express.Router();
const Doubt = require("../models/doubt");
const doubtController = require("../Controllers/doubts.js");

const {
    isLoggedin,
    validateDoubt,
    validateAnswer
} = require("../middleware");

const { upload } = require("../cloudConfig");


// GET /doubts
router.get("/", doubtController.index);

// POST /doubts
router.post(
    "/",
    isLoggedin,
    upload.none(),
    validateDoubt,
    doubtController.createDoubt
);

//NEW DOUBT

router.get("/new", isLoggedin, doubtController.renderNewForm);

//SHOW DOUBT

router.get("/:id", isLoggedin, doubtController.showDoubt);

//ACCEPT DOUBT

router.post("/:id/answers/:answerId/accept", isLoggedin, doubtController.acceptAnswer);

//ANSWER DOUBT

router.post("/:id/answer", isLoggedin,validateAnswer,upload.array("attachments", 5), doubtController.createAnswer);

module.exports = router;
