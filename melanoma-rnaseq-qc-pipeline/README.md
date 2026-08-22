# Melanoma RNA-Seq QC & Preprocessing Pipeline

![status](https://img.shields.io/badge/status-complete-2A9D8F)
![license](https://img.shields.io/badge/license-MIT-264653)
![platform](https://img.shields.io/badge/platform-Linux%20%7C%20Bash-E9C46A)
![tests](https://img.shields.io/badge/tests-pytest-E76F51)

A reproducible, Linux/Bash-based quality-control and preprocessing pipeline for
paired-end RNA-Seq data, built and validated on a publicly available **human
melanoma (501Mel) cell-line** dataset from the NCBI Sequence Read Archive.

Raw reads are downloaded with the **SRA Toolkit**, profiled with **FastQC**,
trimmed and filtered with **fastp**, re-profiled, and rolled up into a single
interactive report with **MultiQC** — producing clean, analysis-ready reads
suitable for downstream alignment, quantification, or differential expression
work.

> Originally developed as an M.Sc. Bioinformatics internship project
> (JSS Academy of Higher Education & Research, in association with
> Biogrademy.com). This repository packages that work into a documented,
> testable, GitHub-ready pipeline.

![RNA-Seq QC workflow](images/diagrams/workflow_diagram.png)

---

## Table of Contents

- [Background](#background)
- [Dataset](#dataset)
- [Pipeline Overview](#pipeline-overview)
- [Repository Structure](#repository-structure)
- [Requirements](#requirements)
- [Installation](#installation)
- [Usage](#usage)
- [Results](#results)
- [Testing](#testing)
- [Report](#report)
- [References](#references)
- [License](#license)

---

## Background

RNA-Seq is one of the most widely used methods for profiling gene expression
at the transcriptome scale — used across genomics, molecular biology, and
biomedical research to study cellular behavior, identify disease-associated
genes, and map biological pathways.

![From gene to sequencing read](images/diagrams/central_dogma_to_reads.png)

Raw RNA-Seq reads, however, cannot be analyzed directly: sequencing
introduces low-quality base calls, adapter contamination, and other technical
artifacts that must be identified and removed first. This project implements
that cleanup step as a structured, repeatable Linux pipeline.

![Why trimming matters](images/diagrams/adapter_trimming_concept.png)

## Dataset

| Field | Value |
|---|---|
| SRA Run Accession | [`SRR018266`](https://www.ncbi.nlm.nih.gov/sra/SRR018266) |
| GEO Sample | [`GSM506404`](https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSM506404) |
| GEO Series | [`GSE17593`](https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE17593) / [`GSE20156`](https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE20156) |
| Source | 501Mel human melanoma cell line |
| Organism | *Homo sapiens* |
| Library strategy | RNA-Seq, paired-end, cDNA |
| Sequencing platform | Illumina Genome Analyzer II |
| Submitting lab | Broad Institute, Cancer Program |
| Read length | 51 bp x 2 (paired-end) |
| Total reads (raw) | 29,714,092 |

Data is public and retrieved directly from NCBI SRA — this repository does
not redistribute the raw FASTQ/SRA files (see [Data Availability](#data-availability)).

## Pipeline Overview

1. **Download** — `prefetch` pulls the `.sra` file for the chosen accession.
2. **Convert** — `fasterq-dump --split-files` produces paired-end FASTQ.
3. **Raw QC** — `FastQC` profiles per-base quality, GC content, duplication,
   adapter content, and overrepresented sequences on the untouched reads.
4. **Trim & filter** — `fastp` removes adapters and low-quality bases/reads
   (Q20 quality filter, minimum length 36 bp) and emits an HTML/JSON report.
5. **Post-trim QC** — `FastQC` re-profiles the cleaned reads to confirm the
   filtering worked as intended.
6. **Aggregate** — `MultiQC` merges every FastQC and fastp report into one
   interactive dashboard.

The whole sequence is wrapped in [`scripts/pipeline.sh`](scripts/pipeline.sh)
so it runs end-to-end with a single command and produces a consistently
organized project directory every time.

## Repository Structure

```
melanoma-rnaseq-qc-pipeline/
├── README.md
├── LICENSE
├── CONTRIBUTING.md
├── environment.yml              # conda environment (SRA Toolkit, FastQC, fastp, MultiQC)
├── requirements.txt             # Python deps for scripts/tests (matplotlib, numpy, pytest)
├── .gitignore
├── scripts/
│   ├── pipeline.sh              # main end-to-end QC/preprocessing pipeline
│   ├── generate_figures.py      # regenerates results/figures/ from QC summary tables
│   └── generate_diagrams.py     # regenerates the original workflow/biology diagrams
├── data/
│   └── README.md                # how to obtain the raw SRR018266 data (not redistributed)
├── results/
│   ├── multiqc_summary/         # extracted QC numbers (CSV) — the source of truth for all figures
│   │   ├── qc_summary.csv
│   │   ├── filtering_result.csv
│   │   ├── base_composition_after_filtering.csv
│   │   └── fastqc_general_stats.csv
│   └── figures/                 # generated PNG charts (see Results below)
├── images/
│   ├── diagrams/                # original workflow + biology illustrations
│   └── screenshots/             # original pipeline-run screenshots (renamed, organized)
├── docs/
│   └── report/                  # full written report — Markdown, DOCX, and PDF
├── tests/
│   ├── test_pipeline.py         # pytest suite (structure, data integrity, figure generation)
│   └── fixtures/                # tiny synthetic paired-end FASTQ files used only by the tests
└── .github/workflows/tests.yml  # CI: runs pytest on every push/PR
```

## Requirements

**Pipeline (Bash):**
- Linux (developed/tested on Ubuntu)
- [SRA Toolkit](https://github.com/ncbi/sra-tools) (`prefetch`, `fasterq-dump`) ≥ 2.11
- [FastQC](https://www.bioinformatics.babraham.ac.uk/projects/fastqc/) ≥ 0.11
- [fastp](https://github.com/OpenGene/fastp) ≥ 0.20
- [MultiQC](https://multiqc.info/) ≥ 1.13

**Scripts / tests (Python):**
- Python ≥ 3.9, `matplotlib`, `numpy`, `pytest` (see `requirements.txt`)

## Installation

```bash
# Clone
git clone https://github.com/<your-username>/melanoma-rnaseq-qc-pipeline.git
cd melanoma-rnaseq-qc-pipeline

# Option A: conda (recommended — installs the bioinformatics tools too)
conda env create -f environment.yml
conda activate melanoma-rnaseq-qc

# Option B: Python-only (for the plotting/tests; install the Bash-side
# tools separately via apt/conda/bioconda if you want to re-run the wet pipeline)
pip install -r requirements.txt
```

## Usage

Run the full pipeline against any paired-end SRA accession:

```bash
chmod +x scripts/pipeline.sh
./scripts/pipeline.sh SRR018266 ~/RNASeq_Pipeline
```

This creates the following structure under `~/RNASeq_Pipeline` (the exact
layout used during development):

```
RNASeq_Pipeline/
├── raw_data/       # downloaded .sra + raw FASTQ
├── trimmed/        # fastp-trimmed FASTQ
├── fastqc_before/  # FastQC HTML/zip for raw reads
├── fastqc_after/   # FastQC HTML/zip for trimmed reads
├── results/        # fastp.html / fastp.json
├── multiqc/        # multiqc_report.html + multiqc_data/
├── logs/           # one log file per pipeline step
└── scripts/
```

Regenerate the QC charts or diagrams (used in this README and the report)
from the recorded summary data at any time:

```bash
python scripts/generate_figures.py     # -> results/figures/*.png
python scripts/generate_diagrams.py    # -> images/diagrams/*.png
```

## Results

All figures below are generated directly from the real fastp / FastQC /
MultiQC output recorded for `SRR018266` — see
[`results/multiqc_summary/`](results/multiqc_summary/) for the source
numbers and [`scripts/generate_figures.py`](scripts/generate_figures.py) for
the plotting code.

### Summary statistics

| Metric | Before filtering | After filtering |
|---|---:|---:|
| Total reads | 29,714,092 | 18,439,300 |
| Total bases | 1.52 Gb | 940.14 Mb |
| Q20 rate | 62.58% | 100.00% |
| Q30 rate | 62.58% | 100.00% |
| GC content | 47.59% | 46.98% |
| Mean read length | 51 bp | 50 bp |
| Duplication rate | 12.89% | 12.89% |

*(fastp 0.20.1, paired-end 51+51 cycles, Q20 quality filter, insert-size peak 51 bp.)*

### Read count & filtering outcome

<p float="left">
  <img src="results/figures/01_reads_before_after.png" width="48%"/>
  <img src="results/figures/08_pipeline_funnel.png" width="48%"/>
</p>

`fastp` removed **37.4%** of reads for low quality and **0.5%** for excess
ambiguous (`N`) bases; **0%** were discarded for being too short — leaving
**18.4M** clean, high-confidence read pairs.

<p align="center">
  <img src="results/figures/04_filtering_breakdown.png" width="55%"/>
</p>

### Base quality (Q20/Q30) and GC content

<p float="left">
  <img src="results/figures/02_q20_q30_before_after.png" width="48%"/>
  <img src="results/figures/03_gc_content_before_after.png" width="48%"/>
</p>

Every base in the filtered output meets the Q20 (and Q30) threshold by
construction, since `fastp` was run with `--qualified_quality_phred 20`; GC
content stays essentially unchanged (47.6% → 47.0%), consistent with quality
trimming rather than compositional bias.

### Base composition & per-mate duplication

<p float="left">
  <img src="results/figures/05_base_composition_after_filtering.png" width="48%"/>
  <img src="results/figures/06_fastqc_duplication_gc_by_mate.png" width="48%"/>
</p>

### Per-base quality profile (reconstructed)

<p align="center">
  <img src="results/figures/07_per_base_quality_before_filtering.png" width="70%"/>
</p>

*This panel reproduces the shape of fastp's own "before filtering: read 1
quality" plot (see [`images/screenshots/15_fastp_before_filtering_quality.png`](images/screenshots/15_fastp_before_filtering_quality.png)
for the original) as a clean, reproducible vector figure.*

### Original tool screenshots

The unmodified screenshots captured during the actual pipeline run — FastQC,
fastp, and MultiQC in action — are kept in
[`images/screenshots/`](images/screenshots/) for provenance, including the
GEO accession record, the final MultiQC dashboard, and the fastp summary
table that the numbers above were transcribed from.

## Testing

The test suite validates repository structure, pipeline-script sanity
(syntax, required-tool checks), the internal consistency of the recorded QC
numbers (e.g., read counts drop after filtering, percentages sum to 100,
Q20 doesn't get worse after filtering), and that the figure/diagram
generation scripts run cleanly — all without requiring the SRA
Toolkit/FastQC/fastp/MultiQC binaries themselves, so it runs anywhere.

```bash
pip install -r requirements.txt
pytest -v
```

CI runs the same suite automatically on every push via
[`.github/workflows/tests.yml`](.github/workflows/tests.yml).

## Report

The full written report — introduction, methodology, results, and
conclusion — is available in [`docs/report/`](docs/report/) in three
formats:

- [`report.md`](docs/report/report.md) — source Markdown
- [`Melanoma_RNASeq_QC_Report.docx`](docs/report/Melanoma_RNASeq_QC_Report.docx)
- [`Melanoma_RNASeq_QC_Report.pdf`](docs/report/Melanoma_RNASeq_QC_Report.pdf)

## Data Availability

Raw sequencing data is **not redistributed** in this repository (multi-GB
FASTQ files don't belong in Git). Fetch it directly from NCBI SRA with the
pipeline script itself, or manually:

```bash
prefetch SRR018266
fasterq-dump SRR018266 --split-files
```

See [`data/README.md`](data/README.md) for details. The `tests/fixtures/`
directory contains only tiny, clearly-labeled **synthetic** FASTQ files used
to sanity-check FASTQ-format handling in CI — they are not real sequencing
reads.

## References

1. Andrews, S. (2010). *FastQC: A Quality Control Tool for High Throughput Sequence Data.* Babraham Bioinformatics.
2. Chen, S., Zhou, Y., Chen, Y., & Gu, J. (2018). *fastp: an ultra-fast all-in-one FASTQ preprocessor.* Bioinformatics, 34(17), i884–i890.
3. Ewels, P., Magnusson, M., Lundin, S., & Käller, M. (2016). *MultiQC: summarize analysis results for multiple tools and samples in a single report.* Bioinformatics, 32(19), 3047–3048.
4. National Center for Biotechnology Information (NCBI). *Sequence Read Archive (SRA).* https://www.ncbi.nlm.nih.gov/sra
5. Leinonen, R., Sugawara, H., & Shumway, M. (2011). *The Sequence Read Archive.* Nucleic Acids Research, 39(Database Issue), D19–D21.

## License

Released under the [MIT License](LICENSE).
