const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// Fake database
const students = {
  "101": { id: "101", name: "Arun", department: "CSE" },
  "102": { id: "102", name: "Meera", department: "ECE" },
  "103": { id: "103", name: "Rahul", department: "MECH" }
};

// Middleware
function loggerMiddleware(req, res, next) {
  console.log("Middleware: Request received");
  req.logStack = [];
  req.logStack.push("Middleware: Request intercepted");

  if (!req.params.id) {
    req.logStack.push("Middleware: Invalid ID");
  } else {
    req.logStack.push("Middleware: ID validated");
  }

  next();
}

// Route
app.get("/student/:id", loggerMiddleware, (req, res) => {
  req.logStack.push("Backend: Searching database");

  const student = students[req.params.id];

  if (!student) {
    req.logStack.push("Backend: Student not found");
    return res.json({
      logs: req.logStack,
      data: null
    });
  }

  req.logStack.push("Backend: Student found");
  req.logStack.push("Backend: Sending response");

  res.json({
    logs: req.logStack,
    data: student
  });
});

app.listen(5000, () => {
  console.log("Server running on port 5000");
});
