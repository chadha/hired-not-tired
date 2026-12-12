import { useCallback, useRef, useState } from "react";

import {
  INITIAL_REVISION,
  applyChanges,
  interpretCorrection,
  runDiscovery,
  type CriteriaChange,
  type CriteriaRevision,
  type DiscoveryDataSource,
  type DiscoveryResult,
  type ProfessionalDna,
  type Review,
  type Reviews,
  type SampleOpportunity,
} from "@/lib/discovery-prototype";

export type Scenario = "normal" | "partial" | "empty" | "error_once";
export type SearchKind = "exploratory" | "refined";

export interface SearchCycle extends DiscoveryResult {
  id: number;
  kind: SearchKind;
  revisionVersion: number;
  state: "completed" | "partial" | "no_results";
  partialIds: string[];
}

export interface Proposal {
  id: number;
  candidateText: string;
  changes: CriteriaChange[];
  selectedIds: string[];
  clarification?: {
    question: string;
    change: CriteriaChange;
    answer: "pending" | "added" | "kept";
  };
  status: "pending" | "confirmed" | "discarded";
}

export type Message =
  | { id: number; role: "agent" | "candidate"; kind: "text"; text: string }
  | { id: number; role: "agent"; kind: "dna_insight" }
  | { id: number; role: "agent"; kind: "search_summary"; cycleId: number }
  | { id: number; role: "agent"; kind: "proposal"; proposalId: number }
  | { id: number; role: "agent"; kind: "revision"; version: number };

export type Decision = { status: "saved" } | { status: "dismissed"; reason?: string };

type NewMessage = Message extends infer M ? (M extends Message ? Omit<M, "id"> : never) : never;

export const INSIGHT_CAPABILITY_ID = "cap-product";

export function useDiscoveryDemo(source: DiscoveryDataSource) {
  const nextId = useRef(1);
  const [started, setStarted] = useState(false);
  const [dna, setDna] = useState<ProfessionalDna | null>(null);
  const [dnaStatus, setDnaStatus] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [reviews, setReviews] = useState<Reviews>({});
  const [directionReviews, setDirectionReviews] = useState<Record<string, "kept" | "rejected">>({});
  const [revisions, setRevisions] = useState<CriteriaRevision[]>([INITIAL_REVISION]);
  const [pool, setPool] = useState<SampleOpportunity[]>([]);
  const [cycles, setCycles] = useState<SearchCycle[]>([]);
  const [search, setSearch] = useState<{ status: "idle" | "loading" | "error"; kind: SearchKind }>({
    status: "idle",
    kind: "exploratory",
  });
  const [stale, setStale] = useState(false);
  const [scenario, setScenario] = useState<Scenario>("normal");
  const [proposals, setProposals] = useState<Record<number, Proposal>>({});
  const [messages, setMessages] = useState<Message[]>([]);
  const [decisions, setDecisions] = useState<Record<string, Decision>>({});
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [selectedOpportunityId, setSelectedOpportunityId] = useState<string | null>(null);
  const [xrayOpened, setXrayOpened] = useState(false);
  const [selectedCapabilityId, setSelectedCapabilityId] = useState(INSIGHT_CAPABILITY_ID);

  const say = useCallback((message: NewMessage) => {
    const id = nextId.current++;
    setMessages((current) => [...current, { ...message, id } as Message]);
  }, []);

  const loadDna = useCallback(async () => {
    setDnaStatus("loading");
    try {
      const loaded = await source.loadProfessionalDna();
      setDna(loaded);
      setDnaStatus("ready");
      say({ role: "agent", kind: "dna_insight" });
    } catch {
      setDnaStatus("error");
    }
  }, [say, source]);

  const start = useCallback(() => {
    setStarted(true);
    void loadDna();
  }, [loadDna]);

  const reviewCapability = useCallback((id: string, review: Review | null) => {
    setReviews((current) => {
      const next = { ...current };
      if (review) next[id] = review;
      else delete next[id];
      return next;
    });
  }, []);

  const reviewDirection = useCallback((id: string, value: "kept" | "rejected" | null) => {
    setDirectionReviews((current) => {
      const next = { ...current };
      if (value) next[id] = value;
      else delete next[id];
      return next;
    });
  }, []);

  const runSearch = useCallback(
    async (revision: CriteriaRevision, kind: SearchKind) => {
      setSearch({ status: "loading", kind });
      try {
        const loaded = await source.loadOpportunityPool();
        if (scenario === "error_once") {
          setScenario("normal");
          throw new Error("Prototype failure state");
        }
        const result = runDiscovery(loaded, revision.criteria);
        const includedIds = scenario === "empty" ? [] : result.includedIds;
        const partialIds = scenario === "partial" ? includedIds.slice(1) : [];
        const cycle: SearchCycle = {
          ...result,
          includedIds,
          id: nextId.current++,
          kind,
          revisionVersion: revision.version,
          state:
            includedIds.length === 0
              ? "no_results"
              : partialIds.length > 0
                ? "partial"
                : "completed",
          partialIds,
        };
        setPool(loaded);
        setCycles((current) => [...current, cycle]);
        setStale(false);
        setSelectedOpportunityId(null);
        setSearch({ status: "idle", kind });
        say({ role: "agent", kind: "search_summary", cycleId: cycle.id });
      } catch {
        setStale(true);
        setSearch({ status: "error", kind });
      }
    },
    [say, scenario, source],
  );

  const latestRevision = revisions[revisions.length - 1] ?? INITIAL_REVISION;
  const pendingProposal =
    Object.values(proposals).find((item) => item.status === "pending") ?? null;

  const retrySearch = useCallback(
    () => runSearch(latestRevision, search.kind),
    [latestRevision, runSearch, search.kind],
  );

  const propose = useCallback(
    (
      candidateText: string,
      changes: CriteriaChange[],
      clarification?: Proposal["clarification"],
    ) => {
      const id = nextId.current++;
      const proposal: Proposal = {
        id,
        candidateText,
        changes,
        selectedIds: changes.map((item) => item.id),
        status: "pending",
        ...(clarification ? { clarification } : {}),
      };
      setProposals((current) => {
        const next: Record<number, Proposal> = {};
        for (const item of Object.values(current)) {
          next[item.id] = item.status === "pending" ? { ...item, status: "discarded" } : item;
        }
        next[id] = proposal;
        return next;
      });
      say({ role: "agent", kind: "proposal", proposalId: id });
    },
    [say],
  );

  const submitCorrection = useCallback(
    (text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      say({ role: "candidate", kind: "text", text: trimmed });
      const interpretation = interpretCorrection(trimmed, latestRevision.criteria);
      if (!interpretation.recognized) {
        say({
          role: "agent",
          kind: "text",
          text: "I couldn't turn that into a criteria change. This prototype understands corrections about seniority (Senior, Staff, Principal), role direction (backend, AI product engineering, AI platform, solutions architecture) and remote-only work. Nothing has been changed.",
        });
        return;
      }
      if (interpretation.changes.length === 0) {
        say({
          role: "agent",
          kind: "text",
          text: "Your current criteria already reflect that, so there is nothing to change and I won't repeat the same search.",
        });
        return;
      }
      propose(
        trimmed,
        interpretation.changes,
        interpretation.clarification
          ? { ...interpretation.clarification, answer: "pending" }
          : undefined,
      );
    },
    [latestRevision.criteria, propose, say],
  );

  const updateProposal = useCallback((id: number, update: (proposal: Proposal) => Proposal) => {
    setProposals((current) => {
      const existing = current[id];
      return existing && existing.status === "pending"
        ? { ...current, [id]: update(existing) }
        : current;
    });
  }, []);

  const toggleChange = useCallback(
    (id: number, changeId: string) =>
      updateProposal(id, (proposal) => ({
        ...proposal,
        selectedIds: proposal.selectedIds.includes(changeId)
          ? proposal.selectedIds.filter((item) => item !== changeId)
          : [...proposal.selectedIds, changeId],
      })),
    [updateProposal],
  );

  const answerClarification = useCallback(
    (id: number, answer: "added" | "kept") =>
      updateProposal(id, (proposal) => {
        if (!proposal.clarification) return proposal;
        const extra = proposal.clarification.change;
        const hasExtra = proposal.changes.some((item) => item.id === extra.id);
        return {
          ...proposal,
          clarification: { ...proposal.clarification, answer },
          changes:
            answer === "added"
              ? hasExtra
                ? proposal.changes
                : [...proposal.changes, extra]
              : proposal.changes.filter((item) => item.id !== extra.id),
          selectedIds:
            answer === "added"
              ? [...proposal.selectedIds.filter((item) => item !== extra.id), extra.id]
              : proposal.selectedIds.filter((item) => item !== extra.id),
        };
      }),
    [updateProposal],
  );

  const discardProposal = useCallback(
    (id: number) => {
      setProposals((current) => {
        const existing = current[id];
        return existing ? { ...current, [id]: { ...existing, status: "discarded" } } : current;
      });
      say({ role: "agent", kind: "text", text: "Discarded. Your criteria are unchanged." });
    },
    [say],
  );

  /** The only path that changes criteria: an explicit candidate confirmation. */
  const confirmProposal = useCallback(
    (id: number) => {
      const proposal = proposals[id];
      if (!proposal || proposal.status !== "pending") return;
      if (proposal.clarification?.answer === "pending") return;
      const accepted = proposal.changes.filter((item) => proposal.selectedIds.includes(item.id));
      if (accepted.length === 0) return;
      const revision: CriteriaRevision = {
        version: latestRevision.version + 1,
        source: "candidate_confirmed",
        criteria: applyChanges(latestRevision.criteria, accepted),
        changes: accepted,
        candidateText: proposal.candidateText,
      };
      setProposals((current) => ({ ...current, [id]: { ...proposal, status: "confirmed" } }));
      setRevisions((current) => [...current, revision]);
      say({ role: "agent", kind: "revision", version: revision.version });
      void runSearch(revision, "refined");
    },
    [latestRevision, proposals, runSearch, say],
  );

  const decide = useCallback((id: string, decision: Decision | null) => {
    setDecisions((current) => {
      const next = { ...current };
      if (decision) next[id] = decision;
      else delete next[id];
      return next;
    });
  }, []);

  const toggleCompare = useCallback((id: string) => {
    setCompareIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current.slice(-1), id],
    );
  }, []);

  const openXray = useCallback((id: string | null) => {
    setSelectedOpportunityId(id);
    if (id) setXrayOpened(true);
  }, []);

  const latestCycle = cycles[cycles.length - 1] ?? null;
  const previousCycle = cycles[cycles.length - 2] ?? null;
  const insightReviewed = reviews[INSIGHT_CAPABILITY_ID] !== undefined;

  const journey = [
    { label: "Meet the agent", done: started },
    { label: "Discover Professional DNA", done: dnaStatus === "ready" },
    { label: "Review a surprising direction", done: insightReviewed },
    { label: "Run exploratory discovery", done: cycles.length > 0 },
    { label: "Open an Opportunity X-Ray", done: xrayOpened },
    { label: "Correct the criteria", done: revisions.length > 1 },
    { label: "See refined discovery", done: cycles.some((cycle) => cycle.kind === "refined") },
    { label: "Decide", done: Object.keys(decisions).length > 0 },
  ];

  return {
    started,
    start,
    dna,
    dnaStatus,
    loadDna,
    reviews,
    reviewCapability,
    directionReviews,
    reviewDirection,
    revisions,
    latestRevision,
    pool,
    cycles,
    latestCycle,
    previousCycle,
    search,
    stale,
    runSearch,
    retrySearch,
    scenario,
    setScenario,
    proposals,
    pendingProposal,
    propose,
    submitCorrection,
    toggleChange,
    answerClarification,
    discardProposal,
    confirmProposal,
    messages,
    decisions,
    decide,
    compareIds,
    toggleCompare,
    selectedOpportunityId,
    openXray,
    selectedCapabilityId,
    setSelectedCapabilityId,
    journey,
  };
}

export type DiscoveryDemo = ReturnType<typeof useDiscoveryDemo>;