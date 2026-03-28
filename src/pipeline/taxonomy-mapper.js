import { TAXONOMY, VALID_TECHNIQUES } from "../shared/taxonomy.js";

/**
 * Perform a DFS through the TAXONOMY tree searching for the given key.
 * Returns the path (array of node names) from the root to the found node.
 *
 * @param {object} node - Current taxonomy subtree to search.
 * @param {string} target - The key to find.
 * @param {string[]} currentPath - Accumulated path so far.
 * @returns {string[]|null} Full path to the target, or null if not found.
 */
function dfsFind(node, target, currentPath = []) {
  if (!node || typeof node !== "object") return null;

  for (const [key, value] of Object.entries(node)) {
    const path = [...currentPath, key];
    if (key === target) {
      return path;
    }
    if (value && value.children) {
      const found = dfsFind(value.children, target, path);
      if (found) return found;
    }
  }

  return null;
}

/**
 * Map an attack class and technique to a taxonomy path array.
 * Performs DFS through the TAXONOMY to find the path to the technique node.
 * Falls back to the path to the attackClass if technique is not found.
 * Returns [] if neither is found.
 *
 * @param {string|null} attackClass - Top-level or mid-level taxonomy class.
 * @param {string|null} technique - Specific technique within the class.
 * @returns {string[]} Taxonomy path, e.g. ["Instruction Reformulation", "Instruction Obfuscation", "Base-N Encoding"]
 */
export function mapToTaxonomyPath(attackClass, technique) {
  // Try to find the technique first (deepest match)
  if (technique) {
    const techniquePath = dfsFind(TAXONOMY, technique);
    if (techniquePath) return techniquePath;
  }

  // Fall back to attack class
  if (attackClass) {
    const classPath = dfsFind(TAXONOMY, attackClass);
    if (classPath) return classPath;
  }

  return [];
}

/**
 * Check whether a technique string is a valid entry in the TAXONOMY.
 *
 * @param {string} technique
 * @returns {boolean}
 */
export function isValidTechnique(technique) {
  return VALID_TECHNIQUES.has(technique);
}
