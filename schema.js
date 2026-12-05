const Joi=require("joi");

module.exports.DoubtSchema = Joi.object({
    doubt: Joi.object({
        title: Joi.string().min(5).max(200).required(),
        description: Joi.string().min(10).required(),
        subject: Joi.string().required(),
        otherSubject: Joi.string().when("subject", {
            is: "Other",
            then: Joi.string().trim().min(2).required(),
            otherwise: Joi.string().allow("").optional()
        }),
        semester: Joi.number().min(1).max(8),  
        priority: Joi.string().valid('normal', 'urgent').default('normal'),

    }).required()
});
module.exports.AnswerSchema=Joi.object({
    answer:Joi.object({
        content:Joi.string().required(),
    }).required()
});