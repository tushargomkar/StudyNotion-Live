const express =require("express");
const router = express.Router();


const {sendOTP,signUp,login,changePassword}=require("../controllers/Auth")
const {createCategory,showAllCategory,categoryPageDetails}=require("../controllers/Category")
const {createCourse,showAllCourses,getCourseDetails}=require("../controllers/Course")
const {updateProfile,deleteAccount,getAllUserDetails}=require("../controllers/Profile")
const {createRating,getAverageRating,getAllRating}=require("../controllers/RatingAndReview")
const {resetPasswordToken,resetPassword}=require("../controllers/ResetPassword")
const {createSection,updateSection,deleteSection}=require("../controllers/Section")
const {createSubSection,updatedSubsection,}=require("../controllers/Subsection")