import { describe, expect, it } from "vitest";

import {
  INITIAL_REVISION,
  SAMPLE_DNA,
  SAMPLE_OPPORTUNITIES,
  allCapabilities,
  analyzeOpportunity,
  applyChanges,
  interpretCorrection,
  runDiscovery,
  type CriteriaRevision,
} from "@/lib/discovery-prototype";

const base = INITIAL_REVISION.criteria;
const ids = (text: string) => interpretCorrection(text, base).changes.map((item) => item.id);

describe("candidate correction", () => {
  it("excludes Staff and asks about Principal instead of inferring it", () => {
    const result = interpretCorrection("I don't want Staff roles. I want Senior.", base);
    expect(result.changes.map((item) => item.id)).toEqual([
      "exclude_seniority:staff",
      "prefer_seniority:senior",
    ]);
    expect(result.clarification?.change.id).toBe("exclude_seniority:principal");
  });

  it("does not ask about Principal when the candidate already excluded it", () => {
    const result = interpretCorrection("I don't want Staff or Principal.", base);
    expect(result.changes.map((item) => item.id)).toEqual([
      "exclude_seniority:staff",
      "exclude_seniority:principal",
    ]);
    expect(result.clarification).toBeUndefined();
  });

  it("shifts from conventional backend toward AI product engineering", () => {
    expect(
      ids(
        "I don't want conventional backend roles. I want to work closer to AI product engineering.",
      ),
    ).toEqual(["remove_family:backend", "add_family:ai_product"]);
  });

  it("reports an unrecognised correction and proposes nothing", () => {
    const result = interpretCorrection("Make it better please", base);
    expect(result.recognized).toBe(false);
    expect(result.changes).toEqual([]);
  });

  it("keeps the earlier revision unchanged when changes are applied", () => {
    const snapshot = JSON.stringify(base);
    const next = applyChanges(
      base,
      interpretCorrection("I don't want Staff or backend", base).changes,
    );
    expect(JSON.stringify(base)).toBe(snapshot);
    expect(next.excludedSeniorities).toEqual(["staff"]);
    expect(next.targetFamilies).not.toContain("backend");
  });
});

describe("discovery uses only the given criteria", () => {
  it("returns the exploratory set, then a different set after confirmed changes", () => {
    const first = runDiscovery(SAMPLE_OPPORTUNITIES, base);
    expect(first.includedIds).toEqual([
      "opp-backend",
      "opp-staff-platform",
      "opp-ai-product",
      "opp-applied",
    ]);

    const text =
      "I don't want Staff roles or conventional backend. I want Senior AI product engineering or AI Solutions Architect.";
    const refined = runDiscovery(
      SAMPLE_OPPORTUNITIES,
      applyChanges(base, interpretCorrection(text, base).changes),
    );
    expect(refined.includedIds).toEqual(["opp-ai-product", "opp-applied", "opp-architect"]);
    expect(refined.excluded.find((item) => item.id === "opp-staff-platform")?.reasons).toContain(
      "You excluded Staff roles",
    );
  });
});

describe("Opportunity X-Ray", () => {
  const opportunity = SAMPLE_OPPORTUNITIES.find((item) => item.id === "opp-ai-product")!;
  const status = (reviews: Parameters<typeof analyzeOpportunity>[2], id: string) =>
    analyzeOpportunity(opportunity, SAMPLE_DNA, reviews, INITIAL_REVISION).requirements.find(
      (item) => item.id === id,
    )?.status;

  it("keeps a hypothesis unverified until the candidate confirms it, and drops it when rejected", () => {
    expect(status({}, "r2")).toBe("unverified");
    expect(status({ "cap-product": { status: "confirmed" } }, "r2")).toBe("candidate_confirmed");
    expect(status({ "cap-product": { status: "rejected" } }, "r2")).toBe("insufficient_evidence");
    expect(status({}, "r1")).toBe("supported");
  });

  it("reports four separate dimensions and no combined score", () => {
    const confirmed: CriteriaRevision = {
      ...INITIAL_REVISION,
      version: 2,
      source: "candidate_confirmed",
    };
    const analysis = analyzeOpportunity(opportunity, SAMPLE_DNA, {}, confirmed);
    expect(Object.keys(analysis).sort()).toEqual([
      "environment",
      "evidence",
      "practical",
      "requirements",
      "role",
    ]);
    expect(analysis.evidence.label).toBe("2 of 5 requirements grounded");
    expect(JSON.stringify(analysis)).not.toMatch(/\d+\s?%/);
  });

  it("gives every sample capability a reason, and evidence or a stated gap", () => {
    for (const capability of allCapabilities(SAMPLE_DNA)) {
      expect(capability.reasoning.length).toBeGreaterThan(0);
      expect(capability.evidence.length > 0 || Boolean(capability.evidenceNeeded)).toBe(true);
    }
  });
});