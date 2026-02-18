const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());

// Serve static files from the frontend folder
app.use(express.static(path.join(__dirname, "../frontend")));

// Serve index.html for the root route
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/index.html"));
});

// Fake database with expanded student records
const students = {
  "101": { id: "101", name: "Arun", age: 20, department: "CSE", yearOfStudy: "3rd Year", cgpa: 8.5 },
  "102": { id: "102", name: "Meera", age: 19, department: "ECE", yearOfStudy: "2nd Year", cgpa: 9.2 },
  "103": { id: "103", name: "Rahul", age: 21, department: "MECH", yearOfStudy: "4th Year", cgpa: 7.8 }
};

// Middleware
function loggerMiddleware(req, res, next) {
  console.log("Middleware: Request received");
  req.logStack = [];
  req.logStack.push("Middleware: Request intercepted");

  const id = req.params.id;
  const isValid = /^\d+$/.test(id) && id.length <= 3;

  if (!isValid) {
    req.logStack.push(`Middleware: VALIDATION FAILED - ID "${id}" is invalid`);
    req.logStack.push("Middleware: Blocking request (400 Bad Request)");
    return res.status(400).json({
      message: "Invalid ID: Must be an integer with max 3 digits",
      logs: req.logStack,
      data: null
    });
  }

  req.logStack.push(`Middleware: ID "${id}" validated successfully`);

  // We call next() to go to the backend
  next();

  // Note: In a real app, logic here runs AFTER backend. 
  // To visualize this, we ensure the backend handler doesn't send the response 
  // until we've added our "post-processing" log.
}

// Route
app.get("/student/:id", loggerMiddleware, (req, res) => {
  req.logStack.push("Backend: Searching database...");

  const student = students[req.params.id];

  if (!student) {
    req.logStack.push("Backend: Student record not found");
    return res.json({
      logs: req.logStack,
      data: null
    });
  }

  req.logStack.push("Backend: Found matching record");
  req.logStack.push("Backend: Constructing response payload");

  // Post-response middleware logic (simulated by adding to stack before res.json)
  req.logStack.push("Middleware: Finalizing request lifecycle");

  res.json({
    logs: req.logStack,
    data: student
  });
});

app.listen(5000, () => {
  console.log("Server running on port 5000");
});
