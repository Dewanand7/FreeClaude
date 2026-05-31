#!/usr/bin/env node

const Anthropic = require("@anthropic-ai/sdk");
const readline = require("readline");
const fs = require("fs");
const path = require("path");

// Load settings from .claude/settings.local.json
const settingsPath = path.join(__dirname, ".claude", "settings.local.json");
const settings = JSON.parse(fs.readFileSync(settingsPath, "utf-8"));

const client = new Anthropic({
  apiKey: settings.env.ANTHROPIC_AUTH_TOKEN,
  baseURL: settings.env.ANTHROPIC_BASE_URL,
});

const model = settings.env.ANTHROPIC_DEFAULT_HAIKU_MODEL;
const conversationHistory = [];

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

async function chat(userMessage) {
  conversationHistory.push({
    role: "user",
    content: userMessage,
  });

  try {
    const response = await client.messages.create({
      model: model,
      max_tokens: 1024,
      system:
        "You are a helpful assistant. Provide clear, concise answers.",
      messages: conversationHistory,
    });

    // Find the text content in the response (skip thinking blocks)
    const textContent = response.content.find(
      (block) => block.type === "text"
    );
    if (!textContent) {
      console.error("\n❌ No text content in response");
      return null;
    }

    const assistantMessage = textContent.text;
    conversationHistory.push({
      role: "assistant",
      content: assistantMessage,
    });

    return assistantMessage;
  } catch (error) {
    console.error("\n❌ Error calling API:", error.message);
    if (error.response) {
      console.error("Response status:", error.response.status);
      console.error("Response data:", JSON.stringify(error.response.data, null, 2));
    }
    if (error.code) {
      console.error("Error code:", error.code);
    }
    return null;
  }
}

async function main() {
  console.log(`🚀 FreeClaude CLI - Using ${model}`);
  console.log(
    'Type your message and press Enter (type "exit" to quit, "clear" to reset conversation)\n'
  );

  const askQuestion = () => {
    rl.question("You: ", async (input) => {
      if (input.toLowerCase() === "exit") {
        console.log("Goodbye!");
        rl.close();
        return;
      }

      if (input.toLowerCase() === "clear") {
        conversationHistory.length = 0;
        console.log("Conversation cleared.\n");
        askQuestion();
        return;
      }

      if (!input.trim()) {
        askQuestion();
        return;
      }

      process.stdout.write("Claude: ");
      const response = await chat(input);

      if (response) {
        console.log(response);
      }
      console.log();
      askQuestion();
    });
  };

  askQuestion();
}

main().catch(console.error);
