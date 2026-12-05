const mongoose=require('mongoose');
const Schema=mongoose.Schema;
const Answer=require("./answer.js");
const User= require("./user.js");

const doubtSchema=new Schema({
    title:{
        type:String,
        required:true,
    },
    description:String,
    subject:{
        type:String, 
        required:true,
        
    },
    assignedTeacher: {
        type: Schema.Types.ObjectId,
        ref: "User",
        default: null
    },
    postedBy:{
        type: Schema.Types.ObjectId,      
        ref: "User",                      
        required: true,
    },
    answers:[
        {
            type: Schema.Types.ObjectId,  
            ref: "Answer",              
        }
    ],
    status: {
        type: String,
        enum: ["open", "resolved", "answered"],     
        default: "open",
    },
    views: {
        type: Number,                    
        default: 0,
    },
    upvotes: [
        {
            type: Schema.Types.ObjectId,
            ref: "User",
        }
    ],
    semester: {
        type: Number,                    
    },
    priority: {
        type: String,
        enum: ["normal", "urgent"],      
        default: "normal",
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

doubtSchema.post("findOneAndDelete", async (doubt) => {
    if (doubt) {
        await Answer.deleteMany({ _id: { $in: doubt.answers } });
    }
});

const Doubt=mongoose.model("Doubt",doubtSchema);
module.exports=Doubt;