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
const TEXT =
  "I don't want Staff roles or conventional backend. I want Senior AI product engineering.";

async function reachFirstSearch() {
  render(<Harness />);
  click("Start discovering");
  fireEvent.click(await screen.findByRole("button", { name: "Run exploratory discovery" }));
  await screen.findByText(/This is the moment to correct me/);
}

afterEach(() => vi.unstubAllGlobals());

describe("discovery workspace prototype", () => {
  it("changes nothing until the candidate answers the question and confirms", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    await reachFirstSearch();

    fireEvent.change(screen.getByLabelText("Correct the agent in your own words"), {
      target: { value: TEXT },
    });
    click("Send correction");

    const confirm = screen.getByRole("button", { name: "Confirm and run refined discovery" });
    expect(confirm).toBeDisabled();
    expect(screen.getAllByText(/Revision 1 · agent's exploratory reading/).length).toBeGreaterThan(
      0,
    );

    click("Keep Principal as an alternative");
    expect(confirm).toBeEnabled();
    fireEvent.click(confirm);

    await screen.findByText(/I searched again using criteria revision 2/);
    expect(screen.getAllByText(/Revision 2 · confirmed by you/).length).toBeGreaterThan(0);
    expect(
      screen.getByText(
        /No longer included: Senior Backend Engineer, Payments Platform; Staff AI Platform Engineer/,
      ),
    ).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("leaves criteria unchanged when a proposal is discarded or not understood", async () => {
    await reachFirstSearch();
    const box = screen.getByLabelText("Correct the agent in your own words");

    fireEvent.change(box, { target: { value: "Make it nicer" } });
    click("Send correction");
    expect(screen.getByText(/I couldn't turn that into a criteria change/)).toBeInTheDocument();

    fireEvent.change(box, { target: { value: "I don't want Staff or Principal." } });
    click("Send correction");
    click("Discard");
    expect(screen.getByText("Discarded. Your criteria are unchanged.")).toBeInTheDocument();
    expect(screen.queryByText(/Revision 2/)).not.toBeInTheDocument();
  });

  it("keeps earlier results after a failed refined search and recovers on retry", async () => {
    await reachFirstSearch();
    fireEvent.change(screen.getAllByLabelText("Next search returns")[0]!, {
      target: { value: "error_once" },
    });
    fireEvent.change(screen.getByLabelText("Correct the agent in your own words"), {
      target: { value: "I don't want Staff or Principal." },
    });
    click("Send correction");
    click("Confirm and run refined discovery");

    expect(await screen.findByText("The search did not complete")).toBeInTheDocument();
    expect(screen.getByText(/Your earlier results are kept/)).toBeInTheDocument();
    click("Try again");
    await screen.findByText(/I searched again using criteria revision 2/);
    expect(screen.queryByText("The search did not complete")).not.toBeInTheDocument();
  });

  it("maps requirements to evidence and reacts to a rejected capability", async () => {
    await reachFirstSearch();
    click("Review opportunities and open an X-Ray");
    click("Open X-Ray for Senior AI Product Engineer");

    const requirement = screen
      .getByText("Work directly with users to shape what gets built")
      .closest("li")!;
    expect(within(requirement).getByText("Unverified")).toBeInTheDocument();
    for (const title of [
      "Role alignment",
      "Evidence alignment",
      "Work-environment alignment",
      "Practical compatibility",
    ]) {
      expect(screen.getByText(title)).toBeInTheDocument();
    }

    fireEvent.click(screen.getAllByRole("button", { name: "Professional DNA" })[0]!);
    click("Reject");
    fireEvent.click(screen.getAllByRole("button", { name: "Opportunity X-Ray" })[0]!);
    const updated = screen
      .getByText("Work directly with users to shape what gets built")
      .closest("li")!;
    expect(within(updated).getByText("No evidence yet")).toBeInTheDocument();
  });
});