const Doctor = require("../models/doctorModel");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

// Register a new doctor
async function addDoctor(req, res) {
    const {name, mobile_no, address, specialist, email}= req.body;
    console.log(req.body, "Doctor Details");
    console.log(email);
    try {
    const doctorExists = await Doctor.findOne({ email: email });

    if (doctorExists) {
      // console.log(doctorExists,"doctor Exists");
    res.status(200).send({ message: "Doctor already Exists" });
    }
    const newDoctor = new Doctor(req.body);
    console.log(newDoctor);
    result = await newDoctor.save();
    console.log(result);
    res.status(201).send({ message: "Login Successful", result });
} catch (error) {
    res.status(400).send({ error: "Not shown Please Register" });
}
}

// Login an Existing Doctor
async function getDoctor(req, res) {
    try {
    const { email, password } = req.body;
    console.log(password);

    const doctor = await Doctor.findOne({ email });
    if (!doctor) {
        return res.status(400).send({ message: "Invalid Login Credentials" });
    }

    // Compare the provided password with the stored hashed password
    const isPasswordValid = await bcrypt.compare(password, doctor.password);
    if (!isPasswordValid) {
        return res.status(400).send({ message: "Invalid Login Credentials" });
    }

    // Generate JWT
    const token = jwt.sign({ _id: doctor._id }, "tejas", { expiresIn: "1d" });

    // Response with the token and user data
    const result = {
        message: "Login Successful",
        success: true,
        token: token,
        id: doctor._id,
        doctor_name: doctor.doctor_name,
    };

    return res.status(200).send(result);
    } catch (error) {
    console.log("Error Occurred:", error);
    return res
    .status(500)
    .send({
        Message: "Internal Server Error...",
        error: "this cannot be solved",
    });
}
}

// function to get all doctors
async function getAllDoctors (req,res) {
    console.log("....");
    try {
        result = await Doctor.find({},{__v:0});
        console.log(result);
        res.status(200).send(result);
    } catch (error) {
        res.status(500).send(error);
    }
}

module.exports = {
    addDoctor,
    getDoctor,
    getAllDoctors
};
