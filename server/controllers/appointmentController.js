const Appointment = require('../models/appointmentModel');

// const { get } = require('../routes/api');

// Register a new patient
async function addAppointment(req, res) {
    try{
        const appointment = new Appointment(req.body);
        await appointment.save();
        res.status(201).send({message:"Appointment added successfully",appointment});
    } catch(err) {
        res.status(400).send(err);
    }
}

// get All Appointments
const getAllAppointment = async (req,res) => {
    console.log("Get All Appointments");
    try {
        result = await Appointment.find({},{__v:0});
        console.log(result);
        res.status(200).send(result);
    } catch (error) {
        res.status(500).send(error);
    }
}

const getAppointmentByPatient = async (req, res) => {
    try {
        const patientId = req.query.patientId; 
        const appointments = await Appointment.find({ patientId: patientId });

    if (!appointments) {
        return res.status(404).json({ message: 'No appointments found for this patient' });
    }

      return res.status(200).json(appointments); // Ensure a return to prevent further code execution
    } catch (error) {
    // Ensure a return to prevent further code execution
    return res.status(500).json({ message: 'Server error', error: error.message });
}
};

const getAppointmentByDoctor = async (req, res) => {
    try {
        const doctorId = req.query.doctorId; 
        const appointments = await Appointment.find({ doctorId: doctorId });

    if (!appointments) {
        return res.status(404).json({ message: 'No appointments found for this patient' });
    }
    // Ensure a return to prevent further code execution
    return res.status(200).json(appointments); 
        } catch (error) {
    // Ensure a return to prevent further code execution
    return res.status(500).json({ message: 'Server error', error: error.message }); 
    }
};

// update the Appointment status by Doctor
const updateAppointmentByDoctor = async (req,res) => {
    console.log("req.params for update status", req.params);
    console.log("req.body for update status", req.body);
    try {
        const { id } = req.params.id;
        const { status } = req.body;

        if (!["Pending","Accepted","Rejected"].includes(status)) {
            return res.status(400).send({message:"Invalid status"});
        }

        const updatedAppointment = await Appointment.findByIdAndUpdate(
            id,
            { status },
            { new: true }
        );
        if (!updatedAppointment) {
            return res.status(404).send({message:"Appointment not found..."});
        }
        res.status(200).send(updatedAppointment);
    } catch (error) {
        res.status(500).send({message: "Internal server error"});
        // }
    }
};

async function deleteAppointmentByPatient(req,res) {
    // console.log("Deleted Appointment Successfully By Patient...");
    try {
        const patientId = req.params.id; 
        const deletedAppointment = await Appointment.findByIdAndDelete(patientId);
        if (!deletedAppointment) {
            return res.status(404).json({message:'Appointment not found for deletion'});
        }

        return res.status(200).json({message:'Appointment deleted Successfully'});
    } catch (error) {
        console.error("Error deleting appointment",error);
        return res.status(500).json({message: 'Server error', error: error.message});
    }
}

module.exports = {
    addAppointment,
    getAllAppointment,
    getAppointmentByPatient,
    getAppointmentByDoctor,
    deleteAppointmentByPatient,
    updateAppointmentByDoctor
}