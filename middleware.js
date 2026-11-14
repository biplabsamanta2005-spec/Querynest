const User=require("./models/user.js");
 const ExpressError = require('./utils/expressError.js');
const {DoubtSchema,AnswerSchema}=require("./schema.js");
const Answer=require("./models/answer.js");

module.exports.isLoggedin=(req,res,next)=>{
    if(!req.isAuthenticated()){
        req.session.redirectUrl=req.originalUrl;
        req.flash("error","You must be logged in to Ask Doubts");
        return res.redirect("/login");
    }
    next();
}

module.exports.saveRedirectUrl=(req,res,next)=>{
    if(req.session.redirectUrl){
        res.locals.redirectUrl=req.session.redirectUrl;
    }
    next();
}

module.exports.isTeacher = (req, res, next) => {
    if (!req.isAuthenticated()) {
        return res.redirect("/login");
    }

    if (req.user.role !== "teacher") {
        return res.status(403).send("Only teachers are allowed.");
    }

    next();
};

module.exports.isStudent = (req, res, next) => {
    if (!req.isAuthenticated()) {
        return res.redirect("/login");
    }

    if (req.user.role !== "student") {
        return res.status(403).send("Only Students are allowed.");
    }

    next();
};

module.exports.validateDoubt=(req,res,next)=>{
    let {error}=DoubtSchema.validate(req.body);

    if(error){ 
        let errMsg=error.details.map((el)=>el.message).join(",");
        throw new ExpressError(400,errMsg);
    }
    else next();
}

module.exports.validateAnswer=(req,res,next)=>{
    let {error}=AnswerSchema.validate(req.body);

    if(error){ 
        let errMsg=error.details.map((el)=>el.message).join(",");
        throw new ExpressError(400,errMsg);


    }
    else next();
}

