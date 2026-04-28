import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const patientSchema = new mongoose.Schema({
    name: { type: String, required: true },
    mobile_no: { type: String, required: true }, // Changed to String for formatting
    DOB: { type: Date },
    address: { type: String, required: true },
    blood_Group: { type: String },
    gender: { type: String, required: true, enum: ["male", "female", "other"] },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    
    // NEW: Fields for Magic Link / Password Reset Logic
    resetToken: { type: String, default: null },
    resetTokenExpiry: { type: Date, default: null }
    
}, { timestamps: true }); // Adds createdAt and updatedAt automatically

// Hash password before saving
patientSchema.pre('save', async function(next) {
    if (!this.isModified('password')) return next();
    
    try {
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (error) {
        next(error);
    }
});

// Compare password method
patientSchema.methods.comparePassword = async function(candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
};

const Patient = mongoose.model('Patient', patientSchema);
export default Patient;