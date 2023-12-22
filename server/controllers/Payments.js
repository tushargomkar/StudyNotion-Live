const {instance} =require("../config/razerpay");
const Course =require("../models/Course");
const User=require("../models/User");
const mailSender = require("../utils/mailSender");
const {courseEnrollmentEmail} =require("../mail/templates/courseEnrollmentEmail")
const { default: mongoose } = require("mongoose");
const {paymentSuccessEmail}  = require("../mail/templates/paymentSuccessEmail")
const CourseProgress = require("../models/CourseProgress");

const crypto=require("crypto")
//initiate the razorpay order
 exports.capturePayment=async (req,res)=>{
    const {courses}=req.body;
    const userId=req.user.id;
     console.log('in Catuure payment controller1')

    if(courses.length===0){
        return res.json({
            success:false,
            message:"Please provide course Id"
        })
    }
   
    let totalAmount=0;

    for(const course_id of courses){
        let course;
        try {
            course=await Course.findById(course_id)
            if(!course){
                return res.status(403).json({
                    success: false,
                    message:"Course Not Found"
                })
            }

            const uid=new mongoose.Types.ObjectId(userId);
            const res1=course.studentsEnrolled.includes(uid)
            console.log('---------------------',res1)
            if(course.studentsEnrolled.includes(uid)){
                return res.status(403).json({
                    success:false,
                    message:"Student is already Enrolled"
                });
            }

            totalAmount+=course.price;




        } catch (error) {
            console.log(error);
            return res.status(500).json({
                success:false,
                message:error.message
            })
        }
    }
    const currency="INR";
    const options={
        amount:totalAmount*100,
        currency,
        receipt:Math.random(Date.now()).toString(),
    }

    console.log('in Catuure payment ')

    try {
        const paymentResponse = await instance.orders.create(options)
         console.log(paymentResponse)
          res.status(200).json({
            success:true,
            message:paymentResponse,
         })

        
    } catch (error) {
        return res.status(500).json({success:false, mesage:"Could not Initiate Order"});

    }

 }


 //verfiy Signature of Razorpay and server 

 exports.verifyPayment=async (req,res)=>{
     
     const razorpay_payment_id=req.body?.razorpay_payment_id;
     const razorypay_order_id= req.body?.razorpay_order_id;
     const razorpay_signature=req.body?.razorpay_signature;
     const courses =req.body?.courses;
     const userId =req.user.id;
   // console.log('from paymant server',razorypay_order_id,razorpay_payment_id,razorpay_signature,courses,userId)
     if(!razorypay_order_id || 
        !razorpay_payment_id || 
        !razorpay_signature || !courses || !userId){
            return res.status(200).json({
                success:false,
                message:"Payment Failed server"
            });
        }

        let body=razorypay_order_id + "|" + razorpay_payment_id;
        const expectedSignature=crypto
        .createHmac('sha256', process.env.RAZORPAY_SECRET)
        .update(body.toString())
        .digest("hex");
        console.log('equal to ---------',expectedSignature,razorpay_signature)
        if(expectedSignature === razorpay_signature ){
            //enroll karwo student ko 
           await enrolledStudent (courses,userId,res)
            //return res

            return res.status(200).json({
                success:true,
                message:"Payment Verified"
            });

           
        }

        return res.status(500).json({
            success:false,
            message:"Payment Failed"
        })

 }




const enrolledStudent=async (courses,userId,res)=>{
    console.log('in student enrolled ----------------------------------------------------------------------')
    if(!courses || !userId){
        return res.status(400).json({
            success:false,
            message:"Please Provide data for Courses or UserId"
        })
    }
    for(const courseId of courses){
                    try {
                        //find the course and enroll the student in it
                const enrolledCourse=await Course.findOneAndUpdate(
                    {_id:courseId},
                    {$push:{studentsEnrolled:userId}},
                    {new:true},
                )

                if(!enrolledCourse){
                    return res.status(500).json({
                        success:false,
                        message:"Course not Found"
                    })
                }
                console.log("Updated course: ", enrolledCourse)
                const courseProgress = await CourseProgress.create({
                    courseID:courseId,
                    userId:userId,
                    completedVideos: [],
                })
                //find the student and add the course to their list of enrolledCourses

                const enrolledStudent=await User.findByIdAndUpdate(
                    userId,
                    {
                        $push:{
                        courses: courseId,
                        courseProgress: courseProgress._id,
                        }
                    },{new:true}
                )
                console.log("Enrolled student: ", enrolledStudent.toObject())
                //bachhe ko mail send kardo 

                const emailResponse=await mailSender(
                    enrolledStudent.email,
                    `Successfully Enrolled into ${enrolledCourse.courseName}`,
                    courseEnrollmentEmail(enrolledCourse.courseName,`${enrolledStudent.firstName} ${enrolledStudent.lastName}`)
                )
                console.log("Email Sent Successfully",emailResponse)
        } catch (error) {
            console.log(error)
            return res.status(500).json({
                success:false,
                message:error.message
            })
        }
    }
}


exports.sendPaymentSuccessEmail=async(req,res)=>{
      const {orderId, paymentId,amount}=req.body;

      const userId=req.user.id;

      if(!orderId || !paymentId || !amount || !userId){
         return res.status(403).json({
            success:false,
            message:"Please provide all the field"
         })
      }

      try {
        //student  ko dhundo

        const enrolledStudent =await User.findById(userId);
        await mailSender(
            enrolledStudent.email,
            `Payment Recieved`,
            paymentSuccessEmail(`${enrolledStudent.firstName}`,
            amount/100 ,orderId,paymentId)
           
        )
      } catch (error) {
        console.log("error in sending mail",error)
        return res.status(500).json({
            success:false,
            message:"Could not send email"
        })
      }



}




// //cature the payment and initiate the razorpay order

// exports.capturePayment =async (req,res)=>{

//             //get courseId and userId 
//             const {courseId}=req.body;
//             const userId=req.user.id;
//             //validation //valid courseID
//             if(!courseId || !userId){
//                 return res.status(500).json({
//                     success:false,
//                     message:"All field need to filled"
//                 })
//             }
//     //valid courseDetail
//      let courseDetails;
//     try {       
//          courseDetails= await Course.findById(courseId);
//         if(!courseDetails){
//             return res.status(403).json({
//                 success:false,
//                 message:"CourseDetails is empty"
//             })
//         }
//         //user already pay for the same Course
//         const uid =new mongoose.Types.ObjectId(userId);
//          if(courseDetails.studentEnrolled.includes(uid)){
//             return res.status(403).json({
//                 success:false,
//                 message:"Student is already enrolled"
//             })
//          }
//     } catch (error) {
//         console.error(error);
//         return res.status(500).json({
//             success:false,
//             message:error.message,
//         })
//     }

//             //order create 
//             const amount =courseDetails.price;
//             const currency="INR";
//             //create Options 
//             const options ={
//                 amount:amount *100,
//                 currency,
//                 receipt:Math.random(Date.now()).toString(),
//                 notes:{
//                     courseId:courseId,
//                     userId
//                 }
//             };
    
    
//             try {
//                 //initiate the payment using razorypay
//                 const paymentResponse =await instance.orders.create(options);
//                 console.log(paymentResponse);
//                 //return response
//                 return res.status(200).json({
//                     success:true,
//                     courseName:courseDetails.courseName,
//                     courseDescription:courseDetails.courseDescription,
//                     thumbnail:courseDetails.thumbnail,
//                     orderId:paymentResponse.id,
//                     currency:paymentResponse.currency,
//                     amount:paymentResponse.amount,
//                 })
//             } catch (error) {
//                 console.log(error)
//                 return res.status(500).json({
//                     success:false,
//                     message:"Could not initiate order"
//                 })
//             }
//             //return response


// };


// /z{
//     const webhookSecret ="12345678";

//     const signature =req.header("x-razorpay-signature");
    

//     const shasum =crypto.createHmac("sha256",webhookSecret);
//     shasum.update(JSON.stringify(req.body));
//     const digest =shasum.digest("hex");

//     if(signature === digest){
//         console.log("Payment is Authorised");

//          const {courseId ,userId}=req.body.payload.entity.notes;
//               try {
//                  //fulfill the action after authorization
//                  const enrolledCourse =await Course.findOneAndUpdate(
//                                                     {_id:courseId},
//                                                     {$push:{studentEnrolled:userId}},
//                                                     {new:true},
//                  );
//                  if(!enrolledCourse){
//                     return res.status(403).json({
//                         success:false,
//                         message:"Course Not found",
//                     })
//                  }

//                  console.log(enrolledCourse);


//                  //find the student and add the course in list enrolled courses me 

//                  const enrolledStudent =await User.findOneAndUpdate(
//                     {_id:userId},
//                     {$push:{courses:courseId}},
//                     {new:true},
//                             );
//                             if(!enrolledStudent){
//                             return res.status(403).json({
//                             success:false,
//                             message:"Student Not found",
//                             })
//                             }

//                             console.log(enrolledStudent);
              
//                             //mail send krdo confirmation wala
//                             const emailResponse =await mailSender(
//                                                 enrolledStudent.email,
//                                                 "Congratulation from CodeHelp",
//                                 "Congratulation,you are onboarded into new codeHelp Course",
//                             );             
//                             return res.status(200).json({
//                                 success:false,
//                                 message:"Signature verified and Course Added",
//                             })
//                         }
              
              
//               catch (error) {
//                 return res.status(500).json({
//                     success:false,
//                     message:"Course Not found",
//                     message:error.message,
//                 })
//               }
   
//         }
//         else{
//             return res.status(400).json({
//                 success:false,
//                 message:"Invalid Request",
              
//             })
//         }
// }