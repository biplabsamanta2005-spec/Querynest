const User=require("../models/user.js");
const Doubt = require("../models/doubt.js");

module.exports.showDoubts=async(req,res)=>{
    let { mine, sort } = req.query;
    let filter = {};
    if (mine === "true") {
        filter.postedBy = req.user._id;
    }
    if (sort === "open") {
        filter.status = "open";
    }
    if (sort === "answered") {
        filter.status = "answered";
    }
    if (sort === "resolved") {
        filter.status = "resolved";
    }
    let doubts = await Doubt.find(filter).populate("postedBy")
    if (sort === "mostVoted") {
        doubts.sort((a, b) => b.upvotes.length - a.upvotes.length);
    }
    res.render("listings/student.ejs", {
        doubts,
        mine,
        sort
    });
};





 
