const Patient = require("../models/patientModel");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

// Register a new patient
async function addPatient(req, res) {
    const {name, mobile_no, DOB, address, blood_Group, gender, email, password}= req.body;
    console.log(req.body, "Patient Details");
    console.log(email);
    try {
    const patientExists = await Patient.findOne({ email: email });

    if (patientExists) {
      // console.log(patientExists,"Patient Exists");
    res.status(200).send({ message: "Patient already Exists" });
    }
    const newPatient = new Patient(req.body);
    console.log(newPatient);
    result = await newPatient.save();
    console.log(result);
    res.status(201).send({ message: "Login Successful", result });
} catch (error) {
    res.status(400).send({ error: "Not shown Please Register" });
}
}

// Login an Existing Patient
async function getPatient(req, res) {
    try {
    const { email, password } = req.body;
    console.log(password);

    const patient = await Patient.findOne({ email });
    if (!patient) {
        return res.status(400).send({ message: "Invalid Login Credentials" });
    }

    // Compare the provided password with the stored hashed password
    const isPasswordValid = await bcrypt.compare(password, patient.password);
    if (!isPasswordValid) {
        return res.status(400).send({ message: "Invalid Login Credentials" });
    }

    // Generate JWT
    const token = jwt.sign({ _id: patient._id }, "tejas", { expiresIn: "1d" });

    // Response with the token and user data
    const result = {
        message: "Login Successful",
        success: true,
        token: token,
        id: patient._id,
        patient_name: patient.patient_name,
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

// function to get all patients
async function getAllPatients (req,res) {
    console.log("....");
    try {
        result = await Patient.find({},{__v:0});
        console.log(result);
        res.status(200).send(result);
    } catch (error) {
        res.status(500).send(error);
    }
}

module.exports = {
    addPatient,
    getPatient,
    getAllPatients
};
