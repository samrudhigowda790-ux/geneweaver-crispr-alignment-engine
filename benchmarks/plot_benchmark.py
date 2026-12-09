import json
from pathlib import Path

import matplotlib.pyplot as plt


PROJECT_ROOT = Path(__file__).resolve().parent.parent
INPUT_FILE = PROJECT_ROOT / "reports" / "cpu_dask_benchmark.json"
OUTPUT_DIR = PROJECT_ROOT / "reports"


def load_benchmark_data():
    with INPUT_FILE.open("r", encoding="utf-8") as file:
        return json.load(file)


def plot_execution_times(data):
    batch_sizes = sorted({item["batch_size"] for item in data})

    fig, axes = plt.subplots(1, len(batch_sizes), figsize=(16, 5))

    for ax, batch_size in zip(axes, batch_sizes):
        batch_data = [
            item for item in data
            if item["batch_size"] == batch_size
        ]

        lengths = [item["sequence_length"] for item in batch_data]
        cpu_times = [item["cpu_average_time_ms"] for item in batch_data]
        dask_times = [item["dask_average_time_ms"] for item in batch_data]

        positions = list(range(len(lengths)))
        width = 0.35

        ax.bar(
            [position - width / 2 for position in positions],
            cpu_times,
            width,
            label="CPU"
        )

        ax.bar(
            [position + width / 2 for position in positions],
            dask_times,
            width,
            label="Dask"
        )

        ax.set_title(f"Batch Size {batch_size}")
        ax.set_xlabel("Sequence Length")
        ax.set_ylabel("Average Execution Time (ms)")
        ax.set_xticks(positions)
        ax.set_xticklabels(lengths)
        ax.legend()
        ax.grid(axis="y", alpha=0.3)

    fig.suptitle("CPU vs Dask Execution Time")
    fig.tight_layout()

    output_file = OUTPUT_DIR / "cpu_dask_execution_times.png"
    fig.savefig(output_file, dpi=300, bbox_inches="tight")
    plt.close(fig)

    print(f"Execution time graph saved: {output_file}")


def plot_speedup(data):
    batch_sizes = sorted({item["batch_size"] for item in data})

    plt.figure(figsize=(9, 5))

    for batch_size in batch_sizes:
        batch_data = sorted(
            [item for item in data if item["batch_size"] == batch_size],
            key=lambda item: item["sequence_length"]
        )

        lengths = [item["sequence_length"] for item in batch_data]
        speedups = [item["speedup"] for item in batch_data]

        plt.plot(
            lengths,
            speedups,
            marker="o",
            label=f"Batch Size {batch_size}"
        )

    plt.axhline(y=1.0, linestyle="--", label="Equal Performance")

    plt.title("Dask Speedup Compared to CPU")
    plt.xlabel("Sequence Length")
    plt.ylabel("Speedup (CPU Time / Dask Time)")
    plt.xticks([25, 50, 100, 200])
    plt.legend()
    plt.grid(alpha=0.3)
    plt.tight_layout()

    output_file = OUTPUT_DIR / "cpu_dask_speedup.png"
    plt.savefig(output_file, dpi=300, bbox_inches="tight")
    plt.close()

    print(f"Speedup graph saved: {output_file}")


def main():
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    data = load_benchmark_data()

    plot_execution_times(data)
    plot_speedup(data)

    print("Benchmark graph generation completed.")


if __name__ == "__main__":
    main()