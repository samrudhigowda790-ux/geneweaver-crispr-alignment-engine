
import time
import statistics
import json
from pathlib import Path

from geneweaver.cpu_aligner import align_sequences
from geneweaver.scheduler import align_batch


def create_sequence_pairs(length, batch_size=8):
    sequence = ("ATCG" * ((length + 3) // 4))[:length]
    target = sequence[:-1] + (
        "A" if sequence[-1] != "A" else "C"
    )

    return [(sequence, target) for _ in range(batch_size)]


def benchmark_batch(length, batch_size=8, repetitions=5):
    sequence_pairs = create_sequence_pairs(length, batch_size)
    # Verify that CPU and Dask produce identical results
    cpu_results = [
        align_sequences(sequence_a, sequence_b)
        for sequence_a, sequence_b in sequence_pairs
    ]

    dask_results = align_batch(sequence_pairs)

    if cpu_results != dask_results:
        raise RuntimeError(
            "CPU and Dask alignment results do not match!"
        )

    print("Correctness check: CPU and Dask results match.")

    # Warm-up
    for sequence_a, sequence_b in sequence_pairs:
        align_sequences(sequence_a, sequence_b)

    align_batch(sequence_pairs)

    cpu_timings = []
    dask_timings = []

    for _ in range(repetitions):
        start = time.perf_counter()

        for sequence_a, sequence_b in sequence_pairs:
            align_sequences(sequence_a, sequence_b)

        cpu_timings.append(time.perf_counter() - start)

        start = time.perf_counter()
        align_batch(sequence_pairs)
        dask_timings.append(time.perf_counter() - start)

    cpu_average = statistics.mean(cpu_timings) * 1000
    dask_average = statistics.mean(dask_timings) * 1000

    return {
        "sequence_length": length,
        "batch_size": batch_size,
        "repetitions": repetitions,
        "cpu_average_time_ms": round(cpu_average, 4),
        "dask_average_time_ms": round(dask_average, 4),
        "cpu_minimum_time_ms": round(min(cpu_timings) * 1000, 4),
        "dask_minimum_time_ms": round(min(dask_timings) * 1000, 4),
        "speedup": round(cpu_average / dask_average, 4)
    }


def main():
    results = []

    for batch_size in [8, 32, 64]:
        print(f"\n========== BATCH SIZE: {batch_size} ==========")

        for length in [25, 50, 100, 200]:
            result = benchmark_batch(
                length,
                batch_size=batch_size,
                repetitions=5
            )

            results.append(result)

            print(f"\nSequence length: {length}")
            print(f"CPU average: {result['cpu_average_time_ms']} ms")
            print(f"Dask average: {result['dask_average_time_ms']} ms")
            print(f"Speedup: {result['speedup']}x")

    output_path = Path("reports/cpu_dask_benchmark.json")
    output_path.parent.mkdir(parents=True, exist_ok=True)

    output_path.write_text(
        json.dumps(results, indent=4),
        encoding="utf-8"
    )

    print(f"\nAll benchmark results saved to {output_path}")

if __name__ == "__main__":
    main()
