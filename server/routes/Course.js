// Import the required modules
const express =require("express");
const router = express.Router();


// Import the Controllers

// Course Controllers Import

const {createCourse,
    showAllCourses,
    getCourseDetails,
    getFullCourseDetails,
    editCourse,
    getInstructorCourses,
    deleteCourse
}=require("../controllers/Course")


// Categories Controllers Import
const {createCategory,
    showAllCategories,
    categoryPageDetails
}=require("../controllers/Category")


// Sections Controllers Import
const {createSection,
    updateSection,
    deleteSection
}=require("../controllers/Section")

// Sub-Sections Controllers Import
const {createSubSection,
    updateSubSection,
    deleteSubSection
}=require("../controllers/Subsection")


// Rating Controllers Import

const {createRating,
    getAverageRating,
    getAllRatingReview
}=require("../controllers/RatingAndReview")

const {updateCourseProgress}= require("../controllers/courseProgress")
// Importing Middlewares
const { auth, isInstructor, isStudent, isAdmin } = require("../middlewares/auth");
const { getAllUserDetails } = require("../controllers/Profile");

//contact form api 
// const { contactUsController } = require("../controllers/ContactUs")

// router.post("/contact", contactUsController)
//
// ********************************************************************************************************
//                                      Course routes
// ********************************************************************************************************


//Courses can only be created by Instructor

router.post("/createCourse",auth,isInstructor,createCourse)
//Add a section in the course
router.post("/addSection",auth,isInstructor,createSection)

//update the section 

router.post("/updatesection",auth,isInstructor,updateSection)

//delete a section 
router.post("/deleteSection",auth,isInstructor,deleteSection)

//create a subSection in a Section

router.post("/addSubSection",auth,isInstructor,createSubSection)
//update a subSection in a Section
router.post("/updatesubSection",auth,isInstructor,updateSubSection)

//delete a subsection in Section
router.post("/deletesubSection",auth,isInstructor,deleteSubSection)

//get all Registered Courses 

router.get("/getAllCourses",showAllCourses)

//get Details of a specific Courses
router.post("/getCourseDetails",getCourseDetails)

// Get Details for a Specific Courses
router.post("/getFullCourseDetails", auth, getFullCourseDetails)
// Edit Course routes
router.post("/editCourse", auth, isInstructor, editCourse)
// Get all Courses Under a Specific Instructor
router.get("/getInstructorCourses", auth, isInstructor, getInstructorCourses)
// Delete a Course
router.delete("/deleteCourse", deleteCourse)
//update course details 
router.post("/updateCourseProgress",auth,isStudent,updateCourseProgress)

// ********************************************************************************************************
//                                      Category routes (Only by Admin)
// ********************************************************************************************************
// Category can Only be Created by Admin
// TODO: Put IsAdmin Middleware here

//create a Category
router.post("/createCategory",auth,isAdmin,createCategory)
router.get("/showAllCategories",showAllCategories)
router.post("/getCategoryPageDetails", categoryPageDetails)


// ********************************************************************************************************
//                                      Rating and Review
// ********************************************************************************************************
router.post("/createRating", auth, isStudent,createRating)
router.get("/getAverageRating",getAverageRating)
router.get("/getReviews",  getAllRatingReview)

module.exports = router