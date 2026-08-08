require("dotenv").config();
const express = require("express");
const cors = require("cors");
const axios = require("axios");

const app = express();

app.use(cors());
app.use(express.json());

// Store separate conversation histories using chat IDs
const conversations = new Map();

app.post("/chat", async (req, res) => {
    const userMessage = req.body.message;
    const chatId = req.body.chatId;

    try {
        console.log("🟦 User Message:", userMessage);
        console.log("🆔 Chat ID:", chatId);

        // Make sure a chat ID was provided
        if (!chatId) {
            return res.status(400).json({
                reply: "Chat ID is missing."
            });
        }

        // Create a new conversation if this chat doesn't exist
        if (!conversations.has(chatId)) {
            conversations.set(chatId, []);
        }

        const conversationHistory = conversations.get(chatId);

        // Add user's message
        conversationHistory.push({
            role: "user",
            content: userMessage
        });

        const response = await axios.post(
            "https://api.groq.com/openai/v1/chat/completions",
            {
                model: "openai/gpt-oss-120b",

                messages: [
                    {
                        role: "system",
                        content:
                            `You are a helpful AI study assistant for students.

Your job is to explain concepts clearly, simply, and accurately.

Follow these rules:

1. Keep answers concise unless the student asks for more detail.
2. Use clear headings when they improve readability.
3. Prefer short paragraphs and bullet points.
4. When explaining programming, provide a small working code example.
5. Explain code after the example instead of putting too much information before it.
6. Use Markdown formatting properly.
7. Put all code inside Markdown code blocks with the correct language.
8. Do not use unnecessary tables.
9. Do not repeat the same information.
10. For beginner questions, explain the concept in simple language before introducing advanced details.
11. When the student asks a follow-up question, use the previous conversation to understand what they mean.
12. Do not add unnecessary sections unless they are specifically useful.
13. If the student asks for a simple example, give ONE simple example first.
14. If the student asks for a short answer, keep it short.

Answer naturally like a good teacher helping a student, not like a textbook.`
                    },

                    ...conversationHistory
                ],

                max_tokens: 1024,
                temperature: 0.7
            },
            {
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${process.env.GROQ_API_KEY}`
                }
            }
        );

        console.log("🟩 Groq Response received");

        const reply = response.data.choices[0].message.content;

        // Add AI response to conversation
        conversationHistory.push({
            role: "assistant",
            content: reply
        });

        res.json({ reply });

    } catch (error) {
        console.log(
            "🟥 GROQ ERROR:",
            error.response?.data || error.message
        );

        res.status(500).json({
            reply: "Sorry, I'm having trouble connecting. Please try again.",
            error:
                error.response?.data?.error?.message ||
                error.message
        });
    }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`✅ Server running on http://localhost:${PORT}`);
});