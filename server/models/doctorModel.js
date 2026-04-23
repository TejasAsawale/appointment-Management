const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// create new Schema for the doctor
const doctorSchema = mongoose.Schema({
    name:{type:String, required:true},
    mobile_no:{type:Number, required:true},
    address:{type:String, required:true},
    specialist:{type:String, required:true},
    email:{type:String, required:true, unique:true},
    password:{type:String, required:true}
});

// hash password before saving the doctor
doctorSchema.pre('save', async function(next){
    const doctor = this;
    if (doctor.isModified('password')) {
        try {
            doctor.password = await bcrypt.hash(doctor.password, 8);
        } catch (error) {
            return next(error);
        }
    }
    next();
})

doctorSchema.methods.comparePassword = async function (password) {
    return await bcrypt.compare(password, this.password);
};

// export Doctor Model
const Doctor = mongoose.model('Doctor',doctorSchema);
module.exports = Doctor;