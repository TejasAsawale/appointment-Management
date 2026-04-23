const mongoose = require('mongoose');

// create new Schema for the Patient
const appointmentSchema = mongoose.Schema({
    patientId: {type: mongoose.Schema.Types.ObjectId, ref:'Patient'},
    doctorId: {type: mongoose.Schema.Types.ObjectId, ref:'Doctor'},
    appointmentDateTime: {type: Date, required:true},
    status: {type: String, enum:["Pending","Accepted","Rejected"], default:"Pending"}
});

// export Appointment Model 
const Appointment = mongoose.model('Appointment',appointmentSchema);
module.exports = Appointment;