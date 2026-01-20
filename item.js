const mongoose = require("mongoose");

const ItemSchema = new mongoose.Schema({
  type: String,        // lost or found

  ownerName: String,
  ownerPhone: String,

  name: String,
  color: String,
  place: String,
  date: String,
  time: String,
  desc: String,

  image: String,       // base64 image (if you send like that)
  imagePath: String    // file path (if using multer)
});

module.exports = mongoose.model("Item", ItemSchema);
