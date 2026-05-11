const express = require('express');
const Result = require('../models/Result');
const Exam = require('../models/Exam');
const Question = require('../models/Question');
const { authenticateToken } = require('./middleware');

const router = express.Router();

router.post('/submit', authenticateToken, async (req, res) => {
  try {
    const { examId, answers } = req.body;
    const exam = await Exam.findById(examId).populate('questions');
    if (!exam) {
      return res.status(404).json({ message: 'Exam not found.' });
    }

    const questionMap = new Map(exam.questions.map((q) => [q._id.toString(), q]));
    let score = 0;
    let totalMarks = 0;

    const detailedAnswers = answers.map((answer) => {
      const question = questionMap.get(answer.questionId);
      if (!question) return null;
      const correct = question.correctAnswer.trim().toLowerCase() === answer.selectedAnswer.trim().toLowerCase();
      const marksObtained = correct ? question.marks : 0;
      score += marksObtained;
      totalMarks += question.marks;
      return {
        question: question._id,
        selectedAnswer: answer.selectedAnswer,
        correct,
        marksObtained,
      };
    }).filter(Boolean);

    const result = await Result.create({
      student: req.user.id,
      exam: exam._id,
      answers: detailedAnswers,
      score,
      totalMarks,
    });

    res.json({ result, score, totalMarks });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Unable to submit exam.' });
  }
});

router.get('/me', authenticateToken, async (req, res) => {
  try {
    const results = await Result.find({ student: req.user.id })
      .populate('exam', 'title duration')
      .sort({ submittedAt: -1 });
    res.json(results);
  } catch (error) {
    res.status(500).json({ message: 'Unable to load results.' });
  }
});

router.get('/exam/:examId', authenticateToken, async (req, res) => {
  try {
    const results = await Result.find({ exam: req.params.examId })
      .populate('student', 'name email')
      .populate('exam', 'title');
    res.json(results);
  } catch (error) {
    res.status(500).json({ message: 'Unable to load exam results.' });
  }
});

module.exports = router;
