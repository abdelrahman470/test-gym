import express from "express"
import cors from 'cors';
import dotenv from "dotenv";
import mongoose from "mongoose";
import planRoutes from "./routers/planRouter.js"
// import exercisesRoutes from "./routers/exercisesRouter.js"



dotenv.config()


const app = express()
const port = +process.env.PORT


app.use(cors())
app.use(express.json())


// await mongoose.connect(process.env.DBURL,{serverSelectionTimeoutMS:5000}).
// then(()=>{
//     console.log(`DB Connection ${process.env.DBURL}`);
// }).catch((error)=>{
//     console.log(`Failed to connect DB`,error);
// })

await mongoose.connect(process.env.DBURL,{serverSelectionTimeoutMS:5000}).
then(()=>{
    console.log(`DB Connection ${process.env.DBURL}`);
}).catch((error)=>{
    console.log(`Failed to connect DB`,error);
})

app.listen(port,()=>{
    console.log(`server is running at port ${port}`);
})


app.get("/",(req,res,next)=>{
    return res.json({message:"Welcome in Our Server....🤞🤞🤞"})
})

// plans & exercises end-points
app.use("/api/plans", planRoutes)
// app.use("/api/exercises",exercisesRoutes)


app.use("{/*demo}",(req,res,next)=>{
    throw new Error(`404 this url ${req.originalUrl} not Found `,{cause:404})
})


app.use((err,req,res,next)=>{
    const statusCode = err.cause || 500
    return res.status(statusCode).json({message:err.message,stack:err.stack}) 
})

