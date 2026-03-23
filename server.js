const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files serve
app.use(express.static(path.join(__dirname)));
app.use("/uploads", express.static("uploads"));

// MongoDB Connect
mongoose.connect("mongodb+srv://amritaraj:amrita%40123@cluster0.6llqrt3.mongodb.net/disasterDB")
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log(err));

const multer = require("multer")

const storage = multer.diskStorage({
destination: function(req, file, cb){
cb(null, "uploads/")
},
filename: function(req, file, cb){
cb(null, Date.now() + "-" + file.originalname)
}
})

const upload = multer({ storage: storage })

let posts = []

// ================= USER SCHEMA =================
const UserSchema = new mongoose.Schema({
    name: String,
    email: String,
    password: String,
    university: String,
    year: String,
    address: String
});

const User = mongoose.model("users", UserSchema);
// ================= ASSIGNMENT SCHEMA =================
const AssignmentSchema = new mongoose.Schema({
    title: String,
    subject: String,
    description: String,
    deadline: String
});
const Assignment = mongoose.model("assignments", AssignmentSchema)



// ================= HELP SCHEMA =================
const HelpSchema = new mongoose.Schema({
    name: String,
    email: String,
    problem: String,
    date: {
        type: Date,
        default: Date.now
    }
});
const HelpRequest = mongoose.model("helpRequests", HelpSchema)



// ================= HELP ROUTE =================
app.post("/help-request", async (req, res) => {
    try {
        const { name, email, problem } = req.body;

        const newRequest = new HelpRequest({
            name,
            email,
            problem
        });

        await newRequest.save();

        res.send("Help Request Submitted Successfully");

    } catch (error) {
        res.send("Error submitting request");
    }
});
// GET ALL HELP REQUESTS (Admin Page)
app.get("/help-data", async (req, res) => {
    const data = await HelpRequest.find();
    res.json(data);
});





// ================= SIGNUP ROUTE =================
app.post("/signup", async (req, res) => {
    try {
        const { name, email, password, university, year, address } = req.body;

        const newUser = new User({
            name,
            email,
            password,
            university,
            year,
            address
        });

        await newUser.save();
        res.send("Signup Successful");

    } catch (error) {
        res.send("Error in Signup");
    }
});
// ================= ADD ASSIGNMENT ROUTE =================
app.post("/add-assignment", async (req, res) => {
    try {
        const { title, subject, description, deadline } = req.body;

        const newAssignment = new Assignment({
            title,
            subject,
            description,
            deadline
        });

        await newAssignment.save();

        res.send("Assignment Added Successfully");

    } catch (error) {
        res.send("Error Adding Assignment");
    }
});


// ================= LOGIN ROUTE =================


    app.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            return res.send("User not found");
        }

        if (user.password !== password) {
            return res.send("Incorrect password");
        }

        // Redirect to dashboard with name
        res.redirect(`/dashboard.html?name=${user.name}`);

    } catch (error) {
        res.send("Login Error");
    }
});

// Get All Assignments
app.get("/assignments", async (req, res) => {
    try{
        const assignments = await Assignment.find();
        res.json(assignments);
    } catch (error){
        res.send("Error fetching assignments");
    }
    
    
});

// Default Route (Start Page)
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "login.html"));
});

app.post("/upload", upload.single("file"), (req,res)=>{
console.log(req.body)

const post = {
email: req.body.email,
title: req.body.title,
description: req.body.description,
type: req.body.type,
file: req.file ? req.file.filename : null,
status: "pending"
}

posts.push(post)

res.redirect("/community.html")

})
app.get("/posts",(req,res)=>{

res.json(posts)
})


// ================= START SERVER =================
app.listen(5000, () => {
    console.log("Server running on port 5000");
});
app.get("/approve/:id", (req,res)=>{

const id = req.params.id

if(posts[id]){
posts[id].status="approved"
}

res.send("Post Approved")

})





