const Profile =require("../models/Profile");
const Course = require("../models/Course");
const courseProgress = require("../models/CourseProgress");
const User =require("../models/User");
const { uploadImageToCloudinary } = require("../utils/imageUploader");
const { convertSecondsToDuration } = require("../utils/sectToDuration");

require("dotenv").config();

exports.updateProfile= async (req,res)=>{
    try {
        //get data
        const {dateOfBirth="",about="",contactNumber,gender}=req.body;
        //get userId
        const id=req.user.id;
        //validation
        if(!contactNumber || !gender || !id){
            return res.status(403).json({
                success:false,
                message:"Please add all the required fields",
            });
        }
        //find profile
        const userDetails =await User.findById(id);
        const profileId =userDetails.additionalDetails;
        const profileDetails=await Profile.findById(profileId)
        //update profile
        profileDetails.contactNumber=contactNumber;
        profileDetails.gender=gender;
        profileDetails.dateOfBirth=dateOfBirth;
        profileDetails.about=about;

        await profileDetails.save();
        //return response

        return res.status(200).json({
            success:true,
            message:" Profile Update Successfully",
            data:profileDetails
        })
    } catch (error) {
        return res.status(500).json({
            success:false,
            message:"Error while updating to the Profile",
            error:error.message

        })
    }
}

//how to shedule delete request
		// TODO: Find More on Job Schedule
		// const job = schedule.scheduleJob("10 * * * * *", function () {
		// 	console.log("The answer to life, the universe, and everything!");
		// });
		// console.log(job);

//delete File

exports.deleteAccount =async (req,res)=>{
     try {
          //data get id 
          const id=req.user.id;
          //validation 
          const userDetails =await User.findById(id);
          if(!userDetails){
            return res.status(403).json({
                success:false,
                message:"User Not found"
            });
          }
          //delete profile (aditioanl details)
          await Profile.findByIdAndDelete({_id:userDetails.additionalDetails});
         //TODO: unerolled user all enrolled courses and cron jobs explore
           
          //delete user 
          await User.findByIdAndDelete({_id:id});
          // return response
          return res.status(200).json({
            success:true,
            message:"User Deleted Successfully"
        });
     } catch (error) {
        return res.status(500).json({
            success:false,
            message:"Failed to delete User "
        });
     }
}

exports.getAllUserDetails =async (req,res)=>{
    try {
        const id= req.user.id;

        if(!id){
            return res.status(403).json({
              success:false,
              message:"Id is Empty "
            });

        }

        const userDetails =await User.findById({_id:id}).populate("additionalDetails").exec();
        console.log(userDetails);
        return res.status(200).json({
            success:true,
            message:"User Details Fetched Successfully ",
            data: userDetails,
          });
         
    
    } catch (error) {
        return res.status(500).json({
            success:false,
            message:"Failed to get data for User "
            
          });
    }
}


//----------- Delete after 3 days codde-------------------

// async function deleteOldDocument() {

//     const 3DaysAgo = ...; // here you can subtract 3 days from now to obtain the value
  
//     // search for documents that are created from 3 days or more, using $lt operator
//     const documentToDelete = await User.find({"created_at" : {$lt : 3DaysAgo }});

//    // delete documents from database
//    .....

//    // recall the function after 1 days, you can change the frequence
//    setTimeOut(async function() {
//        await deleteOldDocument();
//    }), 86400);    
// }

// // call deleteOldDocument to start the loop
// deleteOldDocument();


exports.updateDisplayPicture = async (req, res) => {
    try {
      const displayPicture = req.files.displayPicture
      const userId = req.user.id
      console.log(displayPicture,userId);
      const image = await uploadImageToCloudinary(
        displayPicture,
        process.env.FOLDER_NAME,
        1000,
        1000
      )
      console.log(image)
      const updatedProfile = await User.findByIdAndUpdate(
        { _id: userId },
        { image: image.secure_url },
        { new: true }
      )
      res.status(200).json({
        success: true,
        message: `Image Updated successfully`,
        data: updatedProfile,
      })
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      })
    }
};
  
exports.getEnrolledCourses = async (req, res) => {
	try {
	  const userId = req.user.id
    
	  let userDetails = await User.findById({
		_id: userId,
	  })
		.populate({
		  path: "courses",
		  populate: {
			path: "courseContent",
			populate: {
			  path: "subSection",
			},
		  },
		})
		.exec()
  // console.log('courseProgressCount----------------------------',userDetails)
	  userDetails = userDetails.toObject()
   // console.log('courseProgressCount----------------------------',userDetails.courses[1])
	  var SubsectionLength = 0
	  for (var i = 0; i < userDetails.courses.length; i++) {
		let totalDurationInSeconds = 0
		SubsectionLength = 0
		for (var j = 0; j < userDetails.courses[i].courseContent.length; j++) {
		  totalDurationInSeconds += userDetails.courses[i].courseContent[
			j
		  ].subSection.reduce((acc, curr) => acc + parseInt(curr.timeDuration), 0)
		  userDetails.courses[i].totalDuration = convertSecondsToDuration(
			totalDurationInSeconds
		  )
		  SubsectionLength +=
			userDetails.courses[i].courseContent[j].subSection.length
		}
    //console.log('courseProgressCount----********------------------------',courseProgressCount)
		let courseProgressCount = await courseProgress.findOne({
		  courseID: userDetails.courses[i]._id,
		  userId: userId,
		})
    console.log('courseProgressCount----------------------------',courseProgressCount)

    
		courseProgressCount = courseProgressCount?.completedVideos.length
		if (SubsectionLength === 0) {
		  userDetails.courses[i].progressPercentage = 100
		} else {
		  // To make it up to 2 decimal point
		  const multiplier = Math.pow(10, 2)
		  userDetails.courses[i].progressPercentage =
			Math.round(
			  (courseProgressCount / SubsectionLength) * 100 * multiplier
			) / multiplier
		}
	  }
  
	  if (!userDetails) {
		return res.status(400).json({
		  success: false,
		  message: `Could not find user with id: ${userDetails}`,
		})
	  }
	  return res.status(200).json({
		success: true,
		data: userDetails.courses,
	  })
	} catch (error) {
	  return res.status(500).json({
		success: false,
		message: error.message,
	  })
	}
  }

exports.instructorDashboard = async(req, res) => {
	try{
		const courseDetails = await Course.find({instructor:req.user.id});

		const courseData  = courseDetails.map((course)=> {
			const totalStudentsEnrolled = course.studentsEnrolled.length
			const totalAmountGenerated = totalStudentsEnrolled * course.price

			//create an new object with the additional fields
			const courseDataWithStats = {
				_id: course._id,
				courseName: course.courseName,
				courseDescription: course.courseDescription,
				totalStudentsEnrolled,
				totalAmountGenerated,
			}
			return courseDataWithStats
		})

		res.status(200).json({courses:courseData});

	}
	catch(error) {
		console.error(error);
		res.status(500).json({message:"Internal Server Error"});
	}
}


