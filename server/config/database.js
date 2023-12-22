const mongoose =require("mongoose");
require("dotenv").config();


exports.connect =()=>{
    mongoose.connect(process.env.MONGDB_URL,{
        useNewUrlParser:true,
        useUnifiedTopology:true
    })
    .then(()=> console.log("DB Connected Sucessfully"))
    .catch((error)=>{
        console.log("DB Connected Failed ");
        console.error(error);
        process.exit(1);
    })

}