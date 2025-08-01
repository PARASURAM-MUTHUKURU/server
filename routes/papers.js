const express = require('express');
const router = express.Router();
const Paper = require('../models/Paper');
const cloudinary = require('cloudinary').v2;
const multer = require('multer');
const upload = multer({ 
  dest: 'uploads/', 
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// Search papers
router.get('/', async (req, res) => {
  try {
    const { course, year, semester, subject } = req.query;
    const query = {};
    if (course) query.course = course;
    if (year) query.year = year;
    if (semester) query.semester = semester;
    if (subject) query.subject = subject;
    const papers = await Paper.find(query);
    res.json(papers);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Upload paper
router.post('/', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }
    if (!req.body.course || !req.body.year || !req.body.semester || !req.body.subject || !req.body.yearOfExam) {
      return res.status(400).json({ error: 'All fields are required' });
    }
    const yearOfExam = parseInt(req.body.yearOfExam);
    if (yearOfExam < 2000 || yearOfExam > 2025) {
      return res.status(400).json({ error: 'Invalid exam year (2000-2025)' });
    }
    const result = await cloudinary.uploader.upload(req.file.path, {
      resource_type: 'raw',
      folder: 'question_papers'
    });
    const paper = new Paper({
      course: req.body.course,
      year: req.body.year,
      semester: req.body.semester,
      subject: req.body.subject,
      yearOfExam: yearOfExam,
      fileUrl: result.secure_url,
      uploadedBy: req.body.uploadedBy || 'admin'
    });
    await paper.save();
    res.json({ message: 'Paper uploaded', fileUrl: result.secure_url });
  } catch (error) {
    res.status(500).json({ error: 'Upload failed' });
  }
});

module.exports = router;