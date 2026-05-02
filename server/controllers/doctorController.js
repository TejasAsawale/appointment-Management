import Doctor from "../models/doctorModel.js";
import bcrypt from "bcryptjs";

// Register — hash password explicitly if model doesn't do it via pre-save hook
export const addDoctor = async (req, res) => {
    const { email, password } = req.body;
    try {
        const doctorExists = await Doctor.findOne({ email });
        if (doctorExists) {
            return res.status(400).json({ message: "Doctor already exists" });
        }

        // Only hash here if your doctorModel does NOT have a bcrypt pre-save hook
        // If it does, remove this and let the model handle it
        const hashedPassword = await bcrypt.hash(password, 12);
        const newDoctor = new Doctor({ ...req.body, password: hashedPassword });
        const result = await newDoctor.save();

        const { password: _, ...doctorData } = result.toObject();
        res.status(201).json({ message: "Doctor registered successfully", result: doctorData });
    } catch (error) {
        res.status(400).json({ error: "Registration failed" });
    }
};

// Login — strip password from response
export const getDoctor = async (req, res) => {
    try {
        const { email, password } = req.body;
        const doctor = await Doctor.findOne({ email });

        if (!doctor || !(await bcrypt.compare(password, doctor.password))) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        // Destructure out the password before sending
        const { password: _, ...doctorData } = doctor.toObject();
        res.status(200).json({ message: "Success", doctor: doctorData });
    } catch (error) {
        res.status(500).json({ message: "Internal server error" });
    }
};

export const getAllDoctors = async (req, res) => {
    try {
        const result = await Doctor.find({}, { __v: 0, password: 0 });
        res.status(200).json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};