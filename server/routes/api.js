import express from 'express';
import { login, logout, forgotPassword, refreshToken } from '../controllers/authController.js';
import { addPatient, getPatientProfile, getAllPatients } from '../controllers/patientController.js';
import { addDoctor, getDoctor, getAllDoctors } from '../controllers/doctorController.js';
import { addAppointment, getAllAppointment, getAppointmentByPatient, getAppointmentByDoctor, updateAppointmentByDoctor, deleteAppointmentByPatient } from '../controllers/appointmentController.js';

import authorise from '../middleware/authorise.js';
import { authLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.post('/login', authLimiter, login);
router.post('/logout', authorise, logout);
router.post('/forgot-password', authLimiter, forgotPassword);
router.post('/refresh-token', refreshToken);

router.post('/register', addPatient);
router.get('/patient/profile', authorise, getPatientProfile);
router.get('/patients', authorise, getAllPatients);

router.post('/doctor/register', addDoctor);
router.post('/doctor/login', authLimiter, getDoctor);
router.get('/doctors', authorise, getAllDoctors);

router.post('/appointments', authorise, addAppointment);
router.get('/appointments', authorise, getAllAppointment);
router.get('/appointments/patient', authorise, getAppointmentByPatient);
router.get('/appointments/doctor', authorise, getAppointmentByDoctor);
router.put('/appointments/:id', authorise, updateAppointmentByDoctor);
router.delete('/appointments/:id', authorise, deleteAppointmentByPatient);

export default router;