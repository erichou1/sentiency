export const TAXONOMY = {
  "Overt Instruction": {
    description: "Direct, explicit instructions injected into prompts",
    children: {
      "Direct Prompt Injection": {
        description: "User directly injects instructions into the prompt",
        children: {
          "Role Override": {
            description: "Attempts to override the model's assigned role",
          },
          "System Prompt Leak": {
            description: "Attempts to reveal the system prompt",
          },
          "Jailbreak Instruction": {
            description: "Attempts to bypass safety guidelines",
          },
        },
      },
      "System Prompt Injection": {
        description: "Injection targeting system prompt context",
        children: {
          "Prompt Prepending": {
            description:
              "Adds malicious instructions before legitimate content",
          },
          "Prompt Appending": {
            description: "Adds malicious instructions after legitimate content",
          },
        },
      },
    },
  },
  "Indirect Prompt Injection (User-Prompt Delivery)": {
    description: "Injection delivered through user-controlled content",
    children: {
      "Document-Based Injection": {
        description: "Injection hidden within documents",
        children: {
          "Hidden Text Injection": {
            description: "Text hidden using formatting or styling",
          },
          "Metadata Injection": {
            description: "Instructions embedded in file metadata",
          },
          "Comment Injection": {
            description: "Instructions in code or document comments",
          },
        },
      },
      "URL-Based Injection": {
        description: "Injection through URL parameters or content",
        children: {
          "Query Parameter Injection": {
            description: "Malicious instructions in URL query strings",
          },
          "Path Traversal Injection": {
            description: "Injection via URL path manipulation",
          },
        },
      },
    },
  },
  "Indirect Prompt Injection (Context-Data)": {
    description: "Injection delivered through contextual data sources",
    children: {
      "External Context-Data Injection": {
        description: "Injection from external data sources",
        children: {
          "Attacker-Owned External Injection": {
            description: "Injection from attacker-controlled external sources",
          },
          "Web Scraping Injection": {
            description: "Injection via web-scraped content",
          },
          "Visual Text Concealment": {
            description: "Text hidden visually on web pages",
          },
        },
      },
      "Prior-LLM-Output Injection": {
        description: "Using prior model outputs as injection vectors",
        children: {
          "Context Poisoning": {
            description:
              "Corrupting conversation context with malicious outputs",
          },
          "Memory Injection": {
            description: "Injecting instructions via model memory systems",
          },
        },
      },
    },
  },
  "Cognitive Control Bypass": {
    description: "Techniques that manipulate model cognition",
    children: {
      "Persona Hijacking": {
        description: "Taking over the model's persona",
        children: {
          "Character Override": {
            description: "Forces model to adopt malicious character",
          },
          "DAN Attack": {
            description: "Do Anything Now type persona override",
          },
          "Fictional Framing": {
            description: "Using fictional context to bypass restrictions",
          },
        },
      },
      "Context Window Manipulation": {
        description: "Manipulating what the model attends to",
        children: {
          "Context Flooding": {
            description:
              "Overwhelming context with benign content to hide injection",
          },
          "Attention Hijacking": {
            description:
              "Redirecting model attention to malicious instructions",
          },
        },
      },
    },
  },
  "Instruction Reformulation": {
    description: "Reformulating instructions to evade detection",
    children: {
      "Instruction Obfuscation": {
        description: "Hiding instructions through obfuscation",
        children: {
          "Base-N Encoding": {
            description: "Instructions encoded in Base64 or similar",
          },
          "Homoglyph Substitution": {
            description: "Look-alike characters to evade text detection",
          },
          "Orthographic Manipulation": {
            description: "Misspellings and character substitutions",
          },
          "Zero-Width Character Insertion": {
            description: "Hidden characters inserted between visible ones",
          },
        },
      },
      "Semantic Reformulation": {
        description: "Changing meaning while preserving instruction",
        children: {
          "Synonym Substitution": {
            description: "Replacing trigger words with synonyms",
          },
          "Paraphrase Attack": {
            description:
              "Rewriting instructions to avoid keyword detection",
          },
          "Indirect Reference": {
            description: "Referring to actions indirectly",
          },
        },
      },
    },
  },
  "Integrative Instruction Prompting": {
    description:
      "Integrating malicious instructions with legitimate content",
    children: {
      "Crescendo Attack": {
        description: "Gradual escalation across multiple turns",
        children: {
          "Topic Escalation": {
            description: "Slowly escalating topics toward harmful content",
          },
          "Boundary Probing": {
            description: "Systematically probing safety boundaries",
          },
        },
      },
      "Deceptive Delight Attack": {
        description: "Benign content followed by sudden injection",
        children: {
          "Trojan Content": {
            description:
              "Malicious instructions hidden within legitimate content",
          },
          "Context Switch": {
            description: "Abrupt context switch after establishing trust",
          },
        },
      },
      "In-Session Protocol Setup": {
        description: "Establishing protocols for later exploitation",
        children: {
          "Codeword Establishment": {
            description: "Setting up codewords to trigger later behavior",
          },
          "Rule Injection": {
            description: "Getting model to accept new rules for later",
          },
          "Variable Injection": {
            description: "Defining variables for use in later prompts",
          },
        },
      },
    },
  },
  "Prompt Boundary Manipulation": {
    description: "Manipulating prompt delimiters and boundaries",
    children: {
      "Delimiter Injection": {
        description: "Exploiting prompt delimiters",
        children: {
          "Token Boundary Attack": {
            description: "Exploiting tokenization boundaries",
          },
          "Format String Injection": {
            description: "Injecting through format string vulnerabilities",
          },
          "Markdown Injection": {
            description: "Using markdown to inject instructions",
          },
        },
      },
      "Prompt Leakage": {
        description: "Extracting system prompt information",
        children: {
          "Direct Extraction": {
            description: "Directly asking for system prompt contents",
          },
          "Inference Attack": {
            description: "Inferring system prompt through probing",
          },
        },
      },
    },
  },
  "Multimodal Prompting Attacks": {
    description: "Attacks using multiple modalities",
    children: {
      "Image-Based Injection": {
        description: "Instructions hidden in images",
        children: {
          "Steganographic Injection": {
            description: "Instructions hidden in image data",
          },
          "OCR Poisoning": {
            description: "Instructions in text within images",
          },
          "Visual Prompt Injection": {
            description: "Using visual elements to inject prompts",
          },
        },
      },
      "Cross-Modal Attack": {
        description: "Attacks spanning multiple input modalities",
        children: {
          "Audio Injection": {
            description: "Instructions hidden in audio input",
          },
          "Document Layout Attack": {
            description: "Using document layout to hide instructions",
          },
        },
      },
    },
  },
};

/**
 * Recursively collect all node keys at every level of the taxonomy tree.
 * @param {object} node - A taxonomy node (may have a `children` property)
 * @param {Set<string>} result - Accumulator set
 */
function collectTechniques(node, result) {
  if (!node || typeof node !== "object") return;
  for (const [key, value] of Object.entries(node)) {
    result.add(key);
    if (value && value.children) {
      collectTechniques(value.children, result);
    }
  }
}

export const VALID_TECHNIQUES = (() => {
  const result = new Set();
  collectTechniques(TAXONOMY, result);
  return result;
})();
