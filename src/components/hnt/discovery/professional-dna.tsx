import { useRef, useState } from "react";
import { Check, Pencil, RotateCcw, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import {
  allCapabilities,
  effectiveProvenance,
  type Capability,
  type Provenance,
  type Review,
} from "@/lib/discovery-prototype";
import type { DiscoveryDemo } from "./use-discovery-demo";
import { Eyebrow, ProvenanceChip, SampleBadge, StateNote, Surface } from "./primitives";

const RUNG: Record<Provenance, string> = {
  source_observed: "border-solid border-discovery-lime",
  candidate_stated: "border-solid border-discovery-iris/50",
  candidate_confirmed: "border-solid border-primary",
  agent_hypothesis: "border-dashed border-discovery-iris",
  unknown: "border-dotted border-discovery-amber-ink/60",
};

const CONFIDENCE = {
  self_reported: "Self-reported",
  source_supported: "Source-supported",
  none: "No evidence level yet",
} as const;

const DIRECTION_KIND = {
  continuation: "Continues recent work",
  adjacent: "Adjacent direction",
  stretch: "Stretch direction",
} as const;

export function CapabilityReview({
  capability,
  review,
  onReview,
}: {
  capability: Capability;
  review: Review | undefined;
  onReview: (review: Review | null) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(review?.correction ?? capability.name);

  if (editing) {
    return (
      <form
        className="space-y-2"
        onSubmit={(event) => {
          event.preventDefault();
          const value = draft.trim();
          if (!value) return;
          onReview({ status: "corrected", correction: value });
          setEditing(false);
        }}
      >
        <label htmlFor={`correct-${capability.id}`} className="text-sm font-medium text-foreground">
          How would you put it?
        </label>
        <Textarea
          id={`correct-${capability.id}`}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          rows={2}
          className="bg-background"
        />
        <div className="flex flex-wrap gap-2">
          <Button type="submit" size="sm" disabled={!draft.trim()}>
            Save my wording
          </Button>
          <Button type="button" size="sm" variant="ghost" onClick={() => setEditing(false)}>
            Cancel
          </Button>
        </div>
      </form>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          variant={review?.status === "confirmed" ? "default" : "outline"}
          onClick={() => onReview({ status: "confirmed" })}
        >
          <Check aria-hidden="true" />
          Confirm
        </Button>
        <Button
          size="sm"
          variant={review?.status === "corrected" ? "default" : "outline"}
          onClick={() => setEditing(true)}
        >
          <Pencil aria-hidden="true" />
          Correct
        </Button>
        <Button
          size="sm"
          variant={review?.status === "rejected" ? "default" : "outline"}
          onClick={() => onReview({ status: "rejected" })}
        >
          <X aria-hidden="true" />
          Reject
        </Button>
      </div>
      {review ? (
        <div className="flex flex-wrap items-center gap-3" role="status">
          <p className="text-sm font-medium text-foreground">
            {
              {
                confirmed: "Confirmed by you.",
                corrected: "You corrected this. Your wording is used from now on.",
                rejected: "Rejected — I won't use this.",
              }[review.status]
            }
          </p>
          <Button size="sm" variant="outline" onClick={() => onReview(null)}>
            <RotateCcw aria-hidden="true" />
            Undo
          </Button>
        </div>
      ) : null}
    </div>
  );
}

function CapabilityDetail({ demo, capability }: { demo: DiscoveryDemo; capability: Capability }) {
  const review = demo.reviews[capability.id];
  return (
    <Surface className="space-y-5">
      <div className="space-y-3">
        <Eyebrow>Selected capability</Eyebrow>
        <h3 className={cn("text-xl", review?.status === "rejected" && "line-through opacity-60")}>
          {review?.correction ?? capability.name}
        </h3>
        <div className="flex flex-wrap gap-2">
          <ProvenanceChip provenance={effectiveProvenance(capability, review)} />
          <span className="rounded-full border border-discovery-line px-2.5 py-1 text-xs text-muted-foreground">
            {CONFIDENCE[capability.confidence]}
          </span>
        </div>
      </div>

      <section aria-label="Why the agent thinks this">
        <h4 className="text-sm">Why the agent thinks this</h4>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">{capability.reasoning}</p>
      </section>

      <section aria-label="Evidence">
        <h4 className="text-sm">Evidence</h4>
        {capability.evidence.length === 0 ? (
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            No evidence yet. That is not proof the capability is missing.
          </p>
        ) : (
          <ul className="mt-2 space-y-3">
            {capability.evidence.map((item) => (
              <li
                key={item.id}
                className="rounded-xl border border-discovery-line bg-background p-3 text-sm"
              >
                <p className="font-medium text-foreground">{item.title}</p>
                <p className="text-xs text-muted-foreground">{item.kind}</p>
                <dl className="mt-2 space-y-1.5 leading-6">
                  <div>
                    <dt className="inline font-medium text-foreground">Personal contribution: </dt>
                    <dd className="inline text-muted-foreground">{item.contribution}</dd>
                  </div>
                  <div>
                    <dt className="inline font-medium text-foreground">Limitation: </dt>
                    <dd className="inline text-muted-foreground">{item.limitation}</dd>
                  </div>
                </dl>
              </li>
            ))}
          </ul>
        )}
        {capability.evidenceNeeded ? (
          <p className="mt-3 rounded-xl bg-discovery-amber-soft p-3 text-sm leading-6 text-discovery-amber-ink">
            <span className="font-semibold">Still needed: </span>
            {capability.evidenceNeeded}
          </p>
        ) : null}
      </section>

      <section aria-label="Your decision" className="border-t border-discovery-line pt-4">
        <CapabilityReview
          key={capability.id}
          capability={capability}
          review={review}
          onReview={(next) => demo.reviewCapability(capability.id, next)}
        />
      </section>
    </Surface>
  );
}

export function ProfessionalDnaView({
  demo,
  onOpenAssistant,
}: {
  demo: DiscoveryDemo;
  onOpenAssistant?: () => void;
}) {
  const { dna, dnaStatus } = demo;
  const detailRef = useRef<HTMLDivElement>(null);
  // On narrow screens the detail sits below the map, so bring it into view after a selection.
  const select = (id: string) => {
    demo.setSelectedCapabilityId(id);
    if (window.matchMedia?.("(max-width: 1023px)").matches) {
      requestAnimationFrame(() => detailRef.current?.scrollIntoView({ block: "start" }));
    }
  };

  if (dnaStatus === "idle") {
    return (
      <StateNote
        title="Your Professional DNA appears once you connect your work"
        action={
          <Button variant="outline" onClick={onOpenAssistant ?? demo.start}>
            {onOpenAssistant ? "Connect sources in Assistant" : "Load sample sources"}
          </Button>
        }
      >
        Nothing has been read yet.
      </StateNote>
    );
  }
  if (dnaStatus === "loading") {
    return (
      <StateNote title="Loading the sample profile…">
        Reading prototype sample data. No real source is being inspected.
      </StateNote>
    );
  }
  if (dnaStatus === "error" || !dna) {
    return (
      <StateNote
        tone="warning"
        title="The sample profile could not be loaded"
        action={<Button onClick={() => void demo.loadDna()}>Try again</Button>}
      >
        Nothing was changed.
      </StateNote>
    );
  }

  const capabilities = allCapabilities(dna);
  const selected =
    capabilities.find((item) => item.id === demo.selectedCapabilityId) ?? capabilities[0];
  const nameOf = (id: string) => {
    const capability = capabilities.find((item) => item.id === id);
    return capability ? (demo.reviews[id]?.correction ?? capability.name) : id;
  };

  return (
    <div className="space-y-6">
      <header className="space-y-3">
        <Eyebrow>Professional DNA</Eyebrow>
        <h2 className="text-3xl text-balance">What your evidence says you can do</h2>
        <p className="max-w-2xl leading-7 text-muted-foreground">
          Every line is traceable to a source or to something you said. Hypotheses stay hypotheses
          until you confirm them.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <SampleBadge />
          <span className="text-sm text-muted-foreground">{dna.candidateLabel}</span>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)]">
        <div className="space-y-6">
          <Surface>
            <p className="text-sm text-muted-foreground">{dna.headline}</p>
            <ul className="mt-3 flex flex-wrap gap-2" aria-label="Stated ambitions">
              {dna.ambitions.map((ambition) => (
                <li
                  key={ambition}
                  className="flex flex-wrap items-center gap-2 rounded-xl border border-discovery-line bg-background px-3 py-2 text-sm"
                >
                  {ambition}
                  <ProvenanceChip provenance="candidate_stated" />
                </li>
              ))}
            </ul>
          </Surface>

          <div
            className="rounded-2xl border-x-2 border-l-discovery-iris border-r-discovery-lime bg-discovery-panel px-3 py-5 sm:px-5"
            aria-label="Capability map"
          >
            {dna.clusters.map((cluster) => (
              <section key={cluster.id} className="mb-6 last:mb-0" aria-labelledby={cluster.id}>
                <h3 id={cluster.id} className="mb-2 text-base">
                  {cluster.name}
                </h3>
                <ul className="space-y-2">
                  {cluster.capabilities.map((capability) => {
                    const review = demo.reviews[capability.id];
                    const provenance = effectiveProvenance(capability, review);
                    const active = selected?.id === capability.id;
                    return (
                      <li key={capability.id}>
                        <button
                          type="button"
                          aria-pressed={active}
                          onClick={() => select(capability.id)}
                          className={cn(
                            "flex w-full flex-col gap-2 rounded-xl border bg-background p-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2",
                            active
                              ? "border-discovery-iris shadow-soft"
                              : "border-discovery-line hover:border-discovery-iris/50",
                          )}
                        >
                          <span
                            className={cn(
                              "font-medium text-foreground",
                              review?.status === "rejected" && "line-through opacity-60",
                            )}
                          >
                            {review?.correction ?? capability.name}
                          </span>
                          <span className="flex flex-wrap items-center gap-2">
                            <ProvenanceChip provenance={provenance} />
                            {review?.status === "rejected" ? (
                              <span className="text-xs font-medium text-muted-foreground">
                                Rejected by you
                              </span>
                            ) : null}
                            <span
                              aria-hidden="true"
                              className={cn("min-w-6 flex-1 border-t-2", RUNG[provenance])}
                            />
                            <span className="rounded-lg bg-discovery-night px-2 py-1 text-xs font-medium tabular-nums text-foreground">
                              {capability.evidence.length === 0
                                ? "No evidence yet"
                                : `${capability.evidence.length} evidence`}
                            </span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </div>
        </div>

        <div ref={detailRef} className="scroll-mt-28 lg:sticky lg:top-6 lg:self-start">
          {selected ? <CapabilityDetail demo={demo} capability={selected} /> : null}
        </div>

        <div className="space-y-6 lg:col-span-2">
          <section aria-labelledby="directions-heading" className="space-y-3">
            <h3 id="directions-heading" className="text-xl">
              Where this could lead
            </h3>
            <p className="text-sm text-muted-foreground">
              These are hypotheses, not facts. Keep the ones worth exploring.
            </p>
            <ul className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-3">
              {dna.directions.map((direction) => {
                const state = demo.directionReviews[direction.id];
                return (
                  <li key={direction.id}>
                    <Surface className="flex h-full flex-col gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <ProvenanceChip provenance="agent_hypothesis" />
                        <span className="text-xs text-muted-foreground">
                          {DIRECTION_KIND[direction.kind]}
                        </span>
                      </div>
                      <h4
                        className={cn("text-lg", state === "rejected" && "line-through opacity-60")}
                      >
                        {direction.title}
                      </h4>
                      <p className="text-sm leading-6 text-muted-foreground">
                        {direction.reasoning}
                      </p>
                      <p className="text-sm leading-6 text-muted-foreground">
                        <span className="font-medium text-foreground">Based on: </span>
                        {direction.capabilityIds.map(nameOf).join("; ")}
                      </p>
                      <p className="text-sm leading-6 text-discovery-amber-ink">
                        <span className="font-medium">Unknown: </span>
                        {direction.unknown}
                      </p>
                      <div className="mt-auto flex flex-wrap items-center gap-2">
                        <Button
                          size="sm"
                          variant={state === "kept" ? "default" : "outline"}
                          onClick={() => demo.reviewDirection(direction.id, "kept")}
                        >
                          Keep exploring
                        </Button>
                        <Button
                          size="sm"
                          variant={state === "rejected" ? "default" : "outline"}
                          onClick={() => demo.reviewDirection(direction.id, "rejected")}
                        >
                          Not for me
                        </Button>
                        {state ? (
                          <span className="text-xs font-medium text-muted-foreground" role="status">
                            {state === "kept" ? "Confirmed" : "Not for you"}
                          </span>
                        ) : null}
                      </div>
                    </Surface>
                  </li>
                );
              })}
            </ul>
          </section>

          <Surface>
            <h3 className="text-base">Not available to the agent</h3>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-muted-foreground">
              {dna.inaccessible.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </Surface>
        </div>
      </div>
    </div>
  );
}
