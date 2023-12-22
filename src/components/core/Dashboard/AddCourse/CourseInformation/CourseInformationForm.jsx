import React, { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form';
import {  useDispatch,useSelector } from 'react-redux';
import {addCourseDetails, editCourseDetails, fetchCourseCategories} from '../../../../../services/operations/courseDetailsAPI'
import RequirementField from './RequirementField';
import IconBtn from '../../../../common/Iconbtn'
import { HiOutlineCurrencyRupee } from "react-icons/hi"
import { setCourse, setStep } from "../../../../../slices/courseSlice"
import { toast } from 'react-hot-toast';
import { COURSE_STATUS } from "../../../../../utils/constants"
import ChipInput from './ChipInput';
import Upload from '../Upload'
import { MdNavigateNext } from "react-icons/md"
const CourseInformationForm = () => {
  const {
    register,
    handleSubmit,
    setValue,
    getValues,        
    formState: { errors },
  }=useForm();

  const dispatch =useDispatch();
  const {course,editCourse}=useSelector((state)=>state.course);
  const [loading,setLoading]=useState(false);
  const [courseCategories,setCourseCategories]=useState([[]]);
  const { token } = useSelector((state) => state.auth)
 
  useEffect(()=> {
    const getCategories = async() => {
        setLoading(true);
        const categories = await fetchCourseCategories();

        console.log(categories)

      
        if(categories?.length > 0) {
            setCourseCategories(categories);
        }
        setLoading(false);
    }

    if(editCourse) {
        setValue("courseTitle", course.courseName);
        setValue("courseShortDesc", course.courseDescription);
        setValue("coursePrice", course.price);
        setValue("courseTags", course.tag);
        setValue("courseBenefits", course.whatYouWillLearn);
        setValue("courseCategory", course.category);
        setValue("courseRequirements", course.instructions);
        setValue("courseImage", course.thumbnail);
    }

    getCategories();   
    // eslint-disable-next-line react-hooks/exhaustive-deps
},[])
  

 const isFormUpdated= ()=>{
  const currentValues =getValues();
  if(

    currentValues.courseTitle !== course.courseName ||
    currentValues.courseShortDesc !== course.courseDescription ||
    currentValues.coursePrice !== course.price ||
    currentValues.courseTags.toString() !== course.tag.toString() ||
    currentValues.courseBenefits !== course.whatYouWillLearn ||
    currentValues.courseCategory._id !== course.category._id ||
    currentValues.courseRequirements.toString() !==
    course.instructions.toString() 
    || currentValues.courseImage !== course.thumbnail
  )
    return true;
  else 
    return false;
 }

  //handles next button click
  const onSubmit=async(data)=>{
    console.log("Hi")
      if(editCourse){
              console.log("Hi1")
              if(isFormUpdated()){
                const currentValues =getValues();
                const formData= new FormData();               
                
                formData.append("courseId", course._id)
                if (currentValues.courseTitle !== course.courseName) {
                  formData.append("courseName", data.courseTitle)
                }
                if (currentValues.courseShortDesc !== course.courseDescription) {
                  formData.append("courseDescription", data.courseShortDesc)
                }
                if (currentValues.coursePrice !== course.price) {
                  formData.append("price", data.coursePrice)
                }
                if (currentValues.courseTags.toString() !== course.tag.toString()) {
                  formData.append("tag", JSON.stringify(data.courseTags))
                }
                if (currentValues.courseBenefits !== course.whatYouWillLearn) {
                  formData.append("whatYouWillLearn", data.courseBenefits)
                }
                if (currentValues.courseCategory._id !== course.category._id) {
                  formData.append("category", data.courseCategory)
                }
                if (
                  currentValues.courseRequirements.toString() !==
                  course.instructions.toString()
                ) {
                  formData.append(
                    "instructions",
                    JSON.stringify(data.courseRequirements)
                  )
                }
                if (currentValues.courseImage !== course.thumbnail) {
                  formData.append("thumbnailImage", data.courseImage)
                }

             
              
              setLoading(true)

              const result = await editCourseDetails(formData,token);
              console.log("result",result)
              setLoading(false)

              if(result){
                dispatch(setStep(2))
                dispatch(setCourse(result))
              }
           }
           else{
            toast.error("No Changes made so far")
           }
           return;
      } 
      //create a new course
      const  formData =new FormData();

      formData.append("courseName", data.courseTitle)
      formData.append("courseDescription", data.courseShortDesc)
      formData.append("price", data.coursePrice)
      formData.append("tag", JSON.stringify(data.courseTags))
      formData.append("whatYouWillLearn", data.courseBenefits)
      formData.append("category", data.courseCategory)
      formData.append("status", COURSE_STATUS.DRAFT)
      formData.append("instructions", JSON.stringify(data.courseRequirements))
      formData.append("thumbnailImage", data.courseImage)      
      setLoading(true)      
      const result =await addCourseDetails(formData,token);
    
      console.log("hi1",result)
      if(result){
        dispatch(setStep(2))
        dispatch(setCourse(result))
      }
      setLoading(false)
  }
  return (
    <form onSubmit={handleSubmit(onSubmit)}
    
    className="space-y-8 rounded-md border-[1px] border-richblack-700 bg-richblack-800 p-6"
    >
       {/* Course Title */}
        <div className="flex flex-col space-y-2">
           <label className="text-sm text-richblack-5" htmlFor='courseTitle'>Course Title <sub className="text-pink-200">*</sub></label>
            <input type="text" 
              id='courseTitle'
              placeholder='Enter the Course Title'
              {...register("courseTitle",{required:true})}
              className='form-style w-full'
            />
            {
              errors.courseTitle && (
                <span className="ml-2 text-xs tracking-wide text-pink-200">Course Title is Required<sub className="text-pink-200">*</sub></span>
              )
            }            
        </div>   
        {/* Course Short Description */}
        <div className="flex flex-col space-y-2">
            <label className="text-sm text-richblack-5" htmlFor='courseShortDesc'>Course Short Description <sup className="text-pink-200">*</sup></label>
            <textarea id="courseShortDesc" cols="30" rows="10" 
              placeholder='Enter the Description'
              {...register("courseShortDesc",{required:true})}
              className="form-style resize-x-none min-h-[130px] w-full"
            />
            {
              errors.courseShortDesc && (
                 <span className="ml-2 text-xs tracking-wide text-pink-200">Course Description is Required<sup className="text-pink-200">*</sup> </span>
              )
            }
        </div>

        <div className='relative'>
           <label   className="text-sm text-richblack-5" htmlFor='coursePrice' >Course Price <sup className="text-pink-200">*</sup></label>
            <input type="text" 
              id='coursePrice'
              placeholder='Enter the Course Price'
              {...register("coursePrice",{required:true,
              valueAsNumber:true
              })}
              className="form-style w-full !pl-12"
            />
          <HiOutlineCurrencyRupee className="absolute left-3 top-1/2 inline-block -translate-y-1/2 text-2xl text-richblack-400" />
            {
              errors.coursePrice && (
                <span className="ml-2 text-xs tracking-wide text-pink-200">Course Price is Required*</span>
              )
            }            
        </div> 

        {/* Course Category */}
        <div className="flex flex-col space-y-2">
        <label className="text-sm text-richblack-5" htmlFor="courseCategory">
          Course Category <sup className="text-pink-200">*</sup>
        </label>
        <select
          {...register("courseCategory", { required: true })}
          defaultValue=""
          id="courseCategory"
          className="form-style w-full"
        >
          <option value="" disabled>
            Choose a Category
          </option>
          {!loading &&
            courseCategories?.map((category, indx) => (
              <option key={indx} value={category?._id}>
                {category?.name}
              </option>
            ))}
        </select>
        {errors.courseCategory && (
          <span className="ml-2 text-xs tracking-wide text-pink-200">
            Course Category is required
          </span>
        )}
      </div>

        {/* create a custom component for handling tags input  */}
        <ChipInput
          label="Tags"
          name="courseTags"
          placeholder="Enter Tags and press enter"
          register={register}
          errors={errors}
          setValue={setValue}
          getValue={getValues}
        />


       {/* create a component for uploading and showing preview of media   */}
    
      <Upload
        name="courseImage"
        label="Course Thumbnail"
        register={register}
        setValue={setValue}
        errors={errors}   
        editData={editCourse ? course?.thumbnail : null}    
      />
       {/* Benefits of the course */}
      <div className="flex flex-col space-y-2">
        <label className="text-sm text-richblack-5" htmlFor="coursebenefits">Benefits of the course <sup className="text-pink-200">*</sup></label>
      
       <textarea name="" id="coursebenefits" 
       cols="30" rows="10"
      placeholder='Enter Benefits of the course'
      {...register("courseBenefits",{required:true})}
      className="form-style resize-x-none min-h-[130px] w-full"
       /> 
       {
        errors.courseBenefits && (
          <span className="ml-2 text-xs tracking-wide text-pink-200">
            Benefits of the course are required
          </span>
        )
       }
      </div>
      
      <RequirementField
        name="courseRequirements"
        label="Requirements/Instructions"
        register={register}
        errors={errors}
        setValue={setValue}
        getValue ={getValues}
      />
     

       <div>
        {
          editCourse && (
            <button
            onClick={()=>dispatch(setStep(2))}
            className='flex items-center gap-x-2 bg-richblack-300'
            >
              Continue Without Saving
            </button>
          )
        }

        <IconBtn 
          text={!editCourse ? "Next" : "Save Changes"}
        ><MdNavigateNext /></IconBtn>
       </div>

    </form>
  )
}

export default CourseInformationForm