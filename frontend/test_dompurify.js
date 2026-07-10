const DOMPurify = require('isomorphic-dompurify');
console.log("Input:", "This is a test file for NeuroNotes AI");
console.log("Output:", DOMPurify.sanitize("This is a test file for NeuroNotes AI"));
