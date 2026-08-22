#!/usr/bin/env bash
#
# pipeline.sh — RNA-Seq QC & preprocessing pipeline
#
# Downloads a paired-end RNA-Seq run from NCBI SRA, converts it to FASTQ,
# profiles read quality with FastQC, trims/filters with fastp, re-profiles
# the cleaned reads, and rolls everything up into one MultiQC report.
#
# Dataset used for this project: SRR018266 (501Mel human melanoma cell line,
# GEO accession GSM506404).
#
# Usage:
#   ./scripts/pipeline.sh <SRA_ACCESSION> [output_dir]
#
# Example:
#   ./scripts/pipeline.sh SRR018266 ~/RNASeq_Pipeline
#
# Requires on PATH: prefetch, fasterq-dump (SRA Toolkit), fastqc, fastp, multiqc
set -euo pipefail

ACCESSION="${1:-SRR018266}"
PROJECT_DIR="${2:-$HOME/RNASeq_Pipeline}"
THREADS="${THREADS:-4}"

RAW_DIR="$PROJECT_DIR/raw_data"
TRIMMED_DIR="$PROJECT_DIR/trimmed"
FASTQC_BEFORE_DIR="$PROJECT_DIR/fastqc_before"
FASTQC_AFTER_DIR="$PROJECT_DIR/fastqc_after"
MULTIQC_DIR="$PROJECT_DIR/multiqc"
RESULTS_DIR="$PROJECT_DIR/results"
LOG_DIR="$PROJECT_DIR/logs"

mkdir -p "$RAW_DIR" "$TRIMMED_DIR" "$FASTQC_BEFORE_DIR" "$FASTQC_AFTER_DIR" \
         "$MULTIQC_DIR" "$RESULTS_DIR" "$LOG_DIR"

log() { echo -e "\n\033[1;35m$*\033[0m"; }

check_tool() {
    command -v "$1" >/dev/null 2>&1 || {
        echo "ERROR: required tool '$1' not found on PATH." >&2
        exit 1
    }
}

for tool in prefetch fasterq-dump fastqc fastp multiqc; do
    check_tool "$tool"
done

# ---------------------------------------------------------------------------
# 1. Download the run from NCBI SRA
# ---------------------------------------------------------------------------
log "Step 1/5 — Downloading $ACCESSION from NCBI SRA..."
if [ ! -f "$RAW_DIR/${ACCESSION}.sra" ] && [ ! -f "$RAW_DIR/${ACCESSION}_1.fastq" ]; then
    prefetch "$ACCESSION" --output-directory "$RAW_DIR" 2>&1 | tee "$LOG_DIR/01_prefetch.log"
else
    echo "  -> $ACCESSION already present, skipping download."
fi

# ---------------------------------------------------------------------------
# 2. Convert SRA -> paired-end FASTQ
# ---------------------------------------------------------------------------
log "Step 2/5 — Converting SRA to paired-end FASTQ..."
if [ ! -f "$RAW_DIR/${ACCESSION}_1.fastq" ]; then
    fasterq-dump "$RAW_DIR/${ACCESSION}/${ACCESSION}.sra" \
        --split-files \
        --outdir "$RAW_DIR" \
        --threads "$THREADS" 2>&1 | tee "$LOG_DIR/02_fasterq_dump.log"
else
    echo "  -> FASTQ files already present, skipping conversion."
fi

R1="$RAW_DIR/${ACCESSION}_1.fastq"
R2="$RAW_DIR/${ACCESSION}_2.fastq"

# ---------------------------------------------------------------------------
# 3. Raw-read quality control (FastQC, before trimming)
# ---------------------------------------------------------------------------
log "Step 3/5 — Running FastQC on raw reads..."
fastqc "$R1" "$R2" --outdir "$FASTQC_BEFORE_DIR" --threads "$THREADS" \
    2>&1 | tee "$LOG_DIR/03_fastqc_before.log"

# ---------------------------------------------------------------------------
# 4. Adapter / quality trimming (fastp)
# ---------------------------------------------------------------------------
log "Step 4/5 — Running fastp trimming and filtering..."
fastp \
    -i "$R1" -I "$R2" \
    -o "$TRIMMED_DIR/${ACCESSION}_1.trimmed.fastq" \
    -O "$TRIMMED_DIR/${ACCESSION}_2.trimmed.fastq" \
    --thread "$THREADS" \
    --qualified_quality_phred 20 \
    --length_required 36 \
    --detect_adapter_for_pe \
    --json "$RESULTS_DIR/fastp.json" \
    --html "$RESULTS_DIR/fastp.html" \
    2>&1 | tee "$LOG_DIR/04_fastp.log"

# ---------------------------------------------------------------------------
# 5. Post-trim quality control (FastQC, after trimming) + MultiQC rollup
# ---------------------------------------------------------------------------
log "Step 5/5 — Running FastQC on trimmed reads and aggregating with MultiQC..."
fastqc "$TRIMMED_DIR/${ACCESSION}_1.trimmed.fastq" \
       "$TRIMMED_DIR/${ACCESSION}_2.trimmed.fastq" \
       --outdir "$FASTQC_AFTER_DIR" --threads "$THREADS" \
       2>&1 | tee "$LOG_DIR/05_fastqc_after.log"

multiqc "$PROJECT_DIR" --outdir "$MULTIQC_DIR" \
    2>&1 | tee "$LOG_DIR/06_multiqc.log"

log "Pipeline complete."
echo "  Raw reads      : $RAW_DIR"
echo "  Trimmed reads  : $TRIMMED_DIR"
echo "  FastQC (before): $FASTQC_BEFORE_DIR"
echo "  FastQC (after) : $FASTQC_AFTER_DIR"
echo "  fastp report   : $RESULTS_DIR/fastp.html"
echo "  MultiQC report : $MULTIQC_DIR/multiqc_report.html"
