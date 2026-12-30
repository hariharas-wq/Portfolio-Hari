/** Shared by the fit-check API route and its form. */
export const JD_MIN = 80;
export const JD_MAX = 6000;

export const STATUSES = ["met", "partial", "missing", "ask"] as const;
export type FitStatus = (typeof STATUSES)[number];
export type FitResult = {
  isJob: boolean;
  role: string;
  summary: string;
  requirements: { need: string; status: FitStatus; evidence: string }[];
};
