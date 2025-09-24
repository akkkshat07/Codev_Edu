// This file explicitly applies the fix for the Classroom model
const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs');

// Load the classroom schema file content
const classroomPath = path.join(__dirname, 'models', 'Classroom.js');
let classroomCode = fs.readFileSync(classroomPath, 'utf8');

// Check if the fix is already applied
if (classroomCode.includes('return this.students ? this.students.filter')) {
  console.log('✅ Fix already applied to Classroom model');
} else {
  // Apply the fix
  classroomCode = classroomCode.replace(
    "classroomSchema.virtual('activeStudents').get(function() {\n  return this.students.filter(s => s.isActive);\n});",
    "classroomSchema.virtual('activeStudents').get(function() {\n  return this.students ? this.students.filter(s => s.isActive) : [];\n});"
  );
  
  // Write back the fixed code
  fs.writeFileSync(classroomPath, classroomCode, 'utf8');
  console.log('✅ Applied fix to Classroom model');
}

console.log('Fix script completed');