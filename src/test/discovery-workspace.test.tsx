import { fireEvent, render, screen, within } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { DiscoveryWorkspace, type DiscoveryView } from "@/components/hnt/discovery/workspace";
import { createSampleSource } from "@/lib/discovery-prototype";

function Harness() {
  const [view, setView] = useState<DiscoveryView>("assistant");
  return <DiscoveryWorkspace view={view} onViewChange={setView} source={createSampleSource(0)} />;
}

const click = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));

async function connectBothSources() {
  render(<Harness />);
  click(/Connect GitHub/i);
  click(/Connect LinkedIn/i);
  await screen.findByText("You start from the user's problem, not the technical brief");
}

afterEach(() => vi.unstubAllGlobals());

describe("discovery workspace 5-step guided flow", () => {
  it("walks through all 5 steps with fictional sample data and zero network calls", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    render(<Harness />);

    // Slim progress bar shows all 5 steps with Connect active
    const progressNav = screen.getByRole("navigation", { name: "Guided discovery progress" });
    for (const label of ["Connect", "Discover", "Objective", "Steps", "Introduce"]) {
      expect(within(progressNav).getByText(label)).toBeInTheDocument();
    }
    expect(within(progressNav).getByText("Connect").closest("[aria-current='step']")).toBeTruthy();

    // Step 1 — Connect
    click(/Connect GitHub/i);
    expect(screen.getByText("GitHub connected — 14 repositories read")).toBeInTheDocument();
    click(/Connect LinkedIn/i);
    expect(screen.getByText("LinkedIn connected — profile and 6 roles read")).toBeInTheDocument();

    // Step 2 — Discover
    await screen.findByText(/I've read your work\. Most of it is backend/);
    expect(
      screen.getByText("You start from the user's problem, not the technical brief"),
    ).toBeInTheDocument();
    click("Confirm");
    expect(screen.getByText("Confirmed by you")).toBeInTheDocument();

    // Role preferences: Shipping AI features (without Deep backend work) excludes pure backend
    expect(screen.getByText("What do you want more of in your next role?")).toBeInTheDocument();
    click("Shipping AI features");
    click("Continue");

    expect(
      screen.getByText("Sample search — no real job sites were contacted"),
    ).toBeInTheDocument();
    expect(screen.getByText("Sample pool 6 · In scope 3 · Out of scope 3")).toBeInTheDocument();
    expect(screen.getByText(/You asked for less pure backend/)).toBeInTheDocument();

    // Step 3 — Objective
    expect(
      screen.getByText("Senior AI Product Engineer at a B2B SaaS company — within 6 months"),
    ).toBeInTheDocument();
    click("Confirm objective");

    // Step 4 — Baby Steps
    expect(screen.getByText(/Three small steps close that gap/)).toBeInTheDocument();
    click("Draft it with me");
    expect(screen.getByLabelText("Support-answer assistant case study draft")).toBeInTheDocument();
    click("Use this");
    click("Save plan to My Direction");

    // Step 5 — Introduce
    expect(screen.getByText("Maya Lindqvist")).toBeInTheDocument();
    expect(screen.getByText("Fictional sample person")).toBeInTheDocument();
    click("Approve and send");
    expect(
      screen.getAllByText(
        "Prototype: nothing was sent. In the real product, this sends only after your approval.",
      ).length,
    ).toBeGreaterThan(0);

    // Closing message + Open My Direction
    expect(
      screen.getByText(
        /You're set\. Your objective, three steps and your intro are saved in My Direction/,
      ),
    ).toBeInTheDocument();
    click("Open My Direction");
    expect(
      screen.getByRole("heading", { name: "Your objective, steps and criteria" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Senior AI Product Engineer at a B2B SaaS company — within 6 months"),
    ).toBeInTheDocument();
    expect(screen.getByText("Maya Lindqvist")).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("supports Correct and Reject on the Step 2 hypothesis and collapsed exclusion reasons", async () => {
    await connectBothSources();

    click("Correct");
    const input = screen.getByLabelText("How would you describe it?");
    fireEvent.change(input, { target: { value: "I interview users before designing APIs" } });
    click("Save my wording");
    expect(screen.getByText("I interview users before designing APIs")).toBeInTheDocument();

    // Pick Deep backend work too so Senior Backend Engineer stays in scope (4 in scope / 2 out of scope)
    click("Shipping AI features");
    click("Deep backend work");
    click("Continue");

    expect(screen.getByText("Sample pool 6 · In scope 4 · Out of scope 2")).toBeInTheDocument();
    expect(
      screen.queryByText(/level above what your evidence shows today/),
    ).not.toBeInTheDocument();
    click("Why 2 were excluded");
    expect(screen.getByText(/level above what your evidence shows today/)).toBeInTheDocument();
    expect(screen.getByText(/no product or user contact/)).toBeInTheDocument();
  });

  it("lets the user edit the Objective title and timeframe", async () => {
    await connectBothSources();
    click("Reject");
    expect(screen.getByText("Rejected — I won't use this")).toBeInTheDocument();

    click("Talking to users");
    click("Continue");

    click("Change it");
    fireEvent.change(screen.getByLabelText("Objective title"), {
      target: { value: "Founding AI Engineer at a fintech startup" },
    });
    fireEvent.change(screen.getByLabelText("Timeframe"), {
      target: { value: "12" },
    });
    click("Save and confirm objective");

    expect(
      screen.getByText("Founding AI Engineer at a fintech startup — within 12 months"),
    ).toBeInTheDocument();
  });

  it("maps requirements to evidence in Opportunity X-Ray and reacts to a rejected hypothesis", async () => {
    await connectBothSources();
    click("Reject");
    click("Talking to users");
    click("Continue");

    click("Review opportunities and open an X-Ray");
    click("Open X-Ray for Senior AI Product Engineer");

    const requirement = screen
      .getByText("Work directly with users to shape what gets built")
      .closest("li")!;
    expect(within(requirement).getByText("No evidence yet")).toBeInTheDocument();
    for (const title of [
      "Role alignment",
      "Evidence alignment",
      "Work-environment alignment",
      "Practical compatibility",
    ]) {
      expect(screen.getByText(title)).toBeInTheDocument();
    }
  });
});
