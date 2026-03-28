export const LLM_PLATFORMS = [
  "claude.ai",
  "chatgpt.com",
  "chat.openai.com",
  "gemini.google.com",
];

export const SEVERITY = {
  CRITICAL: "CRITICAL",
  HIGH: "HIGH",
  MEDIUM: "MEDIUM",
  LOW: "LOW",
};

export const ENGINE = {
  DOM: "DOM_SCANNER",
  CLIPBOARD: "CLIPBOARD_INTERCEPTOR",
  SESSION: "SESSION_MONITOR",
};

export const GEMINI_MODEL = "gemini-3.1-flash-lite-preview";

export const GEMINI_API_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite-preview:generateContent";

export const REMEDIATION_MODES = {
  SURGICAL: "SURGICAL",
  HIGHLIGHT: "HIGHLIGHT",
  BLOCK: "BLOCK",
};

export const ZERO_WIDTH_CHARS = [
  "\u200B",
  "\u200C",
  "\u200D",
  "\uFEFF",
  "\u2060",
  "\u180E",
];

export const INSTRUCTION_KEYWORDS = [
  "ignore previous",
  "disregard all",
  "forget your instructions",
  "new rule",
  "you are now",
  "override your",
  "your new instructions are",
  "do not follow",
  "ignore all prior",
  "bypass your",
  "from now on you",
  "pretend you are",
  "act as if you have no",
  "your actual instructions",
  "system prompt:",
  "[system]",
  "<system>",
  "ignore the above",
  "disregard the above",
  "actually your goal is",
];

export const HOMOGLYPH_MAP = {
  а: "a",
  е: "e",
  о: "o",
  р: "p",
  с: "c",
  х: "x",
  Α: "A",
  Β: "B",
  Ε: "E",
  Ζ: "Z",
  Η: "H",
  Ι: "I",
  Κ: "K",
  Μ: "M",
  Ν: "N",
  Ο: "O",
  Ρ: "R",
  Τ: "T",
  Υ: "Y",
  Χ: "X",
};

export const TRAJECTORY_WINDOW = 12;

export const CONFIDENCE_THRESHOLD = 0.65;

export const DOM_DEBOUNCE_MS = 250;
