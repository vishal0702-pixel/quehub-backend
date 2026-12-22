const Chapter = require('../models/chapters');
const Subject = require('../models/subject');

const addchapters = async (req, res) => {
  try {
    const { chaptername, subject, description, discription } = req.body || {};
    if (!chaptername || !subject) {
      return res.status(400).json({ message: 'chaptername and subject ID are required' });
    }

    const desc = description ?? discription ?? '';
    const newchapter = await Chapter.create({
      chaptername: String(chaptername).trim(),
      subject,
      description: desc,
      discription: desc,
    });

    return res.status(201).json({ message: 'Chapter added successfully', chapter: newchapter });
  } catch (err) {
    console.error('Error adding chapter:', err.message);
    return res.status(500).json({ message: err.message || 'Chapter could not be added' });
  }
};

// GET CHAPTERS BY SUBJECT NAME
const getchapters = async (req, res) => {
  try {
    const subjectname = decodeURIComponent(req.params.subjectname || '').trim();
    if (!subjectname) {
      return res.status(400).json({ message: 'Subject name is required' });
    }

    const clickedsubject = await Subject.findOne({ subjectname });
    if (!clickedsubject) {
      return res.status(404).json({ message: 'Subject not found' });
    }

    const chapters = await Chapter.find({ subject: clickedsubject._id })
      .populate('subject', 'subjectname');

    return res.status(200).json(chapters);
  } catch (err) {
    console.error('Error fetching chapters:', err.message);
    return res.status(500).json({ message: 'Error fetching chapters' });
  }
};

module.exports = { addchapters, getchapters };
