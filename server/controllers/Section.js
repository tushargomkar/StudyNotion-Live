const Section =require("../models/Section");
const Course =require("../models/Course")
const SubSection = require("../models/SubSection");

exports.createSection =async(req,res)=>{
    try {
        //data fetch
        const {sectionName ,courseId}=req.body;

        //data Validation
        if(!sectionName || !courseId){
            return res.status(400).json({
                success:false,
                message:"All field are required",
            });
        }
        //create section
        const newSection =await Section.create({sectionName});
        //update course with section ObjectId
        const updatedCourseDetails =await Course.findByIdAndUpdate(courseId,{
            $push:{
                courseContent:newSection._id,
            },           
        
        },
        {new:true}, //puri ki puri document aaj jaye gi (latest data)
        ).populate({
            path:"courseContent",
            populate:{
                path:"subSection",
            }
        })
        .exec();
        //how to pupolute both section  and subsection
        //return response

        return  res.status(200).json({
            success:true,
            message:'Section created successfully',
            updatedCourseDetails,
        });
    } catch (error) {
        console.log(error)
        return  res.status(500).json({
            success:false,
            message:'Failed to create Section,please try again ',
            error:error.message,
            
        });
    }
}



// exports.updateSection =async (req,res)=>{
//          try {
             
//              //data input
//              const {sectionName ,sectionId}=req.body;
//              //data validation 
//              if(!sectionName || !sectionId){
//                 return res.status(400).json({
//                     success:false,
//                     message:"All field are required",
//                 });
//             }

//             // update data
//             const section =await Section.findByIdAndUpdate(sectionId ,{sectionName},{new:true}) 
//              //return res
//              return  res.status(200).json({
//                 success:true,
//                 message:'Section updated successfully',
//                 section,
//             });
          

//          } catch (error) {
//             console.log(error)
//             return  res.status(500).json({
//                 success:false,
//                 message:'Unable to update Section,please try again ',
//                 error:error.message,
                
//             });
//          }
// }


// exports.deleteSection =async (req,res)=>{
//            try {
//                //get Id --assuming that we are sending ID in Params
//                //const {SectionId} =req.body;
//                const {sectionId,courseId}=req.body;
//                //validate 
//                if(!sectionId){
//                 return res.status(400).json({
//                     success:false,
//                     message:"ID is empty",
//                 });
//             }
//                //findId and delete
//                await Section.findByIdAndDelete(sectionId);
//                //TODO: Do we need to delete the entry from the course schema?? 
//                if (courseId) {
//                 const course = await Course.findById(courseId);
//                 console.log(course)
//                 if (course) {
//                   course.sections = course.sections.filter(
//                     (section) => section.toString() !== sectionId.toString()
//                   );
//                   await course.save();
//                 }
//               }
//                // return res 
//                return  res.status(200).json({
//                 success:true,
//                 message:'Section is Deleted successfully',
            
//             });
               
//            } catch (error) {
//               console.log(error)
//                 return  res.status(500).json({
//                    success:false,
//                    message:'Unable to update Section,please try again ',
//                    error:error.message,
                
//                });
//            }
//  }

// UPDATE a section
exports.updateSection = async (req, res) => {
	try {
		const { sectionName, sectionId,courseId } = req.body;
		const section = await Section.findByIdAndUpdate(
			sectionId,
			{ sectionName },
			{ new: true }
		);

		const course = await Course.findById(courseId)
		.populate({
			path:"courseContent",
			populate:{
				path:"subSection",
			},
		})
		.exec();

		res.status(200).json({
			success: true,
			message: section,
			data:course,
		});
	} catch (error) {
		console.error("Error updating section:", error);
		res.status(500).json({
			success: false,
			message: "Internal server error",
		});
	}
};

exports.deleteSection = async (req, res) => {
	try {

		const { sectionId, courseId }  = req.body;
		await Course.findByIdAndUpdate(courseId, {
			$pull: {
				courseContent: sectionId,
			}
		})
		const section = await Section.findById(sectionId);
		console.log(sectionId, courseId);
		if(!section) {
			return res.status(404).json({
				success:false,
				message:"Section not Found",
			})
		}

		//delete sub section
		await SubSection.deleteMany({_id: {$in: section.subSection}});

		await Section.findByIdAndDelete(sectionId);

		//find the updated course and return 
		const course = await Course.findById(courseId).populate({
			path:"courseContent",
			populate: {
				path: "subSection"
			}
		})
		.exec();

		res.status(200).json({
			success:true,
			message:"Section deleted",
			data:course
		});
	} catch (error) {
		console.error("Error deleting section:", error);
		res.status(500).json({
			success: false,
			message: "Internal server error",
		});
	}
};   