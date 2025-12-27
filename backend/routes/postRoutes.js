const express = require("express");
const router = express.Router();
const Post = require("../models/Post");

// Add post
router.post("/", async (req, res) => {
  const post = new Post(req.body);
  await post.save();
  res.json(post);
});

// Get all posts
router.get("/", async (req, res) => {
  const posts = await Post.find();
  res.json(posts);
});

// Engagement analytics (day + hour)
router.get("/analytics", async (req, res) => {
  const result = await Post.aggregate([
    { $match: { publishedAt: { $ne: null } } },
    {
      $addFields: {
        hour: { $hour: "$publishedAt" },
        day: { $dayOfWeek: "$publishedAt" },
        totalEngagement: {
          $add: [
            "$engagement.likes",
            "$engagement.shares",
            "$engagement.comments"
          ]
        }
      }
    },
    {
      $group: {
        _id: { day: "$day", hour: "$hour" },
        avgEngagement: { $avg: "$totalEngagement" }
      }
    },
    { $sort: { avgEngagement: -1 } }
  ]);

  res.json(result);
});

// Update scheduled date
router.put("/:id/schedule", async (req, res) => {
  const { scheduledAt } = req.body;

  const updatedPost = await Post.findByIdAndUpdate(
    req.params.id,
    { scheduledAt },
    { new: true }
  );

  res.json(updatedPost);
});
// 📤 Export Scheduled Posts as CSV
router.get("/export/csv", async (req, res) => {
  try {
    const posts = await Post.find({ scheduledAt: { $ne: null } });

    let csv = "Title,Platform,Scheduled Time\n";

    posts.forEach(post => {
      csv += `"${post.title}","${post.platform || "Twitter"}","${post.scheduledAt}"\n`;
    });

    res.header("Content-Type", "text/csv");
    res.header("Content-Disposition", "attachment; filename=scheduled_posts.csv");
    res.send(csv);

  } catch (err) {
    res.status(500).json({ error: "Failed to export CSV" });
  }
});

module.exports = router;
