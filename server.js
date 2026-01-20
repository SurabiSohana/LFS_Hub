const mongoose = require("mongoose");
const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");

const app = express();
app.use(cors());
app.use(express.json());
app.use("/uploads", express.static("uploads"));


mongoose.connect("mongodb+srv://23d41a05m5_db_user:gAHHJZwQqIz58AxD@lfshub.ejzy14z.mongodb.net/?appName=LFSHub")
.then(()=>console.log("DB connected"))
.catch(err=>console.log("DB error", err));

const Item = require("./item");
const User = require("./user");

const multer = require("multer");
const path = require("path");
const fs = require("fs");

if(!fs.existsSync("uploads")){
  fs.mkdirSync("uploads");
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads"),
  filename: (req, file, cb) =>
    cb(null, Date.now() + "-" + file.originalname)
});

const upload = multer({ storage });

/* ---------- MATCH FUNCTION ---------- */
function match(a, b) {
  let score = 0;
  if (a.name === b.name) score += 30;
  if (a.color === b.color) score += 20;
  if (a.place === b.place) score += 20;
  if (a.imagePath && b.imagePath) score += 10;
  return score;
}

/* ---------- SEND MATCH MESSAGE ---------- */
function sendMatchMessage(lostItem, foundItem) {
  console.log("------ MATCH MESSAGE ------");

  console.log(
    `To Lost Owner (${lostItem.ownerName}): 
Your item "${lostItem.name}" was found by ${foundItem.ownerName}.
Contact: ${foundItem.ownerPhone}`
  );

  console.log(
    `To Found Owner (${foundItem.ownerName}): 
The item you found "${foundItem.name}" belongs to ${lostItem.ownerName}.
Contact: ${lostItem.ownerPhone}`
  );

  console.log("---------------------------");
}


/* ---------- TEST ---------- */
app.get("/", (req,res)=>{
  res.send("Backend running");
});

/* ---------- LOST / FOUND ---------- */
app.post("/add", upload.single("image"), async (req,res)=>{
  try{
    let data = req.body;

    if(req.file){
      data.imagePath = req.file.path;
    }

    const newItem = await Item.create(data);

    const oppositeType = data.type === "lost" ? "found" : "lost";
    const others = await Item.find({ type: oppositeType });

    others.forEach(o => {
  const score = match(data, o);
  if (score >= 60) {
    console.log("MATCH FOUND! Score:", score);

    if(data.type === "lost"){
      sendMatchMessage(data, o);   // new is lost, old is found
    } else {
      sendMatchMessage(o, data);   // old is lost, new is found
    }
  }
});


    res.send("Saved");
  }catch(err){
    console.log("DB Error:", err);
    res.status(500).send("Error saving");
  }
});


/* ---------- SIGNUP ---------- */
app.post("/signup", async (req,res)=>{
  const { name, phone, email, location, password } = req.body;
  if(!name || !email || !password) return res.status(400).send("All fields required");

  const exist = await User.findOne({ email });
  if(exist) return res.status(400).send("User already exists");

  const hashed = await bcrypt.hash(password, 10);

  await User.create({
    name,
    phone,
    email,
    location,
    password: hashed
  });

  res.send("Signup successful");
});

/* ---------- LOGIN ---------- */
app.post("/login", async (req,res)=>{
  const { email, password } = req.body;

  const user = await User.findOne({ email });
  if(!user) return res.status(400).send("User not found");

  const ok = await bcrypt.compare(password, user.password);
  if(!ok) return res.status(400).send("Wrong password");

  res.send("Login successful");
});

app.listen(3000, ()=>{
  console.log("Server started on port 3000");
});
