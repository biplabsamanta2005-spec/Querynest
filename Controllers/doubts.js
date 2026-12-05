
const Doubt = require("../models/doubt");
const Answer = require("../models/answer");



module.exports.index = async (req, res) => {
    const doubts = await Doubt.find({});

    res.render("listings/doubt.ejs", { doubts });
};

module.exports.createDoubt = async (req, res) => {
    let doubtData = req.body.doubt;
    
    if (doubtData.subject === "Other") {
        doubtData.subject = doubtData.otherSubject;
    }

    delete doubtData.otherSubject;
    let doubt = new Doubt(doubtData);
    doubt.postedBy = res.locals.currUser._id;

    await doubt.save();

    req.flash("success", "Doubt posted successfully!");

    res.redirect("/students");
};

module.exports.renderNewForm = (req, res) => {
    res.render("listings/ask_doubt.ejs");
};

module.exports.showDoubt = async (req, res) => {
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
};

module.exports.acceptAnswer = async (req, res) => {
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
};

module.exports.createAnswer = async (req, res) => {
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

      if (doubt.status !== "resolved") {
        doubt.status = "answered";
        }
        
      await doubt.save();
      res.redirect("/doubts/" + req.params.id);

};