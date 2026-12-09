# GeneWeaver — Testing Strategy

## 1. Introduction

This document describes the testing approach used to verify GeneWeaver.

The main goal is to check that DNA sequence processing, alignment, CRISPR analysis, API operations and batch scheduling work correctly.

The project uses Pytest for automated testing and manual API checks for additional verification.

## 2. Testing Objectives

The testing process aims to:

- Verify that each backend module works correctly.
- Check DNA sequence alignment and scoring.
- Validate FASTA file parsing.
- Verify PAM site and protospacer detection.
- Test Dask batch scheduling.
- Check API responses and error handling.
- Compare CPU and Dask results for correctness.
- Measure execution time for different workloads.
- Prevent existing functionality from breaking after changes.

## 3. Testing Tools

| Tool | Purpose |
|---|---|
| Pytest | Automated test execution |
| FastAPI TestClient | API endpoint testing |
| Python | Running project scripts and checks |
| Dask | Batch scheduling verification |
| Matplotlib | Benchmark result visualization |
| PowerShell | Running commands and inspecting project files |

## 4. Test Structure

Automated tests are stored in the `tests/` directory.

| Test File | Testing Area |
|---|---|
| `test_api.py` | API endpoints and request handling |
| `test_chunking.py` | DNA sequence chunking |
| `test_cpu_aligner.py` | CPU-based sequence alignment |
| `test_fasta_parser.py` | FASTA file parsing |
| `test_pam_recognition.py` | PAM and protospacer recognition |
| `test_scheduler.py` | Dask batch scheduling |
| `test_scoring.py` | Alignment scoring |
| `test_gpu_aligner.py` | Reserved GPU-related test file; currently empty |

The GPU-related test file is not part of the active verified test coverage.

## 5. Module-Level Testing

### 5.1 FASTA Parser

Checks include:
- Parsing valid FASTA records.
- Reading sequence identifiers and sequence data.
- Handling multiple records.
- Rejecting invalid or unsupported input.

### 5.2 CPU Alignment

Checks include:
- Aligning DNA sequence pairs.
- Applying match, mismatch and gap scores.
- Producing valid aligned sequences.
- Verifying alignment results and scores.
- Handling invalid sequence input.

### 5.3 Alignment Scoring

Checks whether aligned sequences are scored using the expected scoring rules.

### 5.4 Sequence Chunking

Checks include:
- Splitting sequences into chunks.
- Using different chunk sizes.
- Supporting overlap.
- Handling empty sequences and invalid parameters.

### 5.5 PAM Recognition

Checks include:
- Detecting PAM patterns.
- Identifying NGG sites.
- Searching both DNA strands.
- Calculating reverse complements.
- Returning the expected positions and strand information.

### 5.6 Protospacer Identification

Checks whether potential protospacer regions are identified using the configured PAM pattern and protospacer length.

### 5.7 Dask Scheduler

Checks include:
- Processing multiple sequence pairs.
- Returning results in the original input order.
- Handling empty input.
- Rejecting incorrectly formatted sequence pairs.
- Matching Dask results with the CPU alignment results.

## 6. API Testing

The FastAPI application is tested through its available endpoints.

| Endpoint | Method | Verification |
|---|---|---|
| `/` | GET | Homepage response |
| `/api/health` | GET | Application health response |
| `/api/align` | POST | Alignment output and scoring |
| `/api/fasta` | POST | FASTA upload and parsing |
| `/api/pam` | POST | PAM site detection |
| `/api/protospacers` | POST | Protospacer identification |

### API Validation Scenarios

The following scenarios have been manually verified:

- Health endpoint returns a healthy application response.
- Alignment endpoint returns the expected aligned sequences and score.
- FASTA endpoint successfully parses a file containing three records.
- PAM endpoint detects an NGG site.
- Protospacer endpoint identifies forward-strand and reverse-strand results.
- Invalid DNA input is rejected.
- Unsupported file types are rejected.

The FASTA upload configuration also enforces a maximum file size of 5 MB and allows `.fasta`, `.fa` and `.fna` extensions.

## 7. Manual Verification Examples

### 7.1 Alignment Example

Input sequences:

- Reference: `ATCGATCG`
- Target: `ATCGGATCG`

Verified output:

- Aligned reference: `ATC-GATCG`
- Aligned target: `ATCGGATCG`
- Alignment score: 14
- Verified score: 14
- Gap count: 1
- Mismatch positions: None

### 7.2 PAM Detection Example

Input:

- DNA sequence: `ATCGATCGATCGATCGATCGAGG`
- PAM pattern: `NGG`

Verified result:

- PAM sequence: `AGG`
- Position: 21
- Strand: Forward (+)

### 7.3 Protospacer Verification

Forward-strand result:

- Start: 1
- End: 20
- PAM: AGG
- PAM position: 21

Reverse-strand result:

- Start: 4
- End: 23
- PAM: CGG
- PAM position: 1
- Strand: Reverse (-)

## 8. CPU and Dask Benchmark Testing

The project includes a benchmark script at:

`benchmarks/cpu_benchmark.py`

The script compares sequential CPU alignment with Dask-based batch alignment.

### Benchmark Process

1. Generate DNA sequence pairs.
2. Run the CPU alignment implementation.
3. Run the Dask batch scheduler.
4. Compare the outputs to verify correctness.
5. Measure average execution times.
6. Calculate the speedup ratio.
7. Save the results as JSON.

The benchmark covers:

- Sequence lengths: 25, 50, 100 and 200.
- Batch sizes: 8, 32 and 64.
- Repetitions: 5 per configuration.

### Benchmark Correctness

All 12 benchmark configurations produced matching CPU and Dask alignment results.

### Performance Observations

The measured results showed:

- CPU execution was faster in all 12 tested configurations.
- Dask introduced additional scheduling overhead.
- Dask performance approached CPU performance as sequence length increased.
- The tested threaded Dask implementation did not provide a speed improvement for these workloads.

The results are recorded in:

- `reports/cpu_dask_benchmark.json`

Visual comparisons are generated using:

- `reports/cpu_dask_execution_times.png`
- `reports/cpu_dask_speedup.png`

These results describe the tested workloads and should not be treated as proof of performance for every sequence size or hardware configuration.

## 9. Running Automated Tests

Activate the project's virtual environment and run the tests from the repository root.

PowerShell commands:

```powershell
.\.venv\Scripts\Activate.ps1
$env:PYTHONPATH = "src"
python -m pytest -q
```

The `PYTHONPATH` setting allows Python to locate the source package inside the `src` directory.

## 10. Latest Verified Test Results

The latest recorded full test-suite result:

- Total tests passed: 85
- Failed tests: 0
- Warnings: 1
- Result: All tests passed.

The warning was a Starlette deprecation warning related to using HTTPX with the test client. It did not cause test failures.

Test results should be rerun after future code changes.

## 11. Known Testing Limitations

- GPU acceleration is not included in the verified working implementation.
- GPU-related tests are not active because the GPU implementation is currently empty.
- Dask performance is workload-dependent and was slower for the benchmark configurations tested.
- Benchmark results do not establish performance for larger production-scale genomic datasets.
- Manual verification complements automated tests but does not replace them.

## 12. Future Testing Improvements

Possible improvements include:

- Adding more edge-case tests for large FASTA files.
- Testing larger DNA sequences and batch sizes.
- Expanding API error-handling tests.
- Testing concurrent API requests.
- Evaluating Dask with different scheduling strategies.
- Adding integration tests for batch processing through the API if that integration is implemented.
- Adding GPU tests only when a working GPU implementation and compatible environment are available.

## 13. Conclusion

GeneWeaver uses module-level automated tests, API verification and performance benchmarks to evaluate correctness and reliability.

The latest verified test run completed with 85 passing tests and no failures.

CPU and Dask benchmark results were also checked for matching outputs. The measurements showed that CPU execution was faster for the tested workloads, providing useful information for future optimization.

The testing strategy supports continued development while keeping the current implementation and its limitations clearly documented.
