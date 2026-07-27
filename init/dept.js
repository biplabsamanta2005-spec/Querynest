const mongoose = require("mongoose");
const Department = require("../models/department");
const initData = require("./raw_dept.js");

main().catch(err => console.log(err));

async function main() {
    await mongoose.connect(
        "mongodb://127.0.0.1:27017/QueryNest"
    );
}

const initDB = async () => {

    await Department.deleteMany({});

    await Department.insertMany(initData.data);

    console.log("Department data inserted!");
};

initDB();