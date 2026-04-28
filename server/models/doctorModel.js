import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const doctorSchema = new mongoose.Schema({
    name: { type: String, required: true },
    mobile_no: { type: String, required: true }, // Changed to String for consistency
    address: { type: String, required: true },
    specialist: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    
    // Requirement: Magic Link / Reset Logic for Doctors
    resetToken: { type: String, default: null },
    resetTokenExpiry: { type: Date, default: null }
}, { timestamps: true });

doctorSchema.pre('save', async function(next) {
    if (!this.isModified('password')) return next();
    try {
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (error) {
        next(error);
    }
});

doctorSchema.methods.comparePassword = async function(password) {
    return await bcrypt.compare(password, this.password);
};

const Doctor = mongoose.model('Doctor', doctorSchema);
export default Doctor;