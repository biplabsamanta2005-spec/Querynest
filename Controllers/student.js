const User=require("../models/user.js");
const Doubt = require("../models/doubt.js");

module.exports.showDoubts = async (req, res) => {
    let { mine, sort } = req.query;

    // STEP 1: Find students from the logged-in student's department
    const students = await User.find({
        role: "student",
        department: req.user.department
    }).select("_id");

    const studentIds = students.map(student => student._id);

    // STEP 2: Restrict doubts to those students
    let filter = {
        postedBy: { $in: studentIds }
    };

    // STEP 3: Apply existing filters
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

    // STEP 4: Fetch department-specific doubts
    let doubts = await Doubt.find(filter)
        .populate("postedBy");

    // STEP 5: Apply most-voted sorting
    if (sort === "mostVoted") {
        doubts.sort((a, b) => b.upvotes.length - a.upvotes.length);
    }

    // STEP 6: Render student doubts page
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



 
