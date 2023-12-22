import React, { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import {apiConnector} from '../../services/apiconnector'
import {contactusEndpoint} from '../../services/api'
import CountryCode from '../../data/countrycode.json'
import { toast } from "react-hot-toast"
const ContactUsForm = () => {

    const [loading ,setLoading]=useState(false)
    const {
        register,
        handleSubmit,
        reset,
        formState: { errors,isSubmitSuccessful } 
    }=useForm();
   const submitContactForm=async(data)=>{
     console.log("Logging response",data);
     const toastId = toast.loading("Loading...")
     try {
        setLoading(true);
        const res=await apiConnector("POST",contactusEndpoint.CONTACT_US_API,data)
        const response={status:"OK"}
        console.log("Logging response",response)
        toast.success("Email Sent Successfully")
    } catch (error) {
        console.log("Error :",error.message);
        setLoading(false);
        toast.error(error.message)
     }
     toast.dismiss(toastId)
   }
    useEffect(()=>{
        if(isSubmitSuccessful){
            reset({
                email:'',
                firstname:"",
                lastname:"",
                message:"",
                phoneNo:"",
            })
        }
    },[reset,isSubmitSuccessful])
  return (
        <form className="flex flex-col gap-7" onSubmit={handleSubmit(submitContactForm)} >
           
           <div className='flex flex-col gap-x-5 gap-y-10'>
                {/* firstname  */}

                <div  className="flex flex-col gap-5 lg:flex-row">
                 <div className="flex flex-col gap-2 lg:w-[48%]">
                <label htmlFor='firstname' className="lable-style">First Name</label>
                <input 
                    type="text" 
                    name='firstname'
                    id='firstname'
                    placeholder='Enter First name'
                    className="form-style"
                    {...register("firstname",{required:true})}
                />
                {
                    errors.firstName &&(
                        <span className="-mt-1 text-[12px] text-yellow-100">Please enter Your name</span>
                    )
                }
             </div>

            {/* lastname  */}
            <div className="flex flex-col gap-2 lg:w-[48%]">
                <label htmlFor='lastname' className="lable-style">Last Name</label>
                <input 
                    type="text" 
                    name='lastname'
                    id='lastname'
                    placeholder='Enter Last name'
                    {...register("lastname")}
                    className="form-style"
                />
                 </div>
                 </div>

                 {/* email  */}

                <div className="flex flex-col gap-2">
                <label htmlFor='email' className="lable-style" >Email Address</label>
                <input type="email"
                name='email'
                id='email'
                placeholder='Enter email Address'
                className="form-style"
                {...register("email",{required:true})} />
                {
                    errors.email && (
                        <span className="-mt-1 text-[12px] text-yellow-100"> Please enter your  email address</span>
                    )
                }

                </div>

                {/* Phone no  */}

                <div className="flex flex-col gap-2">
                    <label htmlFor="phonenumber" className="lable-style">Phone Number</label>
                    <div className="flex gap-5">
                         {/* dropdown  */}
                         <div className="flex w-[81px] flex-col gap-2">
                            <select  name="dropdown" id="dropdown"  className="form-style"
                            {...register("countrycode",{required:true})}
                            >
                                {
                                  CountryCode.map((element ,index)=>{
                                    return(
                                        <option key={index} value={element.code}  className='bg-richblack-500 text-black'>
                                              {element.code} -{element.country}    
                                        </option>

                                    )
                                  })
                                }
                            </select>
                         </div>

                         <div className="flex w-[calc(100%-90px)] flex-col gap-2">
                            <input type="phonenumber" 
                            name='phonenumber' 
                            id='phonenumber' 
                            placeholder='12345 67890'
                            className="form-style" 
                                {...register("phoneNo", 
                                {required:{
                                    value: true,
                                    message: "Please enter your Phone Number.",
                                    },
                                maxLength:{value:10 ,message :"Invalid Phone Number"},
                                minLength :{value:8,message:"Invalid Phone Number"}} )}
                            />
                            {
                                errors.phoneNo && (
                                    <span className="-mt-1 text-[12px] text-yellow-100">{errors.phoneNo.message}</span>
                                )
                            }
                         </div>
                    </div>
                </div>
 
                {/* message box  */}
            
                  <div className="flex flex-col gap-2">
                <label htmlFor="message" className="lable-style">Message</label>
                <textarea name="message" id="message" cols="30" rows="7"
                placeholder='Enter Your message here'
                {...register('message',{ required : true })}
                className="form-style"
                />
                {
                    errors.message && (
                        <span className="-mt-1 text-[12px] text-yellow-100">
                            Please enter your message.
                        </span>
                    )
                }
                 </div>


            </div>

           <div className='w-fit'>
              <button type='submit'
               disabled={loading}
               className={`rounded-md bg-yellow-50 px-6 py-3 text-center text-[13px] font-bold text-black shadow-[2px_2px_0px_0px_rgba(255,255,255,0.18)] 
         ${
           !loading &&
           "transition-all duration-200 hover:scale-95 hover:shadow-none"
         }  disabled:bg-richblack-500 sm:text-[16px] `}
              >Send Message</button>
           </div>

        </form>
  )
}

export default ContactUsForm