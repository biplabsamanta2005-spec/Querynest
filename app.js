if(process.env.NODE_ENV != "production"){
    require('dotenv').config();
}

const express=require('express');
const app=express();
const mongoose=require('mongoose');
const path=require("path");
const methodoverride=require("method-override");
const ejsMate=require("ejs-mate");
 const ExpressError = require('./utils/expressError.js');
const session=require("express-session");
const flash=require("connect-flash");
const passport=require("passport");
const LocalStrategy=require("passport-local").Strategy;
const User=require("./models/user.js");
const Doubt=require("./models/doubt.js");
const Answer = require("./models/answer");
const Department=require("./models/department.js");
const multer=require("multer");
const {storage}=require("./cloudConfig.js");
const upload=multer({storage});

const {isLoggedin,isOwner,isTeacher,validateDoubt,validateAnswer}=require("./middleware.js");
const wrapAsync = require('./utils/wrapAsync');


app.engine("ejs", ejsMate);
app.set("view engine", "ejs");

app.use(express.static("public"));
app.use(express.urlencoded({ extended: true }));

app.use(methodoverride("_method"));

const mongourl='mongodb://127.0.0.1:27017/QueryNest';

async function main() {
  await mongoose.connect(mongourl);
};

main()
  .then(() => { 
    console.log("Connected to DB");
  })
  .catch(err => {
    console.log(err);
  });


const sessionOption={
    secret:process.env.SECRET,
    resave:false,
    saveUninitialized:true,
    cookie:{
        expires:Date.now() + 7*24*60*60*1000, 
        maxAge:7*24*60*60*1000,
        httpOnly:true, 
    }
};

app.use(session(sessionOption));
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy({ usernameField: 'email' },User.authenticate())); 

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

//Middlewear for passing current user to all the templates
app.use((req,res,next)=>{
    res.locals.currUser = req.user;
    next();
});

app.use((req,res,next)=>{
    res.locals.success=req.flash("success");
    res.locals.error=req.flash("error");
    res.locals.currUser=req.user;
    next();
})


app.get("/doubts", async (req, res) => {
    const doubts = await Doubt.find({});
    res.render("listings/doubt.ejs", { doubts });
});
 
app.post("/doubts",isLoggedin,upload.none(),validateDoubt, async (req, res) => {
    let doubt = new Doubt(req.body.doubt);
    doubt.postedBy = res.locals.currUser._id;
    await doubt.save();
    req.flash("success", "Doubt posted successfully!");
    res.redirect("/students");
});

app.get("/doubts/new", async (req, res) => {
    res.render("listings/ask_doubt.ejs");
});

app.get("/doubts/:id", async (req, res) => {

    let { id } = req.params;

    const doubt = await Doubt.findById(id)

        .populate("postedBy")

        .populate({
            path: "answers",

            populate: {
                path: "postedBy"
            }
        });

    if (!doubt) {
        req.flash("error", "Doubt not found!");
        return res.redirect("/doubt");
    }

    res.render("listings/show.ejs", { doubt });

});
app.post("/doubts/:id/answers/:answerId/accept", isLoggedin, async (req, res) => {
    const { id, answerId } = req.params;

    const doubt = await Doubt.findById(id);

    if (!doubt) {
        req.flash("error", "Doubt not found!");
        return res.redirect("/students");
    }

    // only doubt owner can accept
    if (String(doubt.postedBy) !== String(req.user._id)) {
        req.flash("error", "You cannot accept this answer.");
        return res.redirect(`/doubts/${id}`);
    }

    // remove previous accepted answer
    await Answer.updateMany(
        { _id: { $in: doubt.answers } },
        { $set: { isAccepted: false } }
    );

    // mark selected answer as accepted
    await Answer.findByIdAndUpdate(answerId, {
        $set: { isAccepted: true }
    });

    // change doubt badge/status
    doubt.status = "resolved";
    await doubt.save();

    req.flash("success", "Answer accepted and doubt resolved!");
    res.redirect(`/doubts/${id}`);
});

app.get("/students", isLoggedin, async (req, res) => {
    let { mine, sort } = req.query;
    let filter = {};
    if (mine === "true") {
        filter.postedBy = req.user._id;
    }
    if (sort === "open") {
        filter.status = "open";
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
});

app.get("/login",(req,res)=>{
    res.render("users/login.ejs");
});
app.post('/login', async (req, res, next) => {
    const { role } = req.body; 
    passport.authenticate('local', async (err, user, info) => {
        if (err) return next(err);
        if (!user) {
            req.flash('error', info.message || 'Invalid credentials');
            return res.redirect('/login');
        }
        if (user.role !== role) {
            req.flash('error', `Please login as ${user.role}`);
            return res.redirect('/login');
        }
        req.login(user, async(err) => {
            if (err) return next(err);
            req.flash('success', `Welcome back, ${user.name}!`);
            if(user.role === "teacher"){
                return res.redirect("/teacher/dashboard");
            }
             
            res.redirect('/students');
        });
    })(req, res, next);
});

app.get("/signup",(req,res)=>{
    res.render("users/signup.ejs");
});


app.get("/departments/:dept/subjects", async (req, res) => {
    const department = await Department.findOne({
        name: req.params.dept
    });

    if (!department) {
        return res.json([]);
    }

    res.json(department.subjects);
});

app.post('/signup', async (req, res) => {
    try {
        let {
            name,
            email,
            password,
            role,
            department,
            otherDepartment,
            semester,
            subjects
        } = req.body;

        if (department === 'Other' && otherDepartment) {
            department = otherDepartment;
        }

        const userData = { name, email, role, department };

        if (role === 'student' && semester) {
            userData.semester = Number(semester);
        }

        if (role === 'teacher' && subjects) {
            userData.subjects = Array.isArray(subjects) ? subjects : [subjects];
        }

        const newUser = new User(userData);
        const registeredUser = await User.register(newUser, password);
        console.log(registeredUser);
        
        req.login(registeredUser, async (err) => {
            if (err) {
                req.flash("error", err.message);
                return res.redirect("/signup");
            }
            if(registeredUser.role === "teacher"){
                return res.redirect("/teacher/dashboard");
            }
            req.flash("success", `Welcome to QueryNest, ${name}! `);
            res.redirect("/students");
        });

    } catch (e) {
    if (e.name === 'UserExistsError') {
        req.flash("error", "Email already registered! Please login.");
    } else {
        req.flash("error", e.message);
    }
    res.redirect("/signup");
}
});
app.get("/student", async (req, res) => {
    const doubts = await Doubt.find({});
    res.render("listings/student.ejs", { doubts });
});

app.get("/logout",(req,res,next)=>{
    req.logout((err)=>{
        if(err){ return next(err);}
        req.flash("success","Logged out successfully!");
        res.redirect("/doubts");
    });
});


//Teacher Dashboard
app.get(
   "/teacher/dashboard",
   isLoggedin,isTeacher,
   async (req,res)=>{
       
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

   }
);

app.get("/teacher/doubts", isLoggedin, async (req, res) => {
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
});

app.get("/teacher/answered", isLoggedin, async (req, res) => {

    const answers = await Answer.find({
        postedBy: req.user._id
    })
    .populate("doubt")
    .sort({ createdAt: -1 });

    res.render("listings/teacher_answered.ejs", {
        answers
    });
});

app.post(
   "/doubts/:id/answer",isLoggedin,validateAnswer,
   upload.array("attachments", 5),
   async(req, res) => {
      const doubt = await Doubt.findById(req.params.id);

      const answer = new Answer({
         content: req.body.answer.content,
         postedBy: req.user._id,
         doubt: req.params.id,
      });

      // Save uploaded files
      answer.attachments = req.files.map(file => ({
         url: file.path,
         filename: file.filename,
         fileType: file.mimetype,
      }));

      await answer.save();
      doubt.answers.push(answer);

      await doubt.save();
      res.redirect("/doubts/" + req.params.id);
});

// Middleware for error handling
app.use((err,req,res,next)=>{
    let {statusCode=500,message="Something went wrong!"}=err
    // res.status(statusCode).send(message);
    res.status(statusCode).render("error.ejs",{message});
})



app.listen(8080, () => {
    console.log("server is listening to port 8080");
})