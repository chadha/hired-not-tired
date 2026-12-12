import { useEffect, useMemo, useState } from "react";
import {
  Check,
  Compass,
  Dna,
  MessagesSquare,
  PanelRight,
  RotateCcw,
  ScanSearch,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Toaster } from "@/components/ui/sonner";
import { LogoMark } from "@/components/hnt/brand";
import { cn } from "@/lib/utils";
import {
  DEFAULT_BABY_STEPS,
  DEFAULT_OBJECTIVE,
  FAMILY_LABEL,
  SAMPLE_HIRING_MANAGER,
  SENIORITY_LABEL,
  WORK_MODE_LABEL,
  createSampleSource,
  type CriteriaRevision,
  type DiscoveryDataSource,
} from "@/lib/discovery-prototype";
import { ConversationView } from "./conversation";
import { OpportunitiesView } from "./opportunity-xray";
import { Eyebrow, ProposalBadge, SampleBadge, Surface } from "./primitives";
import { ProfessionalDnaView } from "./professional-dna";
import { useDiscoveryDemo, type DiscoveryDemo, type Scenario } from "./use-discovery-demo";

export const DISCOVERY_VIEWS = ["assistant", "dna", "opportunities", "direction"] as const;
export type DiscoveryView = (typeof DISCOVERY_VIEWS)[number];

const NAV: { view: DiscoveryView; label: string; icon: typeof Dna }[] = [
  { view: "assistant", label: "Discovery Assistant", icon: MessagesSquare },
  { view: "dna", label: "Professional DNA", icon: Dna },
  { view: "opportunities", label: "Opportunity X-Ray", icon: ScanSearch },
  { view: "direction", label: "My Direction", icon: Compass },
];

const SCENARIOS: { value: Scenario; label: string }[] = [
  { value: "normal", label: "Complete results" },
  { value: "partial", label: "Partial: some role details missing" },
  { value: "empty", label: "No results" },
  { value: "error_once", label: "Fail once, then recover" },
];

function CriteriaSummary({ revision }: { revision: CriteriaRevision }) {
  const { criteria } = revision;
  const list = (items: string[]) => (items.length > 0 ? items.join(", ") : "None");
  const rows: [string, string][] = [
    ["Searching for", list(criteria.targetFamilies.map((item) => FAMILY_LABEL[item]))],
    ["Removed directions", list(criteria.excludedFamilies.map((item) => FAMILY_LABEL[item]))],
    ["Preferred level", list(criteria.preferredSeniorities.map((item) => SENIORITY_LABEL[item]))],
    ["Excluded levels", list(criteria.excludedSeniorities.map((item) => SENIORITY_LABEL[item]))],
    ["Work mode", list(criteria.workModes.map((item) => WORK_MODE_LABEL[item]))],
    ["Location", criteria.location],
  ];
  return (
    <div className="space-y-2">
      <p className="text-sm font-semibold text-foreground">
        Revision {revision.version} ·{" "}
        {revision.source === "candidate_confirmed"
          ? "confirmed by you"
          : "agent's exploratory reading, not confirmed"}
      </p>
      <dl className="space-y-2 text-sm leading-6">
        {rows.map(([term, value]) => (
          <div key={term}>
            <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              {term}
            </dt>
            <dd className="text-foreground">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function ContextPanel({ demo, onReset }: { demo: DiscoveryDemo; onReset: () => void }) {
  const nextIndex = demo.journey.findIndex((step) => !step.done);
  return (
    <div className="space-y-6">
      <section aria-labelledby="journey-heading">
        <h2 id="journey-heading" className="text-base">
          Demo journey
        </h2>
        <ol className="mt-3 space-y-2">
          {demo.journey.map((step, index) => (
            <li
              key={step.label}
              className="grid grid-cols-[1.5rem_minmax(0,1fr)] items-start gap-2 text-sm leading-6"
            >
              <span
                aria-hidden="true"
                className={cn(
                  "mt-0.5 flex h-5 w-5 items-center justify-center rounded-full border text-[0.625rem] font-semibold tabular-nums",
                  step.done
                    ? "border-discovery-lime bg-discovery-lime-soft text-discovery-lime-ink"
                    : "border-discovery-line text-muted-foreground",
                )}
              >
                {step.done ? <Check className="h-3 w-3" /> : index + 1}
              </span>
              <span className={cn(step.done ? "text-foreground" : "text-muted-foreground")}>
                {step.label}
                <span className="sr-only">
                  {step.done ? " — done" : index === nextIndex ? " — next" : ""}
                </span>
                {!step.done && index === nextIndex ? (
                  <span
                    className="ml-2 text-xs font-semibold text-discovery-iris"
                    aria-hidden="true"
                  >
                    Next
                  </span>
                ) : null}
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="criteria-heading" className="border-t border-discovery-line pt-5">
        <h2 id="criteria-heading" className="mb-3 text-base">
          Active criteria
        </h2>
        <CriteriaSummary revision={demo.latestRevision} />
      </section>

      <section
        aria-labelledby="controls-heading"
        className="space-y-3 border-t border-discovery-line pt-5"
      >
        <h2 id="controls-heading" className="text-base">
          Prototype controls
        </h2>
        <div className="space-y-1.5">
          <label htmlFor="scenario" className="text-sm font-medium text-foreground">
            Next search returns
          </label>
          <select
            id="scenario"
            value={demo.scenario}
            onChange={(event) => demo.setScenario(event.target.value as Scenario)}
            className="h-9 w-full rounded-lg border border-input bg-background px-2 text-sm"
          >
            {SCENARIOS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
          <p className="text-xs leading-5 text-muted-foreground">
            For reviewing partial, empty and failure states. Not part of the product.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={onReset}>
          <RotateCcw aria-hidden="true" />
          Reset demo
        </Button>
      </section>
    </div>
  );
}

function DirectionView({
  demo,
  onOpenAssistant,
}: {
  demo: DiscoveryDemo;
  onOpenAssistant: () => void;
}) {
  const hasSavedPlan = demo.objectiveConfirmed || demo.stepsSaved || demo.closingRevealed;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header className="space-y-3">
        <Eyebrow>My Direction</Eyebrow>
        <h2 className="text-3xl text-balance">Your objective, steps and criteria</h2>
        <p className="leading-7 text-muted-foreground">
          Only you confirm your objective, action plan and criteria. Everything here stays under
          your control.
        </p>
        <SampleBadge>Kept for this session only — prototype sample data</SampleBadge>
      </header>

      {!hasSavedPlan ? (
        <Surface className="space-y-3">
          <p className="font-semibold text-foreground">No objective or plan saved yet</p>
          <p className="text-sm leading-6 text-muted-foreground">
            Walk through the guided flow in Discovery Assistant to confirm your objective, save your
            three steps and review your hiring manager intro.
          </p>
          <Button size="sm" variant="outline" onClick={onOpenAssistant}>
            Open Discovery Assistant
          </Button>
        </Surface>
      ) : null}

      {demo.objectiveConfirmed ? (
        <Surface className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <ProposalBadge status="confirmed" />
            <span className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Objective
            </span>
          </div>
          <h3 className="font-display text-xl text-foreground">{demo.objectiveTitle}</h3>
          <ul className="list-disc space-y-1 pl-5 text-sm leading-6 text-muted-foreground">
            {DEFAULT_OBJECTIVE.whyFits.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p className="rounded-lg border border-discovery-amber-ink/30 bg-discovery-amber-soft/60 px-3 py-2 text-sm leading-6">
            <span className="font-semibold text-discovery-amber-ink">The gap: </span>
            {DEFAULT_OBJECTIVE.gap}
          </p>
        </Surface>
      ) : null}

      {demo.stepsSaved ? (
        <Surface className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <ProposalBadge status="confirmed" />
            <span className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Three steps
            </span>
          </div>
          <ol className="space-y-3">
            {DEFAULT_BABY_STEPS.map((step, index) => {
              const checked = demo.completedStepIds.includes(step.id);
              const checkboxId = `direction-step-${step.id}`;
              return (
                <li
                  key={step.id}
                  className="flex items-start gap-3 rounded-xl border border-discovery-line bg-background p-3.5"
                >
                  <input
                    id={checkboxId}
                    type="checkbox"
                    checked={checked}
                    onChange={() => demo.toggleStepCompleted(step.id)}
                    className="mt-1 h-4 w-4 shrink-0 cursor-pointer accent-(--discovery-lime)"
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="text-xs font-semibold tracking-wide text-discovery-lime-ink tabular-nums">
                      {index + 1}. {step.timing}
                    </p>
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
                      <p className="text-xs italic text-muted-foreground">
                        Headline: &ldquo;{demo.linkedinHeadline}&rdquo;
                      </p>
                    ) : null}
                    <p className="text-xs text-muted-foreground">
                      <span className="font-semibold text-foreground">What this proves: </span>
                      {step.proves}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        </Surface>
      ) : null}

      {demo.closingRevealed ? (
        <Surface className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <ProposalBadge status={demo.introStatus === "confirmed" ? "confirmed" : "proposal"} />
            <SampleBadge>Fictional sample person</SampleBadge>
          </div>
          <div>
            <h3 className="font-display text-lg text-foreground">{SAMPLE_HIRING_MANAGER.name}</h3>
            <p className="text-sm text-muted-foreground">{SAMPLE_HIRING_MANAGER.role}</p>
          </div>
          <p className="rounded-xl border border-discovery-line bg-background p-3.5 text-sm leading-6 text-foreground">
            {demo.introMessage}
          </p>
          <p className="text-xs text-muted-foreground">
            {demo.introStatus === "confirmed"
              ? "Approved in prototype — nothing was sent."
              : "Saved for later — nothing was sent."}
          </p>
        </Surface>
      ) : null}

      <section aria-labelledby="direction-criteria-heading" className="space-y-3">
        <h3 id="direction-criteria-heading" className="text-xl">
          Criteria history
        </h3>
        <ol className="space-y-4">
          {[...demo.revisions].reverse().map((revision) => (
            <li key={revision.version}>
              <Surface className="space-y-3">
                <CriteriaSummary revision={revision} />
                {revision.candidateText ? (
                  <blockquote className="border-l-2 border-discovery-iris pl-3 text-sm leading-6 text-muted-foreground">
                    You said: “{revision.candidateText}”
                  </blockquote>
                ) : null}
                {revision.changes.length > 0 ? (
                  <ul className="list-disc space-y-1 pl-5 text-sm leading-6">
                    {revision.changes.map((item) => (
                      <li key={item.id}>{item.label}</li>
                    ))}
                  </ul>
                ) : null}
              </Surface>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}

function WorkspaceBody({
  view,
  onViewChange,
  source,
  onReset,
}: {
  view: DiscoveryView;
  onViewChange: (view: DiscoveryView) => void;
  source: DiscoveryDataSource;
  onReset: () => void;
}) {
  const demo = useDiscoveryDemo(source);
  const [panelOpen, setPanelOpen] = useState(false);

  const nav = (className: string) => (
    <nav aria-label="Workspace" className={className}>
      {NAV.map(({ view: target, label, icon: Icon }) => (
        <button
          key={target}
          type="button"
          aria-current={view === target ? "page" : undefined}
          onClick={() => onViewChange(target)}
          className={cn(
            "flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium transition-colors",
            view === target
              ? "bg-primary text-primary-foreground"
              : "text-foreground hover:bg-discovery-iris-soft",
          )}
        >
          <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
          {label}
        </button>
      ))}
    </nav>
  );

  const brand = (
    <div className="flex min-w-0 items-center gap-2.5">
      <LogoMark variant="dark" reduceMotion className="h-9 w-9" />
      <span className="truncate font-display text-sm tracking-[0.06em] uppercase">
        Hired <span className="text-brand-not-dark">Not</span> Tired
      </span>
    </div>
  );

  return (
    <div className="discovery-theme discovery-shell min-h-dvh text-foreground lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] xl:grid-cols-[15rem_minmax(0,1fr)_20rem]">
      <aside className="hidden border-r border-discovery-line p-5 lg:flex lg:flex-col lg:gap-6">
        {brand}
        <SampleBadge>Prototype · sample data</SampleBadge>
        {nav("flex flex-col gap-1")}
        <p className="mt-auto text-xs leading-5 text-muted-foreground">
          Fictional candidate and employers. No live search, sign-in or saving.
        </p>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-10 space-y-3 border-b border-discovery-line bg-discovery-night/90 px-4 py-3 backdrop-blur-sm lg:hidden">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
            {brand}
            <SampleBadge>Prototype</SampleBadge>
          </div>
          {nav("-mx-4 flex gap-1 overflow-x-auto px-4 pb-1")}
        </header>

        <div className="flex justify-end px-4 pt-4 sm:px-8 xl:hidden">
          <Sheet open={panelOpen} onOpenChange={setPanelOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="sm">
                <PanelRight aria-hidden="true" />
                Journey and criteria
              </Button>
            </SheetTrigger>
            <SheetContent className="discovery-theme w-[min(100vw,24rem)] overflow-y-auto bg-discovery-panel">
              <SheetHeader>
                <SheetTitle>Journey and criteria</SheetTitle>
                <SheetDescription>
                  Where you are in the demo and what the agent is searching for.
                </SheetDescription>
              </SheetHeader>
              <div className="mt-6">
                <ContextPanel demo={demo} onReset={onReset} />
              </div>
            </SheetContent>
          </Sheet>
        </div>

        <main className="px-4 py-6 sm:px-8 sm:py-10">
          {view === "assistant" ? <ConversationView demo={demo} onNavigate={onViewChange} /> : null}
          {view === "dna" ? (
            <ProfessionalDnaView demo={demo} onOpenAssistant={() => onViewChange("assistant")} />
          ) : null}
          {view === "opportunities" ? (
            <OpportunitiesView demo={demo} onOpenAssistant={() => onViewChange("assistant")} />
          ) : null}
          {view === "direction" ? (
            <DirectionView demo={demo} onOpenAssistant={() => onViewChange("assistant")} />
          ) : null}
        </main>
      </div>

      <aside
        aria-label="Journey and criteria"
        className="hidden border-l border-discovery-line bg-discovery-panel/60 p-5 xl:block"
      >
        <div className="sticky top-5">
          <ContextPanel demo={demo} onReset={onReset} />
        </div>
      </aside>

      <ClientToaster />
    </div>
  );
}

function ClientToaster() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);
  if (!mounted) return null;
  return (
    <Toaster
      position="bottom-right"
      dir="ltr"
      theme="dark"
      className="discovery-theme"
      toastOptions={{
        classNames: {
          toast:
            "discovery-theme border border-discovery-line bg-discovery-panel text-foreground shadow-soft",
        },
      }}
    />
  );
}

export function DiscoveryWorkspace({
  view,
  onViewChange,
  source,
}: {
  view: DiscoveryView;
  onViewChange: (view: DiscoveryView) => void;
  source?: DiscoveryDataSource;
}) {
  const [run, setRun] = useState(0);
  const fallback = useMemo(() => createSampleSource(), []);
  return (
    <WorkspaceBody
      key={run}
      view={view}
      onViewChange={onViewChange}
      source={source ?? fallback}
      onReset={() => {
        setRun((value) => value + 1);
        onViewChange("assistant");
      }}
    />
  );
}
