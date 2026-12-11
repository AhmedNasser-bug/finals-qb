"use client"

import React, { useState } from "react"
import { LANDING_FAQS } from "./landing-data"

export function FaqAccordion() {
  const [openId, setOpenId] = useState<string | null>(LANDING_FAQS[0]?.id ?? null)

  return (
    <div className="border-t-2 border-white/25">
      {LANDING_FAQS.map((item) => {
        const isOpen = openId === item.id
        const panelId = `${item.id}-panel`
        return (
          <div
            key={item.id}
            className="faq-item border-b border-white/20"
            data-open={isOpen ? "true" : "false"}
          >
            <button
              id={item.id}
              type="button"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => setOpenId(isOpen ? null : item.id)}
              className="w-full py-5 flex items-center justify-between gap-4 text-left font-sans font-semibold text-base sm:text-lg fl-text-paper hover:text-[#F7C600] transition-colors cursor-pointer fl-focus-ring"
            >
              <span>{item.question}</span>
              <span
                className="faq-plus shrink-0 w-7 h-7 border border-white/40 flex items-center justify-center font-mono text-sm fl-text-gold transition-transform duration-200"
                aria-hidden="true"
              >
                +
              </span>
            </button>
            <div id={panelId} role="region" aria-labelledby={item.id} className="faq-content">
              <div className="faq-inner">
                <p className="pb-5 text-sm sm:text-base leading-relaxed text-white/75 max-w-2xl m-0">
                  {item.answer}
                </p>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
