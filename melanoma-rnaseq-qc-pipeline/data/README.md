# Data

Raw and intermediate sequencing files are **not stored in this repository**
(they range from hundreds of MB to several GB and don't belong in Git). This
folder documents where the data comes from and how to fetch it yourself.

## Primary dataset

| Field | Value |
|---|---|
| SRA Run Accession | `SRR018266` |
| GEO Sample | [`GSM506404`](https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSM506404) |
| Cell line | 501Mel (human melanoma) |
| Organism | *Homo sapiens* |
| Library | paired-end RNA-Seq, cDNA |
| Platform | Illumina Genome Analyzer II |

## Fetching the data

The pipeline script does this automatically, but you can also do it manually:

```bash
prefetch SRR018266
fasterq-dump SRR018266 --split-files
```

This produces `SRR018266_1.fastq` and `SRR018266_2.fastq` (paired-end reads).

## Test fixtures

`tests/fixtures/sample_1.fastq` and `tests/fixtures/sample_2.fastq` are tiny,
**synthetic** (computer-generated, not real sequencing reads) paired-end
FASTQ files used only to sanity-check FASTQ-format handling in the test
suite. They are intentionally small and are not derived from SRR018266 or
any other real dataset.
