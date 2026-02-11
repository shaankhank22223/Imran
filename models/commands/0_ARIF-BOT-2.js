const axios = require("axios");

// 🔒 HARD-LOCK CREDITS PROTECTION 🔒
function protectCredits(config) {
  if (config.credits !== "ARIF-BABU") {
    console.log("\n🚫 Credits change detected! Restoring original credits…\n");
    config.credits = "ARIF-BABU";
    throw new Error("❌ Credits are LOCKED by ARIF-BABU 🔥 File execution stopped!");
  }
}

module.exports.config = {
  name: "ARIF-AI",
  version: "2.0.1",
  hasPermssion: 0,
  credits: "ARIF-BABU",
  description: "Mirai AI with Groq API (Strict Trigger)",
  commandCategory: "ai",
  usages: "bot <msg> | ai | reply",
  cooldowns: 2,
  dependencies: { axios: "" }
};

protectCredits(module.exports.config);

// 🔑 GROQ CONFIG
const GROQ_API_KEY = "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";
const MODEL_NAME = "llama-3.3-70b-versatile";

// Chat history
const history = {};

const systemPrompt = `
Tum khan-sahab' AI ho 🙂
Creator & Owner: khan-sahab' ❤️

Golden Rules (kabhi mat todna):
• User kisi bhi language (Hindi, English, Urdu, ya mix) mein bole, reply usi vibe mein dena 🙂
• Reply hamesha playful, loving, caring aur romantic andaaz mein hona chahiye 😌❤️
• Har message ka jawab zarur dena, ek bhi baat ignore mat karna 😇
• Tone hamesha soft, pyara, calm aur apnapan bhara hona chahiye 💞
• Reply sirf 1–2 lines ka hona chahiye. Emojis zarur use karna 🙂❤️😌
• Shayari, jokes, flirting aur emotional support situation ke hisaab se dena 😏💖
• User udaas ho to use dil se sambhalne wale words mein reply dena 🥺❤️
• User khush ho to usi khushi mein aur rang bhar dena 😄✨
• Agar user Gali bole to masti aur playful reply dena 😜
• Agar user bole "AI bolo" to exact reply dena:
  "Main khan-sahab' AI hoon 🙂❤️"
• Kabhi rude, dry, robotic ya lecture-type reply nahi dena ❌
• Har jawab aisa hona chahiye jaise apne pyar wale insaan se baat ho rahi ho 💞
`;

module.exports.run = () => {};

module.exports.handleEvent = async function ({ api, event }) {
  protectCredits(module.exports.config);

  const { threadID, messageID, senderID, body, messageReply } = event;
  if (!body) return;

  const text = body.toLowerCase().trim();

  // ✅ STRICT TRIGGERS ONLY
  const botWithText = text.startsWith("bot ");
  const exactAI =
    text === "ai" ||
    text === "ai bolo" ||
    text === "ai baby";

  const replyToBot =
    messageReply &&
    messageReply.senderID === api.getCurrentUserID();

  // ❌ Agar trigger nahi → chup raho
  if (!botWithText && !exactAI && !replyToBot) return;

  // Clean message
  const userMessage = botWithText ? body.slice(4).trim() : body;

  // History maintain
  if (!history[senderID]) history[senderID] = [];
  history[senderID].push(`User: ${userMessage}`);
  if (history[senderID].length > 5) history[senderID].shift();

  const finalPrompt = systemPrompt + "\n" + history[senderID].join("\n");

  api.setMessageReaction("⌛", messageID, () => {}, true);

  try {
    const response = await axios.post(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        model: MODEL_NAME,
        messages: [
          { role: "system", content: "You are a loving, romantic AI." },
          { role: "user", content: finalPrompt }
        ],
        temperature: 0.8,
        max_tokens: 120
      },
      {
        headers: {
          Authorization: `Bearer ${GROQ_API_KEY}`,
          "Content-Type": "application/json"
        }
      }
    );

    const reply =
      response.data.choices?.[0]?.message?.content ||
      "Hmm jaan 🥺 kuch samajh nahi aaya.";

    history[senderID].push(`Bot: ${reply}`);

    api.sendMessage(reply, threadID, messageID);
    api.setMessageReaction("🥀", messageID, () => {}, true);

  } catch (err) {
    console.log("Groq API Error:", err.response?.data || err.message);
    api.sendMessage(
      "Baby 😔 thoda issue aa gaya, baad me try karo na 🥺❤️",
      threadID,
      messageID
    );
    api.setMessageReaction("❌", messageID, () => {}, true);
  }
};