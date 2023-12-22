import { toast } from "react-hot-toast";
import { studentEndpoints } from "../api";
import { resetCart } from "../../slices/cartSlice";
import { apiConnector } from "../apiconnector";
import rpzLogo from "../../assets/Logo/rzp_logo.png"
import { setPaymentLoading } from "../../slices/courseSlice";
const {COURSE_PAYMENT_API,COURSE_VERIFY_API,SEND_PAYMENT_SUCCESS_EMAIL_API}=studentEndpoints;

function loadScript(src){
    return new Promise((resolve) => {
        const script = document.createElement('script');
        script.src=src;

        script.onload=()=>{
            resolve(true);
        }
        script.onerror=()=>{
            resolve(false);
        }
        document.body.appendChild(script)
    })
}
//console.log('otionss',process.env.RAZORPAY_KEY)
export async function buyCourse(token,courses,userDetails,navigate,dispatch){
     const toastId=toast.loading("Loading...");
     //console.log('token value',token)
     
     try {
        //load  the script
        const res=await loadScript("https://checkout.razorpay.com/v1/checkout.js");
        
        if(!res){
            toast.error("RazorPay SDK failed to Load");
            return;
        }
        //console.log('Hi thhis is from payment  before')
        //inotiate the order
        const orderResponse=await apiConnector("POST",COURSE_PAYMENT_API,{courses},
        {
            Authorization: `Bearer ${token}`,
        }
        )
       console.log('Hi thhis is from payment after ')

        if(!orderResponse.data.success){
            throw new Error(orderResponse.data.message);
        }
        console.log("PRINTING orderResponse", orderResponse);

         //options
         const options={
               key: "rzp_test_ncJk4H8MuVxKRi",
               currency: orderResponse.data.message.currency,
               amount:`${orderResponse.data.message.amount}`,
               order_id:orderResponse.data.message.id,
               name:"StudyNotion",
               description:"Thank You for Purchasing the Course",
               image:rpzLogo,
               prefill:{
                  name:`${userDetails.firstName}`,
                  email:userDetails.email      
               },
               handler: function(response){
                //send successful wala email
                     sendPaymentSuccessEmail(response,orderResponse.data.message.amount,token);
                //verifyPayment
                     verifyPayment({...response,courses},token,navigate,dispatch)
               }    
         }
        console.log('otionss',options)
        
        //miss hogya tha
         const paymentObject = new window.Razorpay(options);
         paymentObject.open();
         paymentObject.on("payment.failed", function(response) {
             toast.error("oops, payment failed");
             console.log(response.error);
         })
      

       
    } catch (error) {
         console.log("PAYMENT API ERROR....",error);
         toast.error("Could not make Payment");
     }
     toast.dismiss(toastId);
}

async function sendPaymentSuccessEmail(response,amount ,token){
     try {
         
        await apiConnector("POST",SEND_PAYMENT_SUCCESS_EMAIL_API,{
            orderId:response.razorpay_order_id,
            paymentId:response.razorpay_payment_id,
            amount,
        },{
            Authorization:`Bearer ${token}`
        })
     } catch (error) {
        console.log("Payment Success Email Error....",error)
     }
}


//verify payment 

async function verifyPayment(bodyData,token ,navigate,dispatch){
   const toastId =toast.loading("Verifying Payment");
   dispatch(setPaymentLoading(true));
  // console.log('body,data',bodyData)
   try {
     const response =await apiConnector("POST",COURSE_VERIFY_API,bodyData,{
        Authorization:`Bearer ${token}`,
     })
     console.log('body,data',response)
     if(!response.data.success){
        throw new Error(response.data.message);
     }
    
     toast.success("Payment successful, You are added to the course");
     console.log("..................");
     navigate("/dashboard/enrolled-courses")
     dispatch(resetCart);
  
    } catch (error) {
     console.log("PAYMENT VERIFY ERROR....",error);
     toast.error("Could not verify Payment");
   }
   toast.dismiss(toastId)
   dispatch(setPaymentLoading(false));

}