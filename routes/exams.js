const express = require('express');
const Exam = require('../models/Exam');
const Question = require('../models/Question');
const { authenticateToken, requireAdmin } = require('./middleware');

const router = express.Router();

router.get('/', authenticateToken, async (req, res) => {
  try {
    const exams = await Exam.find({ isActive: true }).select('title description duration isActive');
    res.json(exams);
  } catch (error) {
    res.status(500).json({ message: 'Unable to fetch exams.' });
  }
});

router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const exam = await Exam.findById(req.params.id).populate({
      path: 'questions',
      select: 'text options marks',
    });
    if (!exam) {
      return res.status(404).json({ message: 'Exam not found.' });
    }
    res.json(exam);
  } catch (error) {
    res.status(500).json({ message: 'Unable to load exam.' });
  }
});

router.post('/', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { title, description, duration } = req.body;
    const exam = await Exam.create({ title, description, duration, isActive: true });
    res.status(201).json(exam);
  } catch (error) {
    res.status(500).json({ message: 'Unable to create exam.' });
  }
});

router.put('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { title, description, duration, isActive } = req.body;
    const exam = await Exam.findByIdAndUpdate(
      req.params.id,
      { title, description, duration, isActive },
      { new: true }
    );
    res.json(exam);
  } catch (error) {
    res.status(500).json({ message: 'Unable to update exam.' });
  }
});

router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    await Exam.findByIdAndDelete(req.params.id);
    await Question.deleteMany({ exam: req.params.id });
    res.json({ message: 'Exam deleted.' });
  } catch (error) {
    res.status(500).json({ message: 'Unable to delete exam.' });
  }
});

module.exports = router;
