const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const answerSchema = new Schema({
    content: {
        type: String,
        required: true,
    },
    postedBy: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    doubt: {
        type: Schema.Types.ObjectId,
        ref: "Doubt",
        required: true,
    },
    attachments: [
        {
        url: String,          
        filename: String,     
        fileType: String,     
        }
    ],
    isAccepted: {
        type: Boolean,
        default: false,
    },
    upvotes: [
        {
            type: Schema.Types.ObjectId,
            ref: "User",
        }
    ],
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

const Answer = mongoose.model("Answer", answerSchema);
module.exports = Answer;