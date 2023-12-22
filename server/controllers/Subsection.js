const SubSection =require("../models/SubSection");
const Section =require("../models/Section")
const {uploadImageToCloudinary} =require("../utils/imageUploader")

require("dotenv").config();

//create Subsection 


exports.createSubSection =async(req,res)=>{
      try {
             //fetch data from Req Body
             const {sectionId, title ,description}= req.body;
             //extract file/video
             const video =req.files.video;
             //validation
             if(!sectionId || !title || !description || !video){
                return res.status(400).json(
                    
                    {   success:false,
                        message:"Please provide all the required fields",
                    }
                    
                    );
               }
             //upload video to cloudinary
             const uploadDetails = await uploadImageToCloudinary(video,process.env.FOLDER_NAME);
             
             //create a sub-section 
             const subSectionDetails =await SubSection.create({
                title:title,
                timeDuration:`${uploadDetails.duration}`,
                description:description,
                videoUrl:uploadDetails.secure_url,
             })
             console.log(subSectionDetails)
             //update section with this sub section OBjectId
             const updatedSection =await Section.findByIdAndUpdate({_id:sectionId},{
                 $push:{
                  subSection:subSectionDetails._id
                 }
             },{new:true}).populate("subSection")
             //LOg upadted section here ,after adding populate query
             //restore response
             return res.status(200).json({
                success:true,
                message:"Sub Section created sucessfully ",
                data:updatedSection 
            });
      } catch (error) {
        return res.status(500).json({
            success:false,
            message:"Failed to create  Sub Section   ",
            error:error.message 
        });
      }
}

  
  exports.deleteSubSection = async (req, res) => {
    try {
      const { subSectionId, sectionId } = req.body
      await Section.findByIdAndUpdate(
        { _id: sectionId },
        {
          $pull: {
            subSection: subSectionId,
          },
        }
      )
      const subSection = await SubSection.findByIdAndDelete({ _id: subSectionId })
  
      if (!subSection) {
        return res
          .status(404)
          .json({ success: false, message: "SubSection not found" })
      }

      const updatedSection =await Section.findById(sectionId).populate("subSection") 
  
      return res.json({
        success: true,
        data:updatedSection,
        message: "SubSection deleted successfully",
      })
    } catch (error) {
      console.error(error)
      return res.status(500).json({
        success: false,
        message: "An error occurred while deleting the SubSection",
      })
    }
  }


  exports.updateSubSection = async (req, res) => {
    console.log("inside the server updatesection api")
      try {
        const { sectionId,subSectionId,title, description } = req.body
        const subSection = await SubSection.findById(subSectionId)
    
        if (!subSection) {
          return res.status(404).json({
            success: false,
            message: "SubSection not found",
          })
        }
    
        if (title !== undefined) {
          subSection.title = title
        }
    
        if (description !== undefined) {
          subSection.description = description
        }
        if (req.files && req.files.video !== undefined) {
          const video = req.files.video
          const uploadDetails = await uploadImageToCloudinary(
            video,
            process.env.FOLDER_NAME
          )
          console.log("Data",uploadDetails)
    
          subSection.videoUrl = uploadDetails.secure_url
          subSection.timeDuration = `${uploadDetails.duration}`
        }
  
        
        await subSection.save()
        const updatedSection =await Section.findById(sectionId).populate("subSection") 
  
        return res.json({
          success: true,
          data:updatedSection,
          message: "Section updated successfully",
        })
      } catch (error) {
        console.error(error)
        return res.status(500).json({
          success: false,
          message: "An error occurred while updating the section",
        })
      }
    }