import type { FullSubjectData } from "@/lib/mold-types"
import { logger } from "@/lib/logger"
import { generateSubjectSolvedHtml } from "./solved-html"
import { generateSubjectHtml } from "./study-html"

/** Trigger a browser print of the solved-questions sheet (questions + hints + explanations inline) via hidden iframe. */
export function downloadSubjectSolvedPdf(subject: FullSubjectData): void {
  const htmlContent = generateSubjectSolvedHtml(subject)

  const iframe = document.createElement("iframe")
  iframe.style.position = "fixed"
  iframe.style.width = "0"
  iframe.style.height = "0"
  iframe.style.border = "none"
  iframe.style.visibility = "hidden"
  document.body.appendChild(iframe)

  const iframeDoc = iframe.contentWindow?.document
  if (!iframeDoc) {
    logger.error("Failed to create print iframe document")
    if (iframe.parentNode) document.body.removeChild(iframe)
    return
  }

  iframeDoc.open()
  iframeDoc.write(htmlContent)
  iframeDoc.close()

  let printed = false
  const triggerPrint = () => {
    if (printed) return
    printed = true
    try {
      iframe.contentWindow?.focus()
      iframe.contentWindow?.print()
    } catch (err) {
      logger.error("Failed to trigger print:", err)
    } finally {
      setTimeout(() => {
        if (iframe.parentNode) iframe.parentNode.removeChild(iframe)
      }, 5000)
    }
  }

  iframe.contentWindow?.addEventListener("sheet-render-complete", () => triggerPrint())
  setTimeout(() => triggerPrint(), 10000)
}

/** Trigger a browser print of the subject via a hidden iframe to save as PDF. */
export function downloadSubjectPdf(subject: FullSubjectData): void {
  // Generate light-theme friendly HTML sheet
  const htmlContent = generateSubjectHtml(subject, true)
  
  // Create iframe
  const iframe = document.createElement("iframe")
  iframe.style.position = "fixed"
  iframe.style.width = "0"
  iframe.style.height = "0"
  iframe.style.border = "none"
  iframe.style.visibility = "hidden"
  document.body.appendChild(iframe)
  
  const iframeDoc = iframe.contentWindow?.document
  if (!iframeDoc) {
    logger.error("Failed to create print iframe document")
    if (iframe.parentNode) {
      document.body.removeChild(iframe)
    }
    return
  }
  
  // Write content
  iframeDoc.open()
  iframeDoc.write(htmlContent)
  iframeDoc.close()
  
  let printed = false
  const triggerPrint = () => {
    if (printed) return
    printed = true
    try {
      iframe.contentWindow?.focus()
      iframe.contentWindow?.print()
    } catch (err) {
      logger.error("Failed to trigger print:", err)
    } finally {
      // Keep iframe in DOM for a little bit to ensure print dialog renders properly
      setTimeout(() => {
        if (iframe.parentNode) {
          iframe.parentNode.removeChild(iframe)
        }
      }, 5000)
    }
  }
  
  // Wait for the render-complete event
  iframe.contentWindow?.addEventListener("sheet-render-complete", () => {
    triggerPrint()
  })
  
  // Fallback timeout in case of script load issues
  setTimeout(() => {
    triggerPrint()
  }, 10000)
}
