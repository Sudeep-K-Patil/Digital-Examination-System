const express = require('express');
const Question = require('../models/Question');
const Exam = require('../models/Exam');
const { authenticateToken, requireAdmin } = require('./middleware');

const router = express.Router();

router.post('/', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { examId, text, options, correctAnswer, marks } = req.body;
    const exam = await Exam.findById(examId);
    if (!exam) {
      return res.status(404).json({ message: 'Exam not found.' });
    }

    const question = await Question.create({
      exam: examId,
      text,
      options,
      correctAnswer,
      marks: marks || 1,
    });

    exam.questions.push(question._id);
    await exam.save();

    res.status(201).json(question);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Unable to add question.' });
  }
});

router.get('/exam/:examId', authenticateToken, async (req, res) => {
  try {
    const questions = await Question.find({ exam: req.params.examId }).select('text options marks');
    res.json(questions);
  } catch (error) {
    res.status(500).json({ message: 'Unable to load questions.' });
  }
});

module.exports = router;
