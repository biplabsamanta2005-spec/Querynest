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

module.exports.isOwner=async (req,res,next)=>{
    let {id}=req.params;
    let listing=await Listing.findById(id);
    if(!listing.owner.equals(res.locals.currUser._id)){
        req.flash("error","You are not the owner of this listing");
        return res.redirect(`/listings/${id}`);
    }
    next();
}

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

module.exports.isRevAuthor=async (req,res,next)=>{
    let {id,revid}=req.params;
    let review=await Review.findById(revid);
    if(!review.author.equals(res.locals.currUser._id)){
        req.flash("error","You didn't create this review");
        return res.redirect(`/listings/${id}`);
    }
    next();
}