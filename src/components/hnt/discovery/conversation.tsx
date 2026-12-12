import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Check,
  ChevronDown,
  ChevronRight,
  Compass,
  FileText,
  Github,
  Linkedin,
  Loader2,
  Pencil,
  Send,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import {
  BACKEND_EXCLUSION_REASON,
  BACKEND_ROLE_ID,
  DEFAULT_BABY_STEPS,
  DEFAULT_OBJECTIVE,
  GUIDED_BASE_EXCLUDED,
  GUIDED_BASE_IN_SCOPE_IDS,
  GUIDED_STEPS,
  OBJECTIVE_TIMEFRAMES,
  ROLE_PREFERENCE_CHIPS,
  SAMPLE_HIRING_MANAGER,
  allCapabilities,
  type ExcludedRoleSummary,
  type ObjectiveTimeframe,
} from "@/lib/discovery-prototype";
import { Eyebrow, ProposalBadge, SampleBadge, StateNote } from "./primitives";
import { INSIGHT_CAPABILITY_ID, type DiscoveryDemo } from "./use-discovery-demo";
import type { DiscoveryView } from "./workspace";

function Bubble({
  role,
  animateOnMount = true,
  children,
}: {
  role: "agent" | "candidate";
  animateOnMount?: boolean;
  children: React.ReactNode;
}) {
  const reduceMotion = useReducedMotion() ?? false;
  const content = (
    <div
      className={cn(
        "w-full max-w-[min(100%,42rem)] rounded-2xl px-4 py-3.5 text-[0.9375rem] leading-7",
        role === "candidate"
          ? "w-auto bg-primary text-primary-foreground"
          : "border border-discovery-line bg-discovery-panel text-foreground",
      )}
    >
      <span className="sr-only">{role === "candidate" ? "You: " : "Agent: "}</span>
      {children}
    </div>
  );

  if (!animateOnMount || reduceMotion) {
    return (
      <li className={cn("flex", role === "candidate" ? "justify-end" : "justify-start")}>
        {content}
      </li>
    );
  }

  return (
    <motion.li
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
      className={cn("flex", role === "candidate" ? "justify-end" : "justify-start")}
    >
      {content}
    </motion.li>
  );
}

function StepProgressBar({ demo }: { demo: DiscoveryDemo }) {
  return (
    <nav
      aria-label="Guided discovery progress"
      className="sticky top-0 z-10 -mx-1 rounded-xl border border-discovery-line bg-discovery-night/95 px-3.5 py-2.5 backdrop-blur-sm"
    >
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm">
        {GUIDED_STEPS.map((step, index) => {
          const isCurrent = demo.currentStep === step.id;
          const isDone = demo.stepCompleted[step.id];
          return (
            <li key={step.id} className="inline-flex items-center gap-2">
              {index > 0 ? (
                <span aria-hidden="true" className="text-muted-foreground/50">
                  ·
                </span>
              ) : null}
              <span
                aria-current={isCurrent ? "step" : undefined}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 font-medium whitespace-nowrap transition-colors",
                  isCurrent
                    ? "bg-primary/15 text-primary ring-1 ring-primary/40"
                    : isDone
                      ? "text-discovery-lime-ink"
                      : "text-muted-foreground",
                )}
              >
                {isDone && !isCurrent ? (
                  <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                ) : null}
                <span>{step.label}</span>
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function ConnectCard({ demo }: { demo: DiscoveryDemo }) {
  const githubConnected = demo.githubStatus === "connected";
  const linkedinConnected = demo.linkedinStatus === "connected";
  const githubLoading = demo.githubStatus === "loading";
  const linkedinLoading = demo.linkedinStatus === "loading";

  return (
    <Bubble role="agent" animateOnMount={false}>
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <SampleBadge />
        </div>
        <p>
          Let&apos;s start with your real work, not your CV. Connect the places where your work
          lives. I only read — I never post, message anyone or apply without you.
        </p>

        <div className="grid gap-2.5 sm:grid-cols-2">
          <Button
            type="button"
            variant={githubConnected ? "default" : "outline"}
            disabled={githubLoading}
            onClick={() => demo.connectSource("github")}
            className="h-auto min-h-10 justify-between px-3.5 py-2.5"
          >
            <span className="inline-flex items-center gap-2">
              {githubLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : githubConnected ? (
                <Check className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Github className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{githubLoading ? "Connecting GitHub…" : "Connect GitHub"}</span>
            </span>
            <span
              className={cn(
                "rounded-full border px-2 py-0.5 text-[0.6875rem] font-medium leading-none",
                githubConnected
                  ? "border-primary-foreground/30 bg-primary-foreground/15 text-primary-foreground"
                  : "border-discovery-amber-ink/40 bg-discovery-amber-soft text-discovery-amber-ink",
              )}
            >
              sample
            </span>
          </Button>

          <Button
            type="button"
            variant={linkedinConnected ? "default" : "outline"}
            disabled={linkedinLoading}
            onClick={() => demo.connectSource("linkedin")}
            className="h-auto min-h-10 justify-between px-3.5 py-2.5"
          >
            <span className="inline-flex items-center gap-2">
              {linkedinLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : linkedinConnected ? (
                <Check className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Linkedin className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{linkedinLoading ? "Connecting LinkedIn…" : "Connect LinkedIn"}</span>
            </span>
            <span
              className={cn(
                "rounded-full border px-2 py-0.5 text-[0.6875rem] font-medium leading-none",
                linkedinConnected
                  ? "border-primary-foreground/30 bg-primary-foreground/15 text-primary-foreground"
                  : "border-discovery-amber-ink/40 bg-discovery-amber-soft text-discovery-amber-ink",
              )}
            >
              sample
            </span>
          </Button>
        </div>

        {githubConnected || linkedinConnected ? (
          <ul className="space-y-1.5 text-sm" role="status">
            {githubConnected ? (
              <li className="flex items-center gap-2 rounded-lg border border-discovery-lime/40 bg-discovery-lime-soft/50 px-3 py-2 text-discovery-lime-ink">
                <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>GitHub connected — 14 repositories read</span>
              </li>
            ) : null}
            {linkedinConnected ? (
              <li className="flex items-center gap-2 rounded-lg border border-discovery-lime/40 bg-discovery-lime-soft/50 px-3 py-2 text-discovery-lime-ink">
                <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>LinkedIn connected — profile and 6 roles read</span>
              </li>
            ) : null}
          </ul>
        ) : null}
      </div>
    </Bubble>
  );
}

function HypothesisCard({
  demo,
  onNavigate,
}: {
  demo: DiscoveryDemo;
  onNavigate: (view: DiscoveryView) => void;
}) {
  const capability = demo.dna
    ? allCapabilities(demo.dna).find((item) => item.id === INSIGHT_CAPABILITY_ID)
    : undefined;
  const review = capability ? demo.reviews[capability.id] : undefined;
  const [correcting, setCorrecting] = useState(false);
  const [draft, setDraft] = useState(
    review?.correction ??
      capability?.name ??
      "You start from the user's problem, not the technical brief",
  );

  if (!capability) return null;

  const isConfirmed = review?.status === "confirmed";
  const isCorrected = review?.status === "corrected";
  const isRejected = review?.status === "rejected";
  const activeChoice = correcting
    ? "correct"
    : isConfirmed
      ? "confirm"
      : isCorrected
        ? "correct"
        : isRejected
          ? "reject"
          : null;

  const badgeStatus = isRejected
    ? "rejected"
    : isConfirmed || isCorrected
      ? "confirmed_by_you"
      : "proposal";

  return (
    <Bubble role="agent">
      <div className="space-y-4">
        <div
          className={cn(
            "rounded-xl border border-dashed border-discovery-iris bg-background p-4 transition-opacity",
            isRejected && "border-discovery-line opacity-60",
          )}
        >
          <div className="flex flex-wrap items-center gap-2">
            <ProposalBadge status={badgeStatus} />
            <SampleBadge />
          </div>
          <p className={cn("mt-2.5 font-display text-lg", isRejected && "line-through")}>
            {review?.correction ?? capability.name}
          </p>
          <ul className="mt-2.5 list-disc space-y-1 pl-5 text-sm leading-6 text-muted-foreground">
            {capability.evidence.map((item) => (
              <li key={item.id}>
                <span className="font-medium text-foreground/90">{item.title}</span> —{" "}
                {item.contribution}
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant={activeChoice === "confirm" ? "default" : "outline"}
            onClick={() => {
              setCorrecting(false);
              demo.reviewCapability(capability.id, { status: "confirmed" });
            }}
          >
            <Check aria-hidden="true" />
            Confirm
          </Button>
          <Button
            type="button"
            size="sm"
            variant={activeChoice === "correct" ? "default" : "outline"}
            onClick={() => {
              setDraft(review?.correction ?? capability.name);
              setCorrecting(true);
            }}
          >
            <Pencil aria-hidden="true" />
            Correct
          </Button>
          <Button
            type="button"
            size="sm"
            variant={activeChoice === "reject" ? "default" : "outline"}
            onClick={() => {
              setCorrecting(false);
              demo.reviewCapability(capability.id, { status: "rejected" });
            }}
          >
            <X aria-hidden="true" />
            Reject
          </Button>
        </div>

        {correcting ? (
          <form
            className="space-y-2.5 rounded-xl border border-discovery-line bg-background p-3.5"
            onSubmit={(event) => {
              event.preventDefault();
              const value = draft.trim();
              if (!value) return;
              demo.reviewCapability(capability.id, { status: "corrected", correction: value });
              setCorrecting(false);
            }}
          >
            <label
              htmlFor="hypothesis-correction"
              className="block text-sm font-medium text-foreground"
            >
              How would you describe it?
            </label>
            <Textarea
              id="hypothesis-correction"
              rows={2}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              className="bg-discovery-panel"
            />
            <div className="flex flex-wrap gap-2">
              <Button type="submit" size="sm" variant="outline" disabled={!draft.trim()}>
                Save my wording
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setCorrecting(false)}
              >
                Cancel
              </Button>
            </div>
          </form>
        ) : null}

        <div>
          <Button type="button" variant="outline" size="sm" onClick={() => onNavigate("dna")}>
            Open the full Professional DNA
          </Button>
        </div>
      </div>
    </Bubble>
  );
}

function RolePreferenceCard({ demo }: { demo: DiscoveryDemo }) {
  const canSubmit =
    demo.selectedPreferenceChips.length > 0 || demo.preferenceFreeText.trim().length > 0;

  return (
    <Bubble role="agent">
      <div className="space-y-3.5">
        <p className="font-medium">What do you want more of in your next role?</p>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Role preferences">
          {ROLE_PREFERENCE_CHIPS.map((chip) => {
            const selected = demo.selectedPreferenceChips.includes(chip);
            return (
              <Button
                key={chip}
                type="button"
                size="sm"
                variant={selected ? "default" : "outline"}
                aria-pressed={selected}
                onClick={() => demo.togglePreferenceChip(chip)}
              >
                {selected ? <Check aria-hidden="true" /> : null}
                {chip}
              </Button>
            );
          })}
        </div>
        <div className="space-y-1.5">
          <label htmlFor="role-preference-text" className="text-xs text-muted-foreground">
            Or add in your own words (optional)
          </label>
          <Input
            id="role-preference-text"
            value={demo.preferenceFreeText}
            onChange={(event) => demo.setPreferenceFreeText(event.target.value)}
            placeholder="e.g. Working directly with customers on AI features"
            className="bg-background"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant={demo.preferenceSubmitted ? "default" : "outline"}
            disabled={!canSubmit}
            onClick={demo.submitPreferences}
          >
            {demo.preferenceSubmitted ? "Update my answer" : "Continue"}
          </Button>
          {!canSubmit ? (
            <span className="text-xs text-muted-foreground">
              Pick at least one option or write a short note.
            </span>
          ) : null}
        </div>
      </div>
    </Bubble>
  );
}

function OpportunitySummaryCard({
  demo,
  onNavigate,
}: {
  demo: DiscoveryDemo;
  onNavigate: (view: DiscoveryView) => void;
}) {
  const reduceMotion = useReducedMotion() ?? false;
  const shouldMoveBackend = demo.excludesPureBackend;
  const instant = reduceMotion || demo.connectDelayMs === 0;

  // Start with backend still in scope so the user visibly watches it move out of scope.
  const [backendMoved, setBackendMoved] = useState(() => shouldMoveBackend && instant);
  const [excludedOpen, setExcludedOpen] = useState(false);

  useEffect(() => {
    if (!shouldMoveBackend) {
      setBackendMoved(false);
      return;
    }
    if (instant) {
      setBackendMoved(true);
      setExcludedOpen(true);
      return;
    }
    const timer = window.setTimeout(() => {
      setBackendMoved(true);
      setExcludedOpen(true);
    }, 650);
    return () => window.clearTimeout(timer);
  }, [instant, shouldMoveBackend]);

  const titleById = (id: string) => demo.pool.find((item) => item.id === id)?.title ?? id;

  const inScopeIds = GUIDED_BASE_IN_SCOPE_IDS.filter(
    (id) => !(backendMoved && id === BACKEND_ROLE_ID),
  );

  const excludedItems: ExcludedRoleSummary[] = [
    ...GUIDED_BASE_EXCLUDED,
    ...(backendMoved
      ? [
          {
            id: BACKEND_ROLE_ID,
            title: titleById(BACKEND_ROLE_ID),
            reason: BACKEND_EXCLUSION_REASON,
            justMoved: true,
          },
        ]
      : []),
  ];

  const poolCount = 6;
  const inScopeCount = inScopeIds.length;
  const outOfScopeCount = excludedItems.length;

  return (
    <Bubble role="agent">
      <div className="space-y-3.5">
        <div className="rounded-xl border border-discovery-line bg-background p-4 text-sm leading-6">
          <SampleBadge>Sample search — no real job sites were contacted</SampleBadge>

          <p className="mt-3 font-semibold tabular-nums text-foreground">
            Sample pool {poolCount} · In scope {inScopeCount} · Out of scope {outOfScopeCount}
          </p>

          <ul className="mt-2.5 space-y-1.5" aria-label="In-scope roles">
            <AnimatePresence initial={false}>
              {inScopeIds.map((id) => (
                <motion.li
                  key={id}
                  layout={!reduceMotion}
                  initial={reduceMotion ? false : { opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={
                    reduceMotion
                      ? { opacity: 0 }
                      : {
                          opacity: 0,
                          x: 24,
                          height: 0,
                          marginTop: 0,
                          marginBottom: 0,
                          transition: { duration: 0.35, ease: [0.16, 1, 0.3, 1] },
                        }
                  }
                  className={cn(
                    "flex items-center gap-2 rounded-lg border px-3 py-1.5",
                    id === BACKEND_ROLE_ID && shouldMoveBackend && !backendMoved
                      ? "border-primary/60 bg-primary/10 text-foreground"
                      : "border-discovery-line/70 bg-discovery-panel/60 text-foreground",
                  )}
                >
                  <span>{titleById(id)}</span>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>

          <div className="mt-3.5 border-t border-discovery-line pt-3">
            <button
              type="button"
              aria-expanded={excludedOpen}
              onClick={() => setExcludedOpen((open) => !open)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground"
            >
              {excludedOpen ? (
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>Why {outOfScopeCount} were excluded</span>
            </button>

            <AnimatePresence initial={false}>
              {excludedOpen ? (
                <motion.ul
                  initial={reduceMotion ? false : { opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: reduceMotion ? 0 : 0.2 }}
                  className="mt-2 space-y-1.5 text-sm text-muted-foreground"
                >
                  {excludedItems.map((item) => (
                    <motion.li
                      key={item.id}
                      layout={!reduceMotion}
                      initial={item.justMoved && !reduceMotion ? { opacity: 0, x: -16 } : false}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: reduceMotion ? 0 : 0.3 }}
                      className={cn(
                        "rounded-lg border px-3 py-2",
                        item.justMoved
                          ? "border-discovery-amber-ink/50 bg-discovery-amber-soft/70 text-foreground"
                          : "border-discovery-line/60 bg-discovery-panel/40",
                      )}
                    >
                      <span className="font-medium text-foreground">{item.title}</span> —{" "}
                      <span>{item.reason}</span>
                    </motion.li>
                  ))}
                </motion.ul>
              ) : null}
            </AnimatePresence>
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onNavigate("opportunities")}
        >
          Review opportunities and open an X-Ray
        </Button>
      </div>
    </Bubble>
  );
}

function ObjectiveCard({ demo }: { demo: DiscoveryDemo }) {
  const [editing, setEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState(demo.objectiveBaseTitle);
  const [draftTimeframe, setDraftTimeframe] = useState<ObjectiveTimeframe>(demo.objectiveTimeframe);

  const activeChoice = editing ? "change" : demo.objectiveConfirmed ? "confirm" : null;

  return (
    <Bubble role="agent">
      <div className="space-y-4">
        <p>
          Based on your evidence and what you just told me, here&apos;s an objective. It&apos;s a
          proposal until you confirm it.
        </p>

        <div className="space-y-3 rounded-xl border border-dashed border-discovery-iris bg-background p-4">
          <div className="flex flex-wrap items-center gap-2">
            <ProposalBadge status={demo.objectiveConfirmed ? "confirmed" : "proposal"} />
            <SampleBadge />
          </div>

          <h3 className="font-display text-lg text-foreground">{demo.objectiveTitle}</h3>

          <div className="space-y-1.5">
            <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Why this fits
            </p>
            <ul className="list-disc space-y-1 pl-5 text-sm leading-6 text-muted-foreground">
              {DEFAULT_OBJECTIVE.whyFits.map((reason) => (
                <li key={reason}>{reason}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-lg border border-discovery-amber-ink/30 bg-discovery-amber-soft/60 px-3 py-2 text-sm leading-6">
            <span className="font-semibold text-discovery-amber-ink">The gap: </span>
            <span className="text-foreground">{DEFAULT_OBJECTIVE.gap}</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant={activeChoice === "confirm" ? "default" : "outline"}
            onClick={() => {
              setEditing(false);
              demo.confirmObjective();
            }}
          >
            <Check aria-hidden="true" />
            Confirm objective
          </Button>
          <Button
            type="button"
            size="sm"
            variant={activeChoice === "change" ? "default" : "outline"}
            onClick={() => {
              setDraftTitle(demo.objectiveBaseTitle);
              setDraftTimeframe(demo.objectiveTimeframe);
              setEditing(true);
            }}
          >
            <Pencil aria-hidden="true" />
            Change it
          </Button>
        </div>

        {editing ? (
          <form
            className="space-y-3 rounded-xl border border-discovery-line bg-background p-3.5"
            onSubmit={(event) => {
              event.preventDefault();
              const cleaned = draftTitle.trim();
              if (!cleaned) return;
              demo.confirmObjective(cleaned, draftTimeframe);
              setEditing(false);
            }}
          >
            <div className="space-y-1.5">
              <label
                htmlFor="objective-title"
                className="block text-sm font-medium text-foreground"
              >
                Objective title
              </label>
              <Input
                id="objective-title"
                value={draftTitle}
                onChange={(event) => setDraftTitle(event.target.value)}
                className="bg-discovery-panel"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="objective-timeframe"
                className="block text-sm font-medium text-foreground"
              >
                Timeframe
              </label>
              <select
                id="objective-timeframe"
                value={draftTimeframe}
                onChange={(event) =>
                  setDraftTimeframe(Number(event.target.value) as ObjectiveTimeframe)
                }
                className="h-9 w-full rounded-lg border border-input bg-discovery-panel px-2.5 text-sm text-foreground"
              >
                {OBJECTIVE_TIMEFRAMES.map((months) => (
                  <option key={months} value={months}>
                    {months} months
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button type="submit" size="sm" variant="outline" disabled={!draftTitle.trim()}>
                Save and confirm objective
              </Button>
              <Button type="button" size="sm" variant="outline" onClick={() => setEditing(false)}>
                Cancel
              </Button>
            </div>
          </form>
        ) : null}
      </div>
    </Bubble>
  );
}

function BabyStepsCard({ demo }: { demo: DiscoveryDemo }) {
  const [editingHeadline, setEditingHeadline] = useState(false);
  const [headlineDraft, setHeadlineDraft] = useState(demo.linkedinHeadline);

  return (
    <Bubble role="agent">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <ProposalBadge status={demo.stepsSaved ? "confirmed" : "proposal"} />
          <SampleBadge />
        </div>

        <p>
          Three small steps close that gap. Each one creates proof a hiring manager can see —
          that&apos;s your brand, built from real work.
        </p>

        <ol className="space-y-3">
          {DEFAULT_BABY_STEPS.map((step, index) => {
            const checked = demo.completedStepIds.includes(step.id);
            const checkboxId = `baby-step-${step.id}`;
            return (
              <li
                key={step.id}
                className="space-y-3 rounded-xl border border-discovery-line bg-background p-4"
              >
                <div className="flex items-start gap-3">
                  <input
                    id={checkboxId}
                    type="checkbox"
                    checked={checked}
                    onChange={() => demo.toggleStepCompleted(step.id)}
                    className="mt-1 h-4 w-4 shrink-0 cursor-pointer accent-(--discovery-lime)"
                  />
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold tracking-wide text-discovery-lime-ink tabular-nums">
                        {index + 1}. {step.timing}
                      </span>
                    </div>

                    <label
                      htmlFor={checkboxId}
                      className={cn(
                        "block cursor-pointer text-sm leading-6 font-medium text-foreground",
                        checked && "line-through opacity-70",
                      )}
                    >
                      {step.description}
                    </label>

                    {step.id === "step-linkedin" ? (
                      <div className="space-y-2.5">
                        <div className="rounded-lg border border-discovery-iris/40 bg-discovery-panel p-3 text-sm">
                          <div className="mb-1.5 flex flex-wrap items-center gap-2">
                            <ProposalBadge status={demo.linkedinHeadlineStatus} />
                          </div>
                          <p className="italic text-foreground">
                            &ldquo;{demo.linkedinHeadline}&rdquo;
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <Button
                            type="button"
                            size="sm"
                            variant={
                              !editingHeadline && demo.linkedinHeadlineChoice === "use"
                                ? "default"
                                : "outline"
                            }
                            onClick={() => {
                              setEditingHeadline(false);
                              demo.useSuggestedHeadline();
                            }}
                          >
                            Use this
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant={
                              editingHeadline || demo.linkedinHeadlineChoice === "edit"
                                ? "default"
                                : "outline"
                            }
                            onClick={() => {
                              setHeadlineDraft(demo.linkedinHeadline);
                              setEditingHeadline(true);
                            }}
                          >
                            Edit
                          </Button>
                        </div>

                        {editingHeadline ? (
                          <form
                            className="space-y-2 rounded-lg border border-discovery-line bg-discovery-panel p-3"
                            onSubmit={(event) => {
                              event.preventDefault();
                              if (!headlineDraft.trim()) return;
                              demo.saveEditedHeadline(headlineDraft);
                              setEditingHeadline(false);
                            }}
                          >
                            <label
                              htmlFor="linkedin-headline-input"
                              className="block text-xs font-medium text-foreground"
                            >
                              Your LinkedIn headline
                            </label>
                            <Input
                              id="linkedin-headline-input"
                              value={headlineDraft}
                              onChange={(event) => setHeadlineDraft(event.target.value)}
                              className="bg-background"
                            />
                            <div className="flex flex-wrap gap-2">
                              <Button
                                type="submit"
                                size="sm"
                                variant="outline"
                                disabled={!headlineDraft.trim()}
                              >
                                Save headline
                              </Button>
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() => setEditingHeadline(false)}
                              >
                                Cancel
                              </Button>
                            </div>
                          </form>
                        ) : null}
                      </div>
                    ) : null}

                    <p className="text-xs leading-5 text-muted-foreground">
                      <span className="font-semibold text-foreground">What this proves: </span>
                      {step.proves}
                    </p>

                    {step.id === "step-case-study" ? (
                      <div className="space-y-2.5 pt-0.5">
                        <Button
                          type="button"
                          size="sm"
                          variant={demo.draftAssistantOpen ? "default" : "outline"}
                          onClick={() => demo.setDraftAssistantOpen(!demo.draftAssistantOpen)}
                        >
                          <FileText aria-hidden="true" />
                          Draft it with me
                        </Button>

                        {demo.draftAssistantOpen ? (
                          <div className="space-y-2 rounded-lg border border-discovery-iris/40 bg-discovery-panel p-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <ProposalBadge status="proposal" />
                              <span className="text-xs text-muted-foreground">
                                Editable sample outline
                              </span>
                            </div>
                            <label htmlFor="case-study-draft" className="sr-only">
                              Support-answer assistant case study draft
                            </label>
                            <Textarea
                              id="case-study-draft"
                              rows={6}
                              value={demo.caseStudyDraft}
                              onChange={(event) => demo.setCaseStudyDraft(event.target.value)}
                              className="bg-background text-sm leading-6"
                            />
                          </div>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>

        <div>
          <Button
            type="button"
            size="sm"
            variant={demo.stepsSaved ? "default" : "outline"}
            onClick={demo.savePlanToDirection}
          >
            {demo.stepsSaved ? <Check aria-hidden="true" /> : null}
            Save plan to My Direction
          </Button>
        </div>
      </div>
    </Bubble>
  );
}

function IntroduceCard({ demo }: { demo: DiscoveryDemo }) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleApproveAndSend = () => {
    demo.approveIntro();
    toast("Prototype: nothing was sent. In the real product, this sends only after your approval.");
  };

  return (
    <Bubble role="agent">
      <div className="space-y-4">
        <p>
          Once step 1 is done, you&apos;ll have something worth showing. Here&apos;s one hiring
          manager whose team matches your objective.
        </p>

        <div className="space-y-3.5 rounded-xl border border-dashed border-discovery-iris bg-background p-4">
          <div className="flex flex-wrap items-center gap-2">
            <ProposalBadge status={demo.introStatus === "confirmed" ? "confirmed" : "proposal"} />
            <SampleBadge>Fictional sample person</SampleBadge>
          </div>

          <div>
            <h3 className="font-display text-lg text-foreground">{SAMPLE_HIRING_MANAGER.name}</h3>
            <p className="text-sm text-muted-foreground">{SAMPLE_HIRING_MANAGER.role}</p>
          </div>

          <div className="space-y-1.5">
            <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Why I matched you
            </p>
            <ul className="list-disc space-y-1 pl-5 text-sm leading-6 text-muted-foreground">
              {SAMPLE_HIRING_MANAGER.whyMatched.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="intro-draft-message"
              className="block text-xs font-semibold tracking-wide text-muted-foreground uppercase"
            >
              Draft intro message
            </label>
            <Textarea
              ref={textareaRef}
              id="intro-draft-message"
              rows={5}
              value={demo.introMessage}
              onChange={(event) => demo.setIntroMessage(event.target.value)}
              className="bg-discovery-panel text-sm leading-6"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant={demo.introAction === "edit" ? "default" : "outline"}
            onClick={() => {
              demo.setIntroAction("edit");
              textareaRef.current?.focus();
            }}
          >
            <Pencil aria-hidden="true" />
            Edit message
          </Button>
          <Button
            type="button"
            size="sm"
            variant={demo.introAction === "approved" ? "default" : "outline"}
            onClick={handleApproveAndSend}
          >
            <Send aria-hidden="true" />
            Approve and send
          </Button>
          <Button
            type="button"
            size="sm"
            variant={demo.introAction === "not_now" ? "default" : "outline"}
            onClick={demo.deferIntro}
          >
            Not now
          </Button>
        </div>

        {demo.introStatus === "confirmed" ? (
          <p className="text-xs text-discovery-lime-ink" role="status">
            Prototype: nothing was sent. In the real product, this sends only after your approval.
          </p>
        ) : demo.introStatus === "deferred" ? (
          <p className="text-xs text-muted-foreground" role="status">
            Saved in My Direction for later — nothing was sent.
          </p>
        ) : null}
      </div>
    </Bubble>
  );
}

function ClosingCard({ onNavigate }: { onNavigate: (view: DiscoveryView) => void }) {
  return (
    <Bubble role="agent">
      <div className="space-y-3.5">
        <p>
          You&apos;re set. Your objective, three steps and your intro are saved in My Direction.
          I&apos;ll check in when step 1 is done — you decide every move.
        </p>
        <Button type="button" size="sm" onClick={() => onNavigate("direction")}>
          <Compass aria-hidden="true" />
          Open My Direction
        </Button>
      </div>
    </Bubble>
  );
}

export function ConversationView({
  demo,
  onNavigate,
}: {
  demo: DiscoveryDemo;
  onNavigate: (view: DiscoveryView) => void;
}) {
  const endRef = useRef<HTMLDivElement>(null);
  const progressCount =
    1 +
    (demo.step2Revealed ? 1 : 0) +
    (demo.insightReviewed ? 1 : 0) +
    (demo.preferenceSubmitted ? 1 : 0) +
    (demo.step3Revealed ? 1 : 0) +
    (demo.step4Revealed ? 1 : 0) +
    (demo.step5Revealed ? 1 : 0) +
    (demo.closingRevealed ? 1 : 0);

  useEffect(() => {
    if (progressCount > 1) endRef.current?.scrollIntoView?.({ block: "nearest" });
  }, [progressCount]);

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-5">
      <header className="space-y-3">
        <Eyebrow>Career Discovery Agent</Eyebrow>
        <h1 className="text-4xl text-balance sm:text-5xl">
          Where could your career <span className="text-primary">go next?</span>
        </h1>
        <p className="leading-7 text-muted-foreground">
          The agent discovers. The evidence grounds. The candidate decides.
        </p>
      </header>

      <StepProgressBar demo={demo} />

      <ol
        className="space-y-4"
        role="log"
        aria-live="polite"
        aria-label="Conversation with the agent"
      >
        {/* STEP 1 — CONNECT */}
        <ConnectCard demo={demo} />

        {demo.dnaStatus === "loading" ? (
          <li>
            <StateNote title="Reading your sample work…">
              Prototype sample data. No real source is being inspected.
            </StateNote>
          </li>
        ) : null}

        {demo.dnaStatus === "error" ? (
          <li>
            <StateNote
              tone="warning"
              title="The sample profile could not be loaded"
              action={
                <Button variant="outline" onClick={() => void demo.loadDna()}>
                  Try again
                </Button>
              }
            >
              Nothing was changed.
            </StateNote>
          </li>
        ) : null}

        {/* STEP 2 — DISCOVER */}
        {demo.step2Revealed ? (
          <>
            <Bubble role="agent">
              <p>
                I&apos;ve read your work. Most of it is backend, but one pattern appears that your
                profile never names. Let me show you.
              </p>
            </Bubble>
            <HypothesisCard demo={demo} onNavigate={onNavigate} />
          </>
        ) : null}

        {demo.step2Revealed && demo.insightReviewed ? <RolePreferenceCard demo={demo} /> : null}

        {demo.preferenceSubmitted ? (
          <OpportunitySummaryCard demo={demo} onNavigate={onNavigate} />
        ) : null}

        {/* STEP 3 — OBJECTIVE */}
        {demo.step3Revealed ? <ObjectiveCard demo={demo} /> : null}

        {/* STEP 4 — BABY STEPS */}
        {demo.step4Revealed ? <BabyStepsCard demo={demo} /> : null}

        {/* STEP 5 — INTRODUCE */}
        {demo.step5Revealed ? <IntroduceCard demo={demo} /> : null}

        {/* CLOSING MESSAGE */}
        {demo.closingRevealed ? <ClosingCard onNavigate={onNavigate} /> : null}
      </ol>

      <div ref={endRef} />
    </div>
  );
}
