const mongoose = require('mongoose');

const paperSchema = new mongoose.Schema({
  course: { type: String, required: true },
  year: { type: String, required: true },
  semester: { type: String, required: true },
  subject: { type: String, required: true },
  yearOfExam: { type: Number, required: true },
  fileUrl: { type: String, required: true },
  uploadedBy: { type: String, default: 'admin' },
  uploadDate: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Paper', paperSchema);