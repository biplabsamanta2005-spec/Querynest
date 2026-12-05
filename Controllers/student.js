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


module.exports.renderStudentProfile = async (req, res) => {
    const student = await User.findById(req.user._id);

    if (!student) {
        req.flash("error", "Student profile not found!");
        return res.redirect("/students");
    }

    const [totalDoubts, resolvedDoubts, answerStats] = await Promise.all([
        // Total doubts posted by this student
        Doubt.countDocuments({
            postedBy: req.user._id
        }),

        // Doubts marked as resolved
        Doubt.countDocuments({
            postedBy: req.user._id,
            status: "resolved"
        }),

        // Total answers received on this student's doubts
        Doubt.aggregate([
            {
                $match: {
                    postedBy: req.user._id
                }
            },
            {
                $project: {
                    answerCount: {
                        $size: { $ifNull: ["$answers", []] }
                    }
                }
            },
            {
                $group: {
                    _id: null,
                    totalAnswers: { $sum: "$answerCount" }
                }
            }
        ])
    ]);

    const totalAnswers = answerStats.length > 0
        ? answerStats[0].totalAnswers
        : 0;

    res.render("listings/student_profile.ejs", {
        student,
        totalDoubts,
        resolvedDoubts,
        totalAnswers
    });
};



 
