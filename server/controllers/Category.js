const Category =require("../models/Category");
const Course =require("../models/Course")
//create Tag ka handler function
function getRandomInt(max) {
    return Math.floor(Math.random() * max)
  } 

exports.createCategory =async (req,res)=>{
    try {
        //fetch data
        const {name ,description}=req.body;
        //validation
        if(!name || !description){
            return res.status(403).json({
                success:false,
                message:"Name or Description is Empty"
            })
        }
       //create entry in db
          const categoryDetails =await Category.create({
            name:name,
            description:description,
          })
          console.log(categoryDetails);
        return res.status(200).json({
            success:true,
            message:"Category created successfully",
        })

    } catch (error) {
        return res.status(500).json({
            success:false,
            message:error.message,
        })
    }
}

//getAllcategory function 
exports.showAllCategories =async(req,res)=>{
    try {
        const categoryAll =await Category.find({},{name:true, description:true});
        return res.status(200).json({
            success:true,
            message:'All the Category where return succesfully',
            data:categoryAll
        })
    } catch (error) {
        return res.status(500).json({
            success:false,
            message:error.message,
        })
    }
}


//categoryPageDetails

// exports.categoryPageDetails =async (req,res)=>{
//     try {
//         //get courseId 
//         const categoryId =req.body;

//         //get course for specified catergoryId
//         const selectedcategory =await Category.findById(categoryId)
//                                               .populate("courses")
//                                               .exec();
//         //validation
//         if(!selectedcategory){
//             return res.status(404).json({
//                 success:false,
//                 message:"Data not Found"
//             })
//         }
//         //get courses for diifferent categories
//         const diifferentCategories =await Category.find({
//                                     _id:{$ne : categoryId},
//         })
//         .populate("courses")
//         .exec();

//         //get top selling courses HW
//         const topSellingCourses =await Course.aggregate([
//              {
//                  $group:{
//                     _id:'$courseName',
//                     totalStudent:{$sum:'$studentEnrolled'}
//                  }
//              },
//              {
//                 $sort:{
//                     totalStudent:-1
//                 }
//              },{$limit:5}
//         ]).exec();
//         if(!topSellingCourses){
//             return res.status(404).json({
//                 success:false,
//                 message:"Course Not found",
//             })
//         }

//         //return response 
//         return res.status(200).json({
//             success:true,
//             data:{
//                 selectedcategory,
//                 diifferentCategories,
//                 topSellingCourses
//             },
//         })
//     } catch (error) {
//         return res.status(500).json({
//             success:false,
//             message:error.message,
//         })
//     }
// }


exports.categoryPageDetails = async (req, res) => {
  
  try {
      const { categoryId } = req.body
      console.log("PRINTING CATEGORY ID: ", categoryId);
      // Get courses for the specified category
      const selectedCategory = await Category.findById(categoryId)
        .populate({
          path: "courses",
          match: { status: "Published" },
          populate: "ratingAndReviews",
        })
        .exec()
  
      // console.log("SELECTED COURSE", selectedCategory)
      // Handle the case when the category is not found
      if (!selectedCategory) {
        console.log("Category not found.")
        return res
          .status(404)
          .json({ success: false, message: "Category not found" })
      }
      // Handle the case when there are no courses
      if (selectedCategory.courses.length === 0) {
        console.log("No courses found for the selected category.")
        return res.status(404).json({
          success: false,
          message: "No courses found for the selected category.",
        })
      }
  
      // Get courses for other categories
      const categoriesExceptSelected = await Category.find({
        _id: { $ne: categoryId },
      })
      let differentCategory = await Category.findOne(
        categoriesExceptSelected[getRandomInt(categoriesExceptSelected.length)]
          ._id
      )
        .populate({
          path: "courses",
          match: { status: "Published" },
        })
        .exec()
        //console.log("Different COURSE", differentCategory)
      // Get top-selling courses across all categories
      const allCategories = await Category.find()
        .populate({
          path: "courses",
          match: { status: "Published" },
          populate: {
            path: "instructor",
        },
        })
        .exec()
      const allCourses = allCategories.flatMap((category) => category.courses)
      const mostSellingCourses = allCourses
        .sort((a, b) => b.sold - a.sold)
        .slice(0, 10)
       // console.log("mostSellingCourses COURSE", mostSellingCourses)
      res.status(200).json({
        success: true,
        data: {
          selectedCategory,
          differentCategory,
          mostSellingCourses,
        },
      })
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Internal server error",
        error: error.message,
      })
    }
  }

