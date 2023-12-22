import React from 'react'
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux'
import {RxDropdownMenu} from 'react-icons/rx'
import {MdEdit} from 'react-icons/md'
import  {RiDeleteBin6Line} from 'react-icons/ri'
import {BiDownArrow} from 'react-icons/bi'
import {AiOutlinePlus} from 'react-icons/ai'
import SubSectionModel from './SubSectionModel';
import ConfirmationModal from '../../../../common/ConfirmationModal'
import { deleteSection, deleteSubSection } from '../../../../../services/operations/courseDetailsAPI';
import { setCourse } from '../../../../../slices/courseSlice';
const NestedView = ({handelChangeEditSectionName}) => {

 const {course} =useSelector((state)=>state.course);
 const {token} =useSelector((state)=>state.auth);
 const dispatch =useDispatch(); 

 const [addSubSection , setAddSubSection] =useState(null);
 const [viewSubSection , setViewSubSection] =useState(null);
 const [editSubSection , setEditSubSection] =useState(null);

 const [confirmationModel, setConfirmationModel]=useState(null);
 const handelDeleteSection= async (sectionId)=>{
     const result =await deleteSection({
        sectionId,
        courseId:course._id,
        token
     })
     console.log("Printing after delete Section",result);
     if(result){
        dispatch(setCourse(result))
     }
     setConfirmationModel(null);
 }

 const handelDeleteSubSection= async (subSectionId,sectionId)=>{
   const result =await deleteSubSection({
    subSectionId,
    sectionId,
    token
   })
    if(result){
        //TODO::extra kya kar sakta tha
        const updatedCourseContent =course.courseContent.map((section)=>
        section._id === sectionId? result:section);

        const updatedCourse ={...course,courseContent:updatedCourseContent}
        dispatch(setCourse(updatedCourse));

    }
    setConfirmationModel(null)
 }


 return (
    <div>
         <div  className="rounded-lg bg-richblack-700 p-6 px-8"
          id="nestedViewContainer"
         >
            {
                course?.courseContent?.map((section)=>(
                    <details key={section._id} open >
                         <summary className='flex cursor-pointer items-center justify-between border-b-2 border-b-richblack-600 py-2'>
                             <div className='flex items-center gap-x-3'>
                                <RxDropdownMenu className="text-2xl text-richblack-50" />
                                <p
                                 className="font-semibold text-richblack-50"
                                >{section.sectionName}</p>
                             </div>
                             <div className='flex items-center gap-x-3'>
                                <button
                                onClick={()=>handelChangeEditSectionName(section._id ,section.sectionName)}
                                >
                                    <MdEdit className="text-xl text-richblack-300"/>
                                </button>
                                <button
                                onClick={()=>
                                    setConfirmationModel({
                                        text1:"Delete this Section",
                                        text2:"All the lectures in this section will be deleted",
                                        btn1Text:"Delete",
                                        btn2Text:"Cancel",
                                        btn1Handler:()=>handelDeleteSection(section._id),
                                        btn2Handler:()=>setConfirmationModel(null),

                                    })
                                }
                                >
                                <RiDeleteBin6Line className="text-xl text-richblack-300" />
                                </button>
                                <span className="font-medium text-richblack-300">|</span>
                                <BiDownArrow
                                    className={'text-xl text-richblack-300'}
                                />

                             </div>
                         </summary>
                         <div className="px-6 pb-4">
                         {/* Render All Sub Sections Within a Section */}
                            {
                                section.subSection.map((data)=>(
                                    <div key={data?._id}
                                    onClick={()=>setViewSubSection(data)}
                                    className='flex cursor-pointer items-center justify-between gap-x-3 border-b-2 border-b-richblack-600 py-2'
                                    >
                                         <div className='flex items-center gap-x-3 py-2'>
                                             <RxDropdownMenu className="text-2xl text-richblack-50"/>
                                             <p
                                              className="font-semibold text-richblack-50"
                                             >{data.title}</p>
                                         </div>
                                         <div   
                                         onClick={(e)=>e.stopPropagation()}
                                         className='flex items-center gap-x-3'> 
                                            <button 
                                            onClick={()=>setEditSubSection({...data,sectionId:section._id})}
                                            >
                                                <MdEdit className="text-xl text-richblack-300"/>
                                            </button>
                                            <button
                                            onClick={()=>setConfirmationModel({
                                                    text1:"Delete this Sub Section",
                                                    text2:"Selected Lecture will be deleted",
                                                    btn1Text:"Delete",
                                                    btn2Text:"Cancel",
                                                    btn1Handler:()=>handelDeleteSubSection(data._id,section._id),
                                                    btn2Handler:()=>setConfirmationModel(null),

                                            })}
                                            >
                                            <RiDeleteBin6Line className="text-xl text-richblack-300"/>
                                            </button>
                                         </div>
                                    </div>
                                ))
                            }
                            {/* Add New Lecture to Section */}

                            <button
                            onClick={()=>setAddSubSection(section._id)}
                            className='mt-3 flex items-center gap-x-2 text-yellow-50'
                            >
                                   <AiOutlinePlus className="text-lg"/>
                                   <p>Add Lecture</p>
                            </button>
                         </div>
                    </details>
                ))
            }
         </div>
         {/* Modal Display */}
         { 
            
            addSubSection ? (<SubSectionModel
                modelData={addSubSection}
                setModelData={setAddSubSection}
                add={true}
            />)
            :viewSubSection ?(<SubSectionModel
                modelData={viewSubSection}
                setModelData={setViewSubSection}
                view={true}
            />)
            :editSubSection ? (<SubSectionModel
                modelData={editSubSection}
                setModelData={setEditSubSection}
                edit={true}
            />)
            :( <div></div> )

         }
         {
         confirmationModel ? (
            <ConfirmationModal modelData={confirmationModel}/>
         )  :
         (
            <div></div>
         )     
        }
    </div>
  )
}

export default NestedView