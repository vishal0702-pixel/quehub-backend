const Year = require('../models/year');

const YEAR_ORDER = {
  first_year: 1,
  second_year: 2,
  third_year: 3,
  fourth_year: 4,
};

const yearAdding = async (req, res) => {
  try {
    const { year } = req.body || {};
    if (!year || typeof year !== 'string') {
      return res.status(400).json({ message: 'year is required' });
    }

    const addYear = await Year.create({ year: year.trim() });
    return res.status(201).json(addYear);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: 'Academic year already exists' });
    }
    console.error('Error adding year:', err.message);
    return res.status(500).json({ message: err.message || 'Year could not be added' });
  }
};

const yearchoice = async (req, res) => {
  try {
    const result = await Year.find({});
    result.sort((a, b) => (YEAR_ORDER[a.year] || 99) - (YEAR_ORDER[b.year] || 99));
    return res.status(200).json(result);
  } catch (err) {
    console.error('Error fetching years:', err.message);
    return res.status(500).json({ message: 'Failed to fetch academic years' });
  }
};

module.exports = { yearAdding, yearchoice };
