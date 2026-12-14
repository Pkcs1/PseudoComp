import { executePseudocode, inspectSource } from "@/lib/engine";
import type { ExecutionTrace, InspectResult, VariableSnapshot } from "@/lib/engine";

export interface JudgeTestCaseInput {
  id: string;
  label?: string;
  input: string;
  expected: string;
  tolerance?: number;
}

export type JudgeVerdictType =
  | "ACCEPTED"
  | "WRONG_ANSWER"
  | "COMPILE_ERROR"
  | "RUNTIME_ERROR"
  | "TIME_LIMIT_EXCEEDED";

export interface CaseJudgeResult {
  caseId: string;
  label: string;
  passed: boolean;
  status: "pass" | "fail" | "error" | "timeout";
  input: string;
  actualOutput: string;
  expectedOutput: string;
  tolerance?: number;
  durationMs: number;
  error?: string;
  errorLine?: number;
  mismatchDetail?: string;
}

export interface JudgeVerdict {
  verdict: JudgeVerdictType;
  passedCases: number;
  totalCases: number;
  totalDurationMs: number;
  kamusValid: boolean;
  zeroUninitialized: boolean;
  compileError?: { message: string; line: number; col: number };
  cases: CaseJudgeResult[];
}

export interface TokenComparisonResult {
  match: boolean;
  mismatchIndex?: number;
  actualToken?: string;
  expectedToken?: string;
  detail?: string;
}

const DEFAULT_TIMEOUT_MS = 5000;
const STRICT_NUMBER_RE = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/;
const STEP_LIMIT_RE = /batas maksimum langkah eksekusi|perulangan tak berujung|perulangan tanpa akhir/i;
const UNINITIALIZED_RE = /belum diisi|UNINITIALIZED/i;

function nowMs(): number {
  return typeof performance !== "undefined" ? performance.now() : Date.now();
}

/**
 * Split program output into whitespace-delimited tokens.
 * Returns an empty array for empty or whitespace-only text.
 */
export function tokenizeOutput(text: string): string[] {
  const trimmed = text.trim();
  if (!trimmed) return [];
  return trimmed.split(/\s+/);
}

/**
 * Compare actual and expected output token-by-token.
 * Performs exact string comparison first; when `tolerance` is provided,
 * differing tokens that are both strict finite numbers pass if `|a - e| <= tolerance`.
 */
export function compareTokens(
  actual: string,
  expected: string,
  tolerance?: number
): TokenComparisonResult {
  const actualTokens = tokenizeOutput(actual);
  const expectedTokens = tokenizeOutput(expected);
  const sharedLen = Math.min(actualTokens.length, expectedTokens.length);
  const hasTolerance = tolerance !== undefined && Number.isFinite(tolerance) && tolerance >= 0;

  for (let i = 0; i < sharedLen; i++) {
    const actualToken = actualTokens[i];
    const expectedToken = expectedTokens[i];

    if (actualToken === expectedToken) continue;

    if (
      hasTolerance &&
      STRICT_NUMBER_RE.test(actualToken) &&
      STRICT_NUMBER_RE.test(expectedToken)
    ) {
      const aNum = Number(actualToken);
      const eNum = Number(expectedToken);
      if (Number.isFinite(aNum) && Number.isFinite(eNum) && Math.abs(aNum - eNum) <= tolerance) {
        continue;
      }
    }

    return {
      match: false,
      mismatchIndex: i,
      actualToken,
      expectedToken,
      detail: hasTolerance
        ? `Token #${i + 1}: aktual "${actualToken}" != ekspektasi "${expectedToken}" (toleransi ±${tolerance})`
        : `Token #${i + 1}: aktual "${actualToken}" != ekspektasi "${expectedToken}"`,
    };
  }

  if (actualTokens.length !== expectedTokens.length) {
    const mismatchIndex = sharedLen;
    return {
      match: false,
      mismatchIndex,
      actualToken: actualTokens[mismatchIndex],
      expectedToken: expectedTokens[mismatchIndex],
      detail: `Jumlah token berbeda: aktual ${actualTokens.length}, ekspektasi ${expectedTokens.length}`,
    };
  }

  return { match: true };
}

interface InternalCaseExecution {
  caseResult: CaseJudgeResult;
  trace: ExecutionTrace | null;
  variables: VariableSnapshot | null;
}

function executeSingleCase(
  code: string,
  testCase: JudgeTestCaseInput,
  timeoutMs: number,
  captureTrace: boolean
): Promise<InternalCaseExecution> {
  const label = testCase.label?.trim() || testCase.id;

  return new Promise((resolve) => {
    let output = "";
    let settled = false;
    let latestTrace: ExecutionTrace | null = null;
    let latestVariables: VariableSnapshot | null = null;
    const startedAt = nowMs();

    let handle: ReturnType<typeof executePseudocode> | null = null;

    const finish = (
      result: Pick<CaseJudgeResult, "passed" | "status"> & {
        durationMs?: number;
        error?: string;
        errorLine?: number;
        mismatchDetail?: string;
      }
    ) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);

      const caseResult: CaseJudgeResult = {
        caseId: testCase.id,
        label,
        passed: result.passed,
        status: result.status,
        input: testCase.input,
        actualOutput: output,
        expectedOutput: testCase.expected,
        ...(testCase.tolerance !== undefined ? { tolerance: testCase.tolerance } : {}),
        durationMs: result.durationMs ?? Math.round(nowMs() - startedAt),
        ...(result.error !== undefined ? { error: result.error } : {}),
        ...(result.errorLine !== undefined ? { errorLine: result.errorLine } : {}),
        ...(result.mismatchDetail !== undefined ? { mismatchDetail: result.mismatchDetail } : {}),
      };

      resolve({
        caseResult,
        trace: latestTrace,
        variables: latestVariables,
      });
    };

    const timer = setTimeout(() => {
      handle?.stop();
      finish({
        passed: false,
        status: "timeout",
        error: `Program tidak selesai dalam ${timeoutMs / 1000} detik (kemungkinan perulangan tanpa akhir).`,
      });
    }, timeoutMs);

    handle = executePseudocode(code, {
      onStdout: (text) => {
        output += text;
      },
      onNeedInput: () => {
        // Send an empty line on a microtask so any queued stdin lines below are fed first;
        // if stdin is genuinely exhausted, the interpreter raises "masukan (input) habis".
        queueMicrotask(() => {
          if (!settled) handle?.sendInput("");
        });
      },
      onError: (err, durationMs) => {
        const isStepLimit = STEP_LIMIT_RE.test(err.message);
        finish({
          passed: false,
          status: isStepLimit ? "timeout" : "error",
          error: err.message,
          errorLine: err.line,
          durationMs,
        });
      },
      onExit: (_code, durationMs, snapshot) => {
        if (snapshot) latestVariables = snapshot;
        const hasExpected = testCase.expected.trim().length > 0;
        if (!hasExpected) {
          finish({ passed: true, status: "pass", durationMs });
          return;
        }
        const comparison = compareTokens(output, testCase.expected, testCase.tolerance);
        finish({
          passed: comparison.match,
          status: comparison.match ? "pass" : "fail",
          mismatchDetail: comparison.match ? undefined : comparison.detail,
          durationMs,
        });
      },
      ...(captureTrace
        ? {
            onTrace: (trace: ExecutionTrace) => {
              latestTrace = trace;
            },
            onVariablesSnapshot: (snapshot: VariableSnapshot) => {
              latestVariables = snapshot;
            },
          }
        : {}),
    });

    if (testCase.input.trim()) {
      for (const line of testCase.input.replace(/\r\n?/g, "\n").split("\n")) {
        if (line.trim()) {
          handle.sendInput(line);
        }
      }
    }
  });
}

/**
 * Inspect and execute a single test case with full step-by-step trace and variable snapshot capture.
 */
export async function runSingleCaseWithTrace(
  code: string,
  testCase: JudgeTestCaseInput,
  timeoutMs: number = DEFAULT_TIMEOUT_MS
): Promise<{
  caseResult: CaseJudgeResult;
  trace: ExecutionTrace | null;
  variables: VariableSnapshot | null;
  kamus: InspectResult["kamus"];
}> {
  const inspected = inspectSource(code);
  const label = testCase.label?.trim() || testCase.id;

  if (inspected.error) {
    return {
      caseResult: {
        caseId: testCase.id,
        label,
        passed: false,
        status: "error",
        input: testCase.input,
        actualOutput: "",
        expectedOutput: testCase.expected,
        ...(testCase.tolerance !== undefined ? { tolerance: testCase.tolerance } : {}),
        durationMs: 0,
        error: inspected.error.message,
        errorLine: inspected.error.line,
      },
      trace: null,
      variables: null,
      kamus: inspected.kamus,
    };
  }

  const execution = await executeSingleCase(code, testCase, timeoutMs, true);
  return {
    caseResult: execution.caseResult,
    trace: execution.trace,
    variables: execution.variables,
    kamus: inspected.kamus,
  };
}

/**
 * Run static Kamus/syntax inspection followed by sequential test-case judging.
 */
export async function judgeSubmission(
  code: string,
  testCases: JudgeTestCaseInput[],
  timeoutMs: number = DEFAULT_TIMEOUT_MS
): Promise<JudgeVerdict> {
  const inspected = inspectSource(code);

  if (inspected.error) {
    return {
      verdict: "COMPILE_ERROR",
      passedCases: 0,
      totalCases: testCases.length,
      totalDurationMs: 0,
      kamusValid: false,
      zeroUninitialized: true,
      compileError: {
        message: inspected.error.message,
        line: inspected.error.line,
        col: inspected.error.col,
      },
      cases: [],
    };
  }

  const cases: CaseJudgeResult[] = [];
  for (const testCase of testCases) {
    const execution = await executeSingleCase(code, testCase, timeoutMs, false);
    cases.push(execution.caseResult);
  }

  const passedCases = cases.filter((c) => c.passed).length;
  const totalDurationMs = cases.reduce((sum, c) => sum + c.durationMs, 0);
  const zeroUninitialized = !cases.some(
    (c) => c.status === "error" && typeof c.error === "string" && UNINITIALIZED_RE.test(c.error)
  );

  let verdict: JudgeVerdictType;
  if (cases.every((c) => c.passed)) {
    verdict = "ACCEPTED";
  } else if (cases.some((c) => c.status === "timeout")) {
    verdict = "TIME_LIMIT_EXCEEDED";
  } else if (cases.some((c) => c.status === "error")) {
    verdict = "RUNTIME_ERROR";
  } else {
    verdict = "WRONG_ANSWER";
  }

  return {
    verdict,
    passedCases,
    totalCases: testCases.length,
    totalDurationMs,
    kamusValid: true,
    zeroUninitialized,
    cases,
  };
}
