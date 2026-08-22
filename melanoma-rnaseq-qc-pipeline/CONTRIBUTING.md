# Contributing

Contributions, bug reports, and suggestions are welcome.

## Getting started

```bash
git clone https://github.com/<your-username>/melanoma-rnaseq-qc-pipeline.git
cd melanoma-rnaseq-qc-pipeline
pip install -r requirements.txt
pytest -v
```

## Making changes

1. Fork the repository and create a feature branch: `git checkout -b feature/my-change`.
2. Keep `scripts/pipeline.sh` POSIX-friendly and `bash -n`-clean.
3. If you change the recorded QC numbers in `results/multiqc_summary/*.csv`,
   regenerate the figures so the README/report stay in sync:
   ```bash
   python scripts/generate_figures.py
   python scripts/generate_diagrams.py
   ```
4. Add or update tests in `tests/test_pipeline.py` for any new behavior.
5. Run the full test suite before opening a PR: `pytest -v`.
6. Open a pull request describing what changed and why.

## Reporting issues

Please include:
- What you ran (command / script)
- Expected vs. actual behavior
- Tool versions (`fastqc --version`, `fastp --version`, `multiqc --version`) if relevant

## Code of conduct

Be respectful and constructive. This is a small research/educational project —
please keep discussion focused on the pipeline and its documentation.
