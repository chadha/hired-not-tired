import type { ReactNode } from "react";
import {
  Check,
  CircleDashed,
  CircleHelp,
  FileCheck2,
  FlaskConical,
  Lightbulb,
  MessageSquareQuote,
  UserCheck,
  X,
} from "lucide-react";

import { cn } from "@/lib/utils";
import {
  REQUIREMENT_STATUS_LABEL,
  type Provenance,
  type RequirementStatus,
} from "@/lib/discovery-prototype";

const chip =
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium leading-none whitespace-nowrap";

export type ProposalBadgeStatus = "proposal" | "confirmed" | "confirmed_by_you" | "rejected";

const PROPOSAL_BADGE: Record<
  ProposalBadgeStatus,
  { label: string; className: string; icon: typeof Lightbulb }
> = {
  proposal: {
    label: "Proposal",
    className: "border-dashed border-discovery-iris bg-discovery-panel text-discovery-iris",
    icon: Lightbulb,
  },
  confirmed: {
    label: "Confirmed",
    className: "border-discovery-lime bg-discovery-lime-soft text-discovery-lime-ink",
    icon: Check,
  },
  confirmed_by_you: {
    label: "Confirmed by you",
    className: "border-discovery-lime bg-discovery-lime-soft text-discovery-lime-ink",
    icon: UserCheck,
  },
  rejected: {
    label: "Rejected — I won't use this",
    className: "border-discovery-line bg-discovery-panel text-muted-foreground",
    icon: X,
  },
};

export function ProposalBadge({ status }: { status: ProposalBadgeStatus }) {
  const { label, className, icon: Icon } = PROPOSAL_BADGE[status];
  return (
    <span className={cn(chip, className)}>
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {label}
    </span>
  );
}

const PROVENANCE: Record<Provenance, { label: string; className: string; icon: typeof Lightbulb }> =
  {
    source_observed: {
      label: "Source observed",
      className: "border-discovery-lime bg-discovery-lime-soft text-discovery-lime-ink",
      icon: FileCheck2,
    },
    candidate_stated: {
      label: "You stated",
      className: "border-discovery-iris/30 bg-discovery-iris-soft text-discovery-iris",
      icon: MessageSquareQuote,
    },
    candidate_confirmed: {
      label: "Confirmed by you",
      className: "border-discovery-lime bg-discovery-lime-soft text-discovery-lime-ink",
      icon: UserCheck,
    },
    agent_hypothesis: {
      label: "Proposal",
      className: "border-dashed border-discovery-iris bg-discovery-panel text-discovery-iris",
      icon: Lightbulb,
    },
    unknown: {
      label: "Unknown",
      className: "border-discovery-amber-ink/30 bg-discovery-amber-soft text-discovery-amber-ink",
      icon: CircleHelp,
    },
  };

export function ProvenanceChip({ provenance }: { provenance: Provenance }) {
  const { label, className, icon: Icon } = PROVENANCE[provenance];
  return (
    <span className={cn(chip, className)}>
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {label}
    </span>
  );
}

const STATUS: Record<RequirementStatus, { className: string; icon: typeof Lightbulb }> = {
  supported: {
    className: "border-discovery-lime bg-discovery-lime-soft text-discovery-lime-ink",
    icon: FileCheck2,
  },
  candidate_confirmed: {
    className: "border-discovery-lime bg-discovery-lime-soft text-discovery-lime-ink",
    icon: UserCheck,
  },
  unverified: {
    className: "border-dashed border-discovery-iris bg-discovery-panel text-discovery-iris",
    icon: CircleDashed,
  },
  insufficient_evidence: {
    className: "border-discovery-amber-ink/30 bg-discovery-amber-soft text-discovery-amber-ink",
    icon: CircleHelp,
  },
};

export function RequirementStatusChip({ status }: { status: RequirementStatus }) {
  const { className, icon: Icon } = STATUS[status];
  return (
    <span className={cn(chip, className)}>
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {REQUIREMENT_STATUS_LABEL[status]}
    </span>
  );
}

export function SampleBadge({ children = "Prototype sample data" }: { children?: ReactNode }) {
  return (
    <span
      className={cn(
        chip,
        "border-discovery-amber-ink/40 bg-discovery-amber-soft text-discovery-amber-ink",
      )}
    >
      <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
      {children}
    </span>
  );
}

export function Surface({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div
      className={cn("rounded-2xl border border-discovery-line bg-discovery-panel p-5", className)}
    >
      {children}
    </div>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-center gap-3 text-xs font-semibold tracking-[0.18em] text-discovery-lime uppercase">
      <span className="h-px w-6 shrink-0 bg-discovery-lime" aria-hidden="true" />
      {children}
    </p>
  );
}

export function StateNote({
  tone = "neutral",
  title,
  children,
  action,
}: {
  tone?: "neutral" | "warning";
  title: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div
      role={tone === "warning" ? "alert" : "status"}
      className={cn(
        "rounded-2xl border p-5",
        tone === "warning"
          ? "border-discovery-amber-ink/30 bg-discovery-amber-soft"
          : "border-dashed border-discovery-line bg-discovery-panel",
      )}
    >
      <p className="font-semibold text-foreground">{title}</p>
      <div className="mt-1 text-sm leading-6 text-muted-foreground">{children}</div>
      {action ? <div className="mt-3">{action}</div> : null}
    </div>
  );
}
