const mongoose = require('mongoose');
const { Schema } = mongoose;

const topicSchema = new Schema(
  {
    chapter: {
      type: Schema.Types.ObjectId,
      ref: 'Chapter',
      required: true,
    },
    topicname: {
      type: String,
      required: true,
      unique: true,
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
    notes: [
      {
        title: { type: String, required: true, trim: true },
        link: { type: String, required: true, trim: true },
      },
    ],
    videos: [
      {
        title: { type: String, required: true, trim: true },
        videolink: { type: String, required: true, trim: true },
      },
    ],
  },
  {
    timestamps: true,
  }
);

const Topics = mongoose.model('Topic', topicSchema);

module.exports = Topics;
