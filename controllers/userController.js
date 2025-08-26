import User from "../models/User.js"
import Stripe from "stripe";
import Course from "../models/Course.js";
import { Purchase } from "../models/Purchase.js";
import { CourseProgress } from "../models/CourseProgress.js";
import { MessageApi } from "svix/dist/openapi/index.js";


export const  getUserData = async ()=>{
    try{
  const userId = req.auth.userId
   const user  = await  User.findById(userId)

   if(!user){
    return  res.json({success:false, message:"User not Found"})
   }

   res.json({success:true , user})
    }catch(err){

        res.json({ success:false , message:err.message})
    }
}


// User  Enrolled Courses Wiht lecture Links 

export  const  userEnrolledCourse = async(req, res)=>{
      try{
 const userId  = req.auth.userId
 const userData = await  User.findById(userId).populate('enrolledCourses')
 res.json({success:true ,  enrolledCourses:userData.enrolledCourses})
      }catch(error){
  res.json({success:false,  message:error.message})
      }
}


 export const purchaseCourse = async ( req, res )=>{
     try{
 const { courseId} = req.body
 const {origin} = req.headers
 const  userId = req.auth.userId
 const userData = await User.findById(userId)
  const courseData = await Course.findById(courseId)

  if(!userData || ! courseData){
     return res.json({ success:false , message:"Data not found"})
  }

   const  purchaseDate ={
     courseId:courseData._id,
     userId,
     amount:(courseData.coursePrice - courseData.discount * courseData.coursePrice / 100).toFixed(2),

   }

    const  newPurchase =await  Purchase.create(purchaseDate)

    // Stripe Gateway Initialize 

     const  StripInstance = new  Stripe(process.env)

      const currency = process.env.CURRENCY.toLowerCase()

      const line_items =[{
        price_data:{
            currency,
            product_data:{
                name:courseData.courseTitle
            },
            unit_amount : Math.floor(newPurchase.amount) * 100
            
        },

        quantity:1
      }]

      const  session = await StripInstance.checkout.sessions.create({
        success_url:`${origin}/loading/my-enrollments`,
        cancel_url:`${origin}/`,
        line_items:line_items,
        mode:'payment',
        metadata:{
                     purchaseId:newPurchase._id.toString()
        }

      })
res.json({success:true , session_url:session.url})
     }catch(error){
res.json({success:false , message:error.message})
     }
 }


 
   export const updateUserCourseProgress = async(req, res)=>{
 
     try{
   const userId = req.auth.userId
   const {courseId,  lectureId} = req.body
   const progressData = await CourseProgress.findOne({userId, courseId})
 
   if(progressData){
     if(progressData.lectureCompleted.includes(lectureId)){
         return  res.json({
             success:true , message:"Lecture Already  completed" 
         })
     }
     progressData.lectureCompleted.push(lectureId)
     await progressData.save()
   }else{
      await CourseProgress.create({
         userId,
         courseId,
         lectureCompleted:[lectureId]
      })
   }
 
   res.json({ success:true , message:"Progress Update"})

     }catch(error){
           res.json({success:false , message:error.message})
     }
   }


   // get User Course Progress

   export  const getUserCourseProgress = async(req,res)=>{
    try{
  const userId = req.auth.userId
   const {courseId, } = req.body
   const progressData = await CourseProgress.findOne({userId, courseId})

   res.json({ success:true, progressData})
    }catch(error){
 res.json({success:false , message:error.message})
    }
   }

   // Add  User Ratings to Course 

   export const  addUserRating = async ( req, res)=>{
     const userId = req.auth.UserId;
     const{courseId, rating} = req.body

     if(!courseId || !userId || rating<1  || rating>5){
         return res.json({ success:false , message:"InValid Details"})
     }

     try{
   const  course = await Course.findById(courseId);
    if(!course){
 return  res.json({ success:false  , message:'course  not found,'})

    }

 const user  = await User.findById(userId)

 if(!user || user.enrolledCourses.includes(courseId)){
     return res.json({ success:false , message:'User has not purchase this  course.'});

 }

 const existingRatingIndex = course.courseRatings.findIndex(r => r.userId === userId)
 if(existingRatingIndex > -1 ){
     course.courseRatings[existingRatingIndex].rating= rating;
 }else{
     course.courseRatings.push({userId, rating});
 }

 await course.save();

 return res.json({success:true , message:"Rating  added"})

     }catch(error){
  return res.json({success:false, message:error.message})
     }

   } 