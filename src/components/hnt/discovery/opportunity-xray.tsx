import { useState } from "react";
import { ArrowLeft, Bookmark, GitCompareArrows, ScanSearch, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  SENIORITY_LABEL,
  WORK_MODE_LABEL,
  analyzeOpportunity,
  type OpportunityAnalysis,
  type SampleOpportunity,
} from "@/lib/discovery-prototype";
import type { DiscoveryDemo } from "./use-discovery-demo";
import {
  Eyebrow,
  ProvenanceChip,
  RequirementStatusChip,
  SampleBadge,
  StateNote,
  Surface,
} from "./primitives";

const DIMENSIONS = [
  ["role", "Role alignment"],
  ["evidence", "Evidence alignment"],
  ["environment", "Work-environment alignment"],
  ["practical", "Practical compatibility"],
] as const;

const CLASSIFICATION = {
  must_have: "Must-have",
  preferred: "Preferred",
  contextual: "Contextual",
} as const;
const DISMISS_REASONS = [
  "Role or seniority",
  "Responsibilities",
  "Company",
  "Work arrangement",
  "Other",
];

function useAnalysis(demo: DiscoveryDemo) {
  return (opportunity: SampleOpportunity): OpportunityAnalysis | null => {
    if (!demo.dna) return null;
    const partial = demo.latestCycle?.partialIds.includes(opportunity.id) ?? false;
    return analyzeOpportunity(
      partial ? { ...opportunity, requirements: [] } : opportunity,
      demo.dna,
      demo.reviews,
      demo.latestRevision,
    );
  };
}

function DimensionGrid({
  analysis,
  compact = false,
}: {
  analysis: OpportunityAnalysis;
  compact?: boolean;
}) {
  return (
    <dl className="grid gap-3 sm:grid-cols-2">
      {DIMENSIONS.map(([key, title]) => (
        <div key={key} className="rounded-xl border border-discovery-line bg-background p-3">
          <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            {title}
          </dt>
          <dd className="mt-1">
            <p className="font-semibold text-foreground">{analysis[key].label}</p>
            {compact ? null : (
              <p className="mt-1 text-sm leading-6 text-muted-foreground">{analysis[key].detail}</p>
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function Decisions({ demo, opportunity }: { demo: DiscoveryDemo; opportunity: SampleOpportunity }) {
  const [dismissing, setDismissing] = useState(false);
  const decision = demo.decisions[opportunity.id];
  const comparing = demo.compareIds.includes(opportunity.id);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        {decision ? (
          <>
            <span className="text-sm font-medium text-foreground" role="status">
              {decision.status === "saved"
                ? "Saved for this session"
                : `Dismissed${decision.reason ? ` — ${decision.reason}` : ""}`}
            </span>
            <Button size="sm" variant="outline" onClick={() => demo.decide(opportunity.id, null)}>
              Undo
            </Button>
          </>
        ) : (
          <>
            <Button size="sm" onClick={() => demo.decide(opportunity.id, { status: "saved" })}>
              <Bookmark aria-hidden="true" />
              Save
            </Button>
            <Button
              size="sm"
              variant="outline"
              aria-expanded={dismissing}
              onClick={() => setDismissing((value) => !value)}
            >
              <X aria-hidden="true" />
              Dismiss
            </Button>
          </>
        )}
        <Button
          size="sm"
          variant="outline"
          aria-pressed={comparing}
          onClick={() => demo.toggleCompare(opportunity.id)}
        >
          <GitCompareArrows aria-hidden="true" />
          {comparing ? "Comparing" : "Compare"}
        </Button>
      </div>
      {dismissing && !decision ? (
        <fieldset className="rounded-xl border border-discovery-line bg-background p-3">
          <legend className="px-1 text-sm font-medium">What feels misaligned? (optional)</legend>
          <div className="flex flex-wrap gap-2">
            {DISMISS_REASONS.map((reason) => (
              <Button
                key={reason}
                size="sm"
                variant="outline"
                onClick={() => {
                  demo.decide(opportunity.id, { status: "dismissed", reason });
                  setDismissing(false);
                }}
              >
                {reason}
              </Button>
            ))}
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                demo.decide(opportunity.id, { status: "dismissed" });
                setDismissing(false);
              }}
            >
              Skip reason
            </Button>
          </div>
          <p className="mt-2 text-xs leading-5 text-muted-foreground">
            A reason never changes your criteria by itself. Tell the agent if you want it to.
          </p>
        </fieldset>
      ) : null}
      <p className="text-xs leading-5 text-muted-foreground">
        Fictional sample employer, so there is no application page to open. Nothing is ever
        submitted for you.
      </p>
    </div>
  );
}

function XrayDetail({
  demo,
  opportunity,
}: {
  demo: DiscoveryDemo;
  opportunity: SampleOpportunity;
}) {
  const analysis = useAnalysis(demo)(opportunity);
  if (!analysis) return null;
  const partial = analysis.requirements.length === 0;

  return (
    <article className="space-y-6" aria-labelledby="xray-title">
      <Button variant="ghost" size="sm" onClick={() => demo.openXray(null)}>
        <ArrowLeft aria-hidden="true" />
        Back to opportunities
      </Button>
      <header className="space-y-3">
        <Eyebrow>Opportunity X-Ray</Eyebrow>
        <h2 id="xray-title" className="text-3xl text-balance">
          {opportunity.title}
        </h2>
        <p className="text-muted-foreground">
          {opportunity.company} · {opportunity.location} · {WORK_MODE_LABEL[opportunity.workMode]} ·{" "}
          {SENIORITY_LABEL[opportunity.seniority]}
        </p>
        <SampleBadge>Fictional sample opportunity</SampleBadge>
      </header>

      <section aria-label="Four alignment dimensions" className="space-y-2">
        <DimensionGrid analysis={analysis} />
        <p className="text-xs leading-5 text-muted-foreground">
          Four separate readings. They are never combined into one score or a chance of being hired.
        </p>
      </section>

      <section aria-labelledby="requirements-heading" className="space-y-3">
        <h3 id="requirements-heading" className="text-xl">
          Requirement by requirement
        </h3>
        {partial ? (
          <StateNote tone="warning" title="Analysis incomplete">
            Role details are unavailable for this opportunity in the current prototype state, so
            requirements were not mapped. Nothing has been assumed.
          </StateNote>
        ) : (
          <ol className="space-y-3">
            {analysis.requirements.map((requirement) => (
              <li key={requirement.id}>
                <Surface className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                      The role asks · {CLASSIFICATION[requirement.classification]}
                    </p>
                    <p className="font-semibold text-foreground">{requirement.text}</p>
                    <blockquote className="border-l-2 border-discovery-line pl-3 text-sm leading-6 text-muted-foreground">
                      {requirement.excerpt}
                      <span className="block text-xs">Sample job text</span>
                    </blockquote>
                  </div>
                  <div className="space-y-2 md:border-l md:border-discovery-line md:pl-4">
                    <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                      Your evidence
                    </p>
                    <RequirementStatusChip status={requirement.status} />
                    {requirement.evidence.length === 0 ? (
                      <p className="text-sm leading-6 text-muted-foreground">
                        Nothing is mapped to this yet. That is not proof you lack it.
                      </p>
                    ) : (
                      <ul className="space-y-2">
                        {requirement.evidence.map((item) => (
                          <li key={item.capabilityId} className="text-sm leading-6">
                            <button
                              type="button"
                              className="text-left font-medium text-discovery-indigo underline underline-offset-4"
                              onClick={() => demo.setSelectedCapabilityId(item.capabilityId)}
                              aria-pressed={demo.selectedCapabilityId === item.capabilityId}
                            >
                              {item.capabilityName}
                            </button>
                            <span className="mt-1 flex flex-wrap items-center gap-2">
                              <ProvenanceChip provenance={item.provenance} />
                              <span className="text-xs text-muted-foreground">
                                {item.items.length === 0
                                  ? "no artifact"
                                  : item.items.map((artifact) => artifact.title).join("; ")}
                              </span>
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                    <p className="text-sm leading-6 text-discovery-amber-ink">
                      <span className="font-medium">Uncertainty: </span>
                      {requirement.uncertainty}
                    </p>
                  </div>
                </Surface>
              </li>
            ))}
          </ol>
        )}
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        <Surface>
          <h3 className="text-base">Company and team signals</h3>
          <ul className="mt-2 space-y-2 text-sm leading-6">
            {opportunity.signals.map((signal) => (
              <li key={signal.text}>
                {signal.text}
                <span className="block text-xs text-muted-foreground">{signal.sourceLabel}</span>
              </li>
            ))}
          </ul>
          <h4 className="mt-4 text-sm">Unknown</h4>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-sm leading-6 text-discovery-amber-ink">
            {opportunity.unknowns.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </Surface>
        <Surface>
          <h3 className="text-base">Questions to ask</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-muted-foreground">
            {opportunity.questions.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </Surface>
      </div>

      <Surface>
        <h3 className="mb-3 text-base">Your decision</h3>
        <Decisions demo={demo} opportunity={opportunity} />
      </Surface>
    </article>
  );
}

export function OpportunitiesView({
  demo,
  onOpenAssistant,
}: {
  demo: DiscoveryDemo;
  onOpenAssistant: () => void;
}) {
  const analyse = useAnalysis(demo);
  const { latestCycle, previousCycle, pool } = demo;
  const byId = (id: string) => pool.find((item) => item.id === id);
  const selected = demo.selectedOpportunityId ? byId(demo.selectedOpportunityId) : undefined;

  if (demo.search.status === "loading" && !latestCycle) {
    return <StateNote title="Loading sample opportunities…">No live search is running.</StateNote>;
  }
  if (!latestCycle) {
    return (
      <StateNote
        title={
          demo.search.status === "error"
            ? "The sample search did not complete"
            : "No discovery has run yet"
        }
        tone={demo.search.status === "error" ? "warning" : "neutral"}
        action={<Button onClick={onOpenAssistant}>Open the Discovery Assistant</Button>}
      >
        Opportunities appear after the first exploratory search.
      </StateNote>
    );
  }
  if (selected) return <XrayDetail demo={demo} opportunity={selected} />;

  const opportunities = latestCycle.includedIds.flatMap((id) => byId(id) ?? []);
  const removed = previousCycle
    ? previousCycle.includedIds.filter((id) => !latestCycle.includedIds.includes(id))
    : [];
  const added = previousCycle
    ? latestCycle.includedIds.filter((id) => !previousCycle.includedIds.includes(id))
    : [];
  const compared = demo.compareIds.flatMap((id) => byId(id) ?? []);

  return (
    <div className="space-y-6">
      <header className="space-y-3">
        <Eyebrow>
          {latestCycle.kind === "exploratory" ? "Exploratory search" : "Refined discovery"} ·
          criteria revision {latestCycle.revisionVersion}
        </Eyebrow>
        <h2 className="text-3xl text-balance">
          {latestCycle.kind === "exploratory"
            ? "A first look, meant to be corrected"
            : "Opportunities after your correction"}
        </h2>
        <SampleBadge>Fictional sample opportunities — no live search ran</SampleBadge>
      </header>

      {demo.stale ? (
        <StateNote
          tone="warning"
          title="These results are from before your last change"
          action={<Button onClick={() => void demo.retrySearch()}>Try again</Button>}
        >
          The latest search did not complete. Your earlier results are kept and nothing was
          replaced.
        </StateNote>
      ) : null}
      {demo.search.status === "loading" ? (
        <StateNote title="Running the sample search…">
          Earlier results stay visible until it finishes.
        </StateNote>
      ) : null}

      {previousCycle && latestCycle.kind === "refined" ? (
        <Surface>
          <h3 className="text-base">Why the results changed</h3>
          <ul className="mt-2 space-y-1.5 text-sm leading-6 text-muted-foreground">
            {removed.map((id) => (
              <li key={id}>
                <span className="font-medium text-foreground">Removed: {byId(id)?.title}</span> —{" "}
                {latestCycle.excluded.find((item) => item.id === id)?.reasons.join("; ") ??
                  "no longer in scope"}
              </li>
            ))}
            {added.map((id) => (
              <li key={id}>
                <span className="font-medium text-foreground">New: {byId(id)?.title}</span> — now
                inside your confirmed direction
              </li>
            ))}
            {removed.length === 0 && added.length === 0 ? (
              <li>The same opportunities, in a new order.</li>
            ) : null}
          </ul>
        </Surface>
      ) : null}

      {latestCycle.state === "no_results" ? (
        <StateNote
          title="No opportunities matched these criteria"
          action={<Button onClick={onOpenAssistant}>Review criteria with the agent</Button>}
        >
          Nothing was added to fill the gap. Widening a criterion is your decision.
        </StateNote>
      ) : null}
      {latestCycle.state === "partial" ? (
        <StateNote tone="warning" title="Partial results">
          Role details are missing for {latestCycle.partialIds.length} of{" "}
          {latestCycle.includedIds.length} opportunities. Those are marked incomplete instead of
          being analysed.
        </StateNote>
      ) : null}

      {compared.length === 2 ? (
        <Surface>
          <h3 className="text-base">Comparing two opportunities</h3>
          <div className="mt-3 grid gap-4 md:grid-cols-2">
            {compared.map((opportunity) => {
              const analysis = analyse(opportunity);
              return (
                <div key={opportunity.id} className="space-y-2">
                  <p className="font-semibold">{opportunity.title}</p>
                  {analysis ? <DimensionGrid analysis={analysis} compact /> : null}
                </div>
              );
            })}
          </div>
        </Surface>
      ) : compared.length === 1 ? (
        <p className="text-sm text-muted-foreground" role="status">
          Choose one more opportunity to compare with {compared[0]?.title}.
        </p>
      ) : null}

      <ul className="space-y-4">
        {opportunities.map((opportunity) => {
          const analysis = analyse(opportunity);
          const dismissed = demo.decisions[opportunity.id]?.status === "dismissed";
          return (
            <li key={opportunity.id}>
              <Surface className={cn("space-y-4", dismissed && "opacity-70")}>
                <div className="grid items-start gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
                  <div className="min-w-0 space-y-1">
                    <h3 className="text-xl">{opportunity.title}</h3>
                    <p className="text-sm text-muted-foreground">
                      {opportunity.company} · {opportunity.location} ·{" "}
                      {WORK_MODE_LABEL[opportunity.workMode]}
                    </p>
                    <p className="text-sm leading-6 text-muted-foreground">{opportunity.summary}</p>
                  </div>
                  <Button onClick={() => demo.openXray(opportunity.id)}>
                    <ScanSearch aria-hidden="true" />
                    Open X-Ray
                    <span className="sr-only"> for {opportunity.title}</span>
                  </Button>
                </div>
                {analysis ? <DimensionGrid analysis={analysis} compact /> : null}
                <Decisions demo={demo} opportunity={opportunity} />
              </Surface>
            </li>
          );
        })}
      </ul>
    </div>
  );
}