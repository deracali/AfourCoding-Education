import { clerkClient } from "@clerk/express";


// Middleware  ( protect  Educator Routers)

export const protectEducator = async (req,res, next)=>{
    try{


        const userId = req.auth.userId
        const response = await clerkClient.users.getUser(userId)

        if(response.publicMetadata.role !=='educator'){


            return res.json({
            sucess:false , message:"Unauthorized Access" 
            })

        }
        next()


    }catch(error){
res.json({success:false, message:error.message})
    }
}