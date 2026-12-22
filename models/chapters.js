const mongoose = require('mongoose');
const { Schema } = mongoose;

const chapterSchema = new Schema(
  {
    subject: {
      type: Schema.Types.ObjectId,
      ref: 'Subject',
      required: true,
    },
    chaptername: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    // Kept for backwards compatibility with existing MongoDB documents
    discription: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

const Chapter = mongoose.model('Chapter', chapterSchema);

module.exports = Chapter;
