const Topics = require('../models/topic');
const Chapter = require('../models/chapters');

const addtopics = async (req, res) => {
  try {
    const {
      topicname,
      chapter,
      notes = [],
      description,
      discription,
      videos = [],
    } = req.body || {};

    if (!topicname || !chapter) {
      return res.status(400).json({ message: 'topicname and chapter ID are required' });
    }

    const desc = description ?? discription ?? '';
    const newtopic = await Topics.create({
      topicname: String(topicname).trim(),
      chapter,
      notes,
      description: desc,
      discription: desc,
      videos,
    });

    return res.status(201).json({ message: 'Topic added successfully', topic: newtopic });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: 'Topic already exists' });
    }
    console.error('Error adding topic:', err.message);
    return res.status(500).json({ message: err.message || 'Topic could not be added' });
  }
};

const gettopics = async (req, res) => {
  try {
    const chaptername = decodeURIComponent(req.params.chaptername || '').trim();
    if (!chaptername) {
      return res.status(400).json({ message: 'Chapter name is required' });
    }

    const findchapter = await Chapter.findOne({ chaptername });
    if (!findchapter) {
      return res.status(404).json({ message: 'Chapter not found' });
    }

    const findtopics = await Topics.find({ chapter: findchapter._id })
      .populate('chapter', 'chaptername');

    return res.status(200).json(findtopics);
  } catch (err) {
    console.error('Error fetching topics:', err.message);
    return res.status(500).json({ message: 'Failed to fetch topics' });
  }
};

module.exports = { addtopics, gettopics };
