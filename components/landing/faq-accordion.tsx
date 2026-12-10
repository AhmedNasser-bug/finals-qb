"use client"

import React, { useState } from "react"
import { LANDING_FAQS } from "./landing-data"

export function FaqAccordion() {
  const [openId, setOpenId] = useState<string | null>(LANDING_FAQS[0]?.id ?? null)

  return (
    <div className="fl-faq-list">
      {LANDING_FAQS.map((item) => {
        const isOpen = openId === item.id
        const panelId = `${item.id}-panel`
        return (
          <div key={item.id} className="fl-faq-item">
            <button
              id={item.id}
              type="button"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => setOpenId(isOpen ? null : item.id)}
              className="fl-faq-trigger fl-focus-ring"
            >
              <span>{item.question}</span>
              <span className="fl-faq-icon" aria-hidden="true">
                +
              </span>
            </button>
            {isOpen && (
              <div id={panelId} role="region" aria-labelledby={item.id} className="fl-faq-answer">
                {item.answer}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
