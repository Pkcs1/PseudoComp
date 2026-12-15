"""
scripts/build_curriculum.py
---------------------------
Zero-dependency Python 3.10+ generator that parses:
  1. docs/curriculum/SOAL-LATIHAN.md -> web/lib/curriculum/generated-problems.ts (143 runnable problems)
  2. examples/*.pseudo (+ .in/.out) -> web/lib/curriculum/generated-examples.ts (36 sandbox examples)

Usage:
  py scripts/build_curriculum.py
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path
from typing import Any

PROJECT_ROOT = Path(__file__).resolve().parent.parent
if str(PROJECT_ROOT) not in sys.path:
    sys.path.insert(0, str(PROJECT_ROOT))

from compiler.ast_nodes import (  # noqa: E402
    AliasDecl,
    AssignStmt,
    BinaryExpr,
    ConstDecl,
    Expr,
    FieldAccessExpr,
    ForStmt,
    IfStmt,
    InputStmt,
    LenExpr,
    LiteralExpr,
    OutputStmt,
    Program,
    RepeatStmt,
    Stmt,
    StructDecl,
    UnaryExpr,
    VarDecl,
    VarExpr,
    WhileStmt,
)
from compiler.lexer import normalize_smart_quotes, tokenize  # noqa: E402
from compiler.parser import parse  # noqa: E402

SOAL_PATH = PROJECT_ROOT / "docs" / "curriculum" / "SOAL-LATIHAN.md"
EXAMPLES_DIR = PROJECT_ROOT / "examples"
PROBLEMS_EN_PART1 = PROJECT_ROOT / "scripts" / "i18n" / "problems_en_part1.json"
PROBLEMS_EN_PART2 = PROJECT_ROOT / "scripts" / "i18n" / "problems_en_part2.json"
OUT_PROBLEMS = PROJECT_ROOT / "web" / "lib" / "curriculum" / "generated-problems.ts"
OUT_PROBLEMS_EN = PROJECT_ROOT / "web" / "lib" / "curriculum" / "generated-problems-en.ts"
OUT_EXAMPLES = PROJECT_ROOT / "web" / "lib" / "curriculum" / "generated-examples.ts"
OUT_EXAMPLES_EN = PROJECT_ROOT / "web" / "lib" / "curriculum" / "generated-examples-en.ts"

DIFFICULTY_MAP = {
    "Mudah": "easy",
    "Sedang": "medium",
    "Sulit": "hard",
}

TOPIC_DEFAULT_WEEK = {
    "ALG": "Minggu 1",
    "NUM": "Minggu 2",
    "BOOL": "Minggu 3",
    "REC": "Minggu 4",
    "FOR": "Minggu 5–6",
    "IF": "Minggu 9–10",
    "LOOP": "Minggu 11–12",
    "COMP": "Minggu 13–14",
    "SEQ": "Minggu 16",
}

ALL_DAG_NODE_IDS = (
    "program-kamus",
    "tipe-konstanta",
    "aritmetika-div-mod",
    "io-format",
    "relasional-boolean",
    "percabangan-if",
    "nested-if-validasi",
    "for-loop",
    "while-sentinel",
    "repeat-until",
    "alias-struct",
)

# Explicit deterministic DAG partition overrides for foundational / I/O / div-mod / nested-if topics.
# Every remaining problem is classified deterministically from its topic code and AST.
DAG_EXPLICIT_MAP: dict[str, str] = {
    # Tier 1: Program & Kamus Structure (sequential assignment, swap, basic formulas)
    "NUM-01": "program-kamus",
    "NUM-02": "program-kamus",
    "NUM-03": "program-kamus",
    "NUM-04": "program-kamus",
    "NUM-05": "program-kamus",
    "NUM-07": "program-kamus",
    "NUM-11": "program-kamus",
    "NUM-20": "program-kamus",
    # Tier 2 Left: Primitive Types & Constants (constant, real precision, bitwise, char math)
    "NUM-08": "tipe-konstanta",
    "NUM-09": "tipe-konstanta",
    "NUM-10": "tipe-konstanta",
    "NUM-13": "tipe-konstanta",
    "NUM-15": "tipe-konstanta",
    "NUM-16": "tipe-konstanta",
    "NUM-17": "tipe-konstanta",
    "NUM-21": "tipe-konstanta",
    "NUM-22": "tipe-konstanta",
    "NUM-23": "tipe-konstanta",
    "NUM-25": "tipe-konstanta",
    # Tier 2 Right: Arithmetic Ops div & mod (digit extraction, time/currency units)
    "NUM-06": "aritmetika-div-mod",
    "NUM-14": "aritmetika-div-mod",
    "NUM-18": "aritmetika-div-mod",
    "NUM-19": "aritmetika-div-mod",
    "NUM-26": "aritmetika-div-mod",
    # Tier 3 Left: Input / Output & Formatting (string concat, ASCII char I/O, len(), formatting)
    "NUM-12": "io-format",
    "NUM-24": "io-format",
    "BOOL-11": "io-format",
    "COMP-15": "io-format",
    # Tier 4 Right: Nested If & Range Validation (multi-rule validation, tariff/time/triangle/promo)
    "IF-18": "nested-if-validasi",
    "IF-20": "nested-if-validasi",
    "IF-22": "nested-if-validasi",
    "IF-23": "nested-if-validasi",
    "IF-24": "nested-if-validasi",
    "IF-25": "nested-if-validasi",
    "IF-26": "nested-if-validasi",
    "IF-27": "nested-if-validasi",
    "IF-28": "nested-if-validasi",
    "IF-29": "nested-if-validasi",
    "IF-30": "nested-if-validasi",
    "IF-31": "nested-if-validasi",
    "IF-32": "nested-if-validasi",
    "IF-33": "nested-if-validasi",
    "IF-34": "nested-if-validasi",
    "IF-35": "nested-if-validasi",
}

# Curated tracks:
# 1. inti-15: 15 foundational problems covering every DAG node & core skill
INTI_15_IDS: set[str] = {
    "NUM-01",
    "NUM-08",
    "NUM-11",
    "NUM-14",
    "NUM-18",
    "BOOL-04",
    "BOOL-06",
    "REC-04",
    "REC-06",
    "FOR-04",
    "FOR-16",
    "IF-01",
    "IF-15",
    "LOOP-01",
    "LOOP-05",
}

# 2. essential-50: 50 core Alpro 1 problems across all 9 topic codes (superset of inti-15)
ESSENTIAL_50_IDS: set[str] = (
    INTI_15_IDS
    | {
        # ALG (1)
        "ALG-05",
        # NUM (+6 = 11 total)
        "NUM-02",
        "NUM-06",
        "NUM-12",
        "NUM-13",
        "NUM-19",
        "NUM-24",
        # BOOL (+4 = 6 total)
        "BOOL-01",
        "BOOL-07",
        "BOOL-10",
        "BOOL-11",
        # REC (+3 = 5 total)
        "REC-01",
        "REC-05",
        "REC-07",
        # FOR (+5 = 7 total)
        "FOR-01",
        "FOR-03",
        "FOR-05",
        "FOR-14",
        "FOR-18",
        # IF (+5 = 7 total)
        "IF-08",
        "IF-09",
        "IF-18",
        "IF-19",
        "IF-35",
        # LOOP (+4 = 6 total)
        "LOOP-02",
        "LOOP-08",
        "LOOP-10",
        "LOOP-15",
        # COMP (+4 = 4 total)
        "COMP-03",
        "COMP-04",
        "COMP-07",
        "COMP-12",
        # SEQ (+3 = 3 total)
        "SEQ-01",
        "SEQ-02",
        "SEQ-05",
    }
)

# 3. uts-uas: 30 exam-focused problems (Week 7 / Modul 7 Asesmen 1, Week 15 / Modul 15 Asesmen 2, & medium-hard exam favorites)
UTS_UAS_IDS: set[str] = {
    # UTS / Week 7 & Modul 7 Asesmen 1 + core medium-hard W2-W6
    "NUM-18",
    "NUM-19",
    "NUM-20",
    "NUM-22",
    "NUM-25",
    "NUM-26",
    "BOOL-06",
    "BOOL-10",
    "REC-06",
    "REC-07",
    "FOR-05",
    "FOR-06",
    "FOR-18",
    "FOR-19",
    "FOR-20",
    # UAS / Week 15 & Modul 15 Asesmen 2 + core medium-hard W9-W16
    "IF-18",
    "IF-24",
    "IF-25",
    "IF-28",
    "IF-31",
    "IF-32",
    "IF-33",
    "IF-34",
    "IF-35",
    "LOOP-17",
    "COMP-10",
    "COMP-11",
    "COMP-13",
    "SEQ-04",
    "SEQ-07",
}

EXAMPLE_CATEGORY_MAP: dict[str, dict[str, str]] = {
    "tak": {
        "category": "Week 09 & 10 - Percabangan If-Else",
        "title": "Tarif Taksi (If / Else If)",
        "desc": "Menghitung biaya sewa taksi berdasarkan jenis hari dan jarak tempuh.",
        "tag": "If",
        "weekBadge": "W9–10",
    },
    "nilai_mutlak": {
        "category": "Week 09 - Percabangan Dasar",
        "title": "Nilai Mutlak (|x|)",
        "desc": "Mengevaluasi nilai mutlak dari bilangan bulat masukan.",
        "tag": "If",
        "weekBadge": "W9",
    },
    "genap_while": {
        "category": "Week 11 & 12 - Perulangan While",
        "title": "Cetak Bilangan Genap (While-Do)",
        "desc": "Menampilkan deret bilangan bulat genap hingga mencapai N menggunakan while.",
        "tag": "Loop",
        "weekBadge": "W11–12",
    },
    "barisan_repeat": {
        "category": "Week 11 & 12 - Perulangan Repeat-Until",
        "title": "Deret Barisan (Repeat-Until)",
        "desc": "Menghitung dan mencetak deret kelipatan dengan perulangan repeat-until.",
        "tag": "Loop",
        "weekBadge": "W11–12",
    },
    "faktor": {
        "category": "Week 11 & 12 - Komposisi Kontrol",
        "title": "Faktor Pembagi Bilangan",
        "desc": "Menemukan seluruh faktor pembagi dari suatu bilangan bulat positif.",
        "tag": "Loop",
        "weekBadge": "W11–12",
    },
    "jarak": {
        "category": "Week 01 - Input & Output Dasar",
        "title": "Jarak Tempuh (v × t)",
        "desc": "Contoh wajib #1: menghitung jarak berdasarkan kecepatan dan waktu.",
        "tag": "Dasar",
        "weekBadge": "W1",
    },
    "bilangan": {
        "category": "Week 02 - Operasi Boolean & Tipe",
        "title": "Cek Bilangan Positif",
        "desc": "Contoh wajib #2: memverifikasi apakah bilangan lebih besar dari nol.",
        "tag": "Kamus",
        "weekBadge": "W2",
    },
    "rahasia": {
        "category": "Week 02 - Tipe Karakter & Sandi",
        "title": "Dekripsi Karakter Rahasia",
        "desc": "Contoh wajib #4: membaca 5 integer dan mengonversinya menjadi teks karakter.",
        "tag": "Kamus",
        "weekBadge": "W2",
    },
    "tabung_properti": {
        "category": "Week 04 - Tipe Terstruktur (Struct)",
        "title": "Volume & Luas Tabung",
        "desc": "Contoh tipe bentukan (struct) tabung dan konstanta bilangan real PI.",
        "tag": "Struct",
        "weekBadge": "W4",
    },
    "renang": {
        "category": "Week 05 & 06 - Perulangan For",
        "title": "Waktu Latihan Renang",
        "desc": "Contoh wajib #3: perulangan for dengan akumulasi waktu latihan.",
        "tag": "Loop",
        "weekBadge": "W5–6",
    },
    "suhu": {
        "category": "Week 01 - Bilangan Real & Aritmatika",
        "title": "Konversi Suhu Celcius",
        "desc": "Contoh wajib #6: konversi suhu celcius ke fahrenheit dan reamur.",
        "tag": "Dasar",
        "weekBadge": "W1",
    },
    "cetak_barisan": {
        "category": "Week 05 & 06 - Perulangan For",
        "title": "Cetak Barisan Angka",
        "desc": "Perulangan for pencetakan barisan angka dengan step tertentu.",
        "tag": "Loop",
        "weekBadge": "W5–6",
    },
    "contoh_struktur": {
        "category": "Week 04 - Struct & Alias",
        "title": "Contoh Struktur & Kamus",
        "desc": "Contoh wajib #5: manipulasi struct waktu/tanggal dalam kamus.",
        "tag": "Struct",
        "weekBadge": "W4",
    },
}

FEATURED_EXAMPLE_IDS = [
    "tak",
    "nilai_mutlak",
    "genap_while",
    "barisan_repeat",
    "faktor",
    "jarak",
    "bilangan",
    "suhu",
    "tabung_properti",
    "renang",
    "rahasia",
    "contoh_struktur",
    "cetak_barisan",
]


def _extract_week_label(source: str, code: str) -> str:
    m_week = re.search(r"Week\s+(\d+(?:[–-]\d+)?)", source)
    if m_week:
        return f"Minggu {m_week.group(1).replace('-', '–')}"
    m_mod = re.search(r"Modul\s+(\d+(?:[–-]\d+)?)", source)
    if m_mod:
        return f"Modul {m_mod.group(1).replace('-', '–')}"
    return TOPIC_DEFAULT_WEEK.get(code, "Minggu 1")


def _analyze_expr(expr: Expr, ops: set[str], has_field: list[bool], has_len: list[bool]) -> None:
    if isinstance(expr, BinaryExpr):
        ops.add(expr.op)
        _analyze_expr(expr.left, ops, has_field, has_len)
        _analyze_expr(expr.right, ops, has_field, has_len)
    elif isinstance(expr, UnaryExpr):
        ops.add(f"unary:{expr.op}")
        _analyze_expr(expr.operand, ops, has_field, has_len)
    elif isinstance(expr, FieldAccessExpr):
        has_field[0] = True
        _analyze_expr(expr.obj, ops, has_field, has_len)
    elif isinstance(expr, LenExpr):
        has_len[0] = True
        _analyze_expr(expr.arg, ops, has_field, has_len)


def _analyze_ast(program: Program) -> dict[str, Any]:
    ops: set[str] = set()
    has_field = [False]
    has_len = [False]
    info: dict[str, Any] = {
        "has_for": False,
        "has_downto": False,
        "has_step": False,
        "has_while": False,
        "has_repeat": False,
        "has_if": False,
        "has_elif": False,
        "has_else": False,
        "max_loop_depth": 0,
        "has_digit_div_loop": False,
        "has_struct": False,
        "has_alias": False,
        "has_const": False,
        "var_decls": [],
        "const_decls": [],
        "alias_decls": [],
        "struct_decls": [],
        "var_types": set(),
    }

    for decl in program.declarations:
        if isinstance(decl, VarDecl):
            names = ", ".join(decl.names)
            info["var_decls"].append(f"{names} : {decl.type_name}")
            info["var_types"].add(decl.type_name)
        elif isinstance(decl, ConstDecl):
            info["has_const"] = True
            val_repr = _format_literal(decl.value)
            info["const_decls"].append(f"constant {decl.name} : {decl.type_name} = {val_repr}")
            info["var_types"].add(decl.type_name)
        elif isinstance(decl, AliasDecl):
            info["has_alias"] = True
            info["alias_decls"].append(f"type {decl.alias_name} : {decl.target_type}")
        elif isinstance(decl, StructDecl):
            info["has_struct"] = True
            fields = "; ".join(f"{', '.join(f.names)} : {f.type_name}" for f in decl.fields)
            info["struct_decls"].append(f"type {decl.struct_name} < {fields} >")

    def walk(stmts: list[Stmt], loop_depth: int) -> None:
        for st in stmts:
            if isinstance(st, AssignStmt):
                if isinstance(st.target, FieldAccessExpr):
                    has_field[0] = True
                _analyze_expr(st.value, ops, has_field, has_len)
                if (
                    loop_depth >= 1
                    and isinstance(st.value, BinaryExpr)
                    and st.value.op == "div"
                    and isinstance(st.value.right, LiteralExpr)
                    and st.value.right.value in (2, 10)
                ):
                    info["has_digit_div_loop"] = True
            elif isinstance(st, InputStmt):
                for tgt in st.targets:
                    if isinstance(tgt, FieldAccessExpr):
                        has_field[0] = True
            elif isinstance(st, OutputStmt):
                for val in st.values:
                    _analyze_expr(val, ops, has_field, has_len)
            elif isinstance(st, IfStmt):
                info["has_if"] = True
                if len(st.branches) > 1:
                    info["has_elif"] = True
                if st.else_body:
                    info["has_else"] = True
                for br in st.branches:
                    _analyze_expr(br.condition, ops, has_field, has_len)
                    walk(br.body, loop_depth)
                walk(st.else_body, loop_depth)
            elif isinstance(st, ForStmt):
                info["has_for"] = True
                if st.descending:
                    info["has_downto"] = True
                if st.step_expr is not None:
                    info["has_step"] = True
                    _analyze_expr(st.step_expr, ops, has_field, has_len)
                _analyze_expr(st.start_expr, ops, has_field, has_len)
                _analyze_expr(st.end_expr, ops, has_field, has_len)
                next_depth = loop_depth + 1
                info["max_loop_depth"] = max(info["max_loop_depth"], next_depth)
                walk(st.body, next_depth)
            elif isinstance(st, WhileStmt):
                info["has_while"] = True
                _analyze_expr(st.condition, ops, has_field, has_len)
                next_depth = loop_depth + 1
                info["max_loop_depth"] = max(info["max_loop_depth"], next_depth)
                walk(st.body, next_depth)
            elif isinstance(st, RepeatStmt):
                info["has_repeat"] = True
                _analyze_expr(st.condition, ops, has_field, has_len)
                next_depth = loop_depth + 1
                info["max_loop_depth"] = max(info["max_loop_depth"], next_depth)
                walk(st.body, next_depth)

    walk(program.statements, 0)
    info["ops"] = ops
    info["has_field"] = has_field[0]
    info["has_len"] = has_len[0]
    return info


def _format_literal(expr: Expr) -> str:
    if isinstance(expr, LiteralExpr):
        if expr.type_name == "string":
            return f'"{expr.value}"'
        if expr.type_name == "char":
            return f"'{expr.value}'"
        if expr.type_name == "boolean":
            return "true" if expr.value else "false"
        return str(expr.value)
    if isinstance(expr, UnaryExpr):
        return f"{expr.op}{_format_literal(expr.operand)}"
    return "..."


def _assign_dag_node(pid: str, code: str, ast_info: dict[str, Any]) -> str:
    if pid in DAG_EXPLICIT_MAP:
        return DAG_EXPLICIT_MAP[pid]
    if code == "REC":
        return "alias-struct"
    if code == "BOOL":
        return "relasional-boolean"
    if code == "IF":
        return "percabangan-if"
    if code == "FOR" or code == "ALG":
        return "for-loop"
    if ast_info["has_repeat"]:
        return "repeat-until"
    if ast_info["has_while"]:
        return "while-sentinel"
    if ast_info["has_for"]:
        return "for-loop"
    return "program-kamus"


def _compute_complexity(ast_info: dict[str, Any]) -> dict[str, str]:
    depth = ast_info["max_loop_depth"]
    if depth == 0:
        return {"time": "O(1)", "space": "O(1)"}
    if depth >= 2:
        return {"time": "O(N^2)", "space": "O(1)"}
    if ast_info["has_digit_div_loop"] and not ast_info["has_for"]:
        return {"time": "O(log N)", "space": "O(1)"}
    return {"time": "O(N)", "space": "O(1)"}


def _build_hints(
    ast_info: dict[str, Any],
    complexity: dict[str, str],
    editorial_notes: str | None,
) -> list[dict[str, Any]]:
    # Tier 1: Kamus declarations
    kamus_parts: list[str] = []
    if ast_info["const_decls"]:
        kamus_parts.extend(ast_info["const_decls"])
    if ast_info["alias_decls"]:
        kamus_parts.extend(ast_info["alias_decls"])
    if ast_info["struct_decls"]:
        kamus_parts.extend(ast_info["struct_decls"])
    if ast_info["var_decls"]:
        kamus_parts.extend(ast_info["var_decls"])
    tier1_content = (
        "Deklarasikan elemen berikut di blok `kamus`: "
        + "; ".join(f"`{p}`" for p in kamus_parts)
        + ". Pastikan setiap variabel diinisialisasi sebelum dibaca agar bebas galat UNINITIALIZED."
    )

    # Tier 2: Strategy & Control Structures
    patterns: list[str] = []
    ops: set[str] = ast_info["ops"]
    if ast_info["has_struct"]:
        patterns.append("tipe bentukan `type ... < ... >` dengan akses field titik (`.`)")
    if ast_info["has_alias"]:
        patterns.append("alias tipe `type nama : tipe`")
    if ast_info["has_for"]:
        for_desc = "`for ... downto ... do`" if ast_info["has_downto"] else "`for ... to ... do`"
        if ast_info["has_step"]:
            for_desc += " dengan `step`"
        patterns.append(f"perulangan terhitung {for_desc}")
    if ast_info["has_while"]:
        patterns.append("perulangan kondisi awal `while ... do ... endwhile`")
    if ast_info["has_repeat"]:
        patterns.append("perulangan kondisi akhir `repeat ... until` (minimal 1 iterasi)")
    if ast_info["has_elif"]:
        patterns.append("percabangan bertingkat `if / else if / else / endif` (ingat: dua kata `else if`)")
    elif ast_info["has_if"]:
        patterns.append("percabangan `if ... then ... endif`")
    if "div" in ops or "mod" in ops:
        patterns.append("pembagian bulat `div` dan sisa bagi `mod` (int64 truncate menuju nol)")
    if "/" in ops:
        patterns.append("pembagian pecahan `/` yang selalu menghasilkan `real`")
    if any(op in ops for op in ("and", "or", "unary:not")):
        patterns.append("operator logika `and` / `or` / `not` sesuai presedensi 9 tingkat")
    if any(op in ops for op in ("<<", ">>", "&", "|")):
        patterns.append("operator bit (`&`, `|`, `<<`, `>>`) pada bilangan integer")
    if ast_info["has_len"]:
        patterns.append("fungsi bawaan `len(s)` untuk menghitung panjang string")
    if not patterns:
        patterns.append("proses sekuensial `input(...)`, ekspresi assignment `<-` / `=`, dan `output(...)`")

    tier2_content = "Gunakan pola " + ", ".join(patterns) + "."
    if editorial_notes:
        first_note = editorial_notes.splitlines()[0].strip()
        if first_note and not first_note.startswith("```"):
            tier2_content += f" {first_note}"

    # Tier 3: Target Complexity & Kamus discipline
    time_c = complexity["time"]
    space_c = complexity["space"]
    if ast_info["max_loop_depth"] >= 2:
        edge_tip = "Reset variabel penampung di dalam loop luar agar hasil antar baris tidak tercampur."
    elif ast_info["has_while"]:
        edge_tip = "Baca masukan pertama sebelum `while` dan masukan berikutnya di akhir badan loop agar marker tidak ikut diproses."
    elif ast_info["has_repeat"]:
        edge_tip = "Kondisi pada `until` adalah kondisi berhenti (negasi dari kondisi ulang `while`)."
    elif ast_info["has_elif"]:
        edge_tip = "Urutkan syarat `else if` dari batas paling ketat ke longgar agar hanya satu cabang yang tereksekusi."
    else:
        edge_tip = "Semua perhitungan dapat diselesaikan dalam memori konstan tanpa array, cukup variabel kamus terukur."

    tier3_content = (
        f"Kompleksitas waktu target `{time_c}` dan memori `{space_c}` (variabel kamus tetap tanpa array). {edge_tip}"
    )

    return [
        {
            "tier": 1,
            "title": "Deklarasi Variabel Kamus",
            "badge": "Kamus",
            "content": tier1_content,
        },
        {
            "tier": 2,
            "title": "Strategi & Struktur Kontrol",
            "badge": "Pola",
            "content": tier2_content,
        },
        {
            "tier": 3,
            "title": "Target Kompleksitas & Kamus",
            "badge": time_c,
            "content": tier3_content,
        },
    ]


def _extract_io_specs(desc: str) -> tuple[str, str]:
    in_match = re.search(r"\*\*Masukan:\*\*\s*(.+?)(?=\*\*Keluaran:\*\*|$)", desc, re.S)
    out_match = re.search(r"\*\*Keluaran:\*\*\s*(.+?)(?=\n\n|$)", desc, re.S)
    input_spec = (
        re.sub(r"\s+", " ", in_match.group(1)).strip().rstrip(".")
        if in_match
        else "Lihat deskripsi soal dan contoh masukan di bawah."
    )
    output_spec = (
        re.sub(r"\s+", " ", out_match.group(1)).strip().rstrip(".")
        if out_match
        else "Cetak hasil sesuai format contoh keluaran."
    )
    return input_spec, output_spec


def _build_constraints(ast_info: dict[str, Any], test_cases: list[dict[str, Any]]) -> list[str]:
    constraints: list[str] = []
    types_sorted = sorted(ast_info["var_types"])
    if types_sorted:
        constraints.append(f"Tipe data utama di Kamus: {', '.join(types_sorted)}")
    if ast_info["has_const"]:
        constraints.append("Konstanta (`constant`) bersifat tetap dan tidak boleh di-assign ulang di algoritma.")
    if ast_info["has_struct"]:
        constraints.append("Akses field struct memakai tanda titik (`.`); assignment struct menyalin nilai (deep-copy).")
    tols = [tc["tolerance"] for tc in test_cases if "tolerance" in tc]
    if tols:
        constraints.append(f"Keluaran bilangan real dibandingkan dengan toleransi ±{min(tols):g} per token.")
    if "string" in ast_info["var_types"]:
        constraints.append("`input(...)` membaca string per token (dipisah spasi); `+` hanya menggabungkan dua string.")
    if not constraints:
        constraints.append("Semua variabel wajib dideklarasikan di `kamus` dan diinisialisasi sebelum dibaca.")
    return constraints


def _build_starter_code(program_name: str) -> str:
    return (
        f"program {program_name}\n"
        "kamus\n"
        "    // Deklarasikan variabel di sini\n"
        "algoritma\n"
        "    // Tulis algoritma di sini\n"
        "endprogram\n"
    )


def _build_starter_code_en(program_name: str) -> str:
    return (
        f"program {program_name}\n"
        "kamus\n"
        "    // Declare variables here\n"
        "algoritma\n"
        "    // Write algorithm here\n"
        "endprogram\n"
    )


def _translate_week_label_en(week_label: str) -> str:
    return week_label.replace("Minggu ", "Week ").replace("Modul ", "Module ")


def _translate_source_en(source: str) -> str:
    replacements = [
        (
            "(contoh pertama sumber tidak konsisten dengan datanya, saya ganti)",
            "(first source example was inconsistent with its data, replaced)",
        ),
        (
            "(disesuaikan agar karakter dipisah spasi)",
            "(adjusted so characters are space-separated)",
        ),
        ("(diubah jadi soal keluaran)", "(adapted as an output problem)"),
        ("(di modul memakai switch-case)", "(uses switch-case in lab module)"),
        ("(format keluaran disederhanakan)", "(simplified output format)"),
        ("(contoh sendiri; tafsir dari teks soal)", "(custom example; interpreted from problem text)"),
        ("(contoh sebagian sendiri)", "(partially custom example)"),
        ("(contoh disesuaikan)", "(example adjusted)"),
        ("(asesmen praktikum 1)", "(lab assessment 1)"),
        ("(asesmen praktikum 2)", "(lab assessment 2)"),
        ("(asesmen 1)", "(assessment 1)"),
        ("(tabel Fibonacci)", "(Fibonacci table)"),
        ("(bagian pertama)", "(part 1)"),
        ("(bagian kedua)", "(part 2)"),
        ("(contoh sendiri)", "(custom example)"),
        ("contoh sendiri, memakai ", "custom example, using "),
        ("contoh program ", "example program "),
        ("bagian alias dan contoh tipe ", "type alias section and example type "),
        ("bagian Integer (contoh ", "Integer section (examples "),
        ("bagian String", "String section"),
        ("bagian 16.4–16.5", "sections 16.4–16.5"),
        ("Contoh #", "Example #"),
        ("Latihan #", "Exercise #"),
        ("Soal ", "Problem "),
        ("Modul ", "Module "),
        ("Tabel ", "Table "),
        (" dan ", " and "),
    ]
    out = source
    for old, new in replacements:
        out = out.replace(old, new)
    return out


def _build_constraints_en(ast_info: dict[str, Any], test_cases: list[dict[str, Any]]) -> list[str]:
    constraints: list[str] = []
    types_sorted = sorted(ast_info["var_types"])
    if types_sorted:
        constraints.append(f"Primary Kamus data types: {', '.join(types_sorted)}")
    if ast_info["has_const"]:
        constraints.append("Constants (`constant`) are immutable and cannot be reassigned in the algorithm.")
    if ast_info["has_struct"]:
        constraints.append("Access struct fields using dot notation (`.`); struct assignment copies by value (deep-copy).")
    tols = [tc["tolerance"] for tc in test_cases if "tolerance" in tc]
    if tols:
        constraints.append(f"Real number outputs are compared with a ±{min(tols):g} per-token tolerance.")
    if "string" in ast_info["var_types"]:
        constraints.append("`input(...)` reads strings per whitespace-separated token; `+` only concatenates two strings.")
    if not constraints:
        constraints.append("All variables must be declared in `kamus` and initialized before reading.")
    return constraints


def _build_hints_en(
    ast_info: dict[str, Any],
    complexity: dict[str, str],
    editorial_notes_en: str | None,
) -> list[dict[str, Any]]:
    kamus_parts: list[str] = []
    if ast_info["const_decls"]:
        kamus_parts.extend(ast_info["const_decls"])
    if ast_info["alias_decls"]:
        kamus_parts.extend(ast_info["alias_decls"])
    if ast_info["struct_decls"]:
        kamus_parts.extend(ast_info["struct_decls"])
    if ast_info["var_decls"]:
        kamus_parts.extend(ast_info["var_decls"])
    tier1_content = (
        "Declare the following items in the `kamus` block: "
        + "; ".join(f"`{p}`" for p in kamus_parts)
        + ". Make sure every variable is initialized before reading to avoid UNINITIALIZED runtime errors."
    )

    patterns: list[str] = []
    ops: set[str] = ast_info["ops"]
    if ast_info["has_struct"]:
        patterns.append("a record/struct type `type ... < ... >` with dot field access (`.`)")
    if ast_info["has_alias"]:
        patterns.append("a type alias `type name : baseType`")
    if ast_info["has_for"]:
        for_desc = "`for ... downto ... do`" if ast_info["has_downto"] else "`for ... to ... do`"
        if ast_info["has_step"]:
            for_desc += " with `step`"
        patterns.append(f"a counted {for_desc} loop")
    if ast_info["has_while"]:
        patterns.append("a pre-check `while ... do ... endwhile` loop")
    if ast_info["has_repeat"]:
        patterns.append("a post-check `repeat ... until` loop (runs at least once)")
    if ast_info["has_elif"]:
        patterns.append("chained `if / else if / else / endif` branching (note: two words `else if`)")
    elif ast_info["has_if"]:
        patterns.append("`if ... then ... endif` conditional branching")
    if "div" in ops or "mod" in ops:
        patterns.append("integer division `div` and remainder `mod` (int64 truncate toward zero)")
    if "/" in ops:
        patterns.append("real division `/` (always returns `real`)")
    if any(op in ops for op in ("and", "or", "unary:not")):
        patterns.append("boolean operators `and` / `or` / `not` following 9-level precedence")
    if any(op in ops for op in ("<<", ">>", "&", "|")):
        patterns.append("bitwise operators (`&`, `|`, `<<`, `>>`) on integers")
    if ast_info["has_len"]:
        patterns.append("the built-in `len(s)` function to compute string length")
    if not patterns:
        patterns.append("sequential `input(...)`, assignment `<-` / `=`, and `output(...)` statements")

    tier2_content = "Use " + ", ".join(patterns) + "."
    if editorial_notes_en:
        first_note = editorial_notes_en.splitlines()[0].strip()
        if first_note and not first_note.startswith("```") and not first_note.startswith("**Alternative solution"):
            tier2_content += f" {first_note}"

    time_c = complexity["time"]
    space_c = complexity["space"]
    if ast_info["max_loop_depth"] >= 2:
        edge_tip = "Reset row/inner accumulators inside the outer loop so previous rows do not bleed into the next."
    elif ast_info["has_while"]:
        edge_tip = "Read the first input before `while` and the next input at the end of the loop body so the sentinel marker is not processed."
    elif ast_info["has_repeat"]:
        edge_tip = "The `until` expression is a stopping condition (the logical negation of a `while` continuation condition)."
    elif ast_info["has_elif"]:
        edge_tip = "Order `else if` thresholds from strictest to broadest so only a single branch matches."
    else:
        edge_tip = "All calculations fit in constant memory with fixed Kamus variables and no arrays."

    tier3_content = (
        f"Target time complexity `{time_c}` and space complexity `{space_c}` (fixed Kamus variables, no arrays). {edge_tip}"
    )

    return [
        {
            "tier": 1,
            "title": "Kamus Variable Declarations",
            "badge": "Kamus",
            "content": tier1_content,
        },
        {
            "tier": 2,
            "title": "Strategy & Control Structure",
            "badge": "Pattern",
            "content": tier2_content,
        },
        {
            "tier": 3,
            "title": "Target Complexity & Kamus",
            "badge": time_c,
            "content": tier3_content,
        },
    ]


def load_problems_en_translations(
    part1_path: Path = PROBLEMS_EN_PART1,
    part2_path: Path = PROBLEMS_EN_PART2,
) -> dict[str, dict[str, str]]:
    merged: dict[str, dict[str, str]] = {}
    for p in (part1_path, part2_path):
        data = json.loads(p.read_text(encoding="utf-8"))
        for pid, entry in data.items():
            if pid in merged:
                raise RuntimeError(f"Duplicate English translation entry for {pid}")
            merged[pid] = entry
    return merged


def build_english_problems(
    problems_id: list[dict[str, Any]],
    translations: dict[str, dict[str, str]] | None = None,
) -> list[dict[str, Any]]:
    tr_map = translations if translations is not None else load_problems_en_translations()
    problems_en: list[dict[str, Any]] = []

    for p in problems_id:
        pid = p["id"]
        if pid not in tr_map:
            raise RuntimeError(f"Missing English translation for problem {pid}")
        tr = tr_map[pid]

        norm_sol = normalize_smart_quotes(p["solutionCode"])
        ast_prog = parse(tokenize(norm_sol), norm_sol)
        ast_info = _analyze_ast(ast_prog)

        test_cases_en: list[dict[str, Any]] = []
        for idx, tc in enumerate(p["testCases"], start=1):
            tc_en: dict[str, Any] = {
                "id": tc["id"],
                "label": f"Example {idx}",
                "input": tc["input"],
                "expected": tc["expected"],
            }
            if "tolerance" in tc:
                tc_en["tolerance"] = tc["tolerance"]
            if "explanation" in tc:
                tc_en["explanation"] = tc["explanation"]
            test_cases_en.append(tc_en)

        editorial_notes_en = tr.get("editorialNotes")
        item_en: dict[str, Any] = {
            "id": p["id"],
            "code": p["code"],
            "number": p["number"],
            "title": tr["title"],
            "difficulty": p["difficulty"],
            "source": _translate_source_en(p["source"]),
            "weekLabel": _translate_week_label_en(p["weekLabel"]),
            "dagNodeId": p["dagNodeId"],
            "tracks": list(p["tracks"]),
            "descriptionMd": tr["descriptionMd"],
            "inputSpec": tr["inputSpec"],
            "outputSpec": tr["outputSpec"],
            "constraints": _build_constraints_en(ast_info, test_cases_en),
            "testCases": test_cases_en,
            "starterCode": _build_starter_code_en(ast_prog.name),
            "solutionCode": p["solutionCode"],
            "hints": _build_hints_en(ast_info, p["complexity"], editorial_notes_en),
            "complexity": dict(p["complexity"]),
        }
        if editorial_notes_en:
            item_en["editorialNotes"] = editorial_notes_en

        problems_en.append(item_en)

    return problems_en


def parse_curriculum_problems(soal_path: Path = SOAL_PATH) -> tuple[list[dict[str, Any]], list[tuple[str, str, list[dict[str, Any]]]]]:
    """
    Returns:
      - problems: list of 143 ProblemItem dicts (matching web/lib/curriculum/types.ts)
      - all_solution_runs: list of (problem_id, solution_code, test_cases) across all 145 pseudo blocks (399 total io checks)
    """
    text = soal_path.read_text(encoding="utf-8").replace("\r\n", "\n")
    sections = re.split(r"(?m)^(?=####\s+[A-Z]+-\d+\s+—)", text)

    fence = "`" * 3
    io_pattern = re.compile(rf"^{fence}io([^\n]*)\n(.*?)^{fence}", re.M | re.S)
    pseudo_pattern = re.compile(rf"^{fence}pseudo[^\n]*\n(.*?)^{fence}", re.M | re.S)

    problems: list[dict[str, Any]] = []
    all_solution_runs: list[tuple[str, str, list[dict[str, Any]]]] = []

    for raw_sec in sections[1:]:
        # Trim trailing topic dividers or next `# N.` section headers
        sec = re.split(r"(?m)^---\s*$|^#\s+\d+\.", raw_sec)[0].strip()

        header_m = re.match(r"^####\s+([A-Z]+)-(\d+)\s+—\s+(.+)$", sec, re.M)
        if not header_m:
            continue
        code = header_m.group(1)
        number = int(header_m.group(2))
        pid = f"{code}-{header_m.group(2)}"
        title = header_m.group(3).strip()

        pseudo_matches = list(pseudo_pattern.finditer(sec))
        if not pseudo_matches:
            # Conceptual everyday-algorithm exercises ALG-01..ALG-04 (covered in Course 1.1)
            continue

        meta_m = re.search(r"\*\*Tingkat:\*\*\s*([^\n·]+)·\s*\*\*Sumber:\*\*\s*([^\n]+)", sec)
        if not meta_m:
            raise ValueError(f"Metadata line missing for {pid}")
        diff_label = meta_m.group(1).strip()
        difficulty = DIFFICULTY_MAP[diff_label]
        source = meta_m.group(2).strip()
        week_label = _extract_week_label(source, code)

        # Parse IO blocks
        io_matches = list(io_pattern.finditer(sec))
        test_cases: list[dict[str, Any]] = []
        for idx, m_io in enumerate(io_matches, start=1):
            attr = m_io.group(1).strip()
            body = m_io.group(2)
            in_lines: list[str] = []
            out_lines: list[str] = []
            for line in body.splitlines():
                if line.startswith("< "):
                    in_lines.append(line[2:])
                elif line == "<":
                    in_lines.append("")
                else:
                    out_lines.append(line)
            tc: dict[str, Any] = {
                "id": f"{pid.lower()}-case-{idx}",
                "label": f"Contoh {idx}",
                "input": "\n".join(in_lines),
                "expected": "\n".join(out_lines).rstrip(),
            }
            tol_m = re.search(r"tol=([0-9.eE+-]+)", attr)
            if tol_m:
                tc["tolerance"] = float(tol_m.group(1))
            test_cases.append(tc)

        # Extract descriptionMd (between meta line and first io block)
        first_io_start = io_matches[0].start() if io_matches else pseudo_matches[0].start()
        desc_md = sec[meta_m.end() : first_io_start].strip()
        input_spec, output_spec = _extract_io_specs(desc_md)

        # Extract editorial notes (between last io block and first pseudo block, plus trailing prose)
        notes_chunks: list[str] = []
        if io_matches:
            between = sec[io_matches[-1].end() : pseudo_matches[0].start()].strip()
            if between:
                notes_chunks.append(between)
        after_last_pseudo = sec[pseudo_matches[-1].end() :].strip()
        if after_last_pseudo:
            notes_chunks.append(after_last_pseudo)

        primary_solution = pseudo_matches[0].group(1).strip("\n") + "\n"
        if len(pseudo_matches) > 1:
            alt_solution = pseudo_matches[1].group(1).strip("\n")
            notes_chunks.append(f"**Alternatif solusi:**\n\n```pseudo\n{alt_solution}\n```")

        editorial_notes = "\n\n".join(notes_chunks).strip() or None

        # Parse primary solution AST using compiler/
        norm_sol = normalize_smart_quotes(primary_solution)
        ast_prog = parse(tokenize(norm_sol), norm_sol)
        ast_info = _analyze_ast(ast_prog)
        dag_node_id = _assign_dag_node(pid, code, ast_info)
        complexity = _compute_complexity(ast_info)
        hints = _build_hints(ast_info, complexity, editorial_notes)
        constraints = _build_constraints(ast_info, test_cases)
        starter_code = _build_starter_code(ast_prog.name)

        tracks: list[str] = ["alpro-143"]
        if pid in INTI_15_IDS:
            tracks.append("inti-15")
        if pid in ESSENTIAL_50_IDS:
            tracks.append("essential-50")
        if pid in UTS_UAS_IDS:
            tracks.append("uts-uas")

        item: dict[str, Any] = {
            "id": pid,
            "code": code,
            "number": number,
            "title": title,
            "difficulty": difficulty,
            "source": source,
            "weekLabel": week_label,
            "dagNodeId": dag_node_id,
            "tracks": tracks,
            "descriptionMd": desc_md,
            "inputSpec": input_spec,
            "outputSpec": output_spec,
            "constraints": constraints,
            "testCases": test_cases,
            "starterCode": starter_code,
            "solutionCode": primary_solution,
            "hints": hints,
            "complexity": complexity,
        }
        if editorial_notes:
            item["editorialNotes"] = editorial_notes

        problems.append(item)

        for pm in pseudo_matches:
            sol_code = pm.group(1).strip("\n") + "\n"
            all_solution_runs.append((pid, sol_code, test_cases))

    return problems, all_solution_runs


def _classify_example_meta(ex_id: str, filename: str) -> dict[str, str]:
    if ex_id in EXAMPLE_CATEGORY_MAP:
        return EXAMPLE_CATEGORY_MAP[ex_id]
    if ex_id.startswith("latihan_w2"):
        category = "Week 02 - Latihan Soal"
        tag = "Dasar"
        week_badge = "W2"
    elif ex_id.startswith("latihan_w3"):
        category = "Week 03 - Latihan Soal"
        tag = "Kamus"
        week_badge = "W3"
    elif ex_id.startswith("latihan_w4"):
        category = "Week 04 - Latihan Soal"
        tag = "Struct"
        week_badge = "W4"
    elif ex_id.startswith("latihan_w5"):
        category = "Week 05 & 06 - Latihan Soal"
        tag = "Loop"
        week_badge = "W5–6"
    else:
        category = "Contoh Program Lainnya"
        tag = "Dasar"
        week_badge = "W1"

    title = ex_id.replace("_", " ")
    title = re.sub(r"^latihan w(\d+) (\d+) ", lambda m: f"Latihan W{m.group(1)} #{m.group(2)} — ", title)
    if " — " in title:
        prefix, rest = title.split(" — ", 1)
        title = f"{prefix} — {rest.title()}"
    else:
        title = title.title()

    return {
        "category": category,
        "title": title,
        "desc": f"Program pseudocode {filename}",
        "tag": tag,
        "weekBadge": week_badge,
    }


def collect_sandbox_examples(examples_dir: Path = EXAMPLES_DIR) -> list[dict[str, Any]]:
    pseudo_files = sorted(p for p in examples_dir.iterdir() if p.is_file() and p.suffix == ".pseudo")
    items: list[dict[str, Any]] = []
    for pf in pseudo_files:
        ex_id = pf.stem
        code = pf.read_text(encoding="utf-8").replace("\r\n", "\n")
        in_path = examples_dir / f"{ex_id}.in"
        out_path = examples_dir / f"{ex_id}.out"
        meta = _classify_example_meta(ex_id, pf.name)

        entry: dict[str, Any] = {
            "id": ex_id,
            "filename": pf.name,
            "title": meta["title"],
            "category": meta["category"],
            "tag": meta["tag"],
            "weekBadge": meta["weekBadge"],
            "code": code,
            "description": meta["desc"],
        }
        if in_path.exists():
            entry["defaultInput"] = in_path.read_text(encoding="utf-8").replace("\r\n", "\n").strip()
        if out_path.exists():
            entry["expectedOutput"] = out_path.read_text(encoding="utf-8").replace("\r\n", "\n").strip()
        items.append(entry)

    def sort_key(item: dict[str, Any]) -> tuple[int, int, str]:
        if item["id"] in FEATURED_EXAMPLE_IDS:
            return (0, FEATURED_EXAMPLE_IDS.index(item["id"]), item["id"])
        return (1, 0, item["id"])

    items.sort(key=sort_key)
    return items


EXAMPLE_META_EN: dict[str, dict[str, str]] = {
    "tak": {
        "category": "Weeks 09 & 10 - If-Else Branching",
        "title": "Taxi Fare (If / Else If)",
        "desc": "Calculates taxi fare based on day type and distance traveled.",
    },
    "nilai_mutlak": {
        "category": "Week 09 - Basic Conditionals",
        "title": "Absolute Value (|x|)",
        "desc": "Evaluates the absolute value of an input integer.",
    },
    "genap_while": {
        "category": "Weeks 11 & 12 - While Loops",
        "title": "Print Even Numbers (While-Do)",
        "desc": "Displays a sequence of even integers up to N using a while loop.",
    },
    "barisan_repeat": {
        "category": "Weeks 11 & 12 - Repeat-Until Loops",
        "title": "Number Sequence (Repeat-Until)",
        "desc": "Computes and prints a sequence of multiples using a repeat-until loop.",
    },
    "faktor": {
        "category": "Weeks 11 & 12 - Control Composition",
        "title": "Integer Divisors",
        "desc": "Finds all positive divisors of a given positive integer.",
    },
    "jarak": {
        "category": "Week 01 - Basic Input & Output",
        "title": "Distance Traveled (v × t)",
        "desc": "Required example #1: calculates final position from initial position, velocity, and time.",
    },
    "bilangan": {
        "category": "Week 02 - Boolean Ops & Types",
        "title": "Positive Number Check",
        "desc": "Required example #2: checks whether an input integer is greater than zero.",
    },
    "rahasia": {
        "category": "Week 02 - Characters & Encoding",
        "title": "Secret Character Decryption",
        "desc": "Required example #4: reads 5 integers and decodes them into ASCII characters.",
    },
    "tabung_properti": {
        "category": "Week 04 - Structured Types (Struct)",
        "title": "Cylinder Volume & Area",
        "desc": "Demonstrates a cylinder struct record and the real constant PI.",
    },
    "renang": {
        "category": "Weeks 05 & 06 - For Loops",
        "title": "Swimming Practice Distance",
        "desc": "Required example #3: counted for loop accumulating swimming distance.",
    },
    "suhu": {
        "category": "Week 01 - Real Numbers & Arithmetic",
        "title": "Celsius Temperature Conversion",
        "desc": "Required example #6: converts Celsius into Reamur, Fahrenheit, and Kelvin.",
    },
    "cetak_barisan": {
        "category": "Weeks 05 & 06 - For Loops",
        "title": "Print Number Range",
        "desc": "Uses a counted for loop to print integers across a given range.",
    },
    "contoh_struktur": {
        "category": "Week 04 - Struct & Type Alias",
        "title": "Struct & Kamus Example",
        "desc": "Required example #5: manipulates a date struct declared in kamus.",
    },
    "latihan_w2_1_persegi_panjang": {
        "category": "Week 02 - Practice Exercises",
        "title": "Exercise W2 #1 — Rectangle",
        "desc": "Computes the perimeter and area of a rectangle from length and width.",
    },
    "latihan_w2_2_lingkaran": {
        "category": "Week 02 - Practice Exercises",
        "title": "Exercise W2 #2 — Circle",
        "desc": "Computes circle area and circumference using constant PI = 3.14.",
    },
    "latihan_w2_3_fungsi": {
        "category": "Week 02 - Practice Exercises",
        "title": "Exercise W2 #3 — Function f(x)",
        "desc": "Evaluates a rational arithmetic expression with real division.",
    },
    "latihan_w2_4_digit": {
        "category": "Week 02 - Practice Exercises",
        "title": "Exercise W2 #4 — Three Digits",
        "desc": "Extracts hundreds, tens, and ones digits using div and mod.",
    },
    "latihan_w2_5_toko": {
        "category": "Week 02 - Practice Exercises",
        "title": "Exercise W2 #5 — Shop Markup",
        "desc": "Calculates selling prices with a 5% profit margin over purchase cost.",
    },
    "latihan_w3_1_ganjil": {
        "category": "Week 03 - Practice Exercises",
        "title": "Exercise W3 #1 — Odd Check",
        "desc": "Evaluates whether an integer is odd using modulo and boolean logic.",
    },
    "latihan_w3_2_cumlaude": {
        "category": "Week 03 - Practice Exercises",
        "title": "Exercise W3 #2 — Cumlaude Check",
        "desc": "Determines cumlaude eligibility from GPA and study duration.",
    },
    "latihan_w3_3_digit_terurut": {
        "category": "Week 03 - Practice Exercises",
        "title": "Exercise W3 #3 — Descending Digits",
        "desc": "Checks whether a 3-digit integer has strictly decreasing digits.",
    },
    "latihan_w3_4_terurut2": {
        "category": "Week 03 - Practice Exercises",
        "title": "Exercise W3 #4 — Sorted Digits",
        "desc": "Checks whether a 3-digit integer has digits sorted ascending or descending.",
    },
    "latihan_w4_1_transaksi": {
        "category": "Week 04 - Practice Exercises",
        "title": "Exercise W4 #1 — Sales Transaction",
        "desc": "Models a sales transaction record using a struct type.",
    },
    "latihan_w4_2_persegi_panjang": {
        "category": "Week 04 - Practice Exercises",
        "title": "Exercise W4 #2 — Rectangle Struct",
        "desc": "Stores rectangle dimensions, perimeter, and area inside a struct.",
    },
    "latihan_w4_3_bmi": {
        "category": "Week 04 - Practice Exercises",
        "title": "Exercise W4 #3 — Body Mass Index (BMI)",
        "desc": "Computes Body Mass Index using a person record struct.",
    },
    "latihan_w4_4_gaji": {
        "category": "Week 04 - Practice Exercises",
        "title": "Exercise W4 #4 — Employee Salary",
        "desc": "Calculates employee net salary using a structured record.",
    },
    "latihan_w4_5_saham": {
        "category": "Week 04 - Practice Exercises",
        "title": "Exercise W4 #5 — Stock Investment",
        "desc": "Tracks stock purchase and sale values in a struct to compute profit/loss.",
    },
    "latihan_w5_1_cetak_teks": {
        "category": "Weeks 05 & 06 - Practice Exercises",
        "title": "Exercise W5 #1 — Repeat Text N Times",
        "desc": "Prints a given string N times using a counted for loop.",
    },
    "latihan_w5_2_kue": {
        "category": "Weeks 05 & 06 - Practice Exercises",
        "title": "Exercise W5 #2 — Flour for 10 Cakes",
        "desc": "Accumulates flour requirements across 10 cakes using a for loop.",
    },
    "latihan_w5_3_perkalian": {
        "category": "Weeks 05 & 06 - Practice Exercises",
        "title": "Exercise W5 #3 — Multiply by Index",
        "desc": "Reads N numbers and multiplies each by its 1-based loop index.",
    },
    "latihan_w5_4_olahraga": {
        "category": "Weeks 05 & 06 - Practice Exercises",
        "title": "Exercise W5 #4 — Weekly Steps (Nested Loop)",
        "desc": "Uses nested for loops to sum daily exercise steps over a week.",
    },
    "latihan_w5_5_sandi": {
        "category": "Weeks 05 & 06 - Practice Exercises",
        "title": "Exercise W5 #5 — Secret Code Digits",
        "desc": "Sums the first and last digits of N 4-digit codes in a for loop.",
    },
    "latihan_w5_6_persegi": {
        "category": "Weeks 05 & 06 - Practice Exercises",
        "title": "Exercise W5 #6 — N Squares Area & Perimeter",
        "desc": "Computes area and perimeter for N squares in a for loop.",
    },
    "latihan_w5_7_koding": {
        "category": "Weeks 05 & 06 - Practice Exercises",
        "title": "Exercise W5 #7 — Average Coding Hours",
        "desc": "Computes average daily coding duration across N days.",
    },
    "latihan_w5_8_faktorial": {
        "category": "Weeks 05 & 06 - Practice Exercises",
        "title": "Exercise W5 #8 — Factorial",
        "desc": "Computes n! iteratively using a multiplicative accumulator.",
    },
    "latihan_w5_9_faktor": {
        "category": "Weeks 05 & 06 - Practice Exercises",
        "title": "Exercise W5 #9 — Factors with Boolean Status",
        "desc": "Lists each candidate divisor from 1 to N along with whether it divides N.",
    },
}


def collect_sandbox_examples_en(examples_id: list[dict[str, Any]] | None = None) -> list[dict[str, Any]]:
    base = examples_id if examples_id is not None else collect_sandbox_examples()
    items_en: list[dict[str, Any]] = []
    for ex in base:
        ex_id = ex["id"]
        if ex_id not in EXAMPLE_META_EN:
            raise RuntimeError(f"Missing English sandbox example metadata for {ex_id}")
        meta = EXAMPLE_META_EN[ex_id]
        entry: dict[str, Any] = {
            "id": ex["id"],
            "filename": ex["filename"],
            "title": meta["title"],
            "category": meta["category"],
            "tag": ex["tag"],
            "weekBadge": ex["weekBadge"],
            "code": ex["code"],
            "description": meta["desc"],
        }
        if "defaultInput" in ex:
            entry["defaultInput"] = ex["defaultInput"]
        if "expectedOutput" in ex:
            entry["expectedOutput"] = ex["expectedOutput"]
        items_en.append(entry)
    return items_en


def write_generated_files() -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    problems, all_runs = parse_curriculum_problems()
    problems_en = build_english_problems(problems)
    examples = collect_sandbox_examples()
    examples_en = collect_sandbox_examples_en(examples)

    if len(problems) != 143:
        raise RuntimeError(f"Expected 143 runnable problems, got {len(problems)}")
    if len(problems_en) != 143:
        raise RuntimeError(f"Expected 143 English problems, got {len(problems_en)}")
    if len(examples) != 36:
        raise RuntimeError(f"Expected 36 sandbox examples, got {len(examples)}")
    if len(examples_en) != 36:
        raise RuntimeError(f"Expected 36 English sandbox examples, got {len(examples_en)}")

    dag_counts: dict[str, int] = {node_id: 0 for node_id in ALL_DAG_NODE_IDS}
    for p in problems:
        dag_counts[p["dagNodeId"]] += 1
    empty_nodes = [k for k, v in dag_counts.items() if v == 0]
    if empty_nodes:
        raise RuntimeError(f"Empty DAG nodes found: {empty_nodes}")

    OUT_PROBLEMS.parent.mkdir(parents=True, exist_ok=True)
    problems_ts = (
        "// AUTO-GENERATED by scripts/build_curriculum.py from docs/curriculum/SOAL-LATIHAN.md\n"
        "// Do not edit manually; re-run `py scripts/build_curriculum.py` after curriculum updates.\n"
        'import type { ProblemItem } from "./types";\n\n'
        f"export const PROBLEMS: ProblemItem[] = {json.dumps(problems, ensure_ascii=False, indent=2)};\n"
    )
    OUT_PROBLEMS.write_text(problems_ts, encoding="utf-8", newline="\n")

    problems_en_ts = (
        "// AUTO-GENERATED by scripts/build_curriculum.py from docs/curriculum/SOAL-LATIHAN.md + scripts/i18n/problems_en_part*.json\n"
        "// Do not edit manually; re-run `py scripts/build_curriculum.py` after curriculum updates.\n"
        'import type { ProblemItem } from "./types";\n\n'
        f"export const PROBLEMS_EN: ProblemItem[] = {json.dumps(problems_en, ensure_ascii=False, indent=2)};\n"
    )
    OUT_PROBLEMS_EN.write_text(problems_en_ts, encoding="utf-8", newline="\n")

    examples_ts = (
        "// AUTO-GENERATED by scripts/build_curriculum.py from examples/*.pseudo\n"
        "// Do not edit manually; re-run `py scripts/build_curriculum.py` after fixture updates.\n"
        'import type { SandboxExampleItem } from "./types";\n\n'
        f"export const SANDBOX_EXAMPLES: SandboxExampleItem[] = {json.dumps(examples, ensure_ascii=False, indent=2)};\n"
    )
    OUT_EXAMPLES.write_text(examples_ts, encoding="utf-8", newline="\n")

    examples_en_ts = (
        "// AUTO-GENERATED by scripts/build_curriculum.py from examples/*.pseudo (English metadata)\n"
        "// Do not edit manually; re-run `py scripts/build_curriculum.py` after fixture updates.\n"
        'import type { SandboxExampleItem } from "./types";\n\n'
        f"export const SANDBOX_EXAMPLES_EN: SandboxExampleItem[] = {json.dumps(examples_en, ensure_ascii=False, indent=2)};\n"
    )
    OUT_EXAMPLES_EN.write_text(examples_en_ts, encoding="utf-8", newline="\n")

    total_io_cases = sum(len(p["testCases"]) for p in problems)
    total_solution_checks = sum(len(cases) for _, _, cases in all_runs)
    inti_count = sum(1 for p in problems if "inti-15" in p["tracks"])
    ess_count = sum(1 for p in problems if "essential-50" in p["tracks"])
    uts_count = sum(1 for p in problems if "uts-uas" in p["tracks"])

    print(f"Generated {OUT_PROBLEMS.relative_to(PROJECT_ROOT)} & {OUT_PROBLEMS_EN.relative_to(PROJECT_ROOT)}: {len(problems)} problems, {total_io_cases} io cases ({total_solution_checks} checks across {len(all_runs)} solutions)")
    print(f"Generated {OUT_EXAMPLES.relative_to(PROJECT_ROOT)} & {OUT_EXAMPLES_EN.relative_to(PROJECT_ROOT)}: {len(examples)} sandbox examples")
    print(f"Tracks: inti-15={inti_count}, essential-50={ess_count}, uts-uas={uts_count}, alpro-143={len(problems)}")
    print(f"DAG distribution ({sum(dag_counts.values())}): {dag_counts}")
    return problems, examples


if __name__ == "__main__":
    write_generated_files()
