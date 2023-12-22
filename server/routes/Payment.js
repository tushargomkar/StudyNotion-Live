// Import the required modules
const express =require("express");
const router = express.Router();

// Import the Controllers

//payment controller Import

const {capturePayment,
    verifyPayment,
    sendPaymentSuccessEmail
}=require("../controllers/Payments")

//middleWare import from utils
const { auth, isInstructor, isStudent, isAdmin } = require("../middlewares/auth")


router.post("/capturePayment",auth ,isStudent,capturePayment)
router.post("/verifyPayment" ,auth,isStudent,verifyPayment)
router.post("/sendPaymentSuccessEmail", auth, isStudent, sendPaymentSuccessEmail);

module.exports = router