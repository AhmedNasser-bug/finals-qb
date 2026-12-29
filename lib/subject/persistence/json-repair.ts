function processStackClosure(stack: ("{" | "[")[], char: string) {
  const expectedOpen = char === '}' ? '{' : '[';
  if (stack[stack.length - 1] === expectedOpen) {
    stack.pop();
    return;
  }
  const idx = stack.lastIndexOf(expectedOpen);
  if (idx !== -1) stack.splice(idx);
}

function balanceJsonStack(str: string): string {
  const stack: ("{" | "[")[] = []
  let inString = false
  let escaped = false

  for (let i = 0; i < str.length; i++) {
    const char = str[i]

    if (escaped) {
      escaped = false
      continue
    }
    if (char === '\\') {
      escaped = true
      continue
    }
    if (char === '"') {
      inString = !inString
      continue
    }

    if (inString) continue;

    if (char === '{' || char === '[') {
      stack.push(char as "{" | "[")
    } else if (char === '}' || char === ']') {
      processStackClosure(stack, char)
    }
  }
  
  let balanced = str.trim()
  if (inString) balanced += '"'
  
  if (balanced.endsWith(",")) {
    balanced = balanced.slice(0, -1)
  }
  
  while (stack.length > 0) {
    const top = stack.pop()
    if (top === '{') balanced += '}'
    else if (top === '[') balanced += ']'
  }
  
  return balanced
}

function processEscapeSequence(
  str: string,
  i: number,
  LATEX_WORDS: Set<string>
): { addition: string; charsConsumed: number; wasFixed: boolean } {
  const nextChar = str[i + 1];

  if (nextChar === undefined) {
    return { addition: "\\\\", charsConsumed: 1, wasFixed: true };
  }

  // Check if it's a LaTeX command starting with b, f, n, r, t, u
  if (/[bfnrtu]/i.test(nextChar)) {
    // Extract the alphabetical word starting at nextChar
    let word = "";
    let j = i + 1;
    while (j < str.length && /[a-zA-Z]/.test(str[j])) {
      word += str[j];
      j++;
    }

    // If the extracted word is a known LaTeX command, double escape the backslash!
    if (LATEX_WORDS.has(word.toLowerCase())) {
      return { addition: "\\\\", charsConsumed: 1, wasFixed: true };
    }
  }

  // Standard JSON escape validation
  if (
    nextChar === '"' ||
    nextChar === "\\" ||
    nextChar === "/" ||
    nextChar === "b" ||
    nextChar === "f" ||
    nextChar === "n" ||
    nextChar === "r" ||
    nextChar === "t"
  ) {
    return { addition: "\\" + nextChar, charsConsumed: 2, wasFixed: false };
  }

  if (nextChar === "u") {
    const isHex = (c: string | undefined) => c !== undefined && /[0-9a-fA-F]/.test(c);
    if (
      isHex(str[i + 2]) &&
      isHex(str[i + 3]) &&
      isHex(str[i + 4]) &&
      isHex(str[i + 5])
    ) {
      return {
        addition: "\\u" + str[i + 2] + str[i + 3] + str[i + 4] + str[i + 5],
        charsConsumed: 6,
        wasFixed: false,
      };
    }
  }

  return { addition: "\\\\", charsConsumed: 1, wasFixed: true };
}

export function repairBadEscapes(str: string): { repaired: string; fixed: boolean } {
  const repairedChunks: string[] = []
  let inString = false
  let fixed = false

  // Set of LaTeX/MathEx command words that start with valid JSON escape chars (b, f, n, r, t, u)
  const LATEX_WORDS = new Set([
    // t-words
    "theta", "times", "tan", "tau", "tilde", "text", "tfrac", "top", "triangle", "to", "translate", "transpose", "trace", "textbf", "textit", "texttt",
    // b-words
    "beta", "bar", "begin", "binom", "bold", "boldsymbol", "box", "bullet", "bmatrix", "mathbf", "mathbb",
    // f-words
    "frac", "forall", "flat", "frame",
    // n-words
    "nabla", "neg", "neq", "new", "node", "norm", "not", "nu", "nearrow", "nexists", "nobreak", "normalsize",
    // r-words
    "rho", "right", "real", "ref", "ring", "rightarrow", "mathrm", "ran",
    // u-words
    "uparrow", "underbar", "usebox", "underbrace", "under", "Uparrow"
  ])

  for (let i = 0; i < str.length; i++) {
    const char = str[i]
    if (char === '"' && str[i - 1] !== '\\') {
      repairedChunks.push('"')
      inString = !inString
      continue
    }

    if (inString && char === '\\') {
        const { addition, charsConsumed, wasFixed } = processEscapeSequence(str, i, LATEX_WORDS)
        repairedChunks.push(addition);
        fixed = fixed || wasFixed;
        i += charsConsumed - 1; // loop naturally increments i
    } else {
      repairedChunks.push(char)
    }
  }

  return { repaired: repairedChunks.join(''), fixed }
}

export function repairJson(raw: string): { repaired: string; fixedIssues: string[] } {
  const fixedIssues: string[] = []
  let str = raw.trim()
  
  // Issue 1: Remove markdown block comments if LLM wrapped it
  if (str.startsWith("```")) {
    const match = str.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i)
    if (match) {
      str = match[1].trim()
      fixedIssues.push('Removed surrounding markdown code block fences (```json ... ```).')
    }
  }
  
  // Issue 2: Smart quotes
  const hasSmartQuotes = /[\u201C\u201D\u201E\u201F\u2033\u2036\u2018\u2019\u201A\u201B\u2032\u2035]/.test(str)
  if (hasSmartQuotes) {
    str = str
      .replace(/[\u201C\u201D\u201E\u201F\u2033\u2036]/g, '"')
      .replace(/[\u2018\u2019\u201A\u201B\u2032\u2035]/g, "'")
    fixedIssues.push("Normalized smart/curly quotes (“ ” ‘ ’) to standard straight quotes.")
  }

  // Issue 2.5: Bad escape characters (e.g. \ )
  const { repaired: escapeRepaired, fixed: escapesFixed } = repairBadEscapes(str)
  if (escapesFixed) {
    str = escapeRepaired
    fixedIssues.push("Repaired invalid escape characters inside string literals (e.g. backslashes not followed by valid escape codes).")
  }
  
  // Issue 3: Trailing commas
  const hasTrailingCommas = /,\s*([\]}])/.test(str)
  if (hasTrailingCommas) {
    str = str.replace(/,\s*([\]}])/g, '$1')
    fixedIssues.push("Removed trailing commas inside arrays or objects.")
  }
  
  // Issue 4: Balance truncated braces/brackets
  const balanced = balanceJsonStack(str)
  if (balanced !== str) {
    str = balanced
    fixedIssues.push("Balanced and auto-closed truncated brackets or braces at the end of the JSON.")
  }
  
  return { repaired: str, fixedIssues }
}
