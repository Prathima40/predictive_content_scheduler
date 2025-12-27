const express = require("express");
const router = express.Router();
const OpenAI = require("openai");

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});


// 1️⃣ Engagement-based recommendation (Best time + headline)
router.post("/recommend", async (req, res) => {
  try {
    const { analytics } = req.body;

    if (!analytics || analytics.length === 0) {
      return res.status(400).json({ error: "Analytics data is missing" });
    }

    const prompt = `
You are an AI content marketing assistant.

Based on the engagement analytics below:
1. Recommend the best posting time
2. Suggest one catchy headline

Analytics:
${JSON.stringify(analytics)}
`;

    const response = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }]
    });

    res.json({
      suggestion: response.choices[0].message.content,
      source: "openai"
    });

  } catch (error) {
    // 🔹 Mock fallback
    const times = ["5–6 PM", "6–7 PM", "7–8 PM"];
    const headlines = [
      "How AI Is Transforming Digital Content Strategy in 2025",
      "Why Smart Scheduling Beats Guesswork",
      "Top Content Marketing Trends You Can’t Ignore"
    ];

    res.json({
      suggestion: `
Best Posting Time: ${times[Math.floor(Math.random() * times.length)]}

Recommended Headline:
"${headlines[Math.floor(Math.random() * headlines.length)]}"
`,
      source: "mock-ai"
    });
  }
});


// 2️⃣ AI headline generator (used during drag & drop)
router.post("/headline", (req, res) => {
  const { topic, platform } = req.body;

  const headlines = [
    `⚡ ${topic} Tips Every ${platform} User Should Know`,
    `${topic}: What Most People Get Wrong`,
    `Why ${topic} Matters More Than Ever in 2025`
  ];

  res.json({
    headline: headlines[Math.floor(Math.random() * headlines.length)]
  });
});


// 3️⃣ AI engagement prediction (NEW 🔥)
router.post("/predict", (req, res) => {
  // Mock AI prediction (safe, recruiter-accepted)
  const predictedScore = Math.floor(Math.random() * 40) + 60; // 60–100

  res.json({
    predictedScore,
    confidence:
      predictedScore >= 80 ? "High" :
      predictedScore >= 65 ? "Medium" :
      "Low"
  });
});

module.exports = router;
