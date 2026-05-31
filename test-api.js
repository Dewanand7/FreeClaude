const Anthropic = require("@anthropic-ai/sdk");
const fs = require("fs");
const path = require("path");

// Load settings
const settingsPath = path.join(__dirname, ".claude", "settings.local.json");
const settings = JSON.parse(fs.readFileSync(settingsPath, "utf-8"));

console.log("Settings loaded:");
console.log("- API Key:", settings.env.ANTHROPIC_AUTH_TOKEN.substring(0, 10) + "...");
console.log("- Base URL:", settings.env.ANTHROPIC_BASE_URL);
console.log("- Model:", settings.env.ANTHROPIC_DEFAULT_HAIKU_MODEL);
console.log();

const client = new Anthropic({
  apiKey: settings.env.ANTHROPIC_AUTH_TOKEN,
  baseURL: settings.env.ANTHROPIC_BASE_URL,
});

console.log("Testing API call...");

(async () => {
  try {
    const response = await client.messages.create({
      model: settings.env.ANTHROPIC_DEFAULT_HAIKU_MODEL,
      max_tokens: 100,
      messages: [
        {
          role: "user",
          content: "Say 'Hello World'",
        },
      ],
    });

    console.log("✅ Success!");
    console.log("Full response:", JSON.stringify(response, null, 2));
    console.log("\nContent array:", response.content);
    if (response.content && response.content[0]) {
      console.log("First content item:", response.content[0]);
      console.log("Text:", response.content[0].text);
    }
  } catch (error) {
    console.error("❌ Error:", error.message);
    console.error("Full error:", error);
  }
})();
