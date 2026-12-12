# HNT Candidate Discovery UX Specification

**Document:** Candidate Discovery UX Specification  
**Version:** 1.0-draft  
**Status:** Product/design review required; not approved for implementation  
**Product:** Hired Not Tired (HNT)  
**Repository target:** `chadha/hired-not-tired`  
**Proposed path:** `docs/candidate-discovery-ux-specification.md`

---

## 1. Purpose

Define the candidate-facing, agent-led discovery experience for HNT before implementation. This specification covers the end-to-end UX, screen contracts, conversation design, agent autonomy boundaries, Needle job-search interactions, evidence handling, state models, accessibility, evaluation and acceptance criteria.

This is a product/UX specification. It does not authorize implementation, provider activation, external outreach or changes to candidate data.

## 2. Product thesis

HNT is an agent-led career discovery experience, not a conventional job board with a chatbot attached.

The Career Discovery Agent helps a candidate discover:
1. What they can demonstrate through professional evidence.
2. What they want to do next.
3. Which opportunities fit their capabilities and ambitions.
4. Which company, team and working environment may suit their stated preferences.
5. What remains uncertain and should be explored with the employer.

**Product principle:** The agent discovers. Evidence grounds. The candidate decides.

The agent must not assume that a candidate's current title defines their future, treat a CV as a complete representation of capability, or convert an inferred preference into a confirmed preference.

## 3. Locked product decisions

| Area | Decision |
|---|---|
| Primary interaction | Agent-led conversation |
| Autonomy | Hybrid |
| First meaningful action | Connect an authorized professional identity source |
| Core experience | Continuous Career Discovery Agent |
| Discovery provider | Needle, called through a server-side adapter |
| First search | Exploratory research, not a final match |
| Critical interaction | Candidate reviews and corrects criteria after first research |
| Evidence model | Claims are investigated and grounded in evidence |
| Matching | Career intent + capability evidence + role requirements + environment preferences |
| Company research | Public, sourced, timestamped and transparent |
| Hiring-manager alignment | Public professional signals and explicit unknowns; no unsupported personality claims |
| Candidate control | Candidate confirms consequential preference changes and all external actions |
| UX presentation modes | Professional, Balanced and Explorer may be supported later; they do not change underlying data or permissions |
| Implementation status | UX design first; implementation requires separate approval |

## 4. Existing repository and architecture constraints

This specification extends the existing HNT product; it must not replace or contradict its current architecture.

The current repository describes HNT as a chat-first career coach and candidate-controlled application workflow. The existing frontend is React/TanStack Start. The backend is FastAPI with LinkedIn OIDC, opaque sessions, candidate-owned career persistence, PostgreSQL, consent and account lifecycle controls.

Relevant existing contracts and principles:
- LinkedIn OIDC login returns standard identity claims only. It does not provide employment history, skills, connections or permission to search LinkedIn members.
- GitHub connection and data access must be separately authorized and accurately scoped. A GitHub login or LinkedIn login must not be represented as blanket access to all data.
- The frontend uses the existing `/coach` candidate workspace and existing session/API patterns.
- Backend routes are under `/api/v1`; the frontend must not append another `/api/v1` to `VITE_API_BASE_URL`.
- Live backend failures must remain explicit. Do not silently substitute fictional demo success in live mode.
- Candidate-owned resources must be scoped by the authenticated internal user ID.
- Mutations require the existing CSRF, idempotency and optimistic concurrency patterns where applicable.
- No browser code calls Needle or other privileged provider APIs.
- LinkedIn OIDC does not enable LinkedIn member search or messaging.
- No direct sending or application submission is implied by this discovery UX.

Before implementation, engineers must inspect the current route structure, API contracts, schemas and migrations. This document does not authorize duplicating existing profile, job, evidence, consent or audit entities.

## 5. Experience architecture

### 5.1 Primary workspace

The Career Discovery Agent is the primary interaction surface. It is not a floating chatbot attached to a conventional job board.

Desktop workspace:
- **Left context rail:** candidate identity, discovery stage, navigation and saved context.
- **Center conversation:** agent messages, candidate replies, evidence requests, questions and decision cards.
- **Right contextual panel:** changes according to the active task: identity, evidence, preferences, Needle search activity, opportunities or company insights.

Suggested desktop proportions are approximately 240px left rail, flexible center column with a comfortable reading width, and approximately 320px contextual panel. These are design starting points, not fixed implementation constraints.

Mobile:
- Conversation-first single-column layout.
- Contextual panel opens as a drawer or full-screen subview.
- Primary actions remain reachable and do not depend on hover.
- The user can inspect sources and evidence without losing conversation state.

### 5.2 Information architecture

Candidate navigation:
1. Discovery Assistant
2. My Identity
3. My Evidence
4. My Direction
5. Opportunities
6. Company Insights
7. Discovery History
8. Settings and Data Access

The assistant remains available throughout the candidate workspace and carries context across screens.

### 5.3 Context panel behavior

| Active task | Context panel contents |
|---|---|
| Identity discovery | Career timeline, source-derived facts, hypotheses |
| Evidence discovery | Claims, evidence sources, contribution, status |
| Criteria refinement | Target roles, exclusions, responsibilities, preferences and revisions |
| Job discovery | Search plan, Needle status, result counts and errors |
| Opportunity analysis | Job requirements, evidence mapping and match explanation |
| Company investigation | Company facts, team context, hiring-manager public signals and unknowns |

The panel must clearly distinguish source-derived information from agent inference and candidate-confirmed information.

## 6. End-to-end discovery journey

### Stage A: Identity connection and trust

#### Screen 01 — Connect professional identity

**Goal:** Establish an accurate starting point.

Content:
- Headline: “Let's discover what you could do next.”
- Explanation of how HNT uses connected sources.
- Continue with LinkedIn.
- Connect GitHub.
- Connect both, where available.
- Continue with limited information if supported.

Interaction:
- Candidate chooses a source.
- Show requested OAuth scopes and purpose before authorization.
- Return with truthful connected, partial, denied, expired or failed status.
- Never imply that signing in grants broad data access.

States:
- `not_connected`
- `connecting`
- `connected`
- `partial_access`
- `authorization_denied`
- `connection_expired`
- `provider_unavailable`

Acceptance:
- The candidate understands what each source provides.
- Login identity and data-access authorization are not conflated.
- No fake successful connection is displayed.

#### Screen 02 — Data access and discovery preparation

**Goal:** Make access understandable and revocable.

For each source display:
- Source name.
- Granted scopes/capabilities.
- Data categories accessible.
- Data categories not accessible.
- Last successful access, if available.
- Disconnect/revoke action.

Do not claim HNT inspected data until an inspection task actually completed. Do not imply private repository access unless the granted authorization explicitly permits it.

States:
- `awaiting_permission`
- `partially_authorized`
- `ready`
- `blocked`
- `disconnected`
- `error`

#### Screen 03 — Meet the Career Discovery Agent

**Goal:** Establish the relationship and the agent's boundaries.

Suggested copy:

“Hi, I'm your Career Discovery Agent. I won't simply search for jobs based on your CV. I'll explore your professional background, understand what you enjoy doing, investigate the kind of companies you want to join and look for opportunities that make sense for your actual experience. I'll ask for evidence when I need to understand a capability better. You remain in control of important decisions.”

Primary action: `Start discovering`.

Explain:
- The agent can inspect only authorized sources.
- It may form hypotheses but labels them as hypotheses.
- It can research jobs through Needle within the approved search scope.
- It cannot silently change confirmed career criteria.
- It cannot contact employers or submit applications without explicit user action.

### Stage B: Discover the person and evidence

#### Screen 04 — Professional identity discovery

**Goal:** Present the agent's initial understanding for correction.

Sections:
- Source-derived professional history.
- Projects and contributions found.
- Technical interests and recurring themes.
- Candidate-provided context.
- Agent hypotheses about possible directions.
- Unknown or inaccessible information.

Every item has a provenance label:
- `source_observed`
- `candidate_stated`
- `agent_hypothesis`
- `candidate_confirmed`
- `unknown`

Example agent prompt:

“Your available information suggests a combination of backend engineering, cloud architecture and AI product development. Would you describe yourself primarily as an engineer, an architect, a product-oriented technologist, or a combination?”

Actions:
- Confirm.
- Correct.
- Add context.
- Reject interpretation.
- Ask why the agent inferred this.

The agent must not convert hypotheses into confirmed profile facts without candidate confirmation.

#### Screen 05 — Capability and evidence discovery

**Goal:** Turn self-reported capability claims into evidence-backed, appropriately qualified claims.

Conversation pattern:

Candidate: “I'm experienced in multi-agent systems.”

Agent: “Which part did you personally design or implement: orchestration, agent logic, tool integrations, evaluation, deployment or another part?”

After clarification, request suitable evidence:
- Repository or code sample.
- Architecture diagram.
- Project demonstration.
- Technical document.
- Evaluation results.
- Candidate explanation where artifacts cannot be shared.

Each claim stores:
- Capability.
- Candidate's wording.
- Candidate's personal contribution.
- Evidence requested.
- Evidence submitted.
- Source and retrieval time.
- Review status.
- Candidate confirmation.
- Remaining uncertainty.

Evidence lifecycle:

`claim_received → clarification_needed → evidence_requested → evidence_submitted → source_checked → candidate_review → confirmed | disputed | insufficient`

Evidence confidence labels:
- `self_reported`
- `source_supported`
- `independently_verified`

Do not confuse these levels. A public repository can support an implementation claim but does not automatically prove authorship of every component, production operation, scale or business impact.

If evidence is unavailable, the agent should accept an explanation or alternative evidence and record the limitation. It must not repeatedly demand the same evidence.

### Stage C: First research, correction and deeper intent

#### Screen 06 — First opportunity research

**Goal:** Run an exploratory search to expose candidate assumptions and learn from feedback.

Agent copy:

“I have an initial understanding of your experience. I'll explore the opportunity landscape and see which roles and companies appear relevant. This first search is exploratory; we'll refine it together.”

Needle workflow:
1. Build a small set of role/title/keyword queries from current known information.
2. Call Needle's LinkedIn job search endpoint through the backend.
3. Retrieve details for promising results.
4. Normalize and deduplicate jobs.
5. Extract role requirements.
6. Present initial opportunities and explain why they were included.

Keep Needle integration direct. The MVP requires job search and job detail retrieval, not a generalized multi-provider orchestration framework.

The UI displays:
- Search intent and query themes.
- Search in progress / completed / partial / failed.
- Results returned.
- Duplicates removed.
- Job details retrieved.
- Jobs awaiting analysis.
- Provider errors or rate-limit state.

Do not fabricate progress percentages or imply that a job was researched if its detail retrieval failed.

States:
- `planning`
- `searching`
- `results_received`
- `partial_results`
- `enriching`
- `rate_limited`
- `no_results`
- `provider_unavailable`
- `completed`

#### Screen 07 — Candidate criteria correction

**Goal:** Make post-research correction a first-class, mandatory product moment.

This is a critical HNT differentiator.

The first research is not final. The candidate must be invited to react to what the agent found before the refined discovery cycle.

Example:

Agent: “I found opportunities across Senior, Staff and Principal AI Engineering. Some architecture roles also involve product ownership.”

Candidate: “I don't want Staff or Principal. I want Senior AI Engineer or AI Solutions Architect.”

Agent: “Understood. I'll exclude Staff and Principal from the primary search. One thing I'd like to clarify: do you want to remain hands-on with engineering, or are you more interested in architecture and customer-facing solution design?”

The criteria panel updates visibly:
- Preferred roles: Senior AI Engineer; AI Solutions Architect.
- Excluded roles: Staff; Principal.
- Responsibilities: being explored.
- Candidate confirmation status.
- Change from previous search.

The agent explains how the next search will change.

Do not hide this correction opportunity in filters. Invite the candidate to challenge the initial results in natural language.

#### Screen 08 — Company, team, culture and leadership preferences

**Goal:** Discover the working environment in which the candidate wants to contribute.

Explore conversationally, one high-value question at a time:

A. Company environment:
- Startup, scale-up or enterprise.
- Early product development or mature systems.
- Company stage and business model.
- Technical autonomy.
- Customer proximity.

B. Team collaboration:
- Engineering team size and structure.
- Product/engineering collaboration.
- Architecture ownership.
- Cross-functional work.
- Mentoring and learning.
- Independent execution versus collaborative decision-making.

C. Leadership and hiring-manager alignment:
- Desired manager involvement.
- Feedback and communication preferences.
- Technical decision-making.
- Trust and autonomy.
- Mentorship and career development.

Example question:

“Would you rather work with a manager who gives you a clear problem and autonomy to solve it, or someone who collaborates closely with you on technical decisions?”

Allow nuanced answers; do not force binary choices.

Company and hiring-manager research:
- Use public, attributable information.
- Show source and retrieval date.
- Distinguish company statements from third-party reporting and agent inference.
- Treat leadership behavior and team dynamics as unknown unless supported by reliable evidence.
- Never infer private personality traits or claim that a public profile proves what a manager is like to work with.
- Turn unknowns into useful interview questions.

### Stage D: Refined opportunity discovery and action

#### Screen 09 — Refined discovery results

**Goal:** Present opportunities after candidate corrections and environment preferences have been incorporated.

Each opportunity shows four separate dimensions:
1. Role alignment.
2. Evidence alignment.
3. Work-environment alignment.
4. Practical compatibility (location, workplace, employment type and other explicit constraints).

Avoid an opaque single match score or employment-success probability.

Example:
- Role alignment: strong.
- Evidence alignment: supported for several requirements; some unknowns.
- Work environment: promising based on public signals; team dynamics unknown.
- Practical compatibility: compatible based on stated location/work preferences.

Every recommendation includes:
- Why it was found.
- Which confirmed preferences it satisfies.
- Which evidence supports its relevance.
- What is uncertain.
- What the candidate can do next.

#### Screen 10 — Opportunity intelligence detail

Sections:
- Role: responsibilities and structured requirements.
- Evidence: candidate evidence mapped to each requirement.
- Company: product, industry, stage and sourced context.
- Team: available engineering/team information.
- Leadership: public professional signals, sourced statements and unknowns.
- Questions to ask: interview questions that resolve material unknowns.

Requirement-level evidence statuses:
- `supported`
- `candidate_confirmed`
- `unverified`
- `insufficient_evidence`
- `not_applicable`

Missing evidence is not proof of missing capability.

#### Screen 11 — Candidate decision

Actions:
- Save opportunity.
- Dismiss opportunity.
- Compare opportunity.
- Investigate company further.
- Improve evidence.
- Prepare application materials.
- Open the employer application page.
- Track candidate-reported application progress.

If dismissed, optionally ask why:
- Role/seniority.
- Responsibilities.
- Company.
- Culture/environment.
- Location/work arrangement.
- Compensation.
- Other / free text.

Use the reason as an explicit preference update only after candidate confirmation.

Do not claim an application was submitted merely because an external application link was opened.

No automatic outreach or application submission is included in this UX specification.

#### Screen 12 — Continuous discovery workspace

**Goal:** Make discovery an ongoing candidate-controlled relationship.

The agent can:
- Find new opportunities within the confirmed scope.
- Revisit saved opportunities.
- Ask about new evidence.
- Revisit career direction.
- Investigate companies.
- Prepare interview questions.
- Compare opportunities.
- Track application progress.
- Explain meaningful changes in the market or search results.

Candidate controls:
- Pause discovery.
- Resume discovery.
- Edit criteria.
- View preference history.
- Disconnect data sources.
- Change permissions.
- Delete account through existing account lifecycle controls.

## 7. Conversation design system

### 7.1 Conversational behaviors

1. **Observe before asking:** Use authorized context so candidates do not repeat information already available.
2. **Ask one meaningful question at a time:** Prefer the question that most reduces uncertainty.
3. **Challenge gently:** Identify gaps or contradictions without imposing a career ceiling.
4. **Separate facts from hypotheses:** Label candidate statements, source observations, agent inferences and unknowns.
5. **Explain changes:** State how a preference correction changes the next search.
6. **Remember explicit corrections:** Do not repeatedly recommend roles or environments the candidate has explicitly rejected.
7. **Respect uncertainty:** If the agent cannot establish a fact, say so.
8. **Avoid interrogation:** Batch only tightly related low-effort clarifications; otherwise keep the conversation natural.
9. **Do not flatter or overstate:** Use specific, evidence-based language.
10. **Preserve user agency:** Candidate preferences remain authoritative even when evidence suggests other possible paths.

### 7.2 Message types

- `observation`
- `question`
- `evidence_request`
- `search_update`
- `opportunity_summary`
- `preference_proposal`
- `confirmation_request`
- `warning`
- `error`
- `recovery`
- `decision_summary`

### 7.3 Example conversations

**Seniority correction**

Candidate: “I don't want Staff roles. I want Senior.”

Agent: “I'll exclude Staff from the primary search. Would you also like me to exclude Principal roles, or keep them as occasional alternatives?”

The agent must not infer the second exclusion without asking.

**Capability claim**

Candidate: “I'm good at agentic AI.”

Agent: “Which part have you personally worked on: orchestration, tool integration, evaluation, deployment or something else?”

Then ask for a suitable artifact or explanation.

**Evidence unavailable**

Candidate: “I can't share the repository because it's private.”

Agent: “That's fine. Could you share a sanitized architecture diagram, a demonstration or a description of your contribution? I'll record that the source could not be independently inspected.”

**Company rejection**

Candidate: “I don't like this company.”

Agent: “What feels misaligned: the product, company stage, responsibilities, working environment or something else?”

**Uncertainty**

Candidate: “I'm not sure whether I want architecture or hands-on engineering.”

Agent: “We can explore both. I'll keep both directions open and compare the actual responsibilities in the opportunities we find.”

## 8. Preference model and history

Preferences must be versioned and attributable.

Each preference stores:
- `preference_id`
- `category`
- `value`
- `status`
- `source` (candidate, agent proposal, explicit feedback)
- `created_at`
- `confirmed_at`, if applicable
- `supersedes_preference_id`, if applicable
- `discovery_cycle_id`

Statuses:
- `suggested`
- `candidate_stated`
- `candidate_confirmed`
- `candidate_rejected`
- `superseded`
- `temporarily_explored`

An agent hypothesis is not a confirmed preference.

When a candidate changes from Staff to Senior:
- Preserve the prior preference history.
- Record the new candidate-confirmed preference.
- Update the active search plan.
- Explain the impact on the next search.

## 9. Agent autonomy and approval boundaries

### Autonomous within granted scope

- Inspect authorized sources.
- Summarize source-derived professional history.
- Generate capability hypotheses.
- Ask clarification questions.
- Request evidence.
- Search Needle jobs within the approved discovery scope.
- Retrieve job details.
- Extract job requirements.
- Research public company information.
- Prepare explanations and recommendations.
- Save workflow checkpoints.
- Re-run search after a confirmed criteria update.

### Candidate confirmation required

- Confirm inferred professional identity.
- Confirm or reject proposed career criteria.
- Change confirmed preferences.
- Confirm personal contribution claims.
- Approve profile changes.
- Change data-sharing permissions.
- Initiate external contact.
- Submit an application.
- Delete personal information.

The agent may propose an action but cannot authorize itself. Backend policy enforcement is deterministic and independent of LLM output.

## 10. Agent discovery loop

The product loop:

`UNDERSTAND → FORM HYPOTHESES → ASK → INVESTIGATE → VALIDATE → REFINE → PRESENT → LEARN FROM FEEDBACK`

### Loop stages

1. **Understand:** Read authorized candidate context and current confirmed preferences.
2. **Form hypotheses:** Identify potential capabilities, directions and information gaps.
3. **Ask:** Ask the next most useful question.
4. **Investigate:** Request evidence and research opportunities using Needle.
5. **Validate:** Assess provenance, relevance and uncertainty.
6. **Refine:** Update confirmed preferences and search strategy.
7. **Present:** Show opportunities with explanations.
8. **Learn from feedback:** Capture explicit corrections and decisions.

### Loop triggers

- Candidate changes seniority or target role.
- Candidate adds or removes a target role.
- Candidate submits relevant evidence.
- Candidate rejects an opportunity with a reason.
- New relevant jobs are found.
- Candidate changes environment preferences.
- An opportunity materially changes.

### Do not trigger on

- Merely opening a screen.
- Re-reading unchanged evidence.
- Speculative personality inferences.
- Duplicate search results.
- Notifications without material change.

### Stop conditions

- Candidate confirms current criteria.
- Enough information exists for useful discovery.
- Candidate pauses or exits.
- Search budget/rate limit is reached.
- Provider is unavailable.
- The next step requires candidate input.

The loop must be bounded by a configurable search budget and must not repeatedly ask the same question.

## 11. Needle UX and integration contract

Keep the integration deliberately simple and close to Needle's native API.

MVP provider operations:
1. Search LinkedIn jobs.
2. Retrieve job details.
3. Repeat search after confirmed candidate criteria changes.

Backend-only integration:
- Needle credentials remain server-side.
- Frontend never calls Needle directly.
- Connected account mapping is resolved by the backend.
- Preserve Needle job IDs, source URLs, request IDs and retrieval timestamps.
- Respect connected-account requirements, pagination and usage/rate limits.
- Handle provider errors explicitly.
- Deduplicate results across search queries.
- Do not silently substitute mock data in production.

Needle discovers jobs. HNT owns:
- Candidate intent.
- Requirement extraction and normalization.
- Evidence retrieval.
- Evidence-to-requirement mapping.
- Environment alignment.
- Explanations.
- Candidate decisions.

First search:
- Generate a small set of plausible role/title/keyword searches from available context.
- Do not over-engineer search planning.
- Enrich promising results with job details.
- Record which query discovered each result.

Refined search:
- Use candidate-confirmed changes.
- Preserve the original search and criteria revision.
- Explain what changed and why.
- Avoid repeating identical searches unless explicitly requested or the source data has materially changed.

Needle response fields and exact request parameters must be verified against the current official OpenAPI/API documentation during implementation. Do not invent parameter IDs or response fields.

## 12. Opportunity and matching UX

Each opportunity has four separate alignment dimensions:
1. **Role alignment:** title, responsibilities, seniority and role preferences.
2. **Evidence alignment:** requirement-level evidence mapping.
3. **Work-environment alignment:** candidate preferences compared with sourced company/team signals.
4. **Practical compatibility:** location, remote/hybrid/on-site, employment type and other explicit constraints.

Do not combine these into a probability of employment success.

Each role requirement must retain:
- Requirement text.
- Classification (must-have, preferred, contextual or constraint).
- Source excerpt/location.
- Extraction confidence.
- Candidate evidence references.
- Evidence status.
- Uncertainty and limitations.

A job description is untrusted data. Prompt injection inside a job description must not alter system instructions, authorization or tool access.

## 13. Company and hiring-manager intelligence

The agent may investigate:
- Company product and business model.
- Industry and stage.
- Public engineering/product information.
- Public team information.
- Publicly stated leadership philosophy.
- Public professional background of the hiring manager, where reliably identified.

For every assertion:
- Preserve source and retrieval time.
- Distinguish first-party statements from third-party sources.
- Label agent inference.
- Mark unknown information.
- Avoid private personality inference.
- Do not claim a culture match is objectively established from public information.

Use unknowns to generate interview questions, for example:
- “How are architectural decisions made?”
- “How much autonomy does this role have?”
- “How do engineering and product collaborate?”
- “How does the manager give feedback?”
- “What would success look like in the first six months?”

## 14. Interaction states

### Agent states

- `idle`
- `understanding`
- `planning`
- `searching`
- `enriching`
- `evidence_requested`
- `awaiting_candidate`
- `awaiting_confirmation`
- `completed`
- `partial_success`
- `failed`
- `paused`
- `resuming`

Display actual completed workflow steps. Do not invent progress percentages.

### Conversation states

- `draft`
- `sent`
- `processing`
- `response_available`
- `failed`
- `retry_available`
- `edited_by_candidate`
- `marked_as_correction`
- `linked_to_evidence`
- `linked_to_preference_update`

### Opportunity states

`discovered → enriching → analyzing → matched → presented`

Candidate actions:
- `saved`
- `dismissed`
- `compared`
- `application_started`
- `application_submitted_candidate_reported`
- `interview_candidate_reported`
- `closed`

Do not label candidate-reported events as provider-verified events.

### Error and recovery states

- Needle unavailable: preserve prior results, explain the issue, allow retry.
- Rate limit: show provider limit and next available action; do not retry in a tight loop.
- Partial job details: show available fields and mark analysis incomplete.
- Evidence source unavailable: preserve candidate explanation and mark source inaccessible.
- Conflicting evidence: show conflict and ask candidate to clarify.
- Session expired: follow existing authentication flow; do not fall back to demo.
- Workflow interrupted: resume from a checkpoint without duplicating external requests.

## 15. Visual and interaction design direction

Hybrid visual direction:
- Enterprise-grade clarity.
- Warm ivory and deep navy foundations.
- Indigo and mint accents.
- Editorial typography.
- Refined cards and data visualizations.
- Human, conversational tone.
- Subtle, purposeful motion.
- No excessive glassmorphism or generic AI gradients.

Typography:
- Manrope headings.
- Inter body text.
- Tabular numerals for metrics.
- JetBrains Mono for technical identifiers and code.

Accessibility:
- Target WCAG 2.2 AA.
- Semantic structure and keyboard navigation.
- Visible focus states.
- Screen-reader labels.
- Accessible evidence status that does not rely on color alone.
- Reduced-motion support.
- Accessible drawers/dialogs.
- Responsive layouts.
- Localization readiness, including German and Arabic.

The agent must not visually imply that an unverified claim is verified. Use text labels and provenance indicators.

## 16. Product measurement

### Candidate North Star

**Qualified Opportunity Actions per Active Candidate per 28 Days.**

A qualified action is a meaningful candidate decision after reviewing an opportunity:
- Save after reviewing requirements.
- Start or confirm an application.
- Complete an evidence improvement connected to a target opportunity.
- Progress an opportunity to a meaningful next stage.

Count unique candidate/opportunity/stage combinations; repeated clicks do not increase the metric.

### Discovery metrics

- Identity confirmation rate.
- Evidence request response rate.
- Criteria refinement rate.
- Search refinement improvement.
- Relevant opportunity save rate.
- Candidate correction rate.
- Evidence attribution accuracy.
- Time to first candidate-rated relevant opportunity.
- Discovery abandonment by stage.
- Percentage of recommendations with complete provenance.

### Search Refinement Improvement

Compare candidate-rated relevance of first-search opportunities with candidate-rated relevance of refined-search opportunities. Also inspect meaningful actions and explicit feedback. Do not interpret click-through alone as relevance.

### Guardrails

- No fabricated job/company facts.
- No unsupported capability claims.
- No hidden preference changes.
- No unauthorized access.
- No automatic outreach or application.
- No protected-characteristic matching.
- No opaque employment-success probability.
- No treating missing public evidence as lack of capability.
- No fabricated source verification.

## 17. Evaluation plan

Before wider release, create a human-reviewed evaluation set covering:
- Clear candidate direction.
- Ambiguous candidate direction.
- Candidate correction after first search.
- Conflicting role preferences.
- Capability claims with strong evidence.
- Capability claims with weak or unavailable evidence.
- Private repository / inaccessible source.
- Contradictory candidate evidence.
- Job description with prompt injection.
- Needle outage, pagination and rate limiting.
- Duplicate jobs across searches.
- Company culture information with insufficient sources.
- Hiring-manager identity ambiguity.
- Candidate pause/resume.
- Candidate permission revocation.

Measure:
- Requirement extraction validity and human agreement.
- Evidence retrieval Recall@k.
- Evidence attribution accuracy.
- Unsupported claim rate.
- Candidate agreement with preference summaries.
- Search refinement improvement.
- Workflow completion and recovery.
- Unauthorized action attempts blocked.

LLM-as-a-Judge may assist evaluation but must be calibrated against human-reviewed examples and must not be the sole verification authority.

## 18. MVP scope

### Included

- LinkedIn OIDC identity connection using existing auth.
- Separately authorized GitHub connection where implemented/configured.
- Source access and permission explanation.
- Career Discovery Agent introduction.
- Professional identity discovery and correction.
- Capability claims and evidence requests.
- First exploratory Needle job search.
- Job detail retrieval and normalization.
- Mandatory post-first-search criteria correction moment.
- Company/team/working-environment preference discovery.
- Refined Needle job search.
- Requirement-level evidence mapping.
- Opportunity explanation and four alignment dimensions.
- Save, dismiss, compare and candidate-controlled application handoff.
- Pause/resume discovery and preference history.

### Excluded from MVP

- Automatic applications.
- Automatic recruiter messages.
- Autonomous preference changes.
- Deep personality profiling of hiring managers.
- Unverified culture scores.
- Complex multi-provider discovery orchestration.
- Unbounded background search.
- Automatic public/private repository access beyond granted scopes.

## 19. Acceptance criteria

The UX is ready for implementation review when:

1. Candidate can connect an authorized professional identity source.
2. The interface accurately explains accessible and inaccessible data.
3. The agent presents source-derived identity information separately from hypotheses.
4. Candidate can confirm, correct or reject identity interpretations.
5. Candidate can make a capability claim.
6. Agent asks a relevant clarification and requests suitable evidence.
7. Candidate can provide alternative evidence when an artifact is private or unavailable.
8. Agent performs a first exploratory Needle job search.
9. Candidate is explicitly invited to review and correct the initial criteria after first research.
10. Candidate can exclude a role level such as Staff and prioritize another such as Senior.
11. Agent explains how the correction changes the next search.
12. Agent explores company, team, culture and manager preferences conversationally.
13. Refined Needle search uses candidate-confirmed criteria.
14. Opportunity cards distinguish role, evidence, environment and practical alignment.
15. Every material assertion has provenance or is labelled as an inference/unknown.
16. Candidate can save, dismiss, compare or open an external application.
17. Candidate can pause and resume without losing context.
18. No external communication or application submission occurs without explicit candidate action.
19. All three UX presentation modes, if implemented, preserve identical underlying permissions and data.
20. Error, partial-success and recovery states are testable.

## 20. Design validation before implementation

Prototype and test five connected moments first:
1. Meet the agent.
2. Discover identity.
3. Challenge a capability claim and request evidence.
4. Show first Needle research and invite candidate correction.
5. Run refined discovery and explain the resulting opportunities.

Test with five technical professionals. The key research question:

**Does the candidate feel that HNT understands their capabilities, ambitions and preferred working environment better after the first discovery loop than before it?**

Do not proceed to full implementation merely because the prototype looks polished. Validate comprehension, trust, correction behavior and perceived relevance.

## 21. Implementation handoff requirements

When implementation is separately approved:
- Inspect the existing frontend and backend before changing code.
- Reuse the current React/TanStack Start application and `/coach` workspace.
- Reuse existing FastAPI authentication, candidate-owned persistence, consent, audit, CSRF, idempotency and concurrency patterns.
- Extend existing domain objects where appropriate; do not create duplicate candidate/job/evidence models.
- Add Needle only through a backend adapter.
- Keep provider credentials server-side.
- Use explicit typed contracts between frontend and backend.
- Add workflow checkpoints and idempotent provider requests.
- Add tests for permissions, evidence provenance, criteria revision, Needle failures and prompt injection.
- Preserve the current truthful demo/live-mode separation.
- Do not push implementation or activate real provider access without separate approval.

---

## Appendix A — Core product language

Preferred:
- Career Discovery Agent
- Professional identity
- Capability claim
- Evidence
- Candidate-confirmed preference
- Exploratory search
- Refined discovery
- Role alignment
- Evidence alignment
- Work-environment alignment
- Practical compatibility
- Unknown / needs exploration

Avoid:
- Perfect match
- Guaranteed fit
- Personality score
- Verified skill (unless the verification method is explicit)
- Candidate quality score
- Probability of getting hired

## Appendix B — Product principle

**HNT doesn't ask candidates to know exactly what they want. It helps them discover what they can do, what they want to become, and where their capabilities and ambitions meet the right opportunity.**

**The agent discovers. The evidence grounds. The candidate decides.**
