import { useCallback, useEffect, useRef, useState } from "react";

import {
  BACKEND_EXCLUSION_REASON,
  BACKEND_ROLE_ID,
  DEFAULT_BABY_STEPS,
  DEFAULT_OBJECTIVE,
  GUIDED_BASE_EXCLUDED,
  GUIDED_BASE_IN_SCOPE_IDS,
  INITIAL_REVISION,
  SAMPLE_HIRING_MANAGER,
  applyChanges,
  formatObjectiveTitle,
  interpretCorrection,
  runDiscovery,
  shouldExcludePureBackend,
  type CriteriaChange,
  type CriteriaRevision,
  type DiscoveryDataSource,
  type DiscoveryResult,
  type GuidedStepId,
  type ObjectiveTimeframe,
  type ProfessionalDna,
  type Review,
  type Reviews,
  type SampleOpportunity,
} from "@/lib/discovery-prototype";

export type Scenario = "normal" | "partial" | "empty" | "error_once";
export type SearchKind = "exploratory" | "refined";
export type ConnectStatus = "idle" | "loading" | "connected";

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

const INITIAL_GUIDED_REVISION: CriteriaRevision = {
  ...INITIAL_REVISION,
  criteria: {
    ...INITIAL_REVISION.criteria,
    targetFamilies: ["ai_product", "solutions_architecture", "backend"],
    excludedSeniorities: ["staff", "principal"],
  },
};

export function useDiscoveryDemo(source: DiscoveryDataSource) {
  const nextId = useRef(1);
  const timersRef = useRef<number[]>([]);
  const githubConnectedRef = useRef(false);
  const linkedinConnectedRef = useRef(false);

  // Step 1 — Connect
  const [githubStatus, setGithubStatus] = useState<ConnectStatus>("idle");
  const [linkedinStatus, setLinkedinStatus] = useState<ConnectStatus>("idle");
  const [started, setStarted] = useState(false);

  // Loaded sample data
  const [dna, setDna] = useState<ProfessionalDna | null>(null);
  const [dnaStatus, setDnaStatus] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [reviews, setReviews] = useState<Reviews>({});
  const [directionReviews, setDirectionReviews] = useState<Record<string, "kept" | "rejected">>({});
  const [revisions, setRevisions] = useState<CriteriaRevision[]>([INITIAL_GUIDED_REVISION]);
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

  // Step 2 — Discover
  const [step2Revealed, setStep2Revealed] = useState(false);
  const [selectedPreferenceChips, setSelectedPreferenceChips] = useState<string[]>([]);
  const [preferenceFreeText, setPreferenceFreeText] = useState("");
  const [preferenceSubmitted, setPreferenceSubmitted] = useState(false);

  // Step 3 — Objective
  const [step3Revealed, setStep3Revealed] = useState(false);
  const [objectiveBaseTitle, setObjectiveBaseTitle] = useState<string>(DEFAULT_OBJECTIVE.baseTitle);
  const [objectiveTimeframe, setObjectiveTimeframe] = useState<ObjectiveTimeframe>(
    DEFAULT_OBJECTIVE.timeframeMonths,
  );
  const [objectiveConfirmed, setObjectiveConfirmed] = useState(false);

  // Step 4 — Baby Steps
  const [step4Revealed, setStep4Revealed] = useState(false);
  const [completedStepIds, setCompletedStepIds] = useState<string[]>([]);
  const [draftAssistantOpen, setDraftAssistantOpen] = useState(false);
  const [caseStudyDraft, setCaseStudyDraft] = useState<string>(
    DEFAULT_BABY_STEPS[0]?.sampleDraft ?? "",
  );
  const [linkedinHeadline, setLinkedinHeadline] = useState<string>(
    DEFAULT_BABY_STEPS[1]?.suggestedHeadline ?? "",
  );
  const [linkedinHeadlineStatus, setLinkedinHeadlineStatus] = useState<"proposal" | "confirmed">(
    "proposal",
  );
  const [linkedinHeadlineChoice, setLinkedinHeadlineChoice] = useState<"use" | "edit" | null>(null);
  const [stepsSaved, setStepsSaved] = useState(false);

  // Step 5 — Introduce & Closing
  const [step5Revealed, setStep5Revealed] = useState(false);
  const [introMessage, setIntroMessage] = useState<string>(
    SAMPLE_HIRING_MANAGER.defaultIntroMessage,
  );
  const [introAction, setIntroAction] = useState<"edit" | "approved" | "not_now" | null>(null);
  const [introStatus, setIntroStatus] = useState<"proposal" | "confirmed" | "deferred">("proposal");
  const [closingRevealed, setClosingRevealed] = useState(false);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      for (const timer of timers) window.clearTimeout(timer);
    };
  }, []);

  const say = useCallback((message: NewMessage) => {
    const id = nextId.current++;
    setMessages((current) => [...current, { ...message, id } as Message]);
  }, []);

  const loadDna = useCallback(async () => {
    setDnaStatus("loading");
    try {
      const [loadedDna, loadedPool] = await Promise.all([
        source.loadProfessionalDna(),
        source.loadOpportunityPool(),
      ]);
      setDna(loadedDna);
      setPool(loadedPool);
      setDnaStatus("ready");
      setStep2Revealed(true);
    } catch {
      setDnaStatus("error");
    }
  }, [source]);

  const finishConnection = useCallback(
    (which: "github" | "linkedin") => {
      if (which === "github") {
        githubConnectedRef.current = true;
        setGithubStatus("connected");
      } else {
        linkedinConnectedRef.current = true;
        setLinkedinStatus("connected");
      }
      if (githubConnectedRef.current && linkedinConnectedRef.current) {
        setStarted(true);
        void loadDna();
      }
    },
    [loadDna],
  );

  const connectSource = useCallback(
    (which: "github" | "linkedin") => {
      if (which === "github") {
        if (githubConnectedRef.current || githubStatus === "loading") return;
        setGithubStatus("loading");
      } else {
        if (linkedinConnectedRef.current || linkedinStatus === "loading") return;
        setLinkedinStatus("loading");
      }

      const delay = source.connectDelayMs ?? 1000;
      if (delay <= 0) {
        finishConnection(which);
        return;
      }

      const timer = window.setTimeout(() => {
        finishConnection(which);
      }, delay);
      timersRef.current.push(timer);
    },
    [finishConnection, githubStatus, linkedinStatus, source.connectDelayMs],
  );

  const start = useCallback(() => {
    setStarted(true);
    githubConnectedRef.current = true;
    linkedinConnectedRef.current = true;
    setGithubStatus("connected");
    setLinkedinStatus("connected");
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

  const latestRevision = revisions[revisions.length - 1] ?? INITIAL_GUIDED_REVISION;

  const togglePreferenceChip = useCallback((chip: string) => {
    setSelectedPreferenceChips((current) =>
      current.includes(chip) ? current.filter((item) => item !== chip) : [...current, chip],
    );
  }, []);

  const syncGuidedCycle = useCallback(
    async (chips: string[], freeText: string) => {
      const loaded = pool.length > 0 ? pool : await source.loadOpportunityPool();
      if (pool.length === 0) setPool(loaded);

      const excludeBackend = shouldExcludePureBackend(chips);
      const includedIds = GUIDED_BASE_IN_SCOPE_IDS.filter(
        (id) => !(excludeBackend && id === BACKEND_ROLE_ID),
      );
      const excluded = [
        ...GUIDED_BASE_EXCLUDED.map((item) => ({ id: item.id, reasons: [item.reason] })),
        ...(excludeBackend ? [{ id: BACKEND_ROLE_ID, reasons: [BACKEND_EXCLUSION_REASON] }] : []),
      ];

      let activeRevision = latestRevision;
      if (excludeBackend && !latestRevision.criteria.excludedFamilies.includes("backend")) {
        const change: CriteriaChange = {
          id: "remove_family:backend",
          kind: "remove_family",
          value: "backend",
          label: "Remove conventional backend engineering",
          impact: BACKEND_EXCLUSION_REASON,
        };
        activeRevision = {
          version: latestRevision.version + 1,
          source: "candidate_confirmed",
          criteria: applyChanges(latestRevision.criteria, [change]),
          changes: [change],
          candidateText:
            [...chips, freeText.trim()].filter(Boolean).join(", ") || "Shipping AI features",
        };
        setRevisions((current) => [...current, activeRevision]);
      }

      const cycle: SearchCycle = {
        id: nextId.current++,
        kind: excludeBackend ? "refined" : "exploratory",
        revisionVersion: activeRevision.version,
        includedIds,
        excluded,
        state: "completed",
        partialIds: [],
      };
      setCycles((current) => [...current, cycle]);
      setStale(false);
    },
    [latestRevision, pool, source],
  );

  const submitPreferences = useCallback(() => {
    setPreferenceSubmitted(true);
    setStep3Revealed(true);
    void syncGuidedCycle(selectedPreferenceChips, preferenceFreeText);
  }, [preferenceFreeText, selectedPreferenceChips, syncGuidedCycle]);

  const updateObjective = useCallback((baseTitle: string, timeframe: ObjectiveTimeframe) => {
    setObjectiveBaseTitle(baseTitle);
    setObjectiveTimeframe(timeframe);
  }, []);

  const confirmObjective = useCallback(
    (customBaseTitle?: string, customTimeframe?: ObjectiveTimeframe) => {
      if (customBaseTitle !== undefined) setObjectiveBaseTitle(customBaseTitle);
      if (customTimeframe !== undefined) setObjectiveTimeframe(customTimeframe);
      setObjectiveConfirmed(true);
      setStep4Revealed(true);
    },
    [],
  );

  const toggleStepCompleted = useCallback((id: string) => {
    setCompletedStepIds((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  }, []);

  const useSuggestedHeadline = useCallback(() => {
    setLinkedinHeadline(DEFAULT_BABY_STEPS[1]?.suggestedHeadline ?? "");
    setLinkedinHeadlineChoice("use");
    setLinkedinHeadlineStatus("confirmed");
  }, []);

  const saveEditedHeadline = useCallback((headline: string) => {
    const trimmed = headline.trim();
    if (!trimmed) return;
    setLinkedinHeadline(trimmed);
    setLinkedinHeadlineChoice("edit");
    setLinkedinHeadlineStatus("confirmed");
  }, []);

  const savePlanToDirection = useCallback(() => {
    setStepsSaved(true);
    setStep5Revealed(true);
  }, []);

  const approveIntro = useCallback(() => {
    setIntroAction("approved");
    setIntroStatus("confirmed");
    setClosingRevealed(true);
  }, []);

  const deferIntro = useCallback(() => {
    setIntroAction("not_now");
    setIntroStatus("deferred");
    setClosingRevealed(true);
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
  const excludesPureBackend =
    preferenceSubmitted && shouldExcludePureBackend(selectedPreferenceChips);
  const objectiveTitle = formatObjectiveTitle(objectiveBaseTitle, objectiveTimeframe);

  const currentStep: GuidedStepId = !step2Revealed
    ? "connect"
    : !step3Revealed
      ? "discover"
      : !step4Revealed
        ? "objective"
        : !step5Revealed
          ? "steps"
          : "introduce";

  const stepCompleted: Record<GuidedStepId, boolean> = {
    connect: step2Revealed,
    discover: step3Revealed,
    objective: step4Revealed,
    steps: step5Revealed,
    introduce: closingRevealed,
  };

  const journey = [
    { label: "Connect work sources", done: step2Revealed },
    { label: "Discover evidence & roles", done: step3Revealed },
    { label: "Confirm your objective", done: step4Revealed },
    { label: "Save your three steps", done: step5Revealed },
    { label: "Review hiring manager intro", done: closingRevealed },
  ];

  return {
    connectDelayMs: source.connectDelayMs ?? 1000,
    githubStatus,
    linkedinStatus,
    connectSource,
    started,
    start,
    dna,
    dnaStatus,
    loadDna,
    reviews,
    reviewCapability,
    insightReviewed,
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
    xrayOpened,
    selectedCapabilityId,
    setSelectedCapabilityId,
    // 5-step guided flow
    currentStep,
    stepCompleted,
    step2Revealed,
    selectedPreferenceChips,
    togglePreferenceChip,
    preferenceFreeText,
    setPreferenceFreeText,
    preferenceSubmitted,
    submitPreferences,
    excludesPureBackend,
    step3Revealed,
    objectiveBaseTitle,
    objectiveTimeframe,
    objectiveTitle,
    objectiveConfirmed,
    updateObjective,
    confirmObjective,
    step4Revealed,
    completedStepIds,
    toggleStepCompleted,
    draftAssistantOpen,
    setDraftAssistantOpen,
    caseStudyDraft,
    setCaseStudyDraft,
    linkedinHeadline,
    linkedinHeadlineStatus,
    linkedinHeadlineChoice,
    setLinkedinHeadlineChoice,
    useSuggestedHeadline,
    saveEditedHeadline,
    stepsSaved,
    savePlanToDirection,
    step5Revealed,
    introMessage,
    setIntroMessage,
    introAction,
    setIntroAction,
    introStatus,
    approveIntro,
    deferIntro,
    closingRevealed,
    journey,
  };
}

export type DiscoveryDemo = ReturnType<typeof useDiscoveryDemo>;
