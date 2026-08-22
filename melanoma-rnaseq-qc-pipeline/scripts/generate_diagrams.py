#!/usr/bin/env python3
"""
generate_diagrams.py

Generates original, license-free schematic figures used in the README and
report: the pipeline workflow diagram and two simple biological illustrations
(RNA-Seq central-dogma cartoon and a paired-end read / adapter cartoon).
These are drawn programmatically with matplotlib so they carry no copyright
restrictions and can be freely reused in the repository.
"""

import pathlib
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch, FancyArrowPatch, Circle, Rectangle
from matplotlib.path import Path
import matplotlib.patches as mpatches

ROOT = pathlib.Path(__file__).resolve().parents[1]
OUT = ROOT / "images" / "diagrams"
OUT.mkdir(parents=True, exist_ok=True)

NAVY = "#264653"
TEAL = "#2A9D8F"
SAND = "#E9C46A"
ORANGE = "#E76F51"
SAGE = "#8AB17D"


def box(ax, x, y, w, h, text, fc, tc="white", fs=10.5):
    b = FancyBboxPatch((x, y), w, h, boxstyle="round,pad=0.02,rounding_size=0.08",
                        linewidth=1.4, edgecolor=NAVY, facecolor=fc, zorder=2)
    ax.add_patch(b)
    ax.text(x + w / 2, y + h / 2, text, ha="center", va="center",
            fontsize=fs, color=tc, fontweight="bold", zorder=3, wrap=True)
    return b


def arrow(ax, xy1, xy2):
    a = FancyArrowPatch(xy1, xy2, arrowstyle="-|>", mutation_scale=18,
                         linewidth=1.8, color=NAVY, zorder=1)
    ax.add_patch(a)


def fig_workflow():
    fig, ax = plt.subplots(figsize=(11, 4.2))
    ax.set_xlim(0, 11)
    ax.set_ylim(0, 4.2)
    ax.axis("off")

    steps = [
        ("NCBI SRA\nSRR018266\n(prefetch)", NAVY),
        ("SRA \u2192 FASTQ\n(fasterq-dump)", TEAL),
        ("Raw QC\n(FastQC)", SAND),
        ("Trimming &\nFiltering\n(fastp)", ORANGE),
        ("Post-trim QC\n(FastQC)", SAND),
        ("Aggregate\nReport\n(MultiQC)", SAGE),
    ]
    n = len(steps)
    w, h = 1.55, 1.5
    gap = (11 - n * w) / (n + 1)
    y = 1.35
    xs = []
    for i, (label, color) in enumerate(steps):
        x = gap + i * (w + gap)
        xs.append(x)
        tc = NAVY if color in (SAND, SAGE) else "white"
        box(ax, x, y, w, h, label, color, tc, fs=9.5)

    for i in range(n - 1):
        arrow(ax, (xs[i] + w, y + h / 2), (xs[i + 1], y + h / 2))

    ax.text(5.5, 3.95, "RNA-Seq Quality-Control & Preprocessing Workflow",
            ha="center", fontsize=14, fontweight="bold", color=NAVY)
    ax.text(5.5, 0.55, "Human melanoma cell line 501Mel  \u00b7  paired-end Illumina RNA-Seq  \u00b7  GEO: GSM506404",
            ha="center", fontsize=9.5, color="#555555", style="italic")
    fig.tight_layout()
    fig.savefig(OUT / "workflow_diagram.png", dpi=200, transparent=False, facecolor="white")
    plt.close(fig)
    print("wrote images/diagrams/workflow_diagram.png")


def fig_central_dogma():
    """A simple, original DNA -> RNA -> reads illustration."""
    fig, ax = plt.subplots(figsize=(9, 3.6))
    ax.set_xlim(0, 9)
    ax.set_ylim(0, 3.6)
    ax.axis("off")

    # DNA double helix (simplified sinusoidal ribbons)
    import numpy as np
    t = np.linspace(0, 4 * np.pi, 300)
    x = np.linspace(0.4, 2.6, 300)
    y1 = 1.8 + 0.5 * np.sin(t)
    y2 = 1.8 + 0.5 * np.sin(t + np.pi)
    ax.plot(x, y1, color=NAVY, linewidth=2.5)
    ax.plot(x, y2, color=TEAL, linewidth=2.5)
    for i in range(0, 300, 18):
        ax.plot([x[i], x[i]], [y1[i], y2[i]], color=SAND, linewidth=1.4, alpha=0.85)
    ax.text(1.5, 0.9, "DNA\n(gene)", ha="center", fontsize=10, fontweight="bold", color=NAVY)

    arrow(ax, (2.75, 1.8), (3.35, 1.8))
    ax.text(3.05, 2.15, "transcription", ha="center", fontsize=8, style="italic", color="#555")

    # RNA single strand (wavy line with a AAAA tail)
    xr = np.linspace(3.5, 5.4, 200)
    yr = 1.8 + 0.35 * np.sin(np.linspace(0, 4 * np.pi, 200))
    ax.plot(xr, yr, color=ORANGE, linewidth=2.5)
    ax.text(4.45, 0.9, "mRNA\n(transcript)", ha="center", fontsize=10, fontweight="bold", color=ORANGE)

    arrow(ax, (5.55, 1.8), (6.15, 1.8))
    ax.text(5.85, 2.15, "sequencing", ha="center", fontsize=8, style="italic", color="#555")

    # Sequencing reads (short paired-end bars)
    read_y = [2.3, 2.0, 1.7, 1.4, 1.1]
    for i, ry in enumerate(read_y):
        ax.add_patch(Rectangle((6.3, ry - 0.06), 0.9, 0.12, facecolor=SAGE, edgecolor=NAVY, linewidth=0.6))
        ax.add_patch(Rectangle((7.4, ry - 0.06), 0.9, 0.12, facecolor=TEAL, edgecolor=NAVY, linewidth=0.6))
    ax.text(7.55, 0.55, "Paired-end reads\n(R1 / R2, this pipeline)", ha="center", fontsize=9.5,
            fontweight="bold", color=NAVY)

    ax.text(4.5, 3.35, "From Gene to Sequencing Read", ha="center", fontsize=13,
            fontweight="bold", color=NAVY)
    fig.tight_layout()
    fig.savefig(OUT / "central_dogma_to_reads.png", dpi=200, facecolor="white")
    plt.close(fig)
    print("wrote images/diagrams/central_dogma_to_reads.png")


def fig_adapter_trimming():
    """Illustrates why trimming matters: raw read with adapter vs. trimmed read."""
    fig, ax = plt.subplots(figsize=(8.5, 3.0))
    ax.set_xlim(0, 8.5)
    ax.set_ylim(0, 3.0)
    ax.axis("off")

    # Raw read
    ax.add_patch(Rectangle((0.4, 2.0), 5.2, 0.45, facecolor=SAGE, edgecolor=NAVY, linewidth=1.2))
    ax.add_patch(Rectangle((5.6, 2.0), 1.1, 0.45, facecolor=ORANGE, edgecolor=NAVY, linewidth=1.2))
    ax.text(3.0, 2.5, "insert (genuine biological sequence)", fontsize=8.5, ha="center", color=NAVY)
    ax.text(6.15, 2.5, "adapter /\nlow-Q tail", fontsize=7.5, ha="center", color=ORANGE, fontweight="bold")
    ax.text(-0.05, 2.22, "Raw read", fontsize=10, fontweight="bold", ha="right", color=NAVY)

    arrow(ax, (3.5, 1.85), (3.5, 1.45))
    ax.text(3.9, 1.65, "fastp trimming", fontsize=8.5, style="italic", color="#555")

    # Trimmed read
    ax.add_patch(Rectangle((0.4, 0.75), 5.2, 0.45, facecolor=TEAL, edgecolor=NAVY, linewidth=1.2))
    ax.text(-0.05, 0.97, "Trimmed read", fontsize=10, fontweight="bold", ha="right", color=NAVY)
    ax.text(3.0, 0.4, "clean, adapter-free, high-quality bases only", fontsize=8.5, ha="center", color="#555")

    ax.text(4.25, 2.85, "Why Trimming Matters", ha="center", fontsize=13, fontweight="bold", color=NAVY)
    fig.tight_layout()
    fig.savefig(OUT / "adapter_trimming_concept.png", dpi=200, facecolor="white")
    plt.close(fig)
    print("wrote images/diagrams/adapter_trimming_concept.png")


if __name__ == "__main__":
    fig_workflow()
    fig_central_dogma()
    fig_adapter_trimming()
