import type { Student } from "@/lib/types";

export const ASSESSMENT_WEIGHTS = {
  accountability: 10,
  test: 30,
  exam: 60,
} as const;

export const PASS_MARK = 60;

export function getAssessmentTotal(student: Pick<Student, "accountabilityScore" | "testScore" | "examScore">) {
  return roundScore(
    (student.accountabilityScore ?? 0) + (student.testScore ?? 0) + (student.examScore ?? 0),
  );
}

export function isEligibleToGraduate(student: Pick<Student, "accountabilityScore" | "testScore" | "examScore">) {
  return getAssessmentTotal(student) >= PASS_MARK;
}

export function roundScore(value: number) {
  return Math.round(value * 100) / 100;
}

export function clampScore(value: number, max: number) {
  if (Number.isNaN(value)) {
    return 0;
  }

  return Math.min(max, Math.max(0, roundScore(value)));
}
