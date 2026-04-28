// // require packages and files to access 
// const express = require('express');
// const patientController = require('../controllers/patientController.js');
// const doctorController = require('../controllers/doctorController.js');
// const appointmentController = require('../controllers/appointmentController.js');
// const authorise = require('../middleware/authorise.js');

// // express route
// const router = express.Router();

// // for Patient API's
// router.post('/register', patientController.addPatient);
// router.post('/login', patientController.getPatient);
// router.get('/getPatientWithAuth',authorise, patientController.getAllPatients);

// // for Doctor API's
// router.post('/registerDoctor', doctorController.addDoctor);
// router.post('/loginDoctor',doctorController.getDoctor);
// router.get('/getDoctorWithAuth',authorise, doctorController.getAllDoctors);

// // for Appointment API's
// router.post('/addAppointment', appointmentController.addAppointment);
// router.get('/getAllAppointment',appointmentController.getAllAppointment);
// router.get('/getAppointmentByPatient',appointmentController.getAppointmentByPatient);
// router.get('/getAppointmentByDoctor',appointmentController.getAppointmentByDoctor);
// router.put('/updateAppointmentByDoctor/:id',appointmentController.updateAppointmentByDoctor);
// router.delete('/deleteAppointmentByPatient/:id',appointmentController.deleteAppointmentByPatient);


// // export router model
// module.exports = router;

import express from 'express';
// Import Controllers
import * as authController from '../controllers/authController.js';
import * as patientController from '../controllers/patientController.js';
import * as doctorController from '../controllers/doctorController.js';
import * as appointmentController from '../controllers/appointmentController.js';

// Import Middleware
import authorise from '../middleware/authorise.js';
import { authLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

// --- AUTHENTICATION ROUTES ---
router.post('/login', authLimiter, authController.login);
router.post('/logout', authorise, authController.logout);
router.post('/forgot-password', authLimiter, authController.forgotPassword);

// NEW: Endpoint to get a new Access Token using the Refresh Cookie
router.post('/refresh-token', authController.refreshToken);

// --- PATIENT ROUTES ---
router.post('/register', patientController.addPatient);
router.get('/patient/profile', authorise, patientController.getPatientProfile);
// Added 'authorise' here so only admins/staff can see all patients
router.get('/patients', authorise, patientController.getAllPatients);

// --- DOCTOR ROUTES ---
router.post('/doctor/register', doctorController.addDoctor);
// Ensure doctors also use the authController if you decide to merge their login logic
router.post('/doctor/login', authLimiter, doctorController.getDoctor); 
router.get('/doctors', authorise, doctorController.getAllDoctors);

// --- APPOINTMENT ROUTES ---
router.post('/appointments', authorise, appointmentController.addAppointment);
router.get('/appointments', authorise, appointmentController.getAllAppointment);
router.get('/appointments/patient', authorise, appointmentController.getAppointmentByPatient);
router.get('/appointments/doctor', authorise, appointmentController.getAppointmentByDoctor);

// Specific Appointment Actions
router.put('/appointments/:id', authorise, appointmentController.updateAppointmentByDoctor);
router.delete('/appointments/:id', authorise, appointmentController.deleteAppointmentByPatient);

export default router;