const mailSender =require("../utils/mailSender")
const User =require("../models/User");
const bcrypt =require("bcrypt");
const crypto = require("crypto");
//resetPasswordTokem
exports.resetPasswordToken =async (req,res)=>{
            try {
                    //get the email from the req body
        const email= req.body.email;
        
        //check user for this email ,email validation
        const user =await User.findOne({email:email});
        
        if(!user){
            return res.json({
                success:false,
                message:'Your Email is not registered with us'
            });
        }
        //generate token
        const token =crypto.randomBytes(20).toString("hex");
        console.log(token)
        //update user by adding token and expiration time 
        const updateDetails =await User.findOneAndUpdate({email:email},
                                                        {
                                                            token:token,
                                                            resetPasswordExpires:Date.now()+5*60*1000,
                                                        },{new:true}  );
        
     console.log("DETAILS", updateDetails);
        
                                                        //create url
        const url=`http://localhost:3000/update-password/${token}`
        //send mail containing the url 
        await mailSender(email,
                        "Password Reset Link",
                        `Password Reset Link:  ${url}` );
        
        //return respond
        return res.json({
            success:true,
            message:'Email sent successfully ,please check email and change password'
        })

     } catch (error) {
        return res.status(500).json({
            success:false,
            message:'Something went wrong while sending and resetting the password'
        })  
    }

    
}
//reset Password

exports.resetPassword =async  (req,res)=>{
    try {
        //date fetch  token-->is coming from the (frontent ne add kiya hai body me)
        const {password ,confirmPassword,token}=req.body;
        //validation
        if(password!==confirmPassword){
            return res.status(403).json({
                success:false,
                message:"Passowrd not matching "
            });
        }
        //get userdetais from db using token
        const userDetails =await User.findOne({token:token});
        //if on entry =invalid token
        if(!userDetails){
            return res.status(403).json({
                success:false,
                message:"Token is invalid",
            })
        }
        //token time check
          if(!(userDetails.resetPasswordExpires >Date.now())){
            return res.json({
                success:false,
                message:'Token is expired ,please regenerate your token'
            });
          }
        //hash pwd
        const hashedPassword=await bcrypt.hash(password,10);
        //password update
        await User.findOneAndUpdate({token:token},
            {password:hashedPassword},
            {new:true});
        //return response
        return res.status(200).json({
            success:true,
            message:'Password reset succefully'
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success:false,
            message:'Something went wrong while update the user password'
        })
    }
} 
