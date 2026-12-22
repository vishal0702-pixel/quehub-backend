const Subject = require('../models/subject');
const Year = require('../models/year');

const addsubject = async (req, res) => {
  try {
    const { subjectname, year } = req.body || {};

    if (!subjectname || !year) {
      return res.status(400).json({ message: 'subjectname and year ID are required' });
    }

    const newSubject = await Subject.create({
      subjectname: String(subjectname).trim(),
      year,
    });

    return res.status(201).json({ message: 'Subject added successfully', newSubject });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: 'Subject already exists' });
    }
    console.error('Error adding subject:', err.message);
    return res.status(500).json({ message: err.message || 'Server error' });
  }
};

const getsubject = async (req, res) => {
  try {
    const year = decodeURIComponent(req.params.year || '').trim();
    if (!year) {
      return res.status(400).json({ message: 'Year parameter is required' });
    }

    const academicyear = await Year.findOne({ year });
    if (!academicyear) {
      return res.status(404).json({ message: 'Academic year not found' });
    }

    const subjects = await Subject.find({ year: academicyear._id })
      .populate('year', 'year')
      .sort({ subjectname: 1 });

    return res.status(200).json(subjects);
  } catch (err) {
    console.error('Error fetching subjects:', err.message);
    return res.status(500).json({ message: 'Failed to fetch subjects' });
  }
};

module.exports = { addsubject, getsubject };
