# RNA-Seq Data Quality Control and Preprocessing Pipeline Using Linux
### A Human Melanoma (501Mel) Case Study

**Submitted by:** Abhirama S Kashyap, M.Sc. Bioinformatics
**Submitted to:** Department of Bioinformatics, JSS Academy of Higher Education & Research (JSS AHER)
**Internship Organization:** Biogrademy.com

> This is the Markdown source for the full report. See
> [`Melanoma_RNASeq_QC_Report.docx`](Melanoma_RNASeq_QC_Report.docx) and
> [`Melanoma_RNASeq_QC_Report.pdf`](Melanoma_RNASeq_QC_Report.pdf) for the
> fully designed, illustrated versions with all figures embedded.

---

## Abstract

Raw RNA-Seq reads carry technical noise — low-quality base calls, residual
adapter sequence, and occasional ambiguous bases — that must be removed
before the data can be trusted for downstream analysis. This project builds
and validates a reproducible, Linux/Bash-based quality-control and
preprocessing pipeline for paired-end RNA-Seq data, using a publicly
available human melanoma (501Mel cell line) dataset from the NCBI Sequence
Read Archive (SRR018266 / GEO GSM506404).

The workflow chains together the SRA Toolkit, FastQC, fastp, and MultiQC
into a single automated script. Applied to this dataset, the pipeline
reduced 29.71 million raw read pairs to 18.44 million high-confidence reads
(a 62.1% pass rate), raised the Q20 base-quality rate from 62.6% to 100%,
and held GC content essentially constant (47.6% → 47.0%) — confirming that
filtering removed technical noise without introducing compositional bias.
The resulting reads are ready for alignment, transcript quantification, or
differential expression analysis.

## 1. Introduction

RNA-Seq is one of the most widely used methods for investigating gene
expression at the transcriptome scale. It appears throughout genomics,
molecular biology, and biomedical research — anywhere scientists need to
look at how cells work, track down genes tied to disease, or map out
biological pathways. Compared to older expression-profiling methods, it is
more sensitive, more accurate, and can detect transcripts that other
techniques miss.

Raw RNA-Seq data, however, cannot usually be analyzed straight away because
sequencing often introduces low-quality reads, adapter contamination, and
other technical artifacts that must be removed first. That is the gap this
project addresses — a Linux-based quality-control pipeline developed with
the SRA Toolkit, FastQC, fastp, and MultiQC, using a publicly available
human melanoma RNA-Seq dataset to produce clean, analysis-ready reads.

## 2. Objectives

- To obtain a human melanoma RNA-Seq dataset that is publicly accessible from the NCBI Sequence Read Archive (SRA).
- To use the SRA Toolkit to convert SRA files into FASTQ format.
- To use FastQC to assess the quality of raw sequencing reads.
- To filter the sequencing reads using fastp and remove low-quality bases as part of preprocessing.
- To use MultiQC to create a combined quality-assessment report.
- To organize the procedure into a preprocessing pipeline that is repeatable and structured.

## 3. Materials and Methods

### 3.1 Dataset

| Field | Value |
|---|---|
| SRA Run Accession | SRR018266 |
| GEO Sample | GSM506404 |
| GEO Series | GSE17593 / GSE20156 |
| Cell line | 501Mel (human melanoma) |
| Organism | *Homo sapiens* |
| Library strategy | RNA-Seq, paired-end, cDNA |
| Sequencing platform | Illumina Genome Analyzer II |
| Submitting lab | Broad Institute, Cancer Program |
| Read length | 51 bp × 2 (paired-end) |
| Total raw reads | 29,714,092 |

### 3.2 System Configuration

The pipeline was developed and executed on an Ubuntu Linux environment
(virtualized via Oracle VirtualBox), using a standard Bash shell and
command-line bioinformatics tools installed from their respective official
distributions.

### 3.3 Software Used

| Tool | Role |
|---|---|
| Ubuntu / Bash | Operating system and shell scripting to automate the pipeline |
| SRA Toolkit (prefetch, fasterq-dump) | Download SRA runs and convert them to paired-end FASTQ |
| FastQC | Assess raw and post-trim read quality |
| fastp | Adapter removal, quality filtering, and trimming |
| MultiQC | Aggregate FastQC and fastp outputs into one report |

### 3.4 Methodology

The RNA-Seq preprocessing workflow comprises five main steps. The dataset
was downloaded from the NCBI SRA database using the SRA Toolkit and
converted into paired-end FASTQ files. The raw sequencing reads were then
checked for quality using FastQC to detect any potential problems such as
low-quality bases, adapter contamination, GC content variation, sequence
duplication, and overrepresented sequences.

Subsequently, the raw reads were preprocessed with fastp to remove
low-quality bases and filter out low-quality reads, generating detailed
quality reports in the process. The quality of the sequencing data was then
reconfirmed via a second round of FastQC on the trimmed reads. Finally,
MultiQC combined the FastQC and fastp outputs into a single interactive
report. The complete workflow was wrapped into a single shell script
(`scripts/pipeline.sh`) to keep the pipeline structured and reproducible.

### 3.5 Workflow Diagram

See [`images/diagrams/workflow_diagram.png`](../../images/diagrams/workflow_diagram.png).

## 4. Results and Discussion

The RNA-Seq preprocessing pipeline was successfully implemented on Ubuntu
Linux using Bash and open-source bioinformatics tools. The melanoma RNA-Seq
dataset (SRR018266) was downloaded from NCBI SRA and converted into
paired-end FASTQ files using the SRA Toolkit.

### 4.1 Raw-Read Quality (Before Filtering)

FastQC was run first to establish a baseline. Per-base quality scores were
high across both reads, adapter contamination was minimal, and GC content
lined up with what would be expected from human transcriptomic data.
Duplication and overrepresented-sequence warnings appeared, but that is
expected in RNA-Seq — highly expressed transcripts naturally turn up as
duplicates.

### 4.2 Trimming and Filtering (fastp)

fastp handled the trimming and filtering — stripping low-quality bases and
discarding reads beyond salvaging (Q20 quality-phred filter, minimum length
36 bp, automatic paired-end adapter detection).

| Metric | Before filtering | After filtering |
|---|---:|---:|
| Total reads | 29,714,092 | 18,439,300 |
| Total bases | 1.52 Gb | 940.14 Mb |
| Q20 rate | 62.58% | 100.00% |
| Q30 rate | 62.58% | 100.00% |
| GC content | 47.59% | 46.98% |
| Mean read length | 51 bp | 50 bp |
| Duplication rate | 12.89% | 12.89% |

| Category | Reads | Percent |
|---|---:|---:|
| Passed filters | 18,439,300 | 62.06% |
| Low quality | 11,119,388 | 37.42% |
| Too many N | 155,404 | 0.52% |
| Too short | 0 | 0.00% |

### 4.3 Post-Trim Quality (After Filtering)

After trimming, the reads were checked again to confirm the filtering was
effective. Per-base nucleotide composition came out stable and
well-balanced, and adapter contamination stayed low compared to the raw
data. GC content shifted only marginally (47.59% → 46.98%), consistent with
quality-based trimming that is not biased toward any particular base
composition.

### 4.4 Aggregated Report (MultiQC)

MultiQC pulled the FastQC and fastp outputs together into one interactive
report, making it much faster to review the whole workflow at a glance. By
the end of the run, the project directory was left in a clean, organized
state — raw data, trimmed reads, QC reports, and logs all sitting in their
own folders.

## 5. Conclusion

This project set out to build a Linux-based preprocessing and QC pipeline
for RNA-Seq data. Using a publicly available human melanoma dataset, the
workflow covered everything from downloading and converting the raw SRA
files to assessing quality with FastQC, trimming with fastp, and rolling it
all up into a single MultiQC report.

The result was cleaner data: low-quality reads were filtered out, GC
content stayed within a normal range, and adapter contamination was kept to
a minimum. 62.1% of raw reads (18.44 million read pairs) survived filtering
with 100% of retained bases at or above Q20 — up from 62.6% before
filtering. The processed reads should hold up well for downstream work such
as alignment, transcript quantification, or differential expression
analysis.

More broadly, this project is a reminder of how much quality control
matters before any real analysis begins, and how far a few well-established
Linux tools can take you when it comes to keeping an RNA-Seq workflow
reproducible.

## References

1. Andrews, S. (2010). *FastQC: A Quality Control Tool for High Throughput Sequence Data.* Babraham Bioinformatics.
2. Chen, S., Zhou, Y., Chen, Y., & Gu, J. (2018). *fastp: an ultra-fast all-in-one FASTQ preprocessor.* Bioinformatics, 34(17), i884–i890.
3. Ewels, P., Magnusson, M., Lundin, S., & Käller, M. (2016). *MultiQC: summarize analysis results for multiple tools and samples in a single report.* Bioinformatics, 32(19), 3047–3048.
4. National Center for Biotechnology Information (NCBI). *Sequence Read Archive (SRA).* https://www.ncbi.nlm.nih.gov/sra
5. Leinonen, R., Sugawara, H., & Shumway, M. (2011). *The Sequence Read Archive.* Nucleic Acids Research, 39(Database Issue), D19–D21.
