/**
 * Career Discovery prototype: typed contracts, clearly fictional sample data and the
 * deterministic logic that connects Professional DNA, criteria revisions and Opportunity X-Ray.
 *
 * Integration boundary: `DiscoveryDataSource` is the only place data enters the workspace.
 * The single implementation today is the labelled sample source below. No live adapter exists
 * because the FastAPI backend has no Professional DNA / requirement-mapping contract yet, and
 * nothing here calls Needle, LinkedIn, GitHub or the career API.
 */

export type Provenance =
  "source_observed" | "candidate_stated" | "agent_hypothesis" | "candidate_confirmed" | "unknown";

export type EvidenceConfidence = "self_reported" | "source_supported" | "none";

export interface EvidenceItem {
  id: string;
  title: string;
  kind: string;
  contribution: string;
  limitation: string;
}

export interface Capability {
  id: string;
  name: string;
  provenance: Provenance;
  confidence: EvidenceConfidence;
  reasoning: string;
  evidence: EvidenceItem[];
  evidenceNeeded?: string;
}

export interface CapabilityCluster {
  id: string;
  name: string;
  capabilities: Capability[];
}

export interface DirectionHypothesis {
  id: string;
  title: string;
  family: RoleFamily;
  kind: "continuation" | "adjacent" | "stretch";
  reasoning: string;
  capabilityIds: string[];
  unknown: string;
}

export interface ProfessionalDna {
  candidateLabel: string;
  headline: string;
  ambitions: string[];
  clusters: CapabilityCluster[];
  directions: DirectionHypothesis[];
  inaccessible: string[];
}

export type ReviewStatus = "confirmed" | "corrected" | "rejected";
export interface Review {
  status: ReviewStatus;
  correction?: string;
}
export type Reviews = Record<string, Review>;

export type Seniority = "senior" | "staff" | "principal";
export type RoleFamily = "backend" | "ai_platform" | "ai_product" | "solutions_architecture";
export type WorkMode = "remote" | "hybrid" | "on_site";

export const SENIORITY_LABEL: Record<Seniority, string> = {
  senior: "Senior",
  staff: "Staff",
  principal: "Principal",
};
export const FAMILY_LABEL: Record<RoleFamily, string> = {
  backend: "Conventional backend engineering",
  ai_platform: "AI platform and infrastructure",
  ai_product: "AI product engineering",
  solutions_architecture: "AI solutions architecture",
};
export const WORK_MODE_LABEL: Record<WorkMode, string> = {
  remote: "Remote",
  hybrid: "Hybrid",
  on_site: "On-site",
};

export interface Criteria {
  targetFamilies: RoleFamily[];
  excludedFamilies: RoleFamily[];
  preferredSeniorities: Seniority[];
  excludedSeniorities: Seniority[];
  workModes: WorkMode[];
  location: string;
}

export type CriteriaChangeKind =
  "exclude_seniority" | "prefer_seniority" | "remove_family" | "add_family" | "set_work_mode";

export interface CriteriaChange {
  id: string;
  kind: CriteriaChangeKind;
  value: string;
  label: string;
  impact: string;
}

export interface CriteriaRevision {
  version: number;
  source: "agent_exploratory" | "candidate_confirmed";
  criteria: Criteria;
  changes: CriteriaChange[];
  candidateText?: string;
}

export type RequirementClass = "must_have" | "preferred" | "contextual";
export type RequirementStatus =
  "supported" | "candidate_confirmed" | "unverified" | "insufficient_evidence";

export interface Requirement {
  id: string;
  text: string;
  classification: RequirementClass;
  excerpt: string;
  capabilityIds: string[];
  uncertainty: string;
}

export interface EnvironmentSignal {
  text: string;
  sourceLabel: string;
}

export interface SampleOpportunity {
  id: string;
  title: string;
  company: string;
  location: string;
  workMode: WorkMode;
  seniority: Seniority;
  family: RoleFamily;
  queryTheme: string;
  summary: string;
  requirements: Requirement[];
  environmentSummary: string;
  signals: EnvironmentSignal[];
  unknowns: string[];
  questions: string[];
}

export interface DiscoveryDataSource {
  /** "prototype_sample" is the only mode that exists; a live mode needs backend contracts first. */
  readonly mode: "prototype_sample";
  readonly connectDelayMs?: number;
  loadProfessionalDna(): Promise<ProfessionalDna>;
  loadOpportunityPool(): Promise<SampleOpportunity[]>;
}

const ev = (
  id: string,
  title: string,
  kind: string,
  contribution: string,
  limitation: string,
): EvidenceItem => ({ id, title, kind, contribution, limitation });

export const SAMPLE_DNA: ProfessionalDna = {
  candidateLabel: "Alex Rivera — fictional sample candidate",
  headline: "Senior backend engineer, six years, payments and internal AI tooling",
  ambitions: ["Work closer to the people who use what I build", "Stay hands-on with code"],
  clusters: [
    {
      id: "cl-backend",
      name: "Backend and distributed systems",
      capabilities: [
        {
          id: "cap-api",
          name: "Designing high-throughput service APIs",
          provenance: "source_observed",
          confidence: "source_supported",
          reasoning:
            "Two sample work-history entries and one sample repository describe owning an API contract.",
          evidence: [
            ev(
              "ev-ledger",
              "Payments ledger service",
              "Sample repository",
              "Designed the idempotent write path and owned the public API contract.",
              "Supports the implementation claim. It does not prove production scale or business impact.",
            ),
          ],
        },
        {
          id: "cap-ops",
          name: "Operating services in production",
          provenance: "candidate_stated",
          confidence: "self_reported",
          reasoning:
            "Stated by the sample candidate in conversation: on-call rotation and incident reviews.",
          evidence: [
            ev(
              "ev-ops",
              "Candidate explanation of on-call work",
              "Sample candidate statement",
              "Primary on-call for the ledger service for roughly two years.",
              "Self-reported. No artifact has been shared.",
            ),
          ],
          evidenceNeeded:
            "A sanitized incident review or a short description of one incident you led.",
        },
      ],
    },
    {
      id: "cl-ai",
      name: "AI systems",
      capabilities: [
        {
          id: "cap-rag",
          name: "Building retrieval-augmented features end to end",
          provenance: "source_observed",
          confidence: "source_supported",
          reasoning:
            "A sample project write-up describes the retrieval pipeline in implementation detail.",
          evidence: [
            ev(
              "ev-assistant",
              "Support-answer assistant",
              "Sample project write-up",
              "Built the retrieval pipeline and the evaluation harness. Prompt design was shared with a colleague.",
              "A write-up supports the claim but does not prove authorship of every component.",
            ),
          ],
        },
        {
          id: "cap-eval",
          name: "Evaluating LLM output quality",
          provenance: "agent_hypothesis",
          confidence: "none",
          reasoning:
            "The same write-up mentions an evaluation harness, but not who designed the evaluation criteria.",
          evidence: [],
          evidenceNeeded:
            "Evaluation results, or a description of which criteria you designed yourself.",
        },
        {
          id: "cap-agents",
          name: "Multi-agent orchestration",
          provenance: "candidate_stated",
          confidence: "self_reported",
          reasoning: "Stated by the sample candidate. No source describes it.",
          evidence: [],
          evidenceNeeded:
            "Which part did you personally design: orchestration, tool integration, evaluation or deployment?",
        },
      ],
    },
    {
      id: "cl-product",
      name: "Product and ownership",
      capabilities: [
        {
          id: "cap-product",
          name: "You start from the user's problem, not the technical brief",
          provenance: "agent_hypothesis",
          confidence: "none",
          reasoning:
            "Two sample artifacts start from a user problem rather than a technical brief. The profile wording never calls this product work.",
          evidence: [
            ev(
              "ev-interviews",
              "Support-answer assistant: discovery notes",
              "Sample project write-up",
              "Interviewed five support agents before choosing the approach.",
              "Describes one project. It does not show a repeated pattern.",
            ),
            ev(
              "ev-proposal",
              "Ledger migration proposal",
              "Sample technical document",
              "Framed the migration around merchant impact, not internal cleanup.",
              "A proposal shows framing, not the delivered outcome.",
            ),
          ],
        },
        {
          id: "cap-mentoring",
          name: "Mentoring other engineers",
          provenance: "unknown",
          confidence: "none",
          reasoning:
            "Nothing in the sample sources mentions mentoring. That is not evidence of absence.",
          evidence: [],
          evidenceNeeded: "Tell the agent whether this is part of your work.",
        },
      ],
    },
  ],
  directions: [
    {
      id: "dir-ai-product",
      title: "AI Product Engineer",
      family: "ai_product",
      kind: "adjacent",
      reasoning: "Combines the retrieval work with the user-problem pattern.",
      capabilityIds: ["cap-rag", "cap-product"],
      unknown: "Whether you want product decisions to be part of your role.",
    },
    {
      id: "dir-architect",
      title: "AI Solutions Architect",
      family: "solutions_architecture",
      kind: "stretch",
      reasoning: "API design plus problem framing are common in solution design work.",
      capabilityIds: ["cap-api", "cap-product"],
      unknown: "No evidence yet of customer-facing work.",
    },
    {
      id: "dir-backend",
      title: "Senior Backend Engineer",
      family: "backend",
      kind: "continuation",
      reasoning: "Directly continues the most recent sample work history.",
      capabilityIds: ["cap-api", "cap-ops"],
      unknown: "Whether you still want this direction.",
    },
  ],
  inaccessible: [
    "Private repositories — not inspected",
    "Performance reviews and manager feedback — not available",
    "Anything about real people: this profile is fictional",
  ],
};

const req = (
  id: string,
  text: string,
  classification: RequirementClass,
  excerpt: string,
  capabilityIds: string[],
  uncertainty: string,
): Requirement => ({ id, text, classification, excerpt, capabilityIds, uncertainty });

const SAMPLE_SOURCE = "Sample company statement — not retrieved from a live source";

export const SAMPLE_OPPORTUNITIES: SampleOpportunity[] = [
  {
    id: "opp-backend",
    title: "Senior Backend Engineer, Payments Platform",
    company: "Northwind Pay (fictional)",
    location: "Berlin",
    workMode: "hybrid",
    seniority: "senior",
    family: "backend",
    queryTheme: "backend engineering",
    summary: "Own ledger and payout services for a payments platform.",
    requirements: [
      req(
        "r1",
        "Design and own high-throughput service APIs",
        "must_have",
        "“You will own the API surface of our ledger services.”",
        ["cap-api"],
        "Scale in the role is not stated.",
      ),
      req(
        "r2",
        "Run services in production, including on-call",
        "must_have",
        "“Participate in a shared on-call rotation.”",
        ["cap-ops"],
        "Self-reported experience only.",
      ),
      req(
        "r3",
        "Mentor mid-level engineers",
        "preferred",
        "“Help grow the engineers around you.”",
        ["cap-mentoring"],
        "No information about mentoring in the sample sources.",
      ),
    ],
    environmentSummary: "Mature product, established processes.",
    signals: [{ text: "Describes itself as a 300-person scale-up.", sourceLabel: SAMPLE_SOURCE }],
    unknowns: ["How much of the work is new product versus maintenance."],
    questions: ["What share of the roadmap is new product work?"],
  },
  {
    id: "opp-staff-platform",
    title: "Staff AI Platform Engineer",
    company: "Lumen Stack (fictional)",
    location: "Germany",
    workMode: "remote",
    seniority: "staff",
    family: "ai_platform",
    queryTheme: "AI platform",
    summary: "Set technical direction for a shared model-serving platform.",
    requirements: [
      req(
        "r1",
        "Set multi-team technical direction",
        "must_have",
        "“Lead architecture across four platform teams.”",
        [],
        "No evidence of multi-team direction-setting in the sample sources.",
      ),
      req(
        "r2",
        "Build retrieval and model-serving infrastructure",
        "must_have",
        "“Operate retrieval and inference services.”",
        ["cap-rag"],
        "Evidence covers a feature, not shared infrastructure.",
      ),
      req(
        "r3",
        "Evaluate model output quality",
        "preferred",
        "“Define quality gates for model releases.”",
        ["cap-eval"],
        "Personal contribution to evaluation design is not clarified.",
      ),
    ],
    environmentSummary: "Platform team serving internal product teams.",
    signals: [
      {
        text: "States that platform engineers rarely talk to end users.",
        sourceLabel: SAMPLE_SOURCE,
      },
    ],
    unknowns: ["How decisions are made between platform and product teams."],
    questions: ["How are architectural decisions made across teams?"],
  },
  {
    id: "opp-principal",
    title: "Principal Engineer, AI Infrastructure",
    company: "Arcfield (fictional)",
    location: "Berlin",
    workMode: "on_site",
    seniority: "principal",
    family: "ai_platform",
    queryTheme: "AI platform",
    summary: "Company-wide technical strategy for AI infrastructure.",
    requirements: [
      req(
        "r1",
        "Define company-wide technical strategy",
        "must_have",
        "“Own the three-year infrastructure strategy.”",
        [],
        "No evidence of company-wide strategy work in the sample sources.",
      ),
      req(
        "r2",
        "Design high-throughput service APIs",
        "preferred",
        "“Deep experience with service design.”",
        ["cap-api"],
        "Scale expectations are not stated.",
      ),
    ],
    environmentSummary: "Large engineering organisation, on-site.",
    signals: [{ text: "States an office-first policy.", sourceLabel: SAMPLE_SOURCE }],
    unknowns: ["How hands-on the role is day to day."],
    questions: ["How much of the week is hands-on engineering?"],
  },
  {
    id: "opp-ai-product",
    title: "Senior AI Product Engineer",
    company: "Brightloop (fictional)",
    location: "Berlin",
    workMode: "hybrid",
    seniority: "senior",
    family: "ai_product",
    queryTheme: "AI engineering",
    summary: "Ship AI features for a customer-support product, working directly with users.",
    requirements: [
      req(
        "r1",
        "Build retrieval-augmented features end to end",
        "must_have",
        "“You will build and ship RAG features from prototype to production.”",
        ["cap-rag"],
        "Production scale of the sample project is not shown.",
      ),
      req(
        "r2",
        "Work directly with users to shape what gets built",
        "must_have",
        "“Engineers run their own customer conversations.”",
        ["cap-product"],
        "The pattern is an agent hypothesis until you confirm it.",
      ),
      req(
        "r3",
        "Evaluate LLM output quality",
        "must_have",
        "“Own evaluation for the features you ship.”",
        ["cap-eval"],
        "Personal contribution to evaluation design is not clarified.",
      ),
      req(
        "r4",
        "Design reliable service APIs",
        "preferred",
        "“Strong backend fundamentals.”",
        ["cap-api"],
        "None noted.",
      ),
      req(
        "r5",
        "Experience with multi-agent workflows",
        "contextual",
        "“Agentic experience is a plus.”",
        ["cap-agents"],
        "Self-reported; the personal contribution is not described.",
      ),
    ],
    environmentSummary: "Small product team; engineers stay close to customers.",
    signals: [
      {
        text: "Describes a 40-person company with a 9-person engineering team.",
        sourceLabel: SAMPLE_SOURCE,
      },
      { text: "States that engineers join customer calls.", sourceLabel: SAMPLE_SOURCE },
    ],
    unknowns: ["How the manager gives feedback.", "How product and engineering share decisions."],
    questions: [
      "How do engineering and product decide what to build?",
      "What would success look like in the first six months?",
    ],
  },
  {
    id: "opp-applied",
    title: "Senior AI Engineer, Applied Products",
    company: "Tidewater Labs (fictional)",
    location: "Berlin",
    workMode: "hybrid",
    seniority: "senior",
    family: "ai_product",
    queryTheme: "AI engineering",
    summary: "Build applied AI features across two product lines.",
    requirements: [
      req(
        "r1",
        "Build retrieval-augmented features end to end",
        "must_have",
        "“Ship retrieval-backed features.”",
        ["cap-rag"],
        "Production scale of the sample project is not shown.",
      ),
      req(
        "r2",
        "Operate what you ship",
        "must_have",
        "“You build it, you run it.”",
        ["cap-ops"],
        "Self-reported experience only.",
      ),
      req(
        "r3",
        "Translate product goals into technical plans",
        "preferred",
        "“Partner with product managers on scope.”",
        ["cap-product"],
        "The pattern is an agent hypothesis until you confirm it.",
      ),
    ],
    environmentSummary: "Scale-up with dedicated product managers.",
    signals: [
      { text: "Describes product managers as owning the roadmap.", sourceLabel: SAMPLE_SOURCE },
    ],
    unknowns: ["How much direct user contact engineers have."],
    questions: ["How often do engineers speak with users?"],
  },
  {
    id: "opp-architect",
    title: "AI Solutions Architect",
    company: "Kestrel Works (fictional)",
    location: "Germany",
    workMode: "remote",
    seniority: "senior",
    family: "solutions_architecture",
    queryTheme: "AI solutions architecture",
    summary: "Design AI solutions with customer engineering teams.",
    requirements: [
      req(
        "r1",
        "Design solution architectures with customers",
        "must_have",
        "“Lead technical discovery with customer teams.”",
        ["cap-product"],
        "No evidence yet of customer-facing work.",
      ),
      req(
        "r2",
        "Design reliable service APIs and integrations",
        "must_have",
        "“Own integration design.”",
        ["cap-api"],
        "None noted.",
      ),
      req(
        "r3",
        "Hands-on prototyping of retrieval systems",
        "preferred",
        "“Build proofs of concept yourself.”",
        ["cap-rag"],
        "None noted.",
      ),
      req(
        "r4",
        "Present to senior stakeholders",
        "preferred",
        "“Comfortable presenting to executives.”",
        [],
        "Nothing in the sample sources covers this.",
      ),
    ],
    environmentSummary: "Customer-facing role with a mix of design and prototyping.",
    signals: [
      { text: "States roughly half the week is spent with customers.", sourceLabel: SAMPLE_SOURCE },
    ],
    unknowns: ["How much hands-on engineering remains.", "Travel expectations."],
    questions: ["What is the split between hands-on work and customer time?"],
  },
];

export const INITIAL_REVISION: CriteriaRevision = {
  version: 1,
  source: "agent_exploratory",
  criteria: {
    targetFamilies: ["backend", "ai_platform", "ai_product"],
    excludedFamilies: [],
    preferredSeniorities: [],
    excludedSeniorities: [],
    workModes: ["hybrid", "remote"],
    location: "Berlin or remote in Germany",
  },
  changes: [],
};

export function createSampleSource(
  delayMs = 450,
  connectDelayMs = delayMs === 0 ? 0 : 1000,
): DiscoveryDataSource {
  const wait = <T>(value: T) =>
    new Promise<T>((resolve) => {
      if (delayMs <= 0) resolve(value);
      else setTimeout(() => resolve(value), delayMs);
    });
  return {
    mode: "prototype_sample",
    connectDelayMs,
    loadProfessionalDna: () => wait(SAMPLE_DNA),
    loadOpportunityPool: () => wait(SAMPLE_OPPORTUNITIES),
  };
}

export type GuidedStepId = "connect" | "discover" | "objective" | "steps" | "introduce";

export const GUIDED_STEPS: readonly { id: GuidedStepId; label: string }[] = [
  { id: "connect", label: "Connect" },
  { id: "discover", label: "Discover" },
  { id: "objective", label: "Objective" },
  { id: "steps", label: "Steps" },
  { id: "introduce", label: "Introduce" },
];

export const ROLE_PREFERENCE_CHIPS = [
  "Talking to users",
  "Shipping AI features",
  "Deep backend work",
  "Leading people",
] as const;

export type RolePreferenceChip = (typeof ROLE_PREFERENCE_CHIPS)[number];

export interface ExcludedRoleSummary {
  id: string;
  title: string;
  reason: string;
  justMoved?: boolean;
}

export const GUIDED_BASE_IN_SCOPE_IDS = [
  "opp-ai-product",
  "opp-applied",
  "opp-architect",
  "opp-backend",
] as const;

export const GUIDED_BASE_EXCLUDED: readonly ExcludedRoleSummary[] = [
  {
    id: "opp-staff-platform",
    title: "Staff Platform Engineer",
    reason: "level above what your evidence shows today",
  },
  {
    id: "opp-principal",
    title: "Senior Infrastructure Engineer",
    reason: "no product or user contact",
  },
];

export const BACKEND_ROLE_ID = "opp-backend";
export const BACKEND_EXCLUSION_REASON = "You asked for less pure backend";

export function shouldExcludePureBackend(selectedChips: readonly string[]): boolean {
  return (
    selectedChips.includes("Shipping AI features") && !selectedChips.includes("Deep backend work")
  );
}

export type ObjectiveTimeframe = 3 | 6 | 12;

export const OBJECTIVE_TIMEFRAMES: readonly ObjectiveTimeframe[] = [3, 6, 12];

export const DEFAULT_OBJECTIVE = {
  baseTitle: "Senior AI Product Engineer at a B2B SaaS company",
  timeframeMonths: 6 as ObjectiveTimeframe,
  whyFits: [
    "You interview users before building (support-answer assistant)",
    "You frame technical work by customer impact (ledger migration)",
    "You asked for more AI feature work",
  ],
  gap: "Your work shows product thinking, but nothing public proves it yet.",
} as const;

export function formatObjectiveTitle(
  baseTitle: string,
  timeframeMonths: ObjectiveTimeframe,
): string {
  const cleaned = baseTitle.replace(/\s*—\s*within\s+\d+\s+months\s*$/i, "").trim();
  return `${cleaned || DEFAULT_OBJECTIVE.baseTitle} — within ${timeframeMonths} months`;
}

export interface BabyStepItem {
  id: string;
  timing: string;
  description: string;
  proves: string;
  suggestedHeadline?: string;
  sampleDraft?: string;
}

export const DEFAULT_BABY_STEPS: readonly BabyStepItem[] = [
  {
    id: "step-case-study",
    timing: "THIS WEEK · ~2 hours",
    description:
      "Write a one-page case study of the support-answer assistant: the problem, the five interviews, your decision, the result.",
    proves: "You do product discovery, not just backend.",
    sampleDraft: [
      "1. The problem: Support agents spent minutes searching scattered docs during live tickets.",
      "2. The five interviews: Talked to five agents before writing code — learned they needed verifiable citations, not long generated paragraphs.",
      "3. My decision: Scoped a retrieval-first assistant with inline source links and a lightweight evaluation set instead of an open-ended chatbot.",
      "4. The result: Agents adopted the draft citations directly in replies, cutting lookup friction while keeping human review in control.",
    ].join("\n\n"),
  },
  {
    id: "step-linkedin",
    timing: "NEXT WEEK · ~20 minutes",
    description: "Update your LinkedIn headline.",
    suggestedHeadline: "Backend engineer who turns unclear user problems into shipped AI features",
    proves: "Recruiters searching for AI product engineers can find you.",
  },
  {
    id: "step-github",
    timing: "THIS MONTH · ~1 weekend",
    description:
      "Ship one small AI feature publicly on GitHub, with a README written for users, not engineers.",
    proves: "You can ship AI product work end to end.",
  },
];

export const SAMPLE_HIRING_MANAGER = {
  name: "Maya Lindqvist",
  role: "Head of AI Product, Brightledger (fictional company)",
  whyMatched: [
    "Her team is hiring a Senior AI Product Engineer",
    "The role asks for user discovery — your support-assistant interviews show exactly that",
  ],
  defaultIntroMessage:
    "Hi Maya, I'm a backend engineer moving into AI product work. Before building our support-answer assistant, I interviewed five support agents to understand the real problem — I've written it up as a short case study. I saw your team is hiring a Senior AI Product Engineer and would love 15 minutes to learn what you're looking for. Thanks!",
} as const;

export function allCapabilities(dna: ProfessionalDna): Capability[] {
  return dna.clusters.flatMap((cluster) => cluster.capabilities);
}

/** Provenance after the candidate's own review has been applied. */
export function effectiveProvenance(
  capability: Capability,
  review: Review | undefined,
): Provenance {
  if (!review) return capability.provenance;
  if (review.status === "confirmed") return "candidate_confirmed";
  if (review.status === "corrected") return "candidate_stated";
  return capability.provenance;
}

export interface DiscoveryResult {
  includedIds: string[];
  excluded: { id: string; reasons: string[] }[];
}

/** Applies criteria to a pool. Deterministic, so the same criteria always give the same result. */
export function runDiscovery(pool: SampleOpportunity[], criteria: Criteria): DiscoveryResult {
  const included: SampleOpportunity[] = [];
  const excluded: DiscoveryResult["excluded"] = [];
  for (const opportunity of pool) {
    const reasons: string[] = [];
    if (criteria.excludedSeniorities.includes(opportunity.seniority)) {
      reasons.push(`You excluded ${SENIORITY_LABEL[opportunity.seniority]} roles`);
    }
    if (criteria.excludedFamilies.includes(opportunity.family)) {
      reasons.push(`You removed ${inline(FAMILY_LABEL[opportunity.family])}`);
    } else if (!criteria.targetFamilies.includes(opportunity.family)) {
      reasons.push(`${FAMILY_LABEL[opportunity.family]} is not in the search scope`);
    }
    if (!criteria.workModes.includes(opportunity.workMode)) {
      reasons.push(`${WORK_MODE_LABEL[opportunity.workMode]} is outside your stated work modes`);
    }
    if (reasons.length > 0) excluded.push({ id: opportunity.id, reasons });
    else included.push(opportunity);
  }
  const rank = (opportunity: SampleOpportunity) =>
    criteria.targetFamilies.indexOf(opportunity.family) * 10 +
    (criteria.preferredSeniorities.includes(opportunity.seniority) ? 0 : 1);
  included.sort((a, b) => rank(a) - rank(b));
  return { includedIds: included.map((opportunity) => opportunity.id), excluded };
}

export interface CorrectionInterpretation {
  changes: CriteriaChange[];
  /** A follow-up the agent must ask instead of inferring the answer. */
  clarification?: { question: string; change: CriteriaChange };
  recognized: boolean;
}

const NEGATION = /\b(don't|dont|do not|not|no|never|exclude|excluding|without|avoid|rather not)\b/i;
const CLAUSE_SPLIT =
  /[.;,!?\n]|\bbut\b|\binstead\b|\bi want\b|\bi'd like\b|\bi would like\b|\bi prefer\b/i;

const change = (
  kind: CriteriaChangeKind,
  value: string,
  label: string,
  impact: string,
): CriteriaChange => ({
  id: `${kind}:${value}`,
  kind,
  value,
  label,
  impact,
});

const excludeSeniority = (value: Seniority) =>
  change(
    "exclude_seniority",
    value,
    `Exclude ${SENIORITY_LABEL[value]} roles`,
    `${SENIORITY_LABEL[value]}-level roles leave the primary search.`,
  );

/**
 * Turns a natural-language correction into proposed changes. Rule-based on purpose: the
 * prototype has no language model, so it only recognises seniority, role direction and
 * work-mode corrections and says so when it does not understand.
 */
export function interpretCorrection(text: string, criteria: Criteria): CorrectionInterpretation {
  const proposed = new Map<string, CriteriaChange>();
  const add = (item: CriteriaChange) => proposed.set(item.id, item);
  let recognized = false;
  let mentionsPrincipal = false;

  for (const clause of text.split(CLAUSE_SPLIT)) {
    const negated = NEGATION.test(clause);
    const has = (pattern: RegExp) => pattern.test(clause);
    for (const level of ["staff", "principal"] as const) {
      if (!has(new RegExp(`\\b${level}\\b`, "i"))) continue;
      recognized = true;
      if (level === "principal") mentionsPrincipal = true;
      if (negated && !criteria.excludedSeniorities.includes(level)) add(excludeSeniority(level));
    }
    if (has(/\bsenior\b/i)) {
      recognized = true;
      if (!negated && !criteria.preferredSeniorities.includes("senior")) {
        add(
          change(
            "prefer_seniority",
            "senior",
            "Prioritise Senior roles",
            "Senior-level roles are ranked first.",
          ),
        );
      }
    }
    const families: [RegExp, RoleFamily][] = [
      [/solutions? architect/i, "solutions_architecture"],
      [/ai product|product engineering|ai engineer/i, "ai_product"],
      [/ai platform|infrastructure/i, "ai_platform"],
      [/backend/i, "backend"],
    ];
    const mentioned = families
      .flatMap(([pattern, family]) => {
        const index = clause.search(pattern);
        return index < 0 ? [] : [{ family, index }];
      })
      .sort((a, b) => a.index - b.index);
    for (const { family } of mentioned) {
      recognized = true;
      const label = inline(FAMILY_LABEL[family]);
      if (negated) {
        if (criteria.targetFamilies.includes(family)) {
          add(
            change(
              "remove_family",
              family,
              `Remove ${label}`,
              `Roles in ${label} leave the search.`,
            ),
          );
        }
      } else if (criteria.targetFamilies[0] !== family) {
        add(
          change(
            "add_family",
            family,
            `Search for ${label}`,
            criteria.targetFamilies.includes(family)
              ? `Roles in ${label} move up the results.`
              : `The search widens to include ${label}.`,
          ),
        );
      }
    }
    if (has(/\bremote\b/i) && !negated && has(/only|fully|100%/i)) {
      recognized = true;
      if (criteria.workModes.length !== 1 || criteria.workModes[0] !== "remote") {
        add(
          change(
            "set_work_mode",
            "remote",
            "Remote roles only",
            "Hybrid and on-site roles leave the search.",
          ),
        );
      }
    }
  }

  const changes = [...proposed.values()];
  const result: CorrectionInterpretation = { changes, recognized };
  const excludesStaff = changes.some((item) => item.id === "exclude_seniority:staff");
  if (excludesStaff && !mentionsPrincipal && !criteria.excludedSeniorities.includes("principal")) {
    result.clarification = {
      question:
        "Would you also like me to exclude Principal roles, or keep them as occasional alternatives?",
      change: excludeSeniority("principal"),
    };
  }
  return result;
}

/** Lower-cases a label for mid-sentence use while keeping the "AI" acronym. */
function inline(label: string): string {
  return label.startsWith("AI") ? label : label.charAt(0).toLowerCase() + label.slice(1);
}

const without = <T>(list: T[], value: T) => list.filter((item) => item !== value);

/** Returns new criteria; the input is never mutated, so earlier revisions stay intact. */
export function applyChanges(criteria: Criteria, changes: CriteriaChange[]): Criteria {
  let next: Criteria = {
    ...criteria,
    targetFamilies: [...criteria.targetFamilies],
    excludedFamilies: [...criteria.excludedFamilies],
    preferredSeniorities: [...criteria.preferredSeniorities],
    excludedSeniorities: [...criteria.excludedSeniorities],
    workModes: [...criteria.workModes],
  };
  const front: RoleFamily[] = [];
  for (const item of changes) {
    if (item.kind === "exclude_seniority") {
      const value = item.value as Seniority;
      next = {
        ...next,
        excludedSeniorities: [...without(next.excludedSeniorities, value), value],
        preferredSeniorities: without(next.preferredSeniorities, value),
      };
    } else if (item.kind === "prefer_seniority") {
      const value = item.value as Seniority;
      next = {
        ...next,
        preferredSeniorities: [...without(next.preferredSeniorities, value), value],
        excludedSeniorities: without(next.excludedSeniorities, value),
      };
    } else if (item.kind === "remove_family") {
      const value = item.value as RoleFamily;
      next = {
        ...next,
        targetFamilies: without(next.targetFamilies, value),
        excludedFamilies: [...without(next.excludedFamilies, value), value],
      };
    } else if (item.kind === "add_family") {
      front.push(item.value as RoleFamily);
    } else {
      next = { ...next, workModes: [item.value as WorkMode] };
    }
  }
  if (front.length > 0) {
    next = {
      ...next,
      targetFamilies: [
        ...front,
        ...next.targetFamilies.filter((family) => !front.includes(family)),
      ],
      excludedFamilies: next.excludedFamilies.filter((family) => !front.includes(family)),
    };
  }
  return next;
}

export interface MappedRequirement extends Requirement {
  status: RequirementStatus;
  evidence: {
    capabilityId: string;
    capabilityName: string;
    provenance: Provenance;
    items: EvidenceItem[];
  }[];
}

export interface Dimension {
  label: string;
  detail: string;
}

export interface OpportunityAnalysis {
  requirements: MappedRequirement[];
  role: Dimension;
  evidence: Dimension;
  environment: Dimension;
  practical: Dimension;
}

export const REQUIREMENT_STATUS_LABEL: Record<RequirementStatus, string> = {
  supported: "Supported by a source",
  candidate_confirmed: "Confirmed by you",
  unverified: "Unverified",
  insufficient_evidence: "No evidence yet",
};

function mapRequirement(
  requirement: Requirement,
  dna: ProfessionalDna,
  reviews: Reviews,
): MappedRequirement {
  const capabilities = allCapabilities(dna).filter(
    (capability) =>
      requirement.capabilityIds.includes(capability.id) &&
      reviews[capability.id]?.status !== "rejected",
  );
  const evidence = capabilities.map((capability) => ({
    capabilityId: capability.id,
    capabilityName: reviews[capability.id]?.correction ?? capability.name,
    provenance: effectiveProvenance(capability, reviews[capability.id]),
    items: capability.evidence,
  }));
  let status: RequirementStatus = "insufficient_evidence";
  if (evidence.some((item) => item.provenance === "source_observed")) status = "supported";
  else if (evidence.some((item) => item.provenance === "candidate_confirmed"))
    status = "candidate_confirmed";
  else if (evidence.some((item) => item.provenance !== "unknown")) status = "unverified";
  return { ...requirement, status, evidence };
}

/**
 * Builds the four separate alignment dimensions. There is deliberately no combined score:
 * each dimension is a short qualitative label plus the basis for it.
 */
export function analyzeOpportunity(
  opportunity: SampleOpportunity,
  dna: ProfessionalDna,
  reviews: Reviews,
  revision: CriteriaRevision,
): OpportunityAnalysis {
  const requirements = opportunity.requirements.map((item) => mapRequirement(item, dna, reviews));
  const count = (status: RequirementStatus) =>
    requirements.filter((item) => item.status === status).length;
  const grounded = count("supported") + count("candidate_confirmed");
  const { criteria } = revision;
  const family = inline(FAMILY_LABEL[opportunity.family]);

  const role: Dimension =
    revision.source === "agent_exploratory"
      ? {
          label: "In exploratory scope",
          detail: `Found by the “${opportunity.queryTheme}” theme. You have not confirmed this direction yet.`,
        }
      : criteria.targetFamilies.includes(opportunity.family)
        ? {
            label:
              criteria.preferredSeniorities.length === 0 ||
              criteria.preferredSeniorities.includes(opportunity.seniority)
                ? "Matches your confirmed direction"
                : "Direction matches; level differs",
            detail: `You confirmed ${family}. This role is ${SENIORITY_LABEL[opportunity.seniority]} level.`,
          }
        : {
            label: "Outside your confirmed direction",
            detail: `You have not confirmed ${family}.`,
          };

  const evidence: Dimension = {
    label:
      requirements.length === 0
        ? "Analysis incomplete"
        : `${grounded} of ${requirements.length} requirements grounded`,
    detail:
      requirements.length === 0
        ? "Role details are not available, so requirements could not be mapped."
        : `${count("supported")} supported by a source, ${count("candidate_confirmed")} confirmed by you, ${count("unverified")} unverified, ${count("insufficient_evidence")} with no evidence yet. Missing evidence is not missing capability.`,
  };

  const environment: Dimension = {
    label: opportunity.unknowns.length > 0 ? "Partly known" : "Known from stated signals",
    detail: `${opportunity.environmentSummary} ${opportunity.unknowns.length} open question${opportunity.unknowns.length === 1 ? "" : "s"} to explore with the employer.`,
  };

  const modeOk = criteria.workModes.includes(opportunity.workMode);
  const practical: Dimension = {
    label: modeOk ? "Compatible with stated constraints" : "Check work mode",
    detail: `${WORK_MODE_LABEL[opportunity.workMode]} in ${opportunity.location}. You stated: ${criteria.workModes.map((mode) => WORK_MODE_LABEL[mode].toLowerCase()).join(" or ")}, ${criteria.location}.`,
  };

  return { requirements, role, evidence, environment, practical };
}
