const User=require("../models/user.js");
const passport=require("passport");
const LocalStrategy=require("passport-local").Strategy;

module.exports.LoginForm=(req,res)=>{
    res.render("users/login.ejs");
};

module.exports.LoginPost=(req,res,next)=>{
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
};

module.exports.SignupForm=(req,res)=>{
     res.render("users/signup.ejs");
};

module.exports.SignupPost=async(req,res)=>{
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
};

module.exports.Logout=(req,res,next)=>{
    req.logout((err)=>{
        if(err){ return next(err);}
        req.flash("success","Logged out successfully!");
        res.redirect("/doubts");
    });
};
