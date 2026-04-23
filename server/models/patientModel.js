const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// create new Schema for the Patient
const patientSchema = mongoose.Schema({
    name:{type:String, required:true},
    mobile_no:{type:Number, required:true},
    DOB:{type:Date},
    address:{type:String, required:true},
    blood_Group:{type:String},
    gender:{type:String, required:true, enum:["male","female","other"]},
    email:{type:String, required:true, unique:true},
    password:{type:String, required:true}
});

// hash password before saving the patient
patientSchema.pre('save', async function(next){
    const patient = this;
    if (patient.isModified('password')) {
        try {
            patient.password = await bcrypt.hash(patient.password, 8);
        } catch (error) {
            return next(error);
        }
    }
    next();
})

patientSchema.methods.comparePassword = async function (password) {
    return await bcrypt.compare(password, this.password);
};

// export Patient Module
const Patient = mongoose.model('Patient',patientSchema);
module.exports = Patient;