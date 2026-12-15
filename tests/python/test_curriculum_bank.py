"""
tests/python/test_curriculum_bank.py
------------------------------------
Regression tests for the PseudoComp v2.0 curriculum generator and bank:
  - Exactly 143 runnable problems and 36 sandbox examples
  - All 11 DAG nodes non-empty and partitioning all 143 problems
  - Every starterCode parses cleanly via compiler.lexer + compiler.parser + compiler.checker
  - All 399 io test-case checks across all 145 reference solutions pass via compiler.cli.run_source
  - Generated TS artifacts stay in sync and free of `any`
"""

from __future__ import annotations

import io
import re
import sys
import unittest
from pathlib import Path

PROJECT_ROOT = Path(__file__).resolve().parent.parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from compiler.checker import check  # noqa: E402
from compiler.cli import run_source  # noqa: E402
from compiler.lexer import normalize_smart_quotes, tokenize  # noqa: E402
from compiler.parser import parse  # noqa: E402
from scripts.build_curriculum import (  # noqa: E402
    ALL_DAG_NODE_IDS,
    OUT_EXAMPLES,
    OUT_EXAMPLES_EN,
    OUT_PROBLEMS,
    OUT_PROBLEMS_EN,
    build_english_problems,
    collect_sandbox_examples,
    collect_sandbox_examples_en,
    parse_curriculum_problems,
)

NUM_RE = re.compile(r"^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$")


def compare_tokens(actual: str, expected: str, tolerance: float | None = None) -> tuple[bool, str]:
    actual_tokens = actual.split()
    expected_tokens = expected.split()
    if len(actual_tokens) != len(expected_tokens):
        return (
            False,
            f"token count mismatch: actual={len(actual_tokens)} ({actual_tokens[:10]}) vs expected={len(expected_tokens)} ({expected_tokens[:10]})",
        )
    for idx, (a_tok, e_tok) in enumerate(zip(actual_tokens, expected_tokens)):
        if a_tok == e_tok:
            continue
        if NUM_RE.match(a_tok) and NUM_RE.match(e_tok):
            a_val = float(a_tok)
            e_val = float(e_tok)
            tol = tolerance if tolerance is not None else 1e-9
            if abs(a_val - e_val) <= tol:
                continue
        return (
            False,
            f"token[{idx}] mismatch: actual={a_tok!r} vs expected={e_tok!r} (tol={tolerance})",
        )
    return True, ""


class TestCurriculumBank(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.problems, cls.all_solution_runs = parse_curriculum_problems()
        cls.problems_en = build_english_problems(cls.problems)
        cls.examples = collect_sandbox_examples()
        cls.examples_en = collect_sandbox_examples_en(cls.examples)

    def test_counts_and_topic_distribution(self) -> None:
        self.assertEqual(len(self.problems), 143)
        self.assertEqual(len(self.examples), 36)

        counts_by_code: dict[str, int] = {}
        for p in self.problems:
            counts_by_code[p["code"]] = counts_by_code.get(p["code"], 0) + 1

        self.assertEqual(
            counts_by_code,
            {
                "ALG": 1,
                "NUM": 26,
                "BOOL": 11,
                "REC": 7,
                "FOR": 20,
                "IF": 35,
                "LOOP": 19,
                "COMP": 15,
                "SEQ": 9,
            },
        )

    def test_dag_partition_complete_and_non_empty(self) -> None:
        counts: dict[str, int] = {node_id: 0 for node_id in ALL_DAG_NODE_IDS}
        for p in self.problems:
            dag_id = p["dagNodeId"]
            self.assertIn(dag_id, counts, f"{p['id']} mapped to unknown DAG node {dag_id}")
            counts[dag_id] += 1

        self.assertEqual(len(counts), 11)
        self.assertEqual(sum(counts.values()), 143)
        for node_id, count in counts.items():
            self.assertGreater(count, 0, f"DAG node {node_id} must not be empty")

    def test_tracks_and_hints_schema(self) -> None:
        inti = [p for p in self.problems if "inti-15" in p["tracks"]]
        essential = [p for p in self.problems if "essential-50" in p["tracks"]]
        uts_uas = [p for p in self.problems if "uts-uas" in p["tracks"]]
        all_track = [p for p in self.problems if "alpro-143" in p["tracks"]]

        self.assertEqual(len(all_track), 143)
        self.assertEqual(len(inti), 15)
        self.assertEqual(len(essential), 50)
        self.assertGreaterEqual(len(uts_uas), 25)
        self.assertLessEqual(len(uts_uas), 35)

        for p in self.problems:
            self.assertEqual([h["tier"] for h in p["hints"]], [1, 2, 3], p["id"])
            self.assertTrue(p["title"], p["id"])
            self.assertTrue(p["descriptionMd"], p["id"])
            self.assertTrue(p["testCases"], p["id"])

    def test_all_starter_codes_parse_cleanly(self) -> None:
        for p in self.problems:
            src = normalize_smart_quotes(p["starterCode"])
            with self.subTest(problem=p["id"]):
                tokens = tokenize(src)
                program = parse(tokens, src)
                check(program, src)
                self.assertTrue(program.name)

    def test_all_399_solution_io_cases_pass(self) -> None:
        total_checks = 0
        failures: list[str] = []

        for pid, solution_code, test_cases in self.all_solution_runs:
            for tc in test_cases:
                total_checks += 1
                stdin_buf = io.StringIO(tc["input"] + ("\n" if tc["input"] else ""))
                stdout_buf = io.StringIO()
                try:
                    run_source(solution_code, stdin=stdin_buf, stdout=stdout_buf)
                except Exception as exc:
                    failures.append(f"{pid} [{tc['id']}] runtime/compile error: {exc}")
                    continue

                ok, detail = compare_tokens(
                    stdout_buf.getvalue(),
                    tc["expected"],
                    tc.get("tolerance"),
                )
                if not ok:
                    failures.append(f"{pid} [{tc['id']}] {detail}")

        self.assertEqual(total_checks, 399, f"Expected 399 io checks, ran {total_checks}")
        self.assertEqual(failures, [], "\n".join(failures[:10]))

    def test_english_problems_and_examples_parity_and_no_indonesian_leaks(self) -> None:
        self.assertEqual(len(self.problems_en), 143)
        self.assertEqual(len(self.examples_en), 36)

        banned_problem_markers = [
            "**Masukan:**",
            "**Keluaran:**",
            "Minggu ",
            "Deklarasikan variabel",
            "Contoh #",
            "Tipe data utama",
            "Gunakan pola",
            "Kompleksitas waktu target",
            "Tulis algoritma",
            "Modul ",
            "Latihan #",
            "Soal ",
        ]

        for p_id, p_en in zip(self.problems, self.problems_en):
            self.assertEqual(p_en["id"], p_id["id"])
            self.assertEqual(p_en["code"], p_id["code"])
            self.assertEqual(p_en["number"], p_id["number"])
            self.assertEqual(p_en["difficulty"], p_id["difficulty"])
            self.assertEqual(p_en["dagNodeId"], p_id["dagNodeId"])
            self.assertEqual(p_en["tracks"], p_id["tracks"])
            self.assertEqual(p_en["solutionCode"], p_id["solutionCode"])
            self.assertEqual(p_en["complexity"], p_id["complexity"])
            self.assertEqual(len(p_en["testCases"]), len(p_id["testCases"]))

            for tc_id, tc_en in zip(p_id["testCases"], p_en["testCases"]):
                self.assertEqual(tc_en["id"], tc_id["id"])
                self.assertEqual(tc_en["input"], tc_id["input"])
                self.assertEqual(tc_en["expected"], tc_id["expected"])
                self.assertEqual(tc_en.get("tolerance"), tc_id.get("tolerance"))
                self.assertTrue(tc_en["label"].startswith("Example "), p_en["id"])

            # Verify EN starterCode parses and checks cleanly
            norm_starter = normalize_smart_quotes(p_en["starterCode"])
            prog = parse(tokenize(norm_starter), norm_starter)
            check(prog, norm_starter)

            # Check for leaked Indonesian markers across prose/metadata/hints/starterCode
            # Strip inline/fenced code spans so verbatim required program output tokens (e.g. `Minggu ke-` in IF-24) are preserved.
            def _strip_code(text: str) -> str:
                text = re.sub(r"```.*?```", "", text, flags=re.S)
                text = re.sub(r"`[^`]*`", "", text)
                return text

            prose_blob = "\n".join(
                [
                    p_en["title"],
                    p_en["source"],
                    p_en["weekLabel"],
                    _strip_code(p_en["descriptionMd"]),
                    _strip_code(p_en["inputSpec"]),
                    _strip_code(p_en["outputSpec"]),
                    p_en["starterCode"],
                    *(_strip_code(c) for c in p_en["constraints"]),
                    *(
                        h["title"] + " " + h["badge"] + " " + _strip_code(h["content"])
                        for h in p_en["hints"]
                    ),
                    _strip_code(p_en.get("editorialNotes", "")),
                ]
            )
            for marker in banned_problem_markers:
                self.assertNotIn(
                    marker,
                    prose_blob,
                    f"Leftover Indonesian marker {marker!r} found in EN problem {p_en['id']}",
                )

        banned_example_markers = [
            "Latihan ",
            "Program pseudocode ",
            "Contoh wajib",
            "Percabangan",
            "Perulangan",
            "Menghitung",
            "Menampilkan",
        ]
        for ex_id, ex_en in zip(self.examples, self.examples_en):
            self.assertEqual(ex_en["id"], ex_id["id"])
            self.assertEqual(ex_en["filename"], ex_id["filename"])
            self.assertEqual(ex_en["tag"], ex_id["tag"])
            self.assertEqual(ex_en["weekBadge"], ex_id["weekBadge"])
            self.assertEqual(ex_en["code"], ex_id["code"])
            self.assertEqual(ex_en.get("defaultInput"), ex_id.get("defaultInput"))
            self.assertEqual(ex_en.get("expectedOutput"), ex_id.get("expectedOutput"))
            ex_blob = f"{ex_en['title']}\n{ex_en['category']}\n{ex_en['description']}"
            for marker in banned_example_markers:
                self.assertNotIn(
                    marker,
                    ex_blob,
                    f"Leftover Indonesian marker {marker!r} found in EN example {ex_en['id']}",
                )

    def test_generated_ts_files_exist_and_no_any(self) -> None:
        self.assertTrue(OUT_PROBLEMS.exists())
        self.assertTrue(OUT_PROBLEMS_EN.exists())
        self.assertTrue(OUT_EXAMPLES.exists())
        self.assertTrue(OUT_EXAMPLES_EN.exists())

        curriculum_dir = PROJECT_ROOT / "web" / "lib" / "curriculum"
        for ts_file in curriculum_dir.glob("*.ts"):
            content = ts_file.read_text(encoding="utf-8")
            self.assertNotRegex(
                content,
                r":\s*any\b|\bas\s+any\b",
                f"Forbidden `any` type found in {ts_file.name}",
            )


if __name__ == "__main__":
    unittest.main()
