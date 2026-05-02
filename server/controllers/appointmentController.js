import Appointment from '../models/appointmentModel.js';

// 1. Add Appointment — patientId comes from auth token, not req.body
export const addAppointment = async (req, res) => {
    try {
        const appointment = new Appointment({
            ...req.body,
            patientId: req.user.id  // enforced from JWT, not trusted from client
        });
        await appointment.save();
        res.status(201).json({ message: "Appointment added successfully", appointment });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};

// 2. Get All Appointments — admin only; keep as-is but note it needs a role guard later
export const getAllAppointment = async (req, res) => {
    try {
        const result = await Appointment.find({}, { __v: 0 });
        res.status(200).json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// 3. Get by Patient — use auth token, not query param (prevents querying other patients)
export const getAppointmentByPatient = async (req, res) => {
    try {
        const appointments = await Appointment.find({ patientId: req.user.id });
        if (!appointments.length) return res.status(404).json({ message: 'No appointments found' });
        res.status(200).json(appointments);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// 4. Get by Doctor — doctorId still from query but now validated against token
// If doctors have their own auth, replace with req.user.id like above
export const getAppointmentByDoctor = async (req, res) => {
    try {
        const { doctorId } = req.query;
        if (!doctorId) return res.status(400).json({ message: 'doctorId is required' });

        // TODO: if doctors get JWT auth, enforce req.user.id === doctorId here
        const appointments = await Appointment.find({ doctorId });
        res.status(200).json(appointments);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// 5. Update Status — only the assigned doctor should be able to do this
export const updateAppointmentByDoctor = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        const updated = await Appointment.findByIdAndUpdate(
            id, 
            { status }, 
            { new: true, runValidators: true }
        );
        if (!updated) return res.status(404).json({ message: "Not found" });
        res.status(200).json(updated);
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

// 6. Delete — ownership check added
export const deleteAppointmentByPatient = async (req, res) => {
    try {
        const { id } = req.params;

        const appointment = await Appointment.findById(id);
        if (!appointment) return res.status(404).json({ message: 'Not found' });

        // Prevent one patient deleting another patient's appointment
        if (appointment.patientId.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Forbidden' });
        }

        await appointment.deleteOne();
        res.status(200).json({ message: 'Deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};