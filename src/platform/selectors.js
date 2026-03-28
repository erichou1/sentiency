/**
 * DOM selectors for supported LLM platforms.
 * Targets live production DOM as of early 2026; may require updates as platforms evolve.
 */
export const SELECTORS = {
  "claude.ai": {
    messageContainer: '[data-testid="conversation-content"]',
    userMessage: '[data-testid="human-turn-content"]',
    assistantMessage: '[data-testid="assistant-turn-content"]',
    toolResult: '[data-testid="tool-use-content"]',
    inputField: 'div[contenteditable="true"].ProseMirror',
    submitButton: 'button[aria-label="Send Message"]',
  },
  "chatgpt.com": {
    messageContainer: "main .flex.flex-col",
    userMessage: '[data-message-author-role="user"]',
    assistantMessage: '[data-message-author-role="assistant"]',
    toolResult: ".tool-use-result",
    inputField: "#prompt-textarea",
    submitButton: 'button[data-testid="send-button"]',
  },
  "chat.openai.com": {
    messageContainer: "main .flex.flex-col",
    userMessage: '[data-message-author-role="user"]',
    assistantMessage: '[data-message-author-role="assistant"]',
    toolResult: ".tool-use-result",
    inputField: "#prompt-textarea",
    submitButton: 'button[data-testid="send-button"]',
  },
  "gemini.google.com": {
    messageContainer: ".conversation-container",
    userMessage: ".user-query-content",
    assistantMessage: ".model-response-text",
    toolResult: ".tool-result",
    inputField: "rich-textarea .ql-editor",
    submitButton: "button.send-button",
  },
};
