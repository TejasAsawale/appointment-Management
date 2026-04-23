// require packages and files to access 
const express = require('express');
const patientController = require('../controllers/patientController.js');
const doctorController = require('../controllers/doctorController.js');
const appointmentController = require('../controllers/appointmentController.js');
const authorise = require('../middleware/authorise.js');

// express route
const router = express.Router();

// for Patient API's
router.post('/register', patientController.addPatient);
router.post('/login', patientController.getPatient);
router.get('/getPatientWithAuth',authorise, patientController.getAllPatients);

// for Doctor API's
router.post('/registerDoctor', doctorController.addDoctor);
router.post('/loginDoctor',doctorController.getDoctor);
router.get('/getDoctorWithAuth',authorise, doctorController.getAllDoctors);

// for Appointment API's
router.post('/addAppointment', appointmentController.addAppointment);
router.get('/getAllAppointment',appointmentController.getAllAppointment);
router.get('/getAppointmentByPatient',appointmentController.getAppointmentByPatient);
router.get('/getAppointmentByDoctor',appointmentController.getAppointmentByDoctor);
router.put('/updateAppointmentByDoctor/:id',appointmentController.updateAppointmentByDoctor);
router.delete('/deleteAppointmentByPatient/:id',appointmentController.deleteAppointmentByPatient);


// export router model
module.exports = router;
