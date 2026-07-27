const mongoose=require('mongoose');
const Doubt=require("../models/doubt.js");
const User = require("../models/user.js"); 
const initData=require("./raw_doubt.js");

main().catch(err => console.log(err));
async function main() {
  await mongoose.connect('mongodb://127.0.0.1:27017/QueryNest');
}
 
const initDB = async () => {
  await Doubt.deleteMany({});

  const users = await User.find({ role: "student" });

  if (users.length === 0) {
    console.log("No users found!");
    return;
  }

  const formattedData = initData.data.map((obj) => {
    const randomUser = users[Math.floor(Math.random() * users.length)];

    return {
      ...obj,
      postedBy: randomUser._id, 
    };
  });

  await Doubt.insertMany(formattedData);

}

initDB();