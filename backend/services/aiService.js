require('dotenv').config();
const Groq = require('groq-sdk');

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

/**
 * Communicates with the Groq AI service to get advice based on the activity.
 * 
 * @param {string} activity - The habit or activity logged by the user.
 * @returns {Promise<string>} - The AI generated advice.
 */
async function getAIAdvice(activity) {
  try {
    const chatCompletion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: "You are an expert productivity and discipline coach named Coach AI. You help users build better habits, maintain streaks, overcome procrastination, and grow as a person. Whether they are logging a habit or asking for general advice, respond with concise, motivating, and actionable insights. Keep responses under 3 sentences unless the user specifically asks for more detail."
        },
        {
          role: "user",
          content: `I just did this: ${activity}`
        }
      ],
      model: "llama-3.3-70b-versatile",
      temperature: 0.7,
      max_tokens: 100,
    });

    return chatCompletion.choices[0]?.message?.content || "Keep up the good work! Consistency is key.";
  } catch (error) {
    console.error("=== GROQ AI ERROR ===");
    console.error("Message:", error.message);
    console.error("Status:", error.status);
    console.error("Full error:", JSON.stringify(error, null, 2));
    console.error("====================");
    return "Keep up the good work! (AI service temporarily unavailable)";
  }
}

module.exports = {
  getAIAdvice
};
