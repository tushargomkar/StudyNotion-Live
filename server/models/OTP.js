const mongoose =require("mongoose")
const mailSender=require("../utils/mailSender")
const emailTemplate = require("../mail/templates/emailVerificationTemplate");

const otpSchema =mongoose.Schema({

    email:{
        type:String,
        required:true,
    },
    otp:{
        type:String,
        required:true,
    },
    createdAt:{
        type:Date,
        default:Date.now(),
        exprires:5*60,
    }
});

//a function to send emails
 async function sendVerificationEmail(email ,otp){
    // Create a transporter to send emails

	// Define the email options

	// Send the email
    try {
        const  mailResponse =await mailSender(email, 'Verification Email ',emailTemplate(otp))
        console.log("Email sent Successfully",mailResponse);
    } catch (error) {
        console.log('Error oocured whlie sending Mail',error);
        throw error;
    }
 }

 otpSchema.pre("save",async function(next){
	console.log("New document saved to database");

	// Only send an email when a new document is created	
		await sendVerificationEmail(this.email, this.otp);
	
	next();
 });

 const OTP = mongoose.model("OTP", otpSchema);
module.exports = OTP;