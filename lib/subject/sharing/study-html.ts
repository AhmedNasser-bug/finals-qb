import { formatLabel, type FullSubjectData } from "@/lib/mold-types"
import { buildArchivalExportStyleLines } from "./html-styles"
import { escapeHtml } from "./html-tokens"

/** Generate the compiled self-rendering HTML revision sheet. */
export function generateSubjectHtml(subject: FullSubjectData, isPrint: boolean = false): string {
  const categories = Array.from(new Set(subject.questions.map((q) => q.category)))

  const lines: string[] = []

  lines.push("<!DOCTYPE html>")
  lines.push('<html lang="en">')
  lines.push("<head>")
  lines.push('  <meta charset="UTF-8">')
  lines.push('  <meta name="viewport" content="width=device-width, initial-scale=1.0">')
  lines.push(`  <meta name="color-scheme" content="${isPrint ? "light" : "light dark"}">`)
  lines.push(`  <title>${subject.name} Revision Sheet</title>`)
  lines.push('  <!-- KaTeX CSS & JS -->')
  lines.push('  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/katex.min.css">')
  lines.push('  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/katex.min.js"></script>')
  lines.push('  <script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/contrib/auto-render.min.js"></script>')
  lines.push('  <!-- Google Fonts: Archival Scratchy Ink triad -->')
  lines.push('  <link rel="preconnect" href="https://fonts.googleapis.com">')
  lines.push('  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>')
  lines.push('  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,700;0,900;1,700&family=Space+Grotesk:wght@400;500;600;700&display=swap" rel="stylesheet">')

  lines.push("  <style>")
  lines.push(...buildArchivalExportStyleLines(isPrint))
  lines.push("  </style>")
  lines.push("</head>")
  lines.push("<body>")
  lines.push('  <div class="container">')

  // Header Panel
  lines.push('    <div class="header-panel">')
  lines.push(`      <h1 class="title"># ${subject.name} Revision Sheet</h1>`)
  if (subject.config.description) {
    lines.push(`      <p class="subtitle">${subject.config.description}</p>`)
  }
  lines.push('      <div class="meta-grid">')
  lines.push(`        <div>• TOTAL QUESTIONS: ${subject.questions.length}</div>`)
  lines.push(`        <div>• CATEGORIES: ${categories.map(c => formatLabel(c)).join(", ")}</div>`)
  lines.push('      </div>')
  lines.push('    </div>')

  // Section 1: Questions
  lines.push('    <h2 class="section-title">## Section 1: Questions &amp; Scenarios</h2>')

  subject.questions.forEach((q, idx) => {
    lines.push(`    <div id="q-${q.id}" class="question-card keep-together">`)
    lines.push(`      <div class="question-id">QUESTION ${idx + 1} // DIFFICULTY: ${q.difficulty} // CATEGORY: ${formatLabel(q.category)}</div>`)
    lines.push(`      <div class="question-text">${q.question}</div>`)

    if (q.diagram) {
      lines.push('      <div class="diagram-box">')
      lines.push(`        <div class="mermaid-render" data-diagram="${escapeHtml(q.diagram.trim())}">`)
      lines.push('          <div class="diagram-loading">Loading diagram...</div>')
      lines.push('        </div>')
      lines.push('      </div>')
    }

    lines.push('      <div class="options-list">')
    q.options.forEach((opt) => {
      lines.push('        <div class="option-item">')
      lines.push('          <div class="option-checkbox">[ ]</div>')
      lines.push(`          <div><strong>${opt.label}.</strong> ${opt.text}</div>`)
      lines.push('        </div>')
    })
    lines.push('      </div>')

    lines.push('      <div class="action-links">')
    lines.push(`        <a href="#ans-${q.id}">[Go to Answer Key]</a>`)
    lines.push('      </div>')
    lines.push('    </div>')
  })

  // Section 2: Answers
  lines.push('    <div class="page-break-before"></div>')
  lines.push('    <h2 class="section-title">## Section 2: Answer Key &amp; Explanations</h2>')

  subject.questions.forEach((q, idx) => {
    lines.push(`    <div id="ans-${q.id}" class="answer-card keep-together">`)
    lines.push(`      <div class="question-id">ANSWER ${idx + 1} // CATEGORY: ${formatLabel(q.category)}</div>`)
    lines.push(`      <div class="correct-badge">CORRECT CHOICE: ${q.answer}</div>`)

    if (q.hint) {
      lines.push('      <div class="callout callout-hint">')
      lines.push('        <div class="callout-title">&gt; Socratic Hint</div>')
      lines.push(`        <div>${q.hint}</div>`)
      lines.push('      </div>')
    }

    if (q.explanation) {
      lines.push('      <div class="callout callout-explanation">')
      lines.push('        <div class="callout-title">&gt; Metacognitive Explanation</div>')
      lines.push(`        <div>${q.explanation}</div>`)
      lines.push('      </div>')
    }

    lines.push('      <div class="action-links">')
    lines.push(`        <a href="#q-${q.id}">[Back to Question]</a>`)
    lines.push('      </div>')
    lines.push('    </div>')
  })

  lines.push('  </div>')

  // Script definitions for programmatic Mermaid + KaTeX
  lines.push('  <script>')
  lines.push('    window.mathDone = false;')
  lines.push('    window.mermaidDone = false;')
  lines.push('    window.checkComplete = function() {')
  lines.push('      if (window.mermaidDone && window.mathDone) {')
  lines.push('        window.dispatchEvent(new CustomEvent("sheet-render-complete"));')
  lines.push('      }')
  lines.push('    };')
  lines.push('  </script>')

  lines.push('  <!-- Mermaid support -->')
  lines.push('  <script type="module">')
  lines.push("    import mermaid from 'https://cdn.jsdelivr.net/npm/mermaid@10/dist/mermaid.esm.min.mjs';")
  lines.push(`    const isPrint = ${isPrint};`)
  lines.push("    const prefersDark = !isPrint && typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;")
  lines.push("    mermaid.initialize({")
  lines.push("      startOnLoad: false,")
  lines.push("      theme: prefersDark ? 'dark' : 'default',")
  lines.push("      securityLevel: 'strict',")
  lines.push("      flowchart: { useMaxWidth: true, htmlLabels: true }")
  lines.push("    });")
  lines.push("")
  lines.push("    function sanitizeChart(raw) {")
  lines.push("      return raw")
  lines.push("        .replace(/&lt;/g, '<')")
  lines.push("        .replace(/&gt;/g, '>')")
  lines.push("        .replace(/&amp;/g, '&')")
  lines.push("        .replace(/\\\\N/g, '\\n')")
  lines.push("        .replace(/\\\\n/gi, '\\n')")
  lines.push("        .trim();")
  lines.push("    }")
  lines.push("")
  lines.push("    async function renderDiagrams() {")
  lines.push("      const elements = document.querySelectorAll('.mermaid-render');")
  lines.push("      let idCounter = 0;")
  lines.push("      for (const el of elements) {")
  lines.push("        const rawDiagram = el.getAttribute('data-diagram');")
  lines.push("        if (!rawDiagram) continue;")
  lines.push("        const cleanDiagram = sanitizeChart(rawDiagram);")
  lines.push("        const id = 'mermaid-svg-' + (idCounter++);")
  lines.push("        try {")
  lines.push("          await mermaid.parse(cleanDiagram);")
  lines.push("          const { svg } = await mermaid.render(id, cleanDiagram);")
  lines.push("          el.innerHTML = svg;")
  lines.push("        } catch (err) {")
  lines.push("          console.error('Mermaid render error:', err);")
  lines.push("          el.innerHTML = `")
  lines.push("            <div class=\"diagram-error\">")
  lines.push("              <div style=\"font-weight: bold; margin-bottom: 4px;\">[Diagram Render Fault]</div>")
  lines.push("              <div style=\"white-space: pre-wrap;\">${err?.message || err || 'Syntax or parsing error'}</div>")
  lines.push("            </div>")
  lines.push("          `;")
  lines.push("        }")
  lines.push("      }")
  lines.push("      window.mermaidDone = true;")
  lines.push("      if (typeof window.checkComplete === 'function') {")
  lines.push("        window.checkComplete();")
  lines.push("      }")
  lines.push("    }")
  lines.push("")
  lines.push("    if (document.readyState === 'loading') {")
  lines.push("      document.addEventListener('DOMContentLoaded', renderDiagrams);")
  lines.push("    } else {")
  lines.push("      renderDiagrams();")
  lines.push("    }")
  lines.push("  </script>")

  // KaTeX rendering script
  lines.push('  <script>')
  lines.push('    document.addEventListener("DOMContentLoaded", function() {')
  lines.push('      if (typeof renderMathInElement === "function") {')
  lines.push('        renderMathInElement(document.body, {')
  lines.push('          delimiters: [')
  lines.push('            { left: "$$", right: "$$", display: true },')
  lines.push('            { left: "$", right: "$", display: false },')
  lines.push('            { left: "\\\\(", right: "\\\\)", display: false },')
  lines.push('            { left: "\\\\[", right: "\\\\]", display: true }')
  lines.push('          ],')
  lines.push('          throwOnError: false')
  lines.push('        });')
  lines.push('      }')
  lines.push('      window.mathDone = true;')
  lines.push('      if (typeof window.checkComplete === "function") {')
  lines.push('        window.checkComplete();')
  lines.push('      }')
  lines.push('    });')
  lines.push('  </script>')
  lines.push("</body>")
  lines.push("</html>")

  return lines.join("\n")
}

/** Trigger a browser download of the subject as a beautifully styled self-rendering HTML revision sheet. */
export function downloadSubjectHtml(subject: FullSubjectData): void {
  const htmlText = generateSubjectHtml(subject, false)
  const blob = new Blob([htmlText], { type: "text/html;charset=utf-8;" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = `${subject.id}_revision_sheet.html`
  a.click()
  URL.revokeObjectURL(url)
}
