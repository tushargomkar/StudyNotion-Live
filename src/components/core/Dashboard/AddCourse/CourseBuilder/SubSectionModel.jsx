import React from 'react'
import { useEffect } from 'react';
import { useState } from 'react';
import { useForm } from 'react-hook-form'
import { toast } from 'react-hot-toast';
import { useDispatch, useSelector } from 'react-redux';
import { createSubSection, updateSubSection } from '../../../../../services/operations/courseDetailsAPI';
import { setCourse } from '../../../../../slices/courseSlice';
import { RxCross1 } from 'react-icons/rx';
import IconBtn from '../../../../common/Iconbtn';
import Upload from '../Upload';
const SubSectionModel = ({

          modelData,
         setModelData,
        add=false,
        view=false,
        edit=false
    
}) => {

    const {
         register,
         handleSubmit,
         setValue,
         formState:{errors},
         getValues,

    }=useForm();
    const dispatch=useDispatch();
    const [loading ,setLoading]=useState(false);
    const {course} =useSelector((state)=>state.course);
    const {token}=useSelector((state)=>state.auth)
  
   
    useEffect(()=>{
        if(view|| edit){
            setValue("lectureTitle",modelData.title)
            setValue("lectureDesc",modelData.description)
            setValue("lectureVideo",modelData.videoUrl)
        }
    },[]);

    const isFormUpdated =()=>{
        const currentValues=getValues();

        if(currentValues.lectureTitle !== modelData.title ||
            currentValues.lectureDesc !== modelData.description ||
            currentValues.lectureVideo !== modelData.videoUrl){
                 return true
        }
        else{
            return false;
        }
            
    }
    const handelEditSubSection=async ()=>{
          const currentValues =getValues();
          const formData=new FormData();

          formData.append("sectionId",modelData.sectionId);
          formData.append("subSectionId",modelData._id);


          if(currentValues.lectureTitle !== modelData.title){
            formData.append("title",currentValues.lectureTitle)
          }

          if(currentValues.lectureDesc !== modelData.description){
            formData.append("title",currentValues.lectureDesc)
          }

          if(currentValues.lectureVideo !== modelData.videoUrl){
            formData.append("video",currentValues.lectureVideo)
          }

          setLoading(true);
          //API CALL 

          const result =await updateSubSection(formData,token)
          if(result){
            //TODO
            const updatedCourseContent =course.courseContent.map((section)=>
            section._id === modelData.sectionId ? result:section);
    
            const updatedCourse ={...course,courseContent:updatedCourseContent}
            dispatch(setCourse(updatedCourse));
          }
          setModelData(null);
          setLoading(false)


    }
  
    
    const onSubmit= async (data)=>{
        if(view){
            return 
        }
        if(edit){
            if(!isFormUpdated()){
                toast.error("No Changes made to the form")
            }
            else{
                //edit kar do 
                handelEditSubSection();
            }
            return;
        }
          
        // ADD 
        const formData=new FormData();
        formData.append("sectionId",modelData);
        formData.append("title",data.lectureTitle)
        formData.append("description",data.lectureDesc)
        formData.append("video",data.lectureVideo)
        
        setLoading(true);
        
        //API Call
        const result =await createSubSection(formData,token);

        if(result)
        {
            //TODO:check if we need to add some more thing to this 
            const updatedCourseContent =course.courseContent.map((section)=>
            section._id === modelData ? result:section);
    
            const updatedCourse ={...course,courseContent:updatedCourseContent}
            dispatch(setCourse(updatedCourse));
        }
        setModelData(null);
        setLoading(false);
    }
    return (
    <div className="fixed inset-0 z-[1000] !mt-0 grid h-screen w-screen place-items-center overflow-auto bg-white bg-opacity-10 backdrop-blur-sm">
        <div className="my-10 w-11/12 max-w-[700px] rounded-lg border border-richblack-400 bg-richblack-800">
            {/* Modal Header */}
            <div className="flex items-center justify-between rounded-t-lg bg-richblack-700 p-5">
                <p>{view && "Viewing"} {add && "Adding"} {edit && "Editing"} Lecture</p>
                <button
                onClick={()=>(!loading ? setModelData(null) : {})}
                >
                    <RxCross1 className="text-2xl text-richblack-5"/>
                </button>
            </div>
            <form onSubmit={handleSubmit(onSubmit)}
             className="space-y-8 px-8 py-10"
            > 
               {/* Lecture Video Upload */}
               <Upload
                 name="lectureVideo"
                 label="Lecture Video"
                 register={register}
                 setValue={setValue}
                 errors={errors}
                 video={true}
                 viewData={view ? modelData.videoUrl: null}
                 editData={edit ? modelData.videoUrl:null}

               />
               {/* Lecture Title */}
               <div className="flex flex-col space-y-2">
                 <label className="text-sm text-richblack-5" htmlFor="lectureTitle">Lecture Title</label>
                 <input 
                 disabled={view || loading}              
                 id="lectureTitle" 
                    placeholder='Enter Lecture Title'
                    {...register("lectureTitle",{required:true})}
                    className=' form-style w-full'
                 />
                 {
                    errors.lectureTitle && (
                        <span className="ml-2 text-xs tracking-wide text-pink-200" >
                            Lecture Title is Required
                        </span>
                    )
                 }
               </div>
               {/* Lecture Description */}
               <div className="flex flex-col space-y-2">
                  <label className="text-sm text-richblack-5" htmlFor="lectureDesc">Lecture Description {" "} {!view && <sup className="text-pink-200">*</sup>}</label>
                  <textarea 
                  disabled={view || loading}
                  id="lectureDesc" 
                  placeholder='Enter Lecture Description'
                  {...register("lectureDesc" ,{required:true})}
                  cols="30" rows="10"
                  className='form-style resize-x-none min-h-[130px] w-full'
                  />
                  {
                    errors.lectureDesc && (
                        <span className="ml-2 text-xs tracking-wide text-pink-200">Lecture Description Required</span>
                    )
                  }
                  
               </div>
                 {
                    !view && (
                        <div className="flex justify-end">
                            <IconBtn
                                text={loading ? "Loading....":edit ? "Save Changes" : "Save" }
                            />
                        </div>
                    )
                 }
                
             </form>
        </div>
    </div>
  )
}

export default SubSectionModel