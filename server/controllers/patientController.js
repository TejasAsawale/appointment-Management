import Patient from '../models/patientModel.js';

// Register new patient — no tokens here, user registers then logs in separately
export const addPatient = async (req, res) => {
    try {
        const { email } = req.body;

        const exists = await Patient.findOne({ email });
        if (exists) return res.status(400).json({ message: "Patient already exists" });

        const patient = new Patient(req.body);
        await patient.save();

        const { password: _, ...patientData } = patient.toObject();
        res.status(201).json({ message: "Patient registered successfully", patient: patientData });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// Get logged-in patient profile — token already verified by authorise middleware
export const getPatientProfile = async (req, res) => {
    try {
        const patient = await Patient.findById(req.user.id, { password: 0, __v: 0 });
        if (!patient) return res.status(404).json({ message: "Patient not found" });
        res.status(200).json(patient);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Get all patients — admin only, add role guard later
export const getAllPatients = async (req, res) => {
    try {
        const patients = await Patient.find({}, { password: 0, __v: 0 });
        res.status(200).json(patients);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};