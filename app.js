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
const Department=require("./models/department.js");





const doubtRouter=require("./routes/doubts.js");
const studentRouter=require("./routes/student.js");
const teacherRouter=require("./routes/teacher.js");
const userRouter=require("./routes/user.js");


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

app.use("/doubts",doubtRouter);
app.use("/students",studentRouter);
app.use("/teacher",teacherRouter);
app.use("/",userRouter);

app.get("/departments/:dept/subjects", async (req, res) => {
    const department = await Department.findOne({
        name: req.params.dept
    });

    if (!department) {
        return res.json([]);
    }

    res.json(department.subjects);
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