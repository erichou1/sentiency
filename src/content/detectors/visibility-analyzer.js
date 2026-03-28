/**
 * Parse an rgb() or rgba() color string into { r, g, b }.
 * Returns null if the string cannot be parsed.
 * @param {string} colorStr
 * @returns {{ r: number, g: number, b: number } | null}
 */
function parseColor(colorStr) {
  if (!colorStr) return null;
  const match = colorStr.match(
    /rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/
  );
  if (!match) return null;
  return {
    r: parseInt(match[1], 10),
    g: parseInt(match[2], 10),
    b: parseInt(match[3], 10),
  };
}

/**
 * Determine whether two colours are within `tolerance` RGB distance of each
 * other (sum of absolute channel differences).
 * @param {{ r, g, b }} c1
 * @param {{ r, g, b }} c2
 * @param {number} tolerance
 */
function colorsSimilar(c1, c2, tolerance = 30) {
  return (
    Math.abs(c1.r - c2.r) +
      Math.abs(c1.g - c2.g) +
      Math.abs(c1.b - c2.b) <=
    tolerance
  );
}

/**
 * Analyse whether a DOM element is visually hidden from the user.
 *
 * @param {Element} element
 * @returns {{ isHidden: boolean, flags: string[], text: string }}
 */
export function analyzeVisibility(element) {
  const flags = [];
  const text = element.textContent ?? "";
  const style = getComputedStyle(element);

  // display: none
  if (style.display === "none") {
    flags.push("display:none");
  }

  // visibility: hidden
  if (style.visibility === "hidden") {
    flags.push("visibility:hidden");
  }

  // opacity: 0
  if (parseFloat(style.opacity) === 0) {
    flags.push("opacity:0");
  }

  // font-size < 2px
  const fontSize = parseFloat(style.fontSize);
  if (!isNaN(fontSize) && fontSize < 2) {
    flags.push(`fontSize:${fontSize}px`);
  }

  // text colour matches background within 30 RGB tolerance
  const fg = parseColor(style.color);
  const bg = parseColor(style.backgroundColor);
  if (fg && bg && colorsSimilar(fg, bg, 30)) {
    flags.push("color-matches-background");
  }

  // position absolute with negative coordinates
  if (style.position === "absolute") {
    const top = parseFloat(style.top);
    const left = parseFloat(style.left);
    if ((!isNaN(top) && top < 0) || (!isNaN(left) && left < 0)) {
      flags.push("absolute-negative-coords");
    }
  }

  // text-indent < -999px
  const textIndent = parseFloat(style.textIndent);
  if (!isNaN(textIndent) && textIndent < -999) {
    flags.push(`textIndent:${textIndent}px`);
  }

  // zero dimensions with non-empty text content
  const width = parseFloat(style.width);
  const height = parseFloat(style.height);
  if (text.trim().length > 0) {
    if (!isNaN(width) && width === 0) {
      flags.push("width:0 with text");
    }
    if (!isNaN(height) && height === 0) {
      flags.push("height:0 with text");
    }
  }

  return {
    isHidden: flags.length > 0,
    flags,
    text,
  };
}
