import { Flashcard } from "@/lib/mold-types"
import { Header, StatCell, ScorePill, DistributionBar } from "@/components/mold/flashcard/flashcard-components"
import { cn } from "@/lib/utils"
import { RichText } from "@/components/mold/common/rich-text"
import { formatLabel } from "@/lib/mold-types"

export interface FlashcardDossierCardProps {
  card: Flashcard;
  index: number;
  flipped: boolean;
  animClass: string;
  accent: { color: string; border: string; label: string };
  onFlip: () => void;
}

export function FlashcardDossierCard({
  card,
  index,
  flipped,
  animClass,
  accent,
  onFlip,
}: FlashcardDossierCardProps) {
  // Raw text-primary fails WCAG contrast on light parchment cardstock (1.85:1)
  const accentTextClass = accent.color === "text-primary" ? "text-foreground" : accent.color

  return (
    <div className={cn("ink-flip-stage w-full max-w-2xl", animClass)}>
      <div
        data-flipped={flipped ? "true" : "false"}
        className="ink-flip-inner relative w-full min-h-[340px] sm:min-h-[380px]"
      >
        {/* ── Card Front (Term) ───────────────────────────────── */}
        <div
          aria-hidden={flipped}
          className={cn(
            "ink-flip-face ink-frame flex flex-col relative rounded-sm",
            "bg-card text-foreground",
            accent.border,
            "border-t-[5px]"
          )}
        >
          {/* Corner registration marks */}
          <span aria-hidden="true" className="absolute top-1 left-2 text-[10px] font-mono text-muted-foreground/50 pointer-events-none z-10 select-none">┌</span>
          <span aria-hidden="true" className="absolute top-1 right-2 text-[10px] font-mono text-muted-foreground/50 pointer-events-none z-10 select-none">┐</span>
          <span aria-hidden="true" className="absolute bottom-1 left-2 text-[10px] font-mono text-muted-foreground/50 pointer-events-none z-10 select-none">└</span>
          <span aria-hidden="true" className="absolute bottom-1 right-2 text-[10px] font-mono text-muted-foreground/50 pointer-events-none z-10 select-none">┘</span>

          {/* Top meta strip */}
          <div className="flex items-center justify-between gap-2 flex-wrap px-4 sm:px-5 pt-4 pb-2 min-w-0">
            <div className="flex items-center gap-2 flex-wrap min-w-0">
              <span className="ink-stamp bg-foreground text-background px-2 py-0.5 text-[10px] rounded-sm">
                TERM
              </span>
              <span className={cn("text-[10px] font-mono font-bold tracking-[0.14em] uppercase", accentTextClass)}>
                {"// "}
                {accent.label}
              </span>
            </div>
            <span className="text-[10px] font-mono font-bold text-muted-foreground tracking-[0.14em] uppercase">
              TAP OR [SPACE] TO FLIP
            </span>
          </div>

          {/* Divider */}
          <div className="mx-4 sm:mx-5 border-t-2 border-frame/20" />

          {/* Term content */}
          <div className="flex-1 flex flex-col items-center justify-center px-5 sm:px-8 py-6 min-w-0">
            <div
              dir="auto"
              className="w-full max-w-full font-serif font-black text-3xl sm:text-4xl md:text-5xl text-foreground text-center break-words leading-normal py-1 tracking-tight"
            >
              <RichText content={card.term || ""} id={`term-${card.id}`} />
            </div>
          </div>

          {/* Bottom metadata bar */}
          <div className="mx-4 sm:mx-5 border-t-2 border-frame/20" />
          <div className="flex items-center justify-between gap-2 flex-wrap px-4 sm:px-5 py-2.5">
            <span className="text-[10px] font-mono font-bold tracking-[0.14em] text-muted-foreground uppercase tabular-nums">
              MEMORY NODE {String(index + 1).padStart(2, "0")}
            </span>
            <span className="text-[10px] font-mono font-bold tracking-[0.14em] text-status-success uppercase inline-flex items-center gap-1">
              <span aria-hidden="true">●</span>
              <span>SIGNAL: STABLE</span>
            </span>
          </div>
        </div>

        {/* ── Card Back (Definition) ──────────────────────────── */}
        <div
          aria-hidden={!flipped}
          className={cn(
            "ink-flip-face ink-flip-back ink-frame flex flex-col relative rounded-sm",
            "bg-card text-foreground",
            accent.border,
            "border-t-[5px]"
          )}
        >
          {/* Corner registration marks */}
          <span aria-hidden="true" className="absolute top-1 left-2 text-[10px] font-mono text-muted-foreground/50 pointer-events-none z-10 select-none">┌</span>
          <span aria-hidden="true" className="absolute top-1 right-2 text-[10px] font-mono text-muted-foreground/50 pointer-events-none z-10 select-none">┐</span>
          <span aria-hidden="true" className="absolute bottom-1 left-2 text-[10px] font-mono text-muted-foreground/50 pointer-events-none z-10 select-none">└</span>
          <span aria-hidden="true" className="absolute bottom-1 right-2 text-[10px] font-mono text-muted-foreground/50 pointer-events-none z-10 select-none">┘</span>

          {/* Top meta strip */}
          <div className="flex items-center justify-between gap-2 flex-wrap px-4 sm:px-5 pt-4 pb-2 min-w-0">
            <div className="flex items-center gap-2">
              <span className="ink-stamp bg-foreground text-background px-2 py-0.5 text-[10px] rounded-sm">
                DEFINITION
              </span>
            </div>
            <span className="ink-stamp inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-sm bg-status-success text-status-success-foreground border-frame">
              <span aria-hidden="true">✓</span>
              <span>DECODED</span>
            </span>
          </div>

          {/* Divider */}
          <div className="mx-4 sm:mx-5 border-t-2 border-frame/20" />

          {/* Definition content */}
          <div className="flex-1 flex flex-col justify-center px-5 sm:px-8 py-6 min-w-0">
            <div
              dir="auto"
              className="w-full max-w-full font-sans text-base sm:text-lg text-foreground leading-relaxed py-1 text-pretty break-words"
            >
              <RichText content={card.definition || ""} id={`def-${card.id}`} />
            </div>
          </div>

          {/* Bottom metadata bar */}
          <div className="mx-4 sm:mx-5 border-t-2 border-frame/20" />
          <div className="flex items-center justify-between gap-2 flex-wrap px-4 sm:px-5 py-2.5">
            <span className={cn("text-[10px] font-mono font-bold tracking-[0.14em] uppercase", accentTextClass)}>
              {formatLabel(card.category)}
            </span>
            <span className="text-[10px] font-mono font-bold text-muted-foreground tracking-[0.14em] uppercase">
              TAP OR [SPACE] TO REVIEW TERM
            </span>
          </div>
        </div>

        {/* Invisible click zone covering the entire card */}
        <button
          type="button"
          onClick={onFlip}
          aria-pressed={flipped}
          aria-label={
            flipped
              ? `Flashcard ${index + 1} showing definition. Press to show term.`
              : `Flashcard ${index + 1} showing term. Press to reveal definition.`
          }
          className="absolute inset-0 z-20 w-full h-full cursor-pointer rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-foreground"
        />
      </div>
    </div>
  )
}

export interface FlashcardResponseControlsProps {
  onRespond: (knew: boolean) => void;
}

export function FlashcardResponseControls({ onRespond }: FlashcardResponseControlsProps) {
  return (
    <div className="flex flex-col sm:flex-row gap-3 sm:gap-5 w-full max-w-2xl mt-5 sm:mt-6 animate-fade-in">
      <button
        type="button"
        onClick={() => onRespond(false)}
        className={cn(
          "ink-btn flex-1 py-3 px-4 sm:px-6 rounded-sm text-xs font-mono font-bold uppercase tracking-[0.14em]",
          "bg-card border-status-danger text-status-danger",
          "hover:bg-status-danger hover:text-status-danger-foreground",
          "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
          "flex items-center justify-center gap-2"
        )}
      >
        <kbd className="px-1.5 py-0.5 border border-current rounded-sm text-[10px] font-mono leading-none">1</kbd>
        <span aria-hidden="true">✕</span>
        <span>STILL LEARNING -1</span>
      </button>
      <button
        type="button"
        onClick={() => onRespond(true)}
        className={cn(
          "ink-btn flex-1 py-3 px-4 sm:px-6 rounded-sm text-xs font-mono font-bold uppercase tracking-[0.14em]",
          "bg-card border-status-success text-status-success",
          "hover:bg-status-success hover:text-status-success-foreground",
          "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
          "flex items-center justify-center gap-2"
        )}
      >
        <kbd className="px-1.5 py-0.5 border border-current rounded-sm text-[10px] font-mono leading-none">2</kbd>
        <span aria-hidden="true">✓</span>
        <span>GOT IT +1</span>
      </button>
    </div>
  )
}

export interface SessionEndScreenProps {
  round: number;
  flashcardsLength: number;
  confident: number;
  neutral: number;
  learning: number;
  hardest: Flashcard | undefined;
  scores: Record<string, number>;
  onReturnHome: () => void;
  onComplete: () => void;
}

export function SessionEndScreen({
  round,
  flashcardsLength,
  confident,
  neutral,
  learning,
  hardest,
  scores,
  onReturnHome,
  onComplete,
}: SessionEndScreenProps) {
  return (
    <div className="flex flex-col flex-1 min-h-0 overflow-y-auto">
      <Header
        onQuit={onReturnHome}
        progress={100}
        position={`${flashcardsLength} / ${flashcardsLength}`}
        round={round}
        confident={confident}
        learning={learning}
      />

      <div className="flex-1 flex flex-col items-center justify-center px-4 py-8 sm:py-10 animate-fade-in">
        <div className="ink-frame bg-card text-foreground rounded-sm p-5 sm:p-8 w-full max-w-md flex flex-col items-center gap-6">
          <div className="flex flex-col items-center gap-2 text-center">
            <p className="ink-stamp bg-foreground text-background px-2.5 py-0.5 text-[10px] rounded-sm">
              SESSION COMPLETE
            </p>
            <h2 className="font-serif font-black text-3xl sm:text-4xl text-foreground leading-tight">
              {round} {round === 1 ? "ROUND" : "ROUNDS"}
            </h2>
            <p className="text-xs font-mono text-muted-foreground tabular-nums">
              {round * flashcardsLength} total reviews
            </p>
          </div>

          <div className="w-full grid grid-cols-3 gap-2.5 sm:gap-3">
            <StatCell
              label="CONFIDENT"
              value={String(confident)}
              color="text-status-success"
              borderColor="border-t-[4px] border-t-status-success"
            />
            <StatCell
              label="NEUTRAL"
              value={String(neutral)}
              color="text-foreground"
              borderColor="border-t-[4px] border-t-frame"
            />
            <StatCell
              label="LEARNING"
              value={String(learning)}
              color="text-status-danger"
              borderColor="border-t-[4px] border-t-status-danger"
            />
          </div>

          {hardest && (
            <div className="w-full flex flex-col gap-1.5 min-w-0">
              <p className="text-[10px] font-mono font-bold text-muted-foreground uppercase tracking-[0.14em]">
                HARDEST CARD
              </p>
              <div className="p-3.5 rounded-sm border-2 border-frame border-l-[5px] border-l-status-danger bg-surface-deep min-w-0">
                <p dir="auto" className="text-sm font-serif font-bold text-foreground break-words">
                  {hardest.term}
                </p>
                <p dir="auto" className="text-xs font-sans text-muted-foreground mt-1 line-clamp-2 break-words">
                  {hardest.definition}
                </p>
                <p className="text-[10px] font-mono font-bold text-status-danger mt-2 uppercase tracking-[0.12em] tabular-nums">
                  score {scores[hardest.id]}
                </p>
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3 w-full">
            <button
              type="button"
              onClick={onReturnHome}
              aria-label="Return to home screen"
              title="Return to home screen"
              className="ink-btn flex-1 py-2.5 px-4 rounded-sm bg-card hover:bg-secondary text-xs font-mono font-bold uppercase tracking-[0.12em] text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
            >
              HOME <span className="ml-1 text-[10px]">[ESC]</span>
            </button>
            <button
              type="button"
              onClick={onComplete}
              className="ink-btn-primary flex-1 py-2.5 px-4 rounded-sm text-xs font-mono font-bold uppercase tracking-[0.12em] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
            >
              NEW SESSION <span className="ml-1 text-[10px]">[↵]</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export interface RoundEndScreenProps {
  round: number;
  deckLength: number;
  flashcardsLength: number;
  confident: number;
  neutral: number;
  learning: number;
  roundGotIt: number;
  roundStillLearning: number;
  hardestCards: Flashcard[];
  scores: Record<string, number>;
  onReturnHome: () => void;
  onContinue: () => void;
  onEndSession: () => void;
}

export function RoundEndScreen({
  round,
  deckLength,
  flashcardsLength,
  confident,
  neutral,
  learning,
  roundGotIt,
  roundStillLearning,
  hardestCards,
  scores,
  onReturnHome,
  onContinue,
  onEndSession,
}: RoundEndScreenProps) {
  return (
    <div className="flex flex-col flex-1 min-h-0 overflow-y-auto">
      <Header
        onQuit={onReturnHome}
        progress={100}
        position={`${deckLength} / ${deckLength}`}
        round={round}
        confident={confident}
        learning={learning}
      />

      <div className="flex-1 flex flex-col items-center justify-center px-4 py-8 sm:py-10 animate-slide-up">
        <div className="ink-frame bg-card text-foreground rounded-sm p-5 sm:p-8 w-full max-w-md flex flex-col items-center gap-6">
          <div className="flex flex-col items-center gap-2 text-center">
            <p className="ink-stamp bg-foreground text-background px-2.5 py-0.5 text-[10px] rounded-sm">
              ROUND {round} COMPLETE
            </p>
            <div className="flex items-center justify-center gap-3 sm:gap-4 flex-wrap mt-2">
              <ScorePill label="GOT IT" count={roundGotIt} color="emerald" />
              <ScorePill label="STILL LEARNING" count={roundStillLearning} color="red" />
            </div>
          </div>

          <div className="w-full flex flex-col gap-2">
            <p className="text-[10px] font-mono font-bold text-muted-foreground uppercase tracking-[0.14em]">
              DECK STATUS
            </p>
            <DistributionBar confident={confident} neutral={neutral} learning={learning} total={flashcardsLength} />
            <div className="flex justify-between gap-2 flex-wrap text-[10px] font-mono font-bold uppercase tracking-[0.1em] mt-1 tabular-nums">
              <span className="text-status-success inline-flex items-center gap-1">
                <span aria-hidden="true">✓</span>
                <span>{confident} confident</span>
              </span>
              <span className="text-muted-foreground">{neutral} neutral</span>
              <span className="text-status-danger inline-flex items-center gap-1">
                <span aria-hidden="true">✕</span>
                <span>{learning} learning</span>
              </span>
            </div>
          </div>

          {hardestCards.length > 0 && (
            <div className="w-full flex flex-col gap-2 min-w-0">
              <p className="text-[10px] font-mono font-bold text-muted-foreground uppercase tracking-[0.14em]">
                NEXT — PRIORITY CARDS
              </p>
              <div className="flex flex-col gap-1.5">
                {hardestCards.map((c) => (
                  <div
                    key={c.id}
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-sm border-2 border-frame border-l-[4px] border-l-status-danger bg-surface-deep min-w-0"
                  >
                    <span dir="auto" className="text-xs font-sans font-semibold text-foreground truncate min-w-0">
                      {c.term}
                    </span>
                    <span className="text-[10px] font-mono font-bold text-status-danger ml-2 shrink-0 tabular-nums">
                      {scores[c.id] > 0 ? `+${scores[c.id]}` : scores[c.id]}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3 w-full">
            <button
              type="button"
              onClick={onEndSession}
              aria-label="End current flashcard session"
              title="End current session"
              className="ink-btn flex-1 py-2.5 px-4 rounded-sm bg-card hover:bg-secondary text-xs font-mono font-bold uppercase tracking-[0.12em] text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
            >
              END SESSION <span className="ml-1 text-[10px]">[ESC]</span>
            </button>
            <button
              type="button"
              onClick={onContinue}
              className="ink-btn-primary flex-1 py-2.5 px-4 rounded-sm text-xs font-mono font-bold uppercase tracking-[0.12em] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
            >
              CONTINUE — ROUND {round + 1} <span className="ml-1 text-[10px]">[↵]</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
