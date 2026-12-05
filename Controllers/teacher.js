const User=require("../models/user.js");
const Answer = require("../models/answer.js");
const Doubt = require("../models/doubt.js");

module.exports.renderTeacherDashboard=async(req,res)=>{
    const totalDoubts =
      await Doubt.countDocuments();

      const openDoubts =
      await Doubt.find({
         status: "open"
      })
      .populate("postedBy")
      .populate("answers");

      const unansweredDoubts =
      openDoubts.filter(
         d => d.answers.length === 0
      ).length;

      const urgentUnanswered =
      await Doubt.find({
         priority: "urgent",
         status: "open"
      })
      .populate("postedBy")
      .populate("answers");

      const urgentDoubts =
      urgentUnanswered.length;

      const myAnswers =
      await Answer.countDocuments({
         postedBy: req.user._id
      });

      const acceptedAnswers =
      await Answer.countDocuments({
         postedBy: req.user._id,
         isAccepted: true
      });

      const recentAnswers =
      await Answer.find({
         postedBy: req.user._id
      })
      .populate("doubt")
      .sort({ createdAt: -1 })
      .limit(5);

      res.render("listings/teacher",{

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

module.exports.TeacherDoubts=async(req,res)=>{
    let { filter } = req.query;

    let query = {};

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
