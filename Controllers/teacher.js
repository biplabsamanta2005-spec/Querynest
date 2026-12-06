const User=require("../models/user.js");
const Answer = require("../models/answer.js");
const Doubt = require("../models/doubt.js");


module.exports.renderTeacherDashboard = async (req, res) => {

    // STEP 1: Find students belonging to teacher's department
    const students = await User.find({
        role: "student",
        department: req.user.department
    }).select("_id");

    const studentIds = students.map(student => student._id);

    // STEP 2: Create department-specific doubt query
    const departmentQuery = {
        postedBy: { $in: studentIds }
    };

    // STEP 3: Total doubts from teacher's department
    const totalDoubts = await Doubt.countDocuments(
        departmentQuery
    );

    // STEP 4: Open doubts from teacher's department
    const openDoubts = await Doubt.find({
        ...departmentQuery,
        status: "open"
    })
    .populate("postedBy")
    .populate("answers");

    // Count unanswered doubts
    const unansweredDoubts = openDoubts.filter(
        d => d.answers.length === 0
    ).length;

    // STEP 5: Urgent doubts from teacher's department
    const urgentUnanswered = await Doubt.find({
        ...departmentQuery,
        priority: "urgent",
        status: "open"
    })
    .populate("postedBy")
    .populate("answers");

    const urgentDoubts = urgentUnanswered.length;

    // STEP 6: Find doubts belonging to this department
    const departmentDoubtIds = await Doubt.find(
        departmentQuery
    ).distinct("_id");

    // STEP 7: Teacher's answers on department doubts
    const myAnswers = await Answer.countDocuments({
        postedBy: req.user._id,
        doubt: { $in: departmentDoubtIds }
    });

    const acceptedAnswers = await Answer.countDocuments({
        postedBy: req.user._id,
        doubt: { $in: departmentDoubtIds },
        isAccepted: true
    });

    // STEP 8: Recent answers on department doubts
    const recentAnswers = await Answer.find({
        postedBy: req.user._id,
        doubt: { $in: departmentDoubtIds }
    })
    .populate("doubt")
    .sort({ createdAt: -1 })
    .limit(5);

    // STEP 9: Render dashboard
    res.render("listings/teacher", {

        totalDoubts,
        openDoubts,
        unansweredDoubts,
        urgentUnanswered,
        urgentDoubts,
        myAnswers,
        acceptedAnswers,
        recentAnswers

    });

};


module.exports.TeacherDoubts = async (req, res) => {

    let { filter } = req.query;

    let query = {};

    // STEP 1: Find students from teacher's department
    const students = await User.find({
        role: "student",
        department: req.user.department
    }).select("_id");

    const studentIds = students.map(student => student._id);

    // STEP 2: Restrict doubts to teacher's department
    query.postedBy = { $in: studentIds };


    // STEP 3: Apply existing filters

    if (filter === "open") {
        query.status = "open";
    }

    if (filter === "urgent") {
        query.priority = "urgent";
        query.status = "open";
    }

    if (filter === "myAnswers") {

        const myAnswers = await Answer.find({
            postedBy: req.user._id
        });

        const doubtIds = myAnswers.map(ans => ans.doubt);

        query._id = { $in: doubtIds };
    }


    // STEP 4: Fetch filtered doubts
    const doubts = await Doubt.find(query)
        .populate("postedBy")
        .populate("answers")
        .sort({ createdAt: -1 });


    res.render("listings/teacher_doubt.ejs", {
        doubts,
        filter
    });

};


module.exports.TeacherAnswers=async(req,res)=>{
    const answers = await Answer.find({
        postedBy: req.user._id
    })
    .populate("doubt")
    .sort({ createdAt: -1 });

    res.render("listings/teacher_answered.ejs", {
        answers
    });
};


module.exports.TeacherStudents = async (req, res) => {

    // Find students belonging to the teacher's department
    const students = await User.find({
        role: "student",
        department: req.user.department
    }).sort({ name: 1 });

    // Get all student IDs
    const studentIds = students.map(student => student._id);

    // Count doubts posted by each student
    const doubtCounts = await Doubt.aggregate([
        {
            $match: {
                postedBy: { $in: studentIds }
            }
        },
        {
            $group: {
                _id: "$postedBy",
                totalDoubts: { $sum: 1 }
            }
        }
    ]);

    // Create a map of student ID and doubt count
    const doubtCountMap = {};

    doubtCounts.forEach(item => {
        doubtCountMap[item._id.toString()] = item.totalDoubts;
    });

    // Attach total doubt count to each student
    const studentsWithDoubtCount = students.map(student => ({
        ...student.toObject(),
        totalDoubts: doubtCountMap[student._id.toString()] || 0
    }));

    // Render student directory
    res.render("listings/teacher_students.ejs", {
        students: studentsWithDoubtCount
    });

};


module.exports.renderTeacherProfile = async (req, res) => {

    // Get teacher information
    const teacher = await User.findById(req.user._id);

    if (!teacher) {
        req.flash("error", "Teacher profile not found!");
        return res.redirect("/teacher");
    }

    // Get teacher's answer statistics
    const [totalAnswers, acceptedAnswers] = await Promise.all([

        Answer.countDocuments({
            postedBy: req.user._id
        }),

        Answer.countDocuments({
            postedBy: req.user._id,
            isAccepted: true
        })

    ]);

    res.render("listings/teacher_profile.ejs", {
        teacher,
        totalAnswers,
        acceptedAnswers
    });

};
