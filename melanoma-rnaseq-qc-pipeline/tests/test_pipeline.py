"""
Test suite for the Melanoma RNA-Seq QC pipeline repository.

These tests do NOT require SRA Toolkit / FastQC / fastp / MultiQC to be
installed — they validate the repository's structure, scripts, and the
integrity of the recorded QC results, so they can run in any CI environment
(see .github/workflows/tests.yml).

Run with:
    pytest -v
"""

import csv
import pathlib
import subprocess
import sys

import pytest

ROOT = pathlib.Path(__file__).resolve().parents[1]
SCRIPTS = ROOT / "scripts"
FIXTURES = ROOT / "tests" / "fixtures"
QC_DIR = ROOT / "results" / "multiqc_summary"
FIGURES_DIR = ROOT / "results" / "figures"


# ---------------------------------------------------------------------------
# Repository structure
# ---------------------------------------------------------------------------

@pytest.mark.parametrize("path", [
    "README.md",
    "LICENSE",
    "scripts/pipeline.sh",
    "scripts/generate_figures.py",
    "scripts/generate_diagrams.py",
    "results/multiqc_summary/qc_summary.csv",
    "results/multiqc_summary/filtering_result.csv",
])
def test_required_files_exist(path):
    assert (ROOT / path).exists(), f"missing required file: {path}"


def test_pipeline_script_is_executable():
    script = SCRIPTS / "pipeline.sh"
    mode = script.stat().st_mode
    assert mode & 0o111, "pipeline.sh must be executable (chmod +x)"


def test_pipeline_script_syntax_is_valid():
    result = subprocess.run(["bash", "-n", str(SCRIPTS / "pipeline.sh")],
                             capture_output=True, text=True)
    assert result.returncode == 0, f"bash syntax error:\n{result.stderr}"


def test_pipeline_script_checks_required_tools():
    text = (SCRIPTS / "pipeline.sh").read_text()
    for tool in ["prefetch", "fasterq-dump", "fastqc", "fastp", "multiqc"]:
        assert tool in text, f"pipeline.sh should reference required tool '{tool}'"


# ---------------------------------------------------------------------------
# QC summary data integrity (the numbers backing the README/report claims)
# ---------------------------------------------------------------------------

def _read_csv(name):
    with open(QC_DIR / name, newline="") as fh:
        return list(csv.DictReader(fh))


def test_qc_summary_has_expected_metrics():
    rows = {r["metric"]: r for r in _read_csv("qc_summary.csv")}
    expected = {"total_reads", "total_bases", "q20_rate", "q30_rate",
                "gc_content", "duplication_rate"}
    assert expected.issubset(rows.keys())


def test_reads_decrease_after_filtering():
    rows = {r["metric"]: r for r in _read_csv("qc_summary.csv")}
    before = float(rows["total_reads"]["before_filtering"])
    after = float(rows["total_reads"]["after_filtering"])
    assert after < before, "filtering should reduce (not increase) read count"
    assert after > 0, "some reads should survive filtering"


def test_quality_rates_within_bounds():
    rows = _read_csv("qc_summary.csv")
    for row in rows:
        if row["units"] == "percent":
            for key in ("before_filtering", "after_filtering"):
                val = float(row[key])
                assert 0 <= val <= 100, f"{row['metric']} {key}={val} out of [0,100]"


def test_q20_rate_improves_or_holds_after_filtering():
    rows = {r["metric"]: r for r in _read_csv("qc_summary.csv")}
    before = float(rows["q20_rate"]["before_filtering"])
    after = float(rows["q20_rate"]["after_filtering"])
    assert after >= before, "Q20 rate should not get worse after quality filtering"


def test_filtering_breakdown_sums_to_100_percent():
    rows = _read_csv("filtering_result.csv")
    total = sum(float(r["percent"]) for r in rows)
    assert total == pytest.approx(100.0, abs=0.5), f"filtering categories sum to {total}, expected ~100"


def test_filtering_breakdown_reads_sum_to_total_before_filtering():
    rows = {r["category"]: float(r["reads"]) for r in _read_csv("filtering_result.csv")}
    qc = {r["metric"]: r for r in _read_csv("qc_summary.csv")}
    total_before = float(qc["total_reads"]["before_filtering"])
    total_categories = sum(rows.values())
    # allow small rounding tolerance from the source fastp report
    assert total_categories == pytest.approx(total_before, rel=0.01)


def test_base_composition_sums_to_roughly_100_percent():
    rows = _read_csv("base_composition_after_filtering.csv")
    acgt = sum(float(r["percent"]) for r in rows if r["base"] in ("A", "T", "C", "G", "N"))
    assert acgt == pytest.approx(100.0, abs=1.0)


# ---------------------------------------------------------------------------
# Figure / diagram generation
# ---------------------------------------------------------------------------

def test_generate_figures_script_runs(tmp_path):
    result = subprocess.run([sys.executable, str(SCRIPTS / "generate_figures.py")],
                             capture_output=True, text=True, cwd=ROOT)
    assert result.returncode == 0, result.stderr
    assert FIGURES_DIR.exists()
    pngs = list(FIGURES_DIR.glob("*.png"))
    assert len(pngs) >= 6, "expected at least 6 QC figures to be generated"


def test_generate_diagrams_script_runs():
    result = subprocess.run([sys.executable, str(SCRIPTS / "generate_diagrams.py")],
                             capture_output=True, text=True, cwd=ROOT)
    assert result.returncode == 0, result.stderr
    assert (ROOT / "images" / "diagrams" / "workflow_diagram.png").exists()


# ---------------------------------------------------------------------------
# Synthetic FASTQ fixtures (format sanity only — not real sequencing data)
# ---------------------------------------------------------------------------

def _iter_fastq_records(path):
    with open(path) as fh:
        lines = [l.rstrip("\n") for l in fh]
    assert len(lines) % 4 == 0, f"{path} does not contain complete 4-line FASTQ records"
    for i in range(0, len(lines), 4):
        yield lines[i:i + 4]


@pytest.mark.parametrize("fname", ["sample_1.fastq", "sample_2.fastq"])
def test_synthetic_fastq_fixture_is_well_formed(fname):
    records = list(_iter_fastq_records(FIXTURES / fname))
    assert len(records) > 0
    valid_bases = set("ACGTN")
    for header, seq, plus, qual in records:
        assert header.startswith("@"), "FASTQ header must start with '@'"
        assert plus.startswith("+"), "third line must start with '+'"
        assert len(seq) == len(qual), "sequence and quality strings must be equal length"
        assert set(seq.upper()).issubset(valid_bases), f"invalid base characters in {seq}"


def test_synthetic_fastq_r1_r2_have_matching_read_counts():
    r1 = list(_iter_fastq_records(FIXTURES / "sample_1.fastq"))
    r2 = list(_iter_fastq_records(FIXTURES / "sample_2.fastq"))
    assert len(r1) == len(r2), "paired-end R1/R2 fixtures must have equal read counts"
