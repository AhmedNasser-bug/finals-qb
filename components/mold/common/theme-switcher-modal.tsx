'use client'

import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
  Palette,
  SlidersHorizontal,
  Check,
  X,
  Sun,
  Moon,
  Sparkles,
  RotateCcw,
  Layers,
  Lock,
  Square,
  MousePointerClick,
  Zap,
  Info,
} from 'lucide-react'
import { useColorTheme } from '@/lib/themes/theme-context'
import type { ColorThemeSpec } from '@/lib/themes/theme-types'
import { useGraphics } from '@/lib/graphics/graphics-context'
import {
  GRAPHICS_PRESETS,
  TEMPO_MS,
  resolveBoilActive,
} from '@/lib/graphics/graphics-presets'
import type {
  BoilTempo,
  BoilTier,
  GraphicsPresetId,
  GraphicsSettings,
} from '@/lib/graphics/graphics-types'

interface ThemeSwitcherModalProps {
  onClose: () => void
}

type StudioTab = 'themes' | 'graphics'
type TabFilter = 'all' | 'dark' | 'light'

type ToggleSettingKey =
  | 'smoothMotion'
  | 'paperTexture'
  | 'hardShadows'
  | 'pressPhysics'

const PRESET_META: ReadonlyArray<{
  id: GraphicsPresetId
  label: string
  description: string
}> = [
  {
    id: 'archival-full',
    label: 'Archival Full',
    description: 'Full ink boil, paper grain, smooth answer animations, and press physics',
  },
  {
    id: 'study-focus',
    label: 'Study Focus',
    description: 'Subtle boil with paper grain and smooth answer collapse animations',
  },
  {
    id: 'calm-print',
    label: 'Calm Print',
    description: 'Static ink with crosshatch paper, hard shadows, and animations off',
  },
  {
    id: 'ultra-perf',
    label: 'Ultra Perf',
    description: 'Minimal rendering with boil, grain, shadows, press, and animations off',
  },
]

const BOIL_TIER_OPTIONS: ReadonlyArray<{
  id: BoilTier
  label: string
  hint: string
}> = [
  { id: 'static', label: 'Static', hint: 'No SVG displacement' },
  { id: 'subtle', label: 'Subtle', hint: 'Calm Tier 1 edge wobble' },
  { id: 'full', label: 'Full', hint: 'Tier 1 + Tier 2 twitch accents' },
]

const BOIL_TEMPO_OPTIONS: ReadonlyArray<{
  id: BoilTempo
  label: string
  hint: string
}> = [
  { id: 'still', label: `${TEMPO_MS.still}ms Still`, hint: 'Gentle archival cadence' },
  { id: 'study', label: `${TEMPO_MS.study}ms Study`, hint: 'Balanced reading cadence' },
  { id: 'cram', label: `${TEMPO_MS.cram}ms Cram`, hint: 'Fast kinetic cadence' },
]

const TOGGLE_OPTIONS: ReadonlyArray<{
  key: ToggleSettingKey
  label: string
  description: string
  icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>
}> = [
  {
    key: 'smoothMotion',
    label: 'Answer & Card Animations',
    description: 'Smooth answer focus-collapse, explanation slide, and paper-fire effects',
    icon: Sparkles,
  },
  {
    key: 'paperTexture',
    label: 'Paper Crosshatch Texture',
    description: 'Engraved diagonal cardstock grain on archival surfaces',
    icon: Layers,
  },
  {
    key: 'hardShadows',
    label: 'Hard Offset Shadows',
    description: 'Crisp zero-blur print-offset shadows on frames and buttons',
    icon: Square,
  },
  {
    key: 'pressPhysics',
    label: 'Button Press Physics',
    description: 'Tactile hover lift and active stamp depression on ink buttons',
    icon: MousePointerClick,
  },
]

function getActivePresetId(settings: GraphicsSettings): GraphicsPresetId | null {
  for (const preset of PRESET_META) {
    const target = GRAPHICS_PRESETS[preset.id]
    if (
      settings.boilEnabled === target.boilEnabled &&
      settings.boilTier === target.boilTier &&
      settings.boilTempo === target.boilTempo &&
      settings.paperTexture === target.paperTexture &&
      settings.hardShadows === target.hardShadows &&
      settings.pressPhysics === target.pressPhysics &&
      settings.smoothMotion === target.smoothMotion
    ) {
      return preset.id
    }
  }
  return null
}

function isEditableElement(el: Element | null): boolean {
  if (!el) return false
  const tag = el.tagName
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true
  return (el as HTMLElement).isContentEditable === true
}

interface ThemesTabPanelProps {
  availableThemes: ColorThemeSpec[]
  filteredThemes: ColorThemeSpec[]
  lockedSecretThemes: ColorThemeSpec[]
  activeThemeId: string
  filter: TabFilter
  darkCount: number
  lightCount: number
  onFilterChange: (next: TabFilter) => void
  onSelectTheme: (themeId: string) => void
}

function ThemesTabPanel({
  availableThemes,
  filteredThemes,
  lockedSecretThemes,
  activeThemeId,
  filter,
  darkCount,
  lightCount,
  onFilterChange,
  onSelectTheme,
}: ThemesTabPanelProps) {
  return (
    <div
      id="studio-panel-themes"
      role="tabpanel"
      aria-labelledby="studio-tab-themes"
      className="flex flex-col min-h-0 flex-1"
    >
      {/* Mode Filter Bar */}
      <div className="flex flex-wrap items-center gap-2 px-5 sm:px-6 py-3 border-b-2 border-frame/30 bg-surface-deep/50 shrink-0">
        <button
          type="button"
          onClick={() => onFilterChange('all')}
          aria-pressed={filter === 'all'}
          className={`px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.12em] rounded-sm border-2 transition-colors inline-flex items-center gap-1.5 focus-ring ${
            filter === 'all'
              ? 'border-frame bg-primary text-primary-foreground shadow-ink-sm'
              : 'border-frame/40 bg-card text-foreground hover:border-frame hover:bg-secondary'
          }`}
        >
          <Sparkles className="w-3 h-3" aria-hidden="true" />
          ALL [{availableThemes.length}]
        </button>
        <button
          type="button"
          onClick={() => onFilterChange('dark')}
          aria-pressed={filter === 'dark'}
          className={`px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.12em] rounded-sm border-2 transition-colors inline-flex items-center gap-1.5 focus-ring ${
            filter === 'dark'
              ? 'border-frame bg-primary text-primary-foreground shadow-ink-sm'
              : 'border-frame/40 bg-card text-foreground hover:border-frame hover:bg-secondary'
          }`}
        >
          <Moon className="w-3 h-3" aria-hidden="true" />
          DARK [{darkCount}]
        </button>
        <button
          type="button"
          onClick={() => onFilterChange('light')}
          aria-pressed={filter === 'light'}
          className={`px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.12em] rounded-sm border-2 transition-colors inline-flex items-center gap-1.5 focus-ring ${
            filter === 'light'
              ? 'border-frame bg-primary text-primary-foreground shadow-ink-sm'
              : 'border-frame/40 bg-card text-foreground hover:border-frame hover:bg-secondary'
          }`}
        >
          <Sun className="w-3 h-3" aria-hidden="true" />
          LIGHT [{lightCount}]
        </button>
        <span className="ml-auto text-[10px] font-mono uppercase tracking-[0.1em] text-muted-foreground hidden sm:inline">
          Shortcuts: [A] All · [D] Dark · [L] Light
        </span>
      </div>

      {/* Themes Grid */}
      <div className="p-5 sm:p-6 overflow-y-auto overscroll-contain space-y-3 flex-1">
        {filteredThemes.map((theme) => {
          const isSelected = theme.id === activeThemeId
          return (
            <button
              key={theme.id}
              type="button"
              onClick={() => onSelectTheme(theme.id)}
              aria-pressed={isSelected}
              title={`Apply theme: ${theme.name}`}
              aria-label={`Select theme ${theme.name}`}
              className={`w-full text-left p-4 rounded-sm border-2 transition-[background-color,border-color,box-shadow] flex items-center justify-between gap-3 group focus-ring ${
                isSelected
                  ? 'border-frame bg-primary/20 text-foreground shadow-ink-sm'
                  : 'border-frame/40 bg-card text-foreground hover:border-frame hover:bg-secondary'
              }`}
            >
              <div className="flex items-center gap-3.5 min-w-0 flex-1">
                {/* Swatch Preview driven by theme registry metadata */}
                <div
                  aria-hidden="true"
                  className="w-12 h-12 rounded-sm border-2 flex flex-col justify-between p-1.5 shrink-0"
                  style={{
                    backgroundColor: theme.preview.bg,
                    borderColor: theme.preview.border,
                  }}
                >
                  <div className="flex gap-1">
                    <div
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: theme.preview.accent }}
                    />
                    <div
                      className="w-2 h-2 rounded-full opacity-70"
                      style={{ backgroundColor: theme.preview.surface }}
                    />
                  </div>
                  <div
                    className="w-full h-1.5 rounded-sm"
                    style={{ backgroundColor: theme.preview.accent }}
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-sans text-sm font-bold text-foreground break-words">
                      {theme.name}
                    </span>
                    <span
                      className={`ink-stamp inline-flex items-center gap-1 px-1.5 py-0.5 text-[10px] ${
                        theme.mode === 'light'
                          ? 'bg-card border-status-warning/70 text-status-warning'
                          : 'bg-foreground border-frame text-background'
                      }`}
                    >
                      {theme.mode === 'light' ? (
                        <Sun className="w-2.5 h-2.5" aria-hidden="true" />
                      ) : (
                        <Moon className="w-2.5 h-2.5" aria-hidden="true" />
                      )}
                      {theme.mode.toUpperCase()}
                    </span>
                    <span className="ink-stamp inline-block border-frame/60 bg-surface-deep px-1.5 py-0.5 text-[10px] text-foreground">
                      {theme.label}
                    </span>
                  </div>
                  <p
                    className={`font-sans text-xs mt-1 leading-snug line-clamp-2 break-words ${
                      isSelected ? 'text-foreground' : 'text-muted-foreground'
                    }`}
                  >
                    {theme.description}
                  </p>
                </div>
              </div>

              <div className="shrink-0">
                {isSelected ? (
                  <span className="ink-stamp inline-flex items-center gap-1 px-2.5 py-1 bg-primary text-primary-foreground text-[10px]">
                    <Check className="w-3 h-3" aria-hidden="true" />
                    ACTIVE
                  </span>
                ) : (
                  <span className="font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground group-hover:text-foreground transition-colors">
                    Apply →
                  </span>
                )}
              </div>
            </button>
          )
        })}

        {(() => {
          const visibleLockedSecrets = lockedSecretThemes.filter(
            (secret) => filter === 'all' || secret.mode === filter
          )
          if (visibleLockedSecrets.length === 0) return null
          return (
            <div className="pt-2 space-y-2.5">
              {visibleLockedSecrets.map((secret) => (
                <div
                  key={secret.id}
                  aria-label={`Locked secret theme: ${secret.name}`}
                  className="w-full p-4 rounded-sm border-2 border-dashed border-frame/45 bg-surface-deep/70 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3.5 min-w-0 flex-1">
                    <div
                      aria-hidden="true"
                      className="w-12 h-12 rounded-sm border-2 border-frame/50 bg-card flex items-center justify-center shrink-0"
                    >
                      <Lock className="w-4 h-4 text-muted-foreground" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-sans text-sm font-bold text-foreground">
                          {secret.name}
                        </span>
                        <span className="ink-stamp inline-block border-frame/50 bg-card px-1.5 py-0.5 text-[10px] text-muted-foreground">
                          {secret.label}
                        </span>
                      </div>
                      <p className="font-sans text-xs text-muted-foreground mt-1 leading-snug break-words">
                        {secret.unlockHint ?? 'Unlock through gameplay mastery.'}
                      </p>
                    </div>
                  </div>
                  <span className="ink-stamp inline-flex items-center gap-1 px-2 py-0.5 bg-card border-frame/45 text-[10px] text-muted-foreground shrink-0">
                    <Lock className="w-2.5 h-2.5" aria-hidden="true" />
                    LOCKED
                  </span>
                </div>
              ))}
            </div>
          )
        })()}
      </div>
    </div>
  )
}

interface GraphicsTabPanelProps {
  settings: GraphicsSettings
  activePresetId: GraphicsPresetId | null
  quizActive: boolean
  prefersReducedMotion: boolean
  onApplyPreset: (presetId: GraphicsPresetId) => void
  onToggleBoil: () => void
  onUpdateSettings: (patch: Partial<GraphicsSettings>) => void
  onResetDefaults: () => void
}

function GraphicsTabPanel({
  settings,
  activePresetId,
  quizActive,
  prefersReducedMotion,
  onApplyPreset,
  onToggleBoil,
  onUpdateSettings,
  onResetDefaults,
}: GraphicsTabPanelProps) {
  const boilToggleOn = settings.boilEnabled && settings.boilTier !== 'static'
  const effectiveBoilActive = resolveBoilActive(settings, prefersReducedMotion)

  return (
    <div
      id="studio-panel-graphics"
      role="tabpanel"
      aria-labelledby="studio-tab-graphics"
      className="p-5 sm:p-6 overflow-y-auto overscroll-contain space-y-6 flex-1"
    >
      {/* Reduced-motion status notice */}
      {prefersReducedMotion && (
        <div
          role="status"
          aria-live="polite"
          className="border-2 border-status-warning bg-card rounded-sm px-3.5 py-2.5 flex items-start gap-2.5"
        >
          <Info className="w-4 h-4 text-status-warning shrink-0 mt-0.5" aria-hidden="true" />
          <p className="font-sans text-xs text-foreground leading-snug">
            Reduced motion preference is active on your device. Ink boil and smooth animations stay paused while your saved settings remain stored.
          </p>
        </div>
      )}

      {/* Presets */}
      <section aria-labelledby="graphics-presets-heading" className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3
            id="graphics-presets-heading"
            className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-foreground"
          >
            Presets
          </h3>
          <span
            role="status"
            aria-live="polite"
            className="ink-stamp inline-block border-frame/60 bg-surface-deep px-2 py-0.5 text-[10px] text-foreground"
          >
            {activePresetId
              ? PRESET_META.find((p) => p.id === activePresetId)?.label
              : 'Custom'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {PRESET_META.map((preset) => {
            const isActive = activePresetId === preset.id
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => onApplyPreset(preset.id)}
                className={`text-left p-3.5 rounded-sm border-2 transition-[background-color,border-color,box-shadow] flex items-start justify-between gap-2 focus-ring ${
                  isActive
                    ? 'border-frame bg-primary/20 text-foreground shadow-ink-sm'
                    : 'border-frame/40 bg-card text-foreground hover:border-frame hover:bg-secondary'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="font-mono text-xs font-bold uppercase tracking-[0.12em] text-foreground">
                    {preset.label}
                  </div>
                  <p
                    className={`font-sans text-xs mt-1 leading-snug break-words ${
                      isActive ? 'text-foreground' : 'text-muted-foreground'
                    }`}
                  >
                    {preset.description}
                  </p>
                </div>
                {isActive && (
                  <span className="ink-stamp inline-flex items-center gap-1 px-1.5 py-0.5 bg-primary text-primary-foreground text-[10px] shrink-0">
                    <Check className="w-2.5 h-2.5" aria-hidden="true" />
                    ON
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </section>

      {/* Ink Boil Controls */}
      <section aria-labelledby="graphics-boil-heading" className="space-y-4 border-t-2 border-frame/25 pt-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <h3
              id="graphics-boil-heading"
              className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-foreground flex items-center gap-2"
            >
              <Zap className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              Ink Boil Engine (Twitch)
            </h3>
            <p className="font-sans text-xs text-muted-foreground mt-0.5 leading-snug">
              Subtle hand-inked wobble on decorative stamps and dividers only — readable copy stays crisp.
            </p>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            {/* Empty decorative mark previews live boil displacement without filtering readable text */}
            <div
              aria-hidden="true"
              className="w-10 h-2.5 rounded-sm bg-foreground ink-boil-twitch shrink-0"
            />
            <button
              type="button"
              aria-pressed={boilToggleOn}
              onClick={onToggleBoil}
              className={`ink-btn px-3 py-1.5 rounded-sm font-mono text-[11px] font-bold uppercase tracking-[0.14em] inline-flex items-center gap-1.5 focus-ring ${
                boilToggleOn
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-card text-foreground hover:bg-secondary'
              }`}
            >
              <span
                aria-hidden="true"
                className={`w-2 h-2 rounded-full border border-current shrink-0 ${
                  effectiveBoilActive ? 'bg-current' : 'bg-transparent'
                }`}
              />
              {boilToggleOn ? (prefersReducedMotion ? 'Boil: Paused' : 'Boil: On') : 'Boil: Off'}
            </button>
          </div>
        </div>

        {/* Boil Tier */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-foreground">
              Boil Tier
            </span>
            {!settings.boilEnabled && settings.boilTier !== 'static' && (
              <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted-foreground">
                Saved tier applies when boil is turned on
              </span>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {BOIL_TIER_OPTIONS.map((option) => {
              const isSelected = settings.boilTier === option.id
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onUpdateSettings({ boilTier: option.id })}
                  className={`px-3 py-2.5 rounded-sm border-2 text-left transition-[background-color,border-color,box-shadow] focus-ring ${
                    isSelected
                      ? 'border-frame bg-primary text-primary-foreground shadow-ink-sm'
                      : 'border-frame/40 bg-card text-foreground hover:border-frame hover:bg-secondary'
                  }`}
                >
                  <div className="font-mono text-xs font-bold uppercase tracking-[0.12em]">
                    {option.label}
                  </div>
                  <div
                    className={`font-sans text-[11px] mt-0.5 leading-tight ${
                      isSelected ? 'text-primary-foreground' : 'text-muted-foreground'
                    }`}
                  >
                    {option.hint}
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Cadence Tempo */}
        <div className="space-y-2">
          <span className="block font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-foreground">
            Cadence Tempo
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {BOIL_TEMPO_OPTIONS.map((option) => {
              const isSelected = settings.boilTempo === option.id
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onUpdateSettings({ boilTempo: option.id })}
                  className={`px-3 py-2.5 rounded-sm border-2 text-left transition-[background-color,border-color,box-shadow] focus-ring ${
                    isSelected
                      ? 'border-frame bg-primary text-primary-foreground shadow-ink-sm'
                      : 'border-frame/40 bg-card text-foreground hover:border-frame hover:bg-secondary'
                  }`}
                >
                  <div className="font-mono text-xs font-bold uppercase tracking-[0.12em] tabular-nums">
                    {option.label}
                  </div>
                  <div
                    className={`font-sans text-[11px] mt-0.5 leading-tight ${
                      isSelected ? 'text-primary-foreground' : 'text-muted-foreground'
                    }`}
                  >
                    {option.hint}
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      </section>

      {/* Surface & Tactile Toggles */}
      <section aria-labelledby="graphics-toggles-heading" className="space-y-2.5 border-t-2 border-frame/25 pt-5">
        <h3
          id="graphics-toggles-heading"
          className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-foreground"
        >
          Surface &amp; Tactile Effects
        </h3>

        <div className="space-y-2">
          {TOGGLE_OPTIONS.map((item) => {
            const enabled = settings[item.key]
            const Icon = item.icon
            return (
              <button
                key={item.key}
                type="button"
                aria-pressed={enabled}
                onClick={() => onUpdateSettings({ [item.key]: !enabled })}
                className={`w-full text-left p-3.5 rounded-sm border-2 transition-[background-color,border-color,box-shadow] flex items-center justify-between gap-3 focus-ring ${
                  enabled
                    ? 'border-frame bg-primary/15 text-foreground shadow-ink-sm'
                    : 'border-frame/40 bg-card text-foreground hover:border-frame hover:bg-secondary'
                }`}
              >
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  <div
                    className={`p-1.5 rounded-sm border-2 shrink-0 ${
                      enabled
                        ? 'border-frame bg-primary text-primary-foreground'
                        : 'border-frame/40 bg-surface-deep text-foreground'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-sans text-sm font-bold text-foreground leading-snug break-words">
                      {item.label}
                    </div>
                    <p
                      className={`font-sans text-xs mt-0.5 leading-snug break-words ${
                        enabled ? 'text-foreground' : 'text-muted-foreground'
                      }`}
                    >
                      {item.description}
                    </p>
                  </div>
                </div>
                <span
                  className={`ink-stamp inline-flex items-center gap-1 px-2 py-0.5 text-[10px] shrink-0 ${
                    enabled
                      ? 'bg-foreground border-frame text-background'
                      : 'bg-card border-frame/50 text-muted-foreground'
                  }`}
                >
                  {enabled ? <Check className="w-2.5 h-2.5" aria-hidden="true" /> : null}
                  {enabled ? 'ON' : 'OFF'}
                </span>
              </button>
            )
          })}
        </div>
      </section>

      {/* Reset Defaults */}
      <div className="border-t-2 border-frame/25 pt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="font-sans text-xs text-muted-foreground leading-snug min-w-0 flex-1">
          Restore the recommended graphics configuration for your motion preference.
        </p>
        <button
          type="button"
          onClick={onResetDefaults}
          className="ink-btn bg-card text-foreground hover:bg-secondary px-3.5 py-2 rounded-sm font-mono text-xs font-bold uppercase tracking-[0.12em] inline-flex items-center gap-1.5 shrink-0 focus-ring"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          Reset Defaults
        </button>
      </div>
    </div>
  )
}

export function ThemeSwitcherModal({ onClose }: ThemeSwitcherModalProps) {
  const {
    activeThemeId,
    setThemeId,
    availableThemes,
    secretThemes,
    unlockedSecretThemeIds,
  } = useColorTheme()
  const lockedSecretThemes = useMemo(
    () => secretThemes.filter((t) => !unlockedSecretThemeIds.includes(t.id)),
    [secretThemes, unlockedSecretThemeIds]
  )
  const {
    settings,
    updateSettings,
    applyPreset,
    resetDefaults,
    toggleBoil,
    quizActive,
    prefersReducedMotion,
  } = useGraphics()

  const modalRef = useRef<HTMLDivElement>(null)
  const themesTabRef = useRef<HTMLButtonElement>(null)
  const graphicsTabRef = useRef<HTMLButtonElement>(null)

  const [activeTab, setActiveTab] = useState<StudioTab>('themes')
  const [filter, setFilter] = useState<TabFilter>('all')

  const activeTabRef = useRef<StudioTab>(activeTab)
  activeTabRef.current = activeTab

  const filteredThemes = useMemo(() => {
    if (filter === 'all') return availableThemes
    return availableThemes.filter((t) => t.mode === filter)
  }, [availableThemes, filter])

  const darkCount = useMemo(
    () => availableThemes.filter((t) => t.mode === 'dark').length,
    [availableThemes]
  )
  const lightCount = useMemo(
    () => availableThemes.filter((t) => t.mode === 'light').length,
    [availableThemes]
  )

  const activePresetId = useMemo(() => getActivePresetId(settings), [settings])
  const activePresetLabel = activePresetId
    ? PRESET_META.find((p) => p.id === activePresetId)?.label ?? 'Custom'
    : 'Custom'

  useEffect(() => {
    modalRef.current?.focus()
  }, [])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
        return
      }

      if (
        activeTabRef.current === 'themes' &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey &&
        !isEditableElement(document.activeElement)
      ) {
        if (e.key === 'l' || e.key === 'L') {
          setFilter('light')
          return
        }
        if (e.key === 'd' || e.key === 'D') {
          setFilter('dark')
          return
        }
        if (e.key === 'a' || e.key === 'A') {
          setFilter('all')
          return
        }
      }

      if (e.key === 'Tab' && modalRef.current) {
        const focusable = Array.from(
          modalRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => el.tabIndex >= 0)
        if (focusable.length === 0) return

        const first = focusable[0]
        const last = focusable[focusable.length - 1]
        const active = document.activeElement

        if (
          e.shiftKey &&
          (active === first ||
            active === modalRef.current ||
            !modalRef.current.contains(active))
        ) {
          e.preventDefault()
          last.focus()
        } else if (
          !e.shiftKey &&
          (active === last || !modalRef.current.contains(active))
        ) {
          e.preventDefault()
          first.focus()
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  const selectTab = (next: StudioTab, moveFocus = false) => {
    setActiveTab(next)
    if (moveFocus) {
      const targetRef = next === 'themes' ? themesTabRef : graphicsTabRef
      targetRef.current?.focus()
    }
  }

  const handleTabListKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault()
      selectTab(activeTab === 'themes' ? 'graphics' : 'themes', true)
    } else if (e.key === 'Home') {
      e.preventDefault()
      selectTab('themes', true)
    } else if (e.key === 'End') {
      e.preventDefault()
      selectTab('graphics', true)
    }
  }

  const effectiveBoilActive = resolveBoilActive(settings, prefersReducedMotion)

  return (
    <div
      ref={modalRef}
      tabIndex={-1}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 ink-modal-backdrop backdrop-blur-sm animate-fade-in outline-none overscroll-contain"
      role="dialog"
      aria-modal="true"
      aria-labelledby="theme-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="ink-frame tex-surface w-full max-w-2xl rounded-sm overflow-hidden flex flex-col max-h-[90vh] animate-ink-snap">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-5 sm:px-6 py-4 border-b-2 border-frame bg-surface-deep shrink-0">
          <div className="flex items-start gap-3 min-w-0 flex-1">
            <div className="p-2 rounded-sm border-2 border-frame bg-primary text-primary-foreground shadow-ink-sm shrink-0">
              <Palette className="w-4 h-4" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <span className="ink-stamp inline-block bg-foreground text-background px-2 py-0.5 text-[10px] mb-1">
                {'// APPEARANCE STUDIO'}
              </span>
              <h2
                id="theme-modal-title"
                className="font-serif font-black text-xl sm:text-2xl leading-tight text-foreground break-words"
              >
                Appearance &amp; Graphics Studio
              </h2>
              <p className="font-sans text-xs sm:text-sm text-muted-foreground mt-0.5 leading-snug">
                Choose an archival print edition and tune ink motion, texture, and performance
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="ink-btn bg-card text-foreground hover:bg-secondary px-2.5 py-1 rounded-sm font-mono text-xs font-bold uppercase tracking-[0.14em] inline-flex items-center gap-1 shrink-0 focus-ring"
            aria-label="Close appearance and graphics studio"
            title="Close appearance and graphics studio (Esc)"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">ESC</span>
          </button>
        </div>

        {/* Studio Section Tabs */}
        <div
          role="tablist"
          aria-label="Appearance studio sections"
          onKeyDown={handleTabListKeyDown}
          className="flex flex-wrap items-stretch gap-2 px-4 sm:px-6 pt-3 border-b-2 border-frame bg-surface-deep shrink-0"
        >
          <button
            ref={themesTabRef}
            id="studio-tab-themes"
            type="button"
            role="tab"
            aria-selected={activeTab === 'themes'}
            aria-controls="studio-panel-themes"
            tabIndex={activeTab === 'themes' ? 0 : -1}
            onClick={() => selectTab('themes')}
            className={`relative shrink-0 whitespace-nowrap px-3 sm:px-4 py-2 rounded-sm border-2 border-b-0 font-mono text-xs font-bold uppercase tracking-[0.12em] sm:tracking-[0.14em] inline-flex items-center gap-1.5 sm:gap-2 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-5px] ${
              activeTab === 'themes'
                ? "border-frame bg-primary text-primary-foreground focus-visible:outline-primary-foreground after:content-[''] after:absolute after:inset-x-0 after:bottom-0 after:border-b-[3px] after:border-current"
                : 'border-frame/40 bg-card text-muted-foreground hover:text-foreground hover:border-frame hover:bg-secondary focus-visible:outline-foreground'
            }`}
          >
            <Palette className="w-3.5 h-3.5" aria-hidden="true" />
            Themes ({availableThemes.length})
          </button>
          <button
            ref={graphicsTabRef}
            id="studio-tab-graphics"
            type="button"
            role="tab"
            aria-selected={activeTab === 'graphics'}
            aria-controls="studio-panel-graphics"
            tabIndex={activeTab === 'graphics' ? 0 : -1}
            onClick={() => selectTab('graphics')}
            className={`relative shrink-0 whitespace-nowrap px-3 sm:px-4 py-2 rounded-sm border-2 border-b-0 font-mono text-xs font-bold uppercase tracking-[0.12em] sm:tracking-[0.14em] inline-flex items-center gap-1.5 sm:gap-2 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-5px] ${
              activeTab === 'graphics'
                ? "border-frame bg-primary text-primary-foreground focus-visible:outline-primary-foreground after:content-[''] after:absolute after:inset-x-0 after:bottom-0 after:border-b-[3px] after:border-current"
                : 'border-frame/40 bg-card text-muted-foreground hover:text-foreground hover:border-frame hover:bg-secondary focus-visible:outline-foreground'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            Graphics
          </button>
        </div>

        {/* Active Tab Panel */}
        {activeTab === 'themes' ? (
          <ThemesTabPanel
            availableThemes={availableThemes}
            filteredThemes={filteredThemes}
            lockedSecretThemes={lockedSecretThemes}
            activeThemeId={activeThemeId}
            filter={filter}
            darkCount={darkCount}
            lightCount={lightCount}
            onFilterChange={setFilter}
            onSelectTheme={setThemeId}
          />
        ) : (
          <GraphicsTabPanel
            settings={settings}
            activePresetId={activePresetId}
            quizActive={quizActive}
            prefersReducedMotion={prefersReducedMotion}
            onApplyPreset={applyPreset}
            onToggleBoil={toggleBoil}
            onUpdateSettings={updateSettings}
            onResetDefaults={resetDefaults}
          />
        )}

        {/* Footer */}
        <div className="px-5 sm:px-6 py-3.5 border-t-2 border-frame bg-surface-deep flex flex-wrap items-center justify-between gap-3 shrink-0">
          {activeTab === 'themes' ? (
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground break-all min-w-0">
              Active: <span className="text-foreground">{activeThemeId}</span>
            </span>
          ) : (
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground break-words min-w-0">
              Preset: <span className="text-foreground">{activePresetLabel}</span>
              {' · '}
              Boil:{' '}
              <span className="text-foreground">
                {effectiveBoilActive ? `${settings.boilTier} (${TEMPO_MS[settings.boilTempo]}ms)` : 'off'}
              </span>
            </span>
          )}
          <button
            type="button"
            onClick={onClose}
            title="Apply and close (Esc)"
            aria-label="Apply appearance settings and close modal"
            className="ink-btn-primary rounded-sm px-4 py-1.5 font-mono text-xs font-bold uppercase tracking-[0.14em] focus-ring"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  )
}
