const express=require('express');
const app=express();
app.use(express.json());
app.get('/',(req,res)=>{
    res.send("Welcome to vyom drishti api");
})
app.post('/experiments',(req,res)=>{
    const experiment=req.body;
    console.log(experiment);
    res.send("Experiment data received");
})
app.listen(5000,()=>{
    console.log("Server is running on port 5000");
})