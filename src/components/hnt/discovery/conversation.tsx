import { useEffect, useRef, useState } from "react";
import { ArrowUp } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { allCapabilities, effectiveProvenance } from "@/lib/discovery-prototype";
import { CapabilityReview } from "./professional-dna";
import { Eyebrow, ProvenanceChip, SampleBadge, StateNote } from "./primitives";
import {
  INSIGHT_CAPABILITY_ID,
  type DiscoveryDemo,
  type Message,
  type Proposal,
} from "./use-discovery-demo";
import type { DiscoveryView } from "./workspace";

const SUGGESTIONS = [
  "I don't want Staff roles or conventional backend. I want Senior AI product engineering or AI Solutions Architect.",
  "I don't want conventional backend roles. I want to work closer to AI product engineering.",
];

function Bubble({ role, children }: { role: "agent" | "candidate"; children: React.ReactNode }) {
  return (
    <li className={cn("flex", role === "candidate" ? "justify-end" : "justify-start")}>
      <div
        className={cn(
          "max-w-[min(100%,40rem)] rounded-2xl px-4 py-3 text-[0.9375rem] leading-7",
          role === "candidate"
            ? "bg-primary text-primary-foreground"
            : "border border-discovery-line bg-discovery-panel text-foreground",
        )}
      >
        <span className="sr-only">{role === "candidate" ? "You: " : "Agent: "}</span>
        {children}
      </div>
    </li>
  );
}

function InsightCard({
  demo,
  onNavigate,
}: {
  demo: DiscoveryDemo;
  onNavigate: (view: DiscoveryView) => void;
}) {
  const capability = demo.dna
    ? allCapabilities(demo.dna).find((item) => item.id === INSIGHT_CAPABILITY_ID)
    : undefined;
  if (!capability) return null;
  const review = demo.reviews[capability.id];
  return (
    <div className="space-y-3">
      <p>
        I read the sample profile. Most of it describes backend work, but one pattern stood out that
        the profile never names:
      </p>
      <div className="rounded-xl border border-dashed border-discovery-iris bg-background p-4">
        <div className="flex flex-wrap items-center gap-2">
          <ProvenanceChip provenance={effectiveProvenance(capability, review)} />
          <SampleBadge />
        </div>
        <p className="mt-2 font-display text-lg">{review?.correction ?? capability.name}</p>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">{capability.reasoning}</p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-muted-foreground">
          {capability.evidence.map((item) => (
            <li key={item.id}>
              {item.title} — {item.contribution}
            </li>
          ))}
        </ul>
      </div>
      <p>Does that describe how you work? It stays a hypothesis until you say so.</p>
      <CapabilityReview
        capability={capability}
        review={review}
        onReview={(next) => demo.reviewCapability(capability.id, next)}
      />
      <Button variant="outline" size="sm" onClick={() => onNavigate("dna")}>
        Open the full Professional DNA
      </Button>
    </div>
  );
}

function SearchSummary({
  demo,
  cycleId,
  onNavigate,
}: {
  demo: DiscoveryDemo;
  cycleId: number;
  onNavigate: (view: DiscoveryView) => void;
}) {
  const index = demo.cycles.findIndex((item) => item.id === cycleId);
  const cycle = demo.cycles[index];
  if (!cycle) return null;
  const previous = demo.cycles[index - 1];
  const title = (id: string) => demo.pool.find((item) => item.id === id)?.title ?? id;
  const themes = [
    ...new Set(
      cycle.includedIds.flatMap((id) => demo.pool.find((item) => item.id === id)?.queryTheme ?? []),
    ),
  ];
  const removed = previous
    ? previous.includedIds.filter((id) => !cycle.includedIds.includes(id))
    : [];
  const added = previous
    ? cycle.includedIds.filter((id) => !previous.includedIds.includes(id))
    : [];

  return (
    <div className="space-y-3">
      <p>
        {cycle.kind === "exploratory"
          ? "Here is a first, exploratory look. It uses my reading of the profile, not criteria you confirmed."
          : `I searched again using criteria revision ${cycle.revisionVersion}, which you confirmed.`}
      </p>
      <div className="rounded-xl border border-discovery-line bg-background p-4 text-sm leading-6">
        <SampleBadge>Sample search — no Needle or LinkedIn request was made</SampleBadge>
        <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 tabular-nums sm:grid-cols-3">
          <div>
            <dt className="text-muted-foreground">Sample pool</dt>
            <dd className="font-semibold">{demo.pool.length}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">In scope</dt>
            <dd className="font-semibold">{cycle.includedIds.length}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Details missing</dt>
            <dd className="font-semibold">{cycle.partialIds.length}</dd>
          </div>
        </dl>
        {themes.length > 0 ? (
          <p className="mt-2 text-muted-foreground">Themes: {themes.join(", ")}</p>
        ) : null}
        {cycle.state === "no_results" ? (
          <p className="mt-2 font-medium">
            Nothing matched. I have not added anything to fill the gap.
          </p>
        ) : (
          <ul className="mt-2 list-disc space-y-0.5 pl-5">
            {cycle.includedIds.map((id) => (
              <li key={id}>
                {title(id)}
                {added.includes(id) ? (
                  <span className="font-medium text-discovery-lime-ink"> (new)</span>
                ) : null}
              </li>
            ))}
          </ul>
        )}
        {removed.length > 0 ? (
          <p className="mt-2 text-muted-foreground">
            No longer included: {removed.map(title).join("; ")}
          </p>
        ) : null}
      </div>
      {cycle.state !== "no_results" ? (
        <Button size="sm" onClick={() => onNavigate("opportunities")}>
          {cycle.kind === "exploratory"
            ? "Review opportunities and open an X-Ray"
            : "See why the results changed"}
        </Button>
      ) : null}
      {cycle.kind === "exploratory" ? (
        <p>
          This is the moment to correct me. Which of these levels or directions are wrong for you?
          Tell me in your own words below.
        </p>
      ) : (
        <p>Save, dismiss or compare what fits. You can correct me again at any time.</p>
      )}
    </div>
  );
}

function ProposalCard({ demo, proposal }: { demo: DiscoveryDemo; proposal: Proposal }) {
  const pending = proposal.status === "pending";
  const awaitingAnswer = proposal.clarification?.answer === "pending";
  const selectedCount = proposal.changes.filter((item) =>
    proposal.selectedIds.includes(item.id),
  ).length;

  return (
    <div className="space-y-3">
      <p>Here is what I would change. Nothing is applied until you confirm.</p>
      <fieldset
        disabled={!pending}
        className="rounded-xl border border-discovery-iris/40 bg-background p-4"
        aria-label="Proposed criteria changes"
      >
        <legend className="px-1 text-xs font-semibold tracking-wide text-discovery-iris uppercase">
          Proposed changes · {pending ? "awaiting your confirmation" : proposal.status}
        </legend>
        <ul className="space-y-3">
          {proposal.changes.map((item) => (
            <li key={item.id}>
              <label className="flex cursor-pointer items-start gap-3 text-sm leading-6">
                <input
                  type="checkbox"
                  className="mt-1.5 h-4 w-4 accent-(--discovery-iris)"
                  checked={proposal.selectedIds.includes(item.id)}
                  onChange={() => demo.toggleChange(proposal.id, item.id)}
                />
                <span>
                  <span className="font-semibold text-foreground">{item.label}</span>
                  <span className="block text-muted-foreground">{item.impact}</span>
                </span>
              </label>
            </li>
          ))}
        </ul>
      </fieldset>

      {proposal.clarification ? (
        <div className="space-y-2">
          <p>{proposal.clarification.question}</p>
          {pending && awaitingAnswer ? (
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => demo.answerClarification(proposal.id, "added")}
              >
                Also exclude Principal
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => demo.answerClarification(proposal.id, "kept")}
              >
                Keep Principal as an alternative
              </Button>
            </div>
          ) : (
            <p className="text-sm font-medium" role="status">
              {proposal.clarification.answer === "added"
                ? "You chose to exclude Principal too."
                : "You chose to keep Principal as an alternative."}
            </p>
          )}
        </div>
      ) : null}

      {pending ? (
        <div className="space-y-2">
          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              disabled={awaitingAnswer || selectedCount === 0}
              onClick={() => demo.confirmProposal(proposal.id)}
            >
              Confirm and run refined discovery
            </Button>
            <Button size="sm" variant="ghost" onClick={() => demo.discardProposal(proposal.id)}>
              Discard
            </Button>
          </div>
          {awaitingAnswer ? (
            <p className="text-sm text-muted-foreground">Answer the question above first.</p>
          ) : selectedCount === 0 ? (
            <p className="text-sm text-muted-foreground">Select at least one change, or discard.</p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function RevisionNote({ demo, version }: { demo: DiscoveryDemo; version: number }) {
  const revision = demo.revisions.find((item) => item.version === version);
  if (!revision) return null;
  return (
    <div className="space-y-2">
      <p>
        Recorded as criteria revision {version}. Revision {version - 1} stays in your history. The
        next search changes like this:
      </p>
      <ul className="list-disc space-y-1 pl-5 text-sm leading-6">
        {revision.changes.map((item) => (
          <li key={item.id}>
            <span className="font-medium">{item.label}.</span> {item.impact}
          </li>
        ))}
      </ul>
    </div>
  );
}

function MessageItem({
  demo,
  message,
  onNavigate,
}: {
  demo: DiscoveryDemo;
  message: Message;
  onNavigate: (view: DiscoveryView) => void;
}) {
  if (message.kind === "text") return <Bubble role={message.role}>{message.text}</Bubble>;
  const proposal = message.kind === "proposal" ? demo.proposals[message.proposalId] : undefined;
  return (
    <Bubble role="agent">
      {message.kind === "dna_insight" ? <InsightCard demo={demo} onNavigate={onNavigate} /> : null}
      {message.kind === "search_summary" ? (
        <SearchSummary demo={demo} cycleId={message.cycleId} onNavigate={onNavigate} />
      ) : null}
      {proposal ? <ProposalCard demo={demo} proposal={proposal} /> : null}
      {message.kind === "revision" ? <RevisionNote demo={demo} version={message.version} /> : null}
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
  const [draft, setDraft] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const count = demo.messages.length;

  useEffect(() => {
    if (count > 0) endRef.current?.scrollIntoView?.({ block: "nearest" });
  }, [count]);

  const send = () => {
    if (!draft.trim()) return;
    demo.submitCorrection(draft);
    setDraft("");
  };
  const canCorrect = demo.cycles.length > 0;

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <header className="space-y-3">
        <Eyebrow>Career Discovery Agent</Eyebrow>
        <h1 className="text-4xl text-balance sm:text-5xl">
          Where could your career <span className="text-primary">go next?</span>
        </h1>
        <p className="leading-7 text-muted-foreground">
          The agent discovers. The evidence grounds. The candidate decides.
        </p>
      </header>

      <ol
        className="space-y-4"
        role="log"
        aria-live="polite"
        aria-label="Conversation with the agent"
      >
        <Bubble role="agent">
          <div className="space-y-3">
            <p className="font-display text-xl">Let&apos;s discover what you could do next.</p>
            <p>
              I won&apos;t simply search for jobs from a CV. I&apos;ll look at what the evidence
              shows you can do, ask what you want, and search with you. I label my guesses as
              guesses, and I never change your criteria, contact anyone or apply anywhere without
              you.
            </p>
            <p className="text-sm text-muted-foreground">
              This is a prototype. It uses a fictional sample profile and fictional opportunities,
              and it makes no live search.
            </p>
            {demo.started ? null : <Button onClick={demo.start}>Start discovering</Button>}
          </div>
        </Bubble>
        {demo.messages.map((message) => (
          <MessageItem key={message.id} demo={demo} message={message} onNavigate={onNavigate} />
        ))}
      </ol>

      {demo.dnaStatus === "loading" ? (
        <StateNote title="Reading the sample profile…">
          Prototype sample data. No real source is being inspected.
        </StateNote>
      ) : null}
      {demo.dnaStatus === "error" ? (
        <StateNote
          tone="warning"
          title="The sample profile could not be loaded"
          action={<Button onClick={() => void demo.loadDna()}>Try again</Button>}
        >
          Nothing was changed.
        </StateNote>
      ) : null}
      {demo.search.status === "loading" ? (
        <StateNote title="Running the sample search…">
          Applying criteria revision {demo.latestRevision.version} to the sample pool. No live
          request is made.
        </StateNote>
      ) : null}
      {demo.search.status === "error" ? (
        <StateNote
          tone="warning"
          title="The search did not complete"
          action={<Button onClick={() => void demo.retrySearch()}>Try again</Button>}
        >
          {demo.cycles.length > 0
            ? "Your earlier results are kept and marked as out of date. Your confirmed criteria are safe."
            : "Nothing was found or changed."}
        </StateNote>
      ) : null}

      {demo.dnaStatus === "ready" && demo.cycles.length === 0 && demo.search.status === "idle" ? (
        <div className="flex flex-wrap items-center gap-3">
          <Button onClick={() => void demo.runSearch(demo.latestRevision, "exploratory")}>
            Run exploratory discovery
          </Button>
          <span className="text-sm text-muted-foreground">Uses sample opportunities.</span>
        </div>
      ) : null}

      {canCorrect ? (
        <form
          className="space-y-3 rounded-2xl border border-discovery-line bg-discovery-panel p-4"
          onSubmit={(event) => {
            event.preventDefault();
            send();
          }}
        >
          <label htmlFor="correction" className="text-sm font-semibold text-foreground">
            Correct the agent in your own words
          </label>
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2">
            <Textarea
              id="correction"
              rows={2}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  send();
                }
              }}
              placeholder="For example: I don't want Staff roles. I want Senior."
              className="bg-background"
            />
            <Button type="submit" size="icon" disabled={!draft.trim()} aria-label="Send correction">
              <ArrowUp aria-hidden="true" />
            </Button>
          </div>
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground">
              Try one of these (you can edit before sending):
            </p>
            <div className="flex flex-col items-start gap-2">
              {SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => setDraft(suggestion)}
                  className="rounded-xl border border-discovery-line bg-background px-3 py-2 text-left text-sm leading-6 hover:border-discovery-iris/50"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        </form>
      ) : null}
      <div ref={endRef} />
    </div>
  );
}