const express=require('express');
const app=express();
app.use(express.json());
app.get('/',(req,res)=>{
    res.send("Welcome to vyom drishti api");
})
app.post('/experiments',(req,res)=>{
    const {name,description} = req.body;
    console.log("Experiment:",name);
    console.log("Description:",description);
    res.send("Experiment data received");
    res.status(201).json({message:"Experiment created successfully",
        experiment:{
            name,
            description
        }
    });
});
app.listen(5000,()=>{
    console.log("Server is running on port 5000");
})