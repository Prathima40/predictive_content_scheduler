const mongoose = require("mongoose");

const PostSchema = new mongoose.Schema({
  title: String,
  platform: {
    type: String,
    default: "Twitter"
  },
  content: String,
  publishedAt: Date,
  scheduledAt: Date,

  engagement: {
    likes: Number,
    shares: Number,
    comments: Number
  },

  predictedEngagement: Number
});

module.exports = mongoose.model("Post", PostSchema);
