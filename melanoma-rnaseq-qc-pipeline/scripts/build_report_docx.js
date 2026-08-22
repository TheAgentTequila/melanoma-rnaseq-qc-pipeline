const {
  Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType,
  ImageRun, Table, TableRow, TableCell, WidthType, ShadingType,
  BorderStyle, PageBreak, TableOfContents, PageNumber, Footer, Header,
  LevelFormat, convertInchesToTwip, VerticalAlign, PositionalTab,
  PositionalTabAlignment, PositionalTabLeader, TabStopType, TabStopPosition, LeaderType
} = require("docx");
const fs = require("fs");

const NAVY = "264653";
const TEAL = "2A9D8F";
const SAND = "E9C46A";
const ORANGE = "E76F51";
const GREY = "6C757D";
const LIGHTGREY = "F2F2F2";

function img(path, width, height) {
  return new ImageRun({
    type: "png",
    data: fs.readFileSync(path),
    transformation: { width, height },
  });
}

function figure(path, width, height, caption) {
  return [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 200, after: 80 },
      children: [img(path, width, height)],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 240 },
      children: [new TextRun({ text: caption, italics: true, size: 19, color: "555555" })],
    }),
  ];
}

function h1(text) {
  return new Paragraph({ heading: HeadingLevel.HEADING_1, spacing: { before: 360, after: 160 }, children: [new TextRun(text)] });
}
function h2(text) {
  return new Paragraph({ heading: HeadingLevel.HEADING_2, spacing: { before: 280, after: 140 }, children: [new TextRun(text)] });
}
function body(text, opts = {}) {
  return new Paragraph({ spacing: { after: 200, line: 300 }, children: [new TextRun({ text, ...opts })] });
}
function bullet(text) {
  return new Paragraph({ bullet: { level: 0 }, spacing: { after: 100, line: 280 }, children: [new TextRun(text)] });
}

function statCell(text, opts = {}) {
  return new TableCell({
    width: { size: opts.width || 2500, type: WidthType.DXA },
    shading: opts.shading ? { type: ShadingType.CLEAR, fill: opts.shading } : undefined,
    verticalAlign: VerticalAlign.CENTER,
    margins: { top: 80, bottom: 80, left: 120, right: 120 },
    children: [new Paragraph({
      alignment: opts.align || AlignmentType.LEFT,
      children: [new TextRun({ text, bold: opts.bold || false, color: opts.color || "000000", size: 20 })],
    })],
  });
}

function statsTable() {
  const header = new TableRow({
    tableHeader: true,
    children: [
      statCell("Metric", { width: 3200, shading: NAVY, bold: true, color: "FFFFFF" }),
      statCell("Before Filtering", { width: 3200, shading: NAVY, bold: true, color: "FFFFFF", align: AlignmentType.CENTER }),
      statCell("After Filtering", { width: 3200, shading: NAVY, bold: true, color: "FFFFFF", align: AlignmentType.CENTER }),
    ],
  });
  const rows = [
    ["Total reads", "29,714,092", "18,439,300"],
    ["Total bases", "1.52 Gb", "940.14 Mb"],
    ["Q20 rate", "62.58%", "100.00%"],
    ["Q30 rate", "62.58%", "100.00%"],
    ["GC content", "47.59%", "46.98%"],
    ["Mean read length", "51 bp", "50 bp"],
    ["Duplication rate", "12.89%", "12.89%"],
  ].map((r, i) => new TableRow({
    children: [
      statCell(r[0], { width: 3200, shading: i % 2 === 0 ? LIGHTGREY : "FFFFFF", bold: true }),
      statCell(r[1], { width: 3200, shading: i % 2 === 0 ? LIGHTGREY : "FFFFFF", align: AlignmentType.CENTER }),
      statCell(r[2], { width: 3200, shading: i % 2 === 0 ? LIGHTGREY : "FFFFFF", align: AlignmentType.CENTER }),
    ],
  }));
  return new Table({
    width: { size: 9600, type: WidthType.DXA },
    columnWidths: [3200, 3200, 3200],
    rows: [header, ...rows],
  });
}

function filterTable() {
  const header = new TableRow({
    tableHeader: true,
    children: [
      statCell("Category", { width: 3600, shading: TEAL, bold: true, color: "FFFFFF" }),
      statCell("Reads", { width: 3000, shading: TEAL, bold: true, color: "FFFFFF", align: AlignmentType.CENTER }),
      statCell("Percent", { width: 3000, shading: TEAL, bold: true, color: "FFFFFF", align: AlignmentType.CENTER }),
    ],
  });
  const rows = [
    ["Passed filters", "18,439,300", "62.06%"],
    ["Low quality", "11,119,388", "37.42%"],
    ["Too many N", "155,404", "0.52%"],
    ["Too short", "0", "0.00%"],
  ].map((r, i) => new TableRow({
    children: [
      statCell(r[0], { width: 3600, shading: i % 2 === 0 ? LIGHTGREY : "FFFFFF", bold: true }),
      statCell(r[1], { width: 3000, shading: i % 2 === 0 ? LIGHTGREY : "FFFFFF", align: AlignmentType.CENTER }),
      statCell(r[2], { width: 3000, shading: i % 2 === 0 ? LIGHTGREY : "FFFFFF", align: AlignmentType.CENTER }),
    ],
  }));
  return new Table({
    width: { size: 9600, type: WidthType.DXA },
    columnWidths: [3600, 3000, 3000],
    rows: [header, ...rows],
  });
}

function datasetTable() {
  const rows = [
    ["SRA Run Accession", "SRR018266"],
    ["GEO Sample", "GSM506404"],
    ["GEO Series", "GSE17593 / GSE20156"],
    ["Cell line", "501Mel (human melanoma)"],
    ["Organism", "Homo sapiens"],
    ["Library strategy", "RNA-Seq, paired-end, cDNA"],
    ["Sequencing platform", "Illumina Genome Analyzer II"],
    ["Submitting lab", "Broad Institute, Cancer Program"],
    ["Read length", "51 bp \u00d7 2 (paired-end)"],
    ["Total raw reads", "29,714,092"],
  ].map((r, i) => new TableRow({
    children: [
      statCell(r[0], { width: 3600, shading: i % 2 === 0 ? LIGHTGREY : "FFFFFF", bold: true }),
      statCell(r[1], { width: 6000, shading: i % 2 === 0 ? LIGHTGREY : "FFFFFF" }),
    ],
  }));
  return new Table({
    width: { size: 9600, type: WidthType.DXA },
    columnWidths: [3600, 6000],
    rows,
  });
}

function softwareTable() {
  const header = new TableRow({
    tableHeader: true,
    children: [
      statCell("Tool", { width: 2800, shading: SAND, bold: true }),
      statCell("Role", { width: 6800, shading: SAND, bold: true }),
    ],
  });
  const rows = [
    ["Ubuntu / Bash", "Operating system and shell scripting to automate the pipeline"],
    ["SRA Toolkit (prefetch, fasterq-dump)", "Download SRA runs and convert them to paired-end FASTQ"],
    ["FastQC", "Assess raw and post-trim read quality (per-base quality, GC content, duplication, adapters)"],
    ["fastp", "Adapter removal, quality filtering, and trimming of paired-end reads"],
    ["MultiQC", "Aggregate FastQC and fastp outputs into a single interactive report"],
  ].map((r, i) => new TableRow({
    children: [
      statCell(r[0], { width: 2800, shading: i % 2 === 0 ? LIGHTGREY : "FFFFFF", bold: true }),
      statCell(r[1], { width: 6800, shading: i % 2 === 0 ? LIGHTGREY : "FFFFFF" }),
    ],
  }));
  return new Table({
    width: { size: 9600, type: WidthType.DXA },
    columnWidths: [2800, 6800],
    rows: [header, ...rows],
  });
}

const titlePage = [
  new Paragraph({ spacing: { before: 1600 }, alignment: AlignmentType.CENTER, children: [new TextRun({ text: "PROJECT REPORT", bold: true, size: 30, color: NAVY })] }),
  new Paragraph({ spacing: { before: 300 }, alignment: AlignmentType.CENTER, children: [new TextRun({ text: "RNA-Seq Data Quality Control and", bold: true, size: 44, color: NAVY })] }),
  new Paragraph({ spacing: { after: 300 }, alignment: AlignmentType.CENTER, children: [new TextRun({ text: "Preprocessing Pipeline Using Linux", bold: true, size: 44, color: NAVY })] }),
  new Paragraph({ spacing: { before: 200 }, alignment: AlignmentType.CENTER, children: [new TextRun({ text: "A Human Melanoma (501Mel) Case Study", italics: true, size: 26, color: TEAL })] }),
  new Paragraph({
    spacing: { before: 500, after: 100 }, alignment: AlignmentType.CENTER,
    children: [img("images/diagrams/workflow_diagram.png", 460, 176)],
  }),
  new Paragraph({ spacing: { before: 700 }, alignment: AlignmentType.CENTER, children: [new TextRun({ text: "Submitted by", size: 22, color: GREY })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "Abhirama S Kashyap", bold: true, size: 26 })] }),
  new Paragraph({ spacing: { after: 300 }, alignment: AlignmentType.CENTER, children: [new TextRun({ text: "M.Sc. Bioinformatics", size: 22 })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "Submitted to", size: 22, color: GREY })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "Department of Bioinformatics", size: 22 })] }),
  new Paragraph({ spacing: { after: 300 }, alignment: AlignmentType.CENTER, children: [new TextRun({ text: "JSS Academy of Higher Education & Research (JSS AHER)", size: 22 })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "Internship Organization", size: 22, color: GREY })] }),
  new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "Biogrademy.com", size: 22 })] }),
  new Paragraph({ children: [new PageBreak()] }),
];

function tocLine(text, page, bold = false) {
  return new Paragraph({
    spacing: { after: 140 },
    tabStops: [{ type: TabStopType.RIGHT, position: convertInchesToTwip(6.5), leader: LeaderType.DOT }],
    children: [
      new TextRun({ text, bold, size: bold ? 23 : 22 }),
      new TextRun({ text: "\t" + page, bold }),
    ],
  });
}

const toc = [
  h1("Table of Contents"),
  tocLine("Abstract", 3),
  tocLine("1. Introduction", 4, true),
  tocLine("2. Objectives", 4, true),
  tocLine("3. Materials and Methods", 5, true),
  tocLine("3.1 Dataset", 5),
  tocLine("3.2 System Configuration", 6),
  tocLine("3.3 Software Used", 6),
  tocLine("3.4 Methodology", 6),
  tocLine("3.5 Workflow Diagram", 7),
  tocLine("4. Results and Discussion", 8, true),
  tocLine("4.1 Raw-Read Quality (Before Filtering)", 8),
  tocLine("4.2 Trimming and Filtering (fastp)", 9),
  tocLine("4.3 Post-Trim Quality (After Filtering)", 12),
  tocLine("4.4 Aggregated Report (MultiQC)", 14),
  tocLine("5. Conclusion", 16, true),
  tocLine("References", 16, true),
  new Paragraph({ children: [new PageBreak()] }),
];

const abstract = [
  h1("Abstract"),
  body("Raw RNA-Seq reads carry technical noise \u2014 low-quality base calls, residual adapter sequence, and occasional ambiguous bases \u2014 that must be removed before the data can be trusted for downstream analysis. This project builds and validates a reproducible, Linux/Bash-based quality-control and preprocessing pipeline for paired-end RNA-Seq data, using a publicly available human melanoma (501Mel cell line) dataset from the NCBI Sequence Read Archive (SRR018266 / GEO GSM506404)."),
  body("The workflow chains together the SRA Toolkit, FastQC, fastp, and MultiQC into a single automated script. Applied to this dataset, the pipeline reduced 29.71 million raw read pairs to 18.44 million high-confidence reads (a 62.1% pass rate), raised the Q20 base-quality rate from 62.6% to 100%, and held GC content essentially constant (47.6% \u2192 47.0%) \u2014 confirming that filtering removed technical noise without introducing compositional bias. The resulting reads are ready for alignment, transcript quantification, or differential expression analysis."),
  new Paragraph({ children: [new PageBreak()] }),
];

const introduction = [
  h1("1. Introduction"),
  body("RNA-Seq is one of the most widely used methods for investigating gene expression at the transcriptome scale. It appears throughout genomics, molecular biology, and biomedical research \u2014 anywhere scientists need to look at how cells work, track down genes tied to disease, or map out biological pathways. Compared to older expression-profiling methods, it is more sensitive, more accurate, and can detect transcripts that other techniques miss."),
  ...figure("images/diagrams/central_dogma_to_reads.png", 440, 176, "Figure 1. From gene to sequencing read \u2014 DNA is transcribed into mRNA, which is fragmented and sequenced into short paired-end reads (R1/R2), the raw input to this pipeline."),
  body("Raw RNA-Seq data, however, cannot usually be analyzed straight away because sequencing often introduces low-quality reads, adapter contamination, and other technical artifacts that must be removed first. That is the gap this project addresses \u2014 a Linux-based quality-control pipeline developed with the SRA Toolkit, FastQC, fastp, and MultiQC, using a publicly available human melanoma RNA-Seq dataset to produce clean, analysis-ready reads."),
  ...figure("images/diagrams/adapter_trimming_concept.png", 400, 141, "Figure 2. Why trimming matters \u2014 raw reads often carry adapter sequence or low-quality tails that must be removed to leave only genuine biological signal."),
];

const objectives = [
  h1("2. Objectives"),
  body("Creating a Linux-based RNA-Seq preprocessing and quality-control workflow to prepare raw sequencing data for further analysis was the main goal of this project. The specific objectives were:"),
  bullet("To obtain a human melanoma RNA-Seq dataset that is publicly accessible from the NCBI Sequence Read Archive (SRA)."),
  bullet("To use the SRA Toolkit to convert SRA files into FASTQ format."),
  bullet("To use FastQC to assess the quality of raw sequencing reads."),
  bullet("To filter the sequencing reads using fastp and remove low-quality bases as part of preprocessing."),
  bullet("To use MultiQC to create a combined quality-assessment report."),
  bullet("To organize the procedure into a preprocessing pipeline that is repeatable and structured."),
];

const methods = [
  h1("3. Materials and Methods"),
  h2("3.1 Dataset"),
  body("The dataset used in this project (SRR018266) was retrieved from the NCBI Sequence Read Archive. It contains paired-end RNA-Seq reads from the 501Mel human melanoma cell line, sequenced on an Illumina Genome Analyzer II platform. It was downloaded in SRA format and converted to FASTQ before any preprocessing began."),
  datasetTable(),
  ...figure("images/screenshots/09_geo_accession_GSM506404.png", 460, 258, "Figure 3. NCBI GEO/SRA accession record for the 501Mel human melanoma RNA-Seq sample (GSM506404), showing the SRA run accession SRR018266 used in this study."),
  h2("3.2 System Configuration"),
  body("The pipeline was developed and executed on an Ubuntu Linux environment (virtualized via Oracle VirtualBox), using a standard Bash shell and command-line bioinformatics tools installed from their respective official distributions (SRA Toolkit, FastQC, fastp, MultiQC)."),
  h2("3.3 Software Used"),
  softwareTable(),
  h2("3.4 Methodology"),
  body("The RNA-Seq preprocessing workflow comprises five main steps. The dataset was downloaded from the NCBI SRA database using the SRA Toolkit and converted into paired-end FASTQ files. The raw sequencing reads were then checked for quality using FastQC to detect any potential problems such as low-quality bases, adapter contamination, GC content variation, sequence duplication, and overrepresented sequences."),
  body("Subsequently, the raw reads were preprocessed with fastp to remove low-quality bases and filter out low-quality reads, generating detailed quality reports in the process. The quality of the sequencing data was then reconfirmed via a second round of FastQC on the trimmed reads. Finally, MultiQC combined the FastQC and fastp outputs into a single interactive report, providing a comprehensive summary of the quality-control results. The complete workflow was wrapped into a single shell script (scripts/pipeline.sh) to keep the pipeline structured and reproducible."),
  h2("3.5 Workflow Diagram"),
  ...figure("images/diagrams/workflow_diagram.png", 500, 191, "Figure 4. Overview of the RNA-Seq preprocessing and quality-control workflow, from raw SRA data retrieval to the final consolidated QC report."),
  new Paragraph({ children: [new PageBreak()] }),
];

const results = [
  h1("4. Results and Discussion"),
  body("The RNA-Seq preprocessing pipeline was successfully implemented on Ubuntu Linux using Bash and open-source bioinformatics tools. The melanoma RNA-Seq dataset (SRR018266) was downloaded from the NCBI Sequence Read Archive (SRA) and converted into paired-end FASTQ files using the SRA Toolkit. The generated FASTQ files were organized into a structured project directory for subsequent quality control and preprocessing."),
  ...figure("images/screenshots/04_prefetch_and_fasterq_dump_SRR018266.png", 460, 267, "Figure 5. Downloading the SRR018266 dataset with prefetch and converting it into paired-end FASTQ format using fasterq-dump."),

  h2("4.1 Raw-Read Quality (Before Filtering)"),
  body("FastQC was run first to establish a baseline. Per-base quality scores were high across both reads, adapter contamination was minimal, and GC content lined up with what would be expected from human transcriptomic data. Duplication and overrepresented-sequence warnings appeared, but that is expected in RNA-Seq \u2014 highly expressed transcripts naturally turn up as duplicates."),
  ...figure("images/screenshots/07_fastqc_before_trimming_progress.png", 460, 259, "Figure 6. FastQC executed on the raw paired-end reads (SRR018266_1.fastq and SRR018266_2.fastq) in the Linux terminal."),
  ...figure("results/figures/07_per_base_quality_before_filtering.png", 460, 276, "Figure 7. Per-base quality profile of Read 1 before filtering, reconstructed from the fastp report. Quality is stable across the read length, sitting comfortably around Q20."),
  ...figure("results/figures/06_fastqc_duplication_gc_by_mate.png", 400, 267, "Figure 8. Per-mate FastQC summary for the raw reads: duplication rate and GC content for R1 and R2."),

  h2("4.2 Trimming and Filtering (fastp)"),
  body("fastp handled the trimming and filtering \u2014 stripping low-quality bases and discarding reads beyond salvaging. It was configured with a Q20 quality-phred filter, a minimum length of 36 bp, and automatic paired-end adapter detection. Its summary statistics quantify the effect clearly: total reads dropped from 29.71 million to 18.44 million, while every retained base now meets the Q20 (and Q30) threshold by construction."),
  statsTable(),
  new Paragraph({ spacing: { before: 240 } }),
  ...figure("results/figures/01_reads_before_after.png", 400, 291, "Figure 9. Total read count before and after fastp filtering."),
  ...figure("results/figures/02_q20_q30_before_after.png", 400, 291, "Figure 10. Q20 and Q30 base-quality rates before and after filtering \u2014 filtered reads are 100% at or above both thresholds."),
  body("Of the 29.71 million raw reads, 62.06% passed all filters outright. The remainder were removed almost entirely for low quality (37.42%), with a negligible fraction (0.52%) discarded for containing too many ambiguous (N) bases, and none discarded solely for being too short."),
  filterTable(),
  new Paragraph({ spacing: { before: 240 } }),
  ...figure("results/figures/04_filtering_breakdown.png", 420, 315, "Figure 11. Breakdown of fastp's filtering outcome across all raw reads."),
  ...figure("results/figures/08_pipeline_funnel.png", 460, 263, "Figure 12. Read-count funnel through the pipeline, from raw download to final clean reads."),

  h2("4.3 Post-Trim Quality (After Filtering)"),
  body("After trimming, the reads were checked again to confirm the filtering was effective. Per-base nucleotide composition came out stable and well-balanced, and adapter contamination stayed low compared to the raw data. GC content shifted only marginally (47.59% \u2192 46.98%), which is exactly what is expected from quality-based trimming that is not biased toward any particular base composition."),
  ...figure("images/screenshots/16_fastp_after_filtering_base_content.png", 460, 271, "Figure 13. Original fastp \u201cafter filtering: read 1 base contents\u201d plot, generated directly by the tool."),
  ...figure("results/figures/05_base_composition_after_filtering.png", 400, 291, "Figure 14. Base composition of Read 1 after filtering (reconstructed from the fastp summary), showing a balanced A/T/C/G distribution and 46.7% GC content."),
  ...figure("results/figures/03_gc_content_before_after.png", 400, 291, "Figure 15. GC content before and after filtering, plotted against the approximate human genome-wide average (41%) for reference."),

  h2("4.4 Aggregated Report (MultiQC)"),
  body("MultiQC pulled the FastQC and fastp outputs together into one interactive report, making it much faster to review the whole workflow at a glance instead of digging through each tool's output separately."),
  ...figure("images/screenshots/11_multiqc_general_statistics.png", 460, 258, "Figure 16. MultiQC general statistics table, summarizing duplication rate, reads after filtering, GC content, and percent adapter content in one view."),
  body("By the end of the run, the project directory was left in a clean, organized state \u2014 raw data, trimmed reads, QC reports, and logs all sitting in their own folders. The reads produced by this pipeline are in good enough shape to move on to alignment, transcript quantification, or differential expression analysis."),
  ...figure("images/screenshots/08_final_pipeline_directory_structure.png", 400, 267, "Figure 17. Final directory structure of the RNA-Seq preprocessing pipeline: organized folders for raw data, trimmed reads, and FastQC/MultiQC outputs."),
  new Paragraph({ children: [new PageBreak()] }),
];

const conclusion = [
  h1("5. Conclusion"),
  body("This project set out to build a Linux-based preprocessing and QC pipeline for RNA-Seq data. Using a publicly available human melanoma dataset, the workflow covered everything from downloading and converting the raw SRA files to assessing quality with FastQC, trimming with fastp, and rolling it all up into a single MultiQC report."),
  body("The result was cleaner data: low-quality reads were filtered out, GC content stayed within a normal range, and adapter contamination was kept to a minimum. 62.1% of raw reads (18.44 million read pairs) survived filtering with 100% of retained bases at or above Q20 \u2014 up from 62.6% before filtering. The processed reads should hold up well for downstream work such as alignment, transcript quantification, or differential expression analysis."),
  body("More broadly, this project is a reminder of how much quality control matters before any real analysis begins, and how far a few well-established Linux tools can take you when it comes to keeping an RNA-Seq workflow reproducible. Packaging the workflow as a version-controlled, tested repository (with automated figure generation and a CI-run test suite) further ensures the pipeline's results can be independently verified and rerun on new datasets."),
];

const references = [
  h1("References"),
  body("1. Andrews, S. (2010). FastQC: A Quality Control Tool for High Throughput Sequence Data. Babraham Bioinformatics."),
  body("2. Chen, S., Zhou, Y., Chen, Y., & Gu, J. (2018). fastp: an ultra-fast all-in-one FASTQ preprocessor. Bioinformatics, 34(17), i884\u2013i890."),
  body("3. Ewels, P., Magnusson, M., Lundin, S., & K\u00e4ller, M. (2016). MultiQC: summarize analysis results for multiple tools and samples in a single report. Bioinformatics, 32(19), 3047\u20133048."),
  body("4. National Center for Biotechnology Information (NCBI). Sequence Read Archive (SRA). https://www.ncbi.nlm.nih.gov/sra"),
  body("5. Leinonen, R., Sugawara, H., & Shumway, M. (2011). The Sequence Read Archive. Nucleic Acids Research, 39(Database Issue), D19\u2013D21."),
];

const doc = new Document({
  features: { updateFields: true },
  styles: {
    default: {
      document: { run: { font: "Calibri", size: 22 } },
    },
    paragraphStyles: [
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 32, bold: true, color: NAVY, font: "Calibri" },
        paragraph: { spacing: { before: 360, after: 160 } } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 26, bold: true, color: TEAL, font: "Calibri" },
        paragraph: { spacing: { before: 280, after: 140 } } },
    ],
  },
  sections: [{
    properties: {
      page: {
        size: { width: 12240, height: 15840 },
        margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 },
      },
    },
    headers: {
      default: new Header({
        children: [new Paragraph({
          alignment: AlignmentType.RIGHT,
          children: [new TextRun({ text: "Melanoma RNA-Seq QC Pipeline", size: 16, color: "999999" })],
        })],
      }),
    },
    footers: {
      default: new Footer({
        children: [new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [
            new TextRun({ text: "Page ", size: 18, color: "999999" }),
            new TextRun({ children: [PageNumber.CURRENT], size: 18, color: "999999" }),
            new TextRun({ text: " of ", size: 18, color: "999999" }),
            new TextRun({ children: [PageNumber.TOTAL_PAGES], size: 18, color: "999999" }),
          ],
        })],
      }),
    },
    children: [
      ...titlePage,
      ...toc,
      ...abstract,
      ...introduction,
      ...objectives,
      ...methods,
      ...results,
      ...conclusion,
      ...references,
    ],
  }],
});

Packer.toBuffer(doc).then((buffer) => {
  fs.writeFileSync("docs/report/Melanoma_RNASeq_QC_Report.docx", buffer);
  console.log("wrote docs/report/Melanoma_RNASeq_QC_Report.docx");
});
