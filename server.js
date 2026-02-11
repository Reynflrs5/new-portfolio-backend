const express = require("express");
const cors = require("cors");
const axios = require("axios");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

// Personal info
const personalInfo = {
  name: "Jashley Rain Flores",
  age: 20,
  about:
    "Hi! I’m a 3rd-year student at Pampanga State University, passionate about technology and creative problem-solving. I’m an aspiring web developer with a keen interest in building modern and user-friendly websites. I enjoy learning new programming skills, exploring web design trends, and turning ideas into functional digital experiences."
};

// Helper to check if message is personal
function checkPersonal(message) {
  const msg = message.toLowerCase();
  if (msg.includes("name") || msg.includes("who are you")) return "name";
  if (msg.includes("age")) return "age";
  if (msg.includes("about")) return "about";
  return null;
}

// Chat endpoint
app.post("/chat", async (req, res) => {
  const userMessage = req.body.message || "";

  try {
    // Greet user
    if (/hi|hello|hey|greetings/i.test(userMessage)) {
      return res.json({
        reply: "Hi 👋 Welcome! Ask me any IT-related question or something about me."
      });
    }

    // Personal question
    const personal = checkPersonal(userMessage);
    if (personal) {
      let reply = "";
      if (personal === "name") reply = `My name is ${personalInfo.name}.`;
      else if (personal === "age") reply = `I am ${personalInfo.age} years old.`;
      else if (personal === "about") reply = personalInfo.about;

      return res.json({ reply });
    }

    // IT / other questions: send to Gemini
    const response = await axios.post(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent",
      {
        contents: [
          { parts: [{ text: userMessage }] }
        ]
      },
      {
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": process.env.GEMINI_API_KEY
        }
      }
    );

    const reply =
      response.data.candidates[0]?.content.parts[0].text ||
      "Sorry, I can only answer IT or personal questions about me.";

    res.json({ reply });
  } catch (error) {
    console.error(error.response?.data || error.message);
    res.status(500).json({
      reply: "Server error. Please try again."
    });
  }
});

// Bind to Render's PORT or default 5000
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Backend running on port ${PORT}`);
});
