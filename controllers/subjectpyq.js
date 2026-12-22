const PYQ = require('../models/pyq');
const Subject = require('../models/subject');

const addpyq = async (req, res) => {
  try {
    const { subject, files } = req.body || {};
    if (!subject || !Array.isArray(files) || files.length === 0) {
      return res.status(400).json({ message: 'subject ID and at least one file are required' });
    }

    const newpyqfile = await PYQ.create({ subject, files });
    return res.status(201).json({ message: 'PYQ file added successfully', pyq: newpyqfile });
  } catch (err) {
    console.error('Error adding PYQ:', err.message);
    return res.status(500).json({ message: err.message || 'PYQ could not be added' });
  }
};

const getpyq = async (req, res) => {
  try {
    const subjectname = decodeURIComponent(req.params.subjectname || '').trim();
    if (!subjectname) {
      return res.status(400).json({ message: 'Subject name is required' });
    }

    const findsubject = await Subject.findOne({ subjectname });
    if (!findsubject) {
      return res.status(404).json({ message: 'Subject not found' });
    }

    const findpyqfile = await PYQ.find({ subject: findsubject._id })
      .populate('subject', 'subjectname');

    return res.status(200).json(findpyqfile);
  } catch (err) {
    console.error('Error in getpyq:', err.message);
    return res.status(500).json({ message: 'Failed to fetch PYQs' });
  }
};

module.exports = { addpyq, getpyq };
