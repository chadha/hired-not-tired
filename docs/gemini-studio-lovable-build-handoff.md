# HNT Gemini Studio → Lovable Build Handoff

**Product:** Hired Not Tired (HNT)  
**Brand line:** Where could your career go next?  
**Document version:** 1.0  
**Status:** Ready for AI-assisted design and implementation planning  
**Canonical product specification:** [Candidate Discovery UX Specification](https://github.com/chadha/hired-not-tired/blob/docs/candidate-discovery-ux-spec/docs/candidate-discovery-ux-specification.md)  
**Target Lovable project:** Hirednottired  
**Lovable project ID:** `032a24dc-93d2-4387-ac46-6d696c5b1fa0`

---

## 1. Product and brand decision

Keep **Hired Not Tired** as the master product brand. Use **“Where could your career go next?”** as the central product narrative and discovery prompt. Do not rename the product to Where We Go.

**Brand promise:** HNT helps people discover professional value they may not know how to articulate, then connects that value to evidence-grounded opportunities.

**Product principle:** The agent discovers. The evidence grounds. The candidate decides.

HNT is not a job board with a chatbot attached, a CV generator, or an autonomous application bot.

## 2. The signature WOW experience

The product must make a candidate feel:

> “This product understands my professional value better than I can explain it, and it helps me discover opportunities I would not have found alone.”

Build two signature product experiences. They are the visual and functional center of the product, not decorative dashboard widgets.

### A. Professional DNA

An interactive, evidence-grounded map of a candidate's professional identity.

Show:
- Capabilities and skill clusters.
- Candidate-stated ambitions and preferred directions.
- Projects and experience supporting each capability.
- The candidate's personal contribution.
- Evidence provenance and verification level.
- Gaps, uncertainty and evidence still needed.
- Emerging career directions as hypotheses, never as facts.

Every item must be traceable to a candidate statement or authorized source. Candidate can correct, confirm or reject each interpretation. Do not invent evidence or assign fake confidence scores.

### B. Opportunity X-Ray

An explainable view of an opportunity, mapped requirement by requirement.

Show:
- What the role actually requires.
- Which candidate evidence supports each requirement.
- Which requirements remain unverified or lack evidence.
- Role alignment.
- Evidence alignment.
- Work-environment alignment.
- Practical compatibility.
- Company/team signals with source and retrieval date.
- Unknowns and suggested interview questions.

Do not collapse these dimensions into a single opaque match score or probability of getting hired. Missing evidence is not proof of missing capability.

### C. The Discovery Loop

The agent must search once with an exploratory interpretation, then explicitly invite the candidate to correct the criteria, explain the impact of those corrections, and run a refined search only using confirmed changes.

Example:
- Candidate: “I don't want conventional backend roles. I want to work closer to AI product engineering.”
- Agent: “I'll shift the search toward roles combining AI systems, technical ownership and product impact. Is that the direction you want me to search?”
- Candidate confirms.
- Agent records a versioned preference update, shows what changed, and starts the refined search.

This correction moment is a core differentiator. Do not bury it in filters.

## 3. The 3-minute demo journey

Design and build the following single connected story:

1. **Meet the agent:** “Let's discover what you could do next.”
2. **Discover Professional DNA:** The agent synthesizes authorized professional context, labels facts versus hypotheses, and asks the candidate to validate a meaningful insight.
3. **Reveal a surprising direction:** Show a plausible adjacent capability or career direction, backed by visible evidence. Use clearly labelled sample data only in prototype mode.
4. **Run exploratory discovery:** Search opportunities through the existing backend/Needle integration where available. Show truthful status and source provenance.
5. **Opportunity X-Ray:** Open one opportunity and map role requirements to candidate evidence, with explicit unknowns.
6. **Candidate correction:** Candidate changes a role or responsibility preference in natural language.
7. **Refined discovery:** Explain the preference revision and show how the new search differs.
8. **Candidate decides:** Save, dismiss, compare, or open the employer's application page. Never submit automatically.

The story must be understandable without a presenter explaining every screen.

## 4. UX direction

Create a premium, human, editorial product rather than a generic AI dashboard.

- Hybrid light/dark visual system.
- Light workspace: warm ivory surfaces, deep navy typography, restrained indigo and mint accents.
- Dark workspace: deep navy/charcoal surfaces with accessible contrast.
- Clear typography hierarchy, generous whitespace and excellent reading comfort.
- Subtle motion only when it communicates state or relationships.
- Distinctive data visualization for Professional DNA.
- Clear provenance chips and evidence states; never rely on color alone.
- Conversation-first interaction with contextual evidence/opportunity panels.
- Desktop: left navigation/context rail, central conversation/workspace, right contextual panel.
- Mobile: conversation-first, contextual details in accessible drawers.
- WCAG 2.2 AA target, keyboard navigation, visible focus, reduced-motion support.

Avoid:
- Generic purple AI gradients everywhere.
- Excessive glassmorphism.
- Fake terminal/agent activity.
- Decorative graphs with no underlying data.
- Fake match percentages.
- Fake green success states.
- Dead buttons and placeholder interactions presented as working features.

## 5. Agent behavior and trust contract

The agent must:
- Ask one high-value question at a time.
- Use authorized context before asking the candidate to repeat information.
- Separate source-observed facts, candidate statements, agent hypotheses, candidate-confirmed preferences and unknowns.
- Explain why it made an inference.
- Ask for personal contribution when evaluating project evidence.
- Accept sanitized or alternative evidence when private artifacts cannot be shared.
- Preserve corrections and preference history.
- Never silently change confirmed criteria.
- Never claim to have inspected a source that it did not inspect.
- Never infer private personality or team culture from a public profile.
- Never contact recruiters or submit applications autonomously.

Every agent/tool action shown in the UI must reflect an actual event. If the backend/provider is unavailable, show an explicit error or partial state. In prototype-only areas, label sample data as sample data.

## 6. Technical constraints: inspect before changing

This handoff extends the existing HNT repository and Lovable project. Do not create a parallel application or replace the current architecture.

Repository: https://github.com/chadha/hired-not-tired  
Canonical UX spec: https://github.com/chadha/hired-not-tired/blob/docs/candidate-discovery-ux-spec/docs/candidate-discovery-ux-specification.md

Existing product architecture documented in the repository:
- Frontend: React / TanStack Start.
- Backend: FastAPI.
- Existing candidate workspace route: `/coach`.
- API base: `/api/v1`; do not append duplicate path prefixes.
- LinkedIn OIDC provides standard identity claims only. It does not grant employment-history access, member search or messaging.
- GitHub data access is separate and scope-bound.
- Candidate data is scoped to the authenticated internal user ID.
- Existing CSRF, idempotency, optimistic concurrency, consent and audit patterns must be preserved.
- Provider credentials stay server-side.
- Frontend must not call Needle directly.
- Live failures must not silently fall back to fictional demo success.
- Reuse existing candidate, profile, job, evidence, consent and audit models where appropriate.

Before coding:
1. Inspect the existing Lovable project structure and current GitHub repository state.
2. Identify existing screens, routes, components, API clients and design tokens.
3. Read the canonical UX specification in full.
4. Map every proposed change to an existing component or a clearly justified new component.
5. Identify which features can use existing backend contracts and which need new contracts.
6. Report conflicts or missing contracts; do not invent APIs.

Needle integration remains a simple server-side adapter for job search and job detail retrieval. Verify current official Needle API documentation before assuming exact request/response fields.

## 7. Build sequence

### Phase 0 — Read and map
- Read this handoff and the canonical UX specification.
- Inspect current Lovable project and repository.
- Produce a concise current-state inventory.
- Identify existing functionality to preserve.
- Produce route/component/API mapping and risks.

### Phase 1 — Design foundation
- Establish brand tokens and responsive layout.
- Build the Career Discovery workspace shell.
- Create reusable conversation, provenance, evidence and opportunity components.
- Establish realistic loading, empty, partial, error and success states.

### Phase 2 — WOW prototype
Build these connected features first:
1. Professional DNA.
2. Opportunity X-Ray.
3. Post-first-search candidate correction and refined discovery.

Use labelled sample data only where live APIs are unavailable. Keep data contracts ready for real integration.

### Phase 3 — Existing backend integration
- Integrate using existing HNT API contracts.
- Preserve authentication and candidate ownership.
- Use Needle only through the backend.
- Add idempotency and recovery for long-running discovery.
- Do not add a new database or duplicate domain model without first proving the existing backend cannot support the feature.

### Phase 4 — Quality and evaluation
Test:
- Candidate correction changes the next search.
- Confirmed preferences cannot be silently changed.
- Every Professional DNA claim has provenance.
- Opportunity requirements map to evidence or explicit unknowns.
- Provider outage and partial results are honest.
- No unauthorized source access or external actions.
- All interactive controls work.
- Responsive behavior and keyboard accessibility.
- No fake success, fabricated citations or misleading scores.

## 8. Acceptance criteria

The build is not complete because it looks polished. It is complete when:

1. A candidate can understand the HNT promise within seconds.
2. Professional DNA reveals capabilities with visible provenance and editable interpretations.
3. Candidate can confirm, correct or reject an insight.
4. Opportunity X-Ray maps individual requirements to candidate evidence.
5. Unknowns remain visible and are not disguised as negative matches.
6. The first search is explicitly exploratory.
7. Candidate is invited to correct the criteria after first search.
8. Refined search uses only candidate-confirmed changes.
9. The UI explains why the results changed.
10. Backend/provider failures remain truthful.
11. No external outreach or application submission occurs without explicit candidate action.
12. The complete demo journey works without dead ends.

## 9. Instructions for Gemini in Google AI Studio

Use this document and the canonical UX specification as the source of truth.

Your role: Principal Product Engineer, AI Product Architect and Design Engineer.

First, read both GitHub documents completely. Do not start by generating code. Return:
1. A concise product interpretation.
2. A list of non-negotiable product and trust constraints.
3. Existing architecture assumptions that must be verified.
4. A screen-by-screen design proposal.
5. Professional DNA and Opportunity X-Ray interaction models.
6. A data/provenance model.
7. A component and route map.
8. An integration plan for the existing HNT backend and Needle.
9. A phased implementation plan.
10. An evaluation checklist.

Then create a polished, interactive prototype of the 3-minute demo journey. Make the Professional DNA and Opportunity X-Ray the two memorable visual signatures. Use clearly labelled sample data where real APIs are not connected. Do not claim to have accessed private repository content or external APIs unless access was actually granted.

Do not change the product name. Keep Hired Not Tired as the brand and “Where could your career go next?” as the narrative.

## 10. Instructions for Lovable

Treat the GitHub documents as the source of truth. Read them before making changes.

Continue the existing **Hirednottired** Lovable project. Do not create a new project.

Start with Phase 0 and report the existing codebase map. Then implement the WOW prototype in the existing project, preserving current working functionality and architecture. Do not rewrite the whole application.

Implement in small, reviewable increments. After each increment:
- Run available checks.
- Inspect the changed screens.
- Verify all visible controls.
- Report files changed and remaining gaps.
- Distinguish working backend integration from labelled prototype data.

Prioritize Professional DNA, Opportunity X-Ray and the post-first-search correction loop. These must feel like one coherent product experience, not three unrelated dashboard widgets.

Do not publish or expose the app publicly as part of this task. Do not change production data, provider credentials, auth scopes or external-action permissions.

---

**Definition of WOW:** The candidate sees a credible, evidence-backed capability they had not articulated before, understands why a real opportunity may fit, corrects the agent's assumptions, and sees the discovery improve. The magic is not an animated chatbot. The magic is better self-understanding plus better decisions.
