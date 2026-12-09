# GeneWeaver — System Architecture

## 1. Project Overview

GeneWeaver is a web-based DNA sequence alignment and CRISPR analysis application.

It allows users to:
- Align two DNA sequences.
- Upload and parse FASTA files.
- Identify PAM sites in DNA sequences.
- Identify potential CRISPR protospacer regions.
- View alignment results and export them as CSV.
- Run multiple sequence alignments through a separate Dask-based batch scheduler.

The application uses a Python backend with FastAPI and a browser-based frontend built using HTML, CSS and JavaScript.

## 2. Technology Stack

| Component | Technology |
|---|---|
| Backend | Python, FastAPI |
| Frontend | HTML, CSS, JavaScript |
| DNA sequence processing | Python |
| Alignment | CPU-based sequence alignment |
| Batch scheduling | Dask |
| Data handling | NumPy |
| Input format | FASTA |
| Testing | Pytest |
| API testing | FastAPI TestClient / HTTP |
| Benchmark visualization | Matplotlib |

## 3. High-Level Architecture

The application is divided into three main layers.

### 3.1 Frontend Layer

Location: `frontend/`

Files:
- `index.html` — Main webpage structure.
- `style.css` — Layout and visual styling.
- `app.js` — User interactions and API communication.

The JavaScript frontend sends requests to the FastAPI backend using HTTP fetch calls. It displays the returned alignment, FASTA, PAM and protospacer results.

### 3.2 Backend Layer

Location: `src/geneweaver/`

The backend handles:
- API requests and validation.
- FASTA file parsing.
- DNA sequence alignment.
- Alignment scoring.
- PAM site recognition.
- Protospacer identification.
- Batch alignment scheduling.

### 3.3 Testing and Benchmarking Layer

Locations:
- `tests/`
- `benchmarks/`
- `reports/`

This layer contains automated tests, performance benchmark scripts and generated benchmark reports and visualizations.

## 4. Backend Module Responsibilities

### `api.py` — Application and API Layer

The main FastAPI application.

Responsibilities:
- Serves the application homepage.
- Provides the health-check endpoint.
- Accepts alignment requests.
- Accepts FASTA file uploads.
- Provides PAM detection.
- Provides protospacer detection.
- Returns results and handles invalid requests.

### `config.py` — Central Configuration

Stores shared application settings.

Includes:
- Application name and version.
- Default match score: +2.
- Default mismatch penalty: -1.
- Default gap penalty: -2.
- Maximum FASTA upload size: 5 MB.
- Allowed FASTA extensions: `.fasta`, `.fa`, `.fna`.

### `fasta_parser.py` — FASTA Processing

Responsibilities:
- Reads FASTA files.
- Parses sequence records.
- Stores record information in structured objects.
- Provides parsed sequences for further processing.

### `cpu_aligner.py` — DNA Sequence Alignment

Implements CPU-based DNA sequence alignment.

Responsibilities:
- Aligns two DNA sequences.
- Uses configurable match, mismatch and gap scores.
- Produces structured alignment results.
- Provides aligned sequences and alignment scores.

### `scoring.py` — Alignment Scoring

Provides alignment scoring functionality.

It evaluates aligned sequences using the scoring rules supplied to the function.

### `pam_recognition.py` — PAM and Protospacer Detection

Responsibilities:
- Searches DNA sequences for PAM patterns.
- Supports the NGG PAM pattern.
- Calculates reverse complements.
- Searches both forward and reverse strands.
- Identifies potential protospacer regions.
- Returns strand and position information.

### `chunking.py` — Sequence Chunking

Splits DNA sequences into smaller sections.

Supports:
- Configurable chunk size.
- Optional overlap between chunks.
- Input validation.

This module provides a sequence-processing utility.

### `scheduler.py` — Dask Batch Scheduling

Uses Dask's delayed tasks and threaded scheduler.

Responsibilities:
- Accepts multiple DNA sequence pairs.
- Creates an alignment task for each pair.
- Executes tasks through Dask.
- Returns results in the original input order.
- Supports configurable worker count.

The scheduler uses the existing CPU alignment function.

**Current integration status:** The Dask scheduler is implemented as a separate batch-processing module. It is not directly called by the current FastAPI endpoints.

## 5. Frontend and Backend Communication

The frontend communicates with the backend through HTTP requests.

| API Endpoint | Method | Purpose |
|---|---|---|
| `/` | GET | Serves the homepage |
| `/api/health` | GET | Checks application health |
| `/api/align` | POST | Aligns two DNA sequences |
| `/api/fasta` | POST | Uploads and parses a FASTA file |
| `/api/pam` | POST | Detects PAM sites |
| `/api/protospacers` | POST | Identifies protospacer regions |

The JavaScript file `frontend/app.js` contains the corresponding fetch calls.

### Request and Response Flow

1. The user enters DNA sequences or uploads a FASTA file.
2. The frontend sends a request to the appropriate API endpoint.
3. FastAPI receives and validates the request.
4. The relevant backend module processes the input.
5. The API returns the result.
6. The frontend displays the output to the user.

## 6. Main Processing Workflows

### 6.1 DNA Alignment

User input → Frontend → `/api/align` → CPU aligner → Scoring → API response → Alignment visualization.

### 6.2 FASTA Upload

FASTA file → Frontend → `/api/fasta` → File validation → FASTA parser → Parsed records → Frontend display.

### 6.3 PAM Detection

DNA sequence and PAM pattern → Frontend → `/api/pam` → PAM recognition module → Detected PAM positions and strands → Frontend display.

### 6.4 Protospacer Identification

DNA sequence → Frontend → `/api/protospacers` → PAM and protospacer processing → Identified regions and strand information → Frontend display.

### 6.5 Batch Alignment

Sequence pairs → Dask scheduler → Delayed CPU alignment tasks → Threaded execution → Ordered results.

This batch workflow is available through the scheduler module and is separate from the current individual alignment API workflow.

## 7. Testing Architecture

The `tests/` directory contains module-level and API-level tests.

Test coverage includes:
- FASTA parsing.
- DNA sequence alignment.
- Alignment scoring.
- Sequence chunking.
- PAM recognition.
- Protospacer identification.
- Dask batch scheduling.
- API endpoint behaviour.
- Invalid input handling.

The project uses Pytest for automated verification.

## 8. Benchmarking Architecture

The `benchmarks/` directory contains scripts used to evaluate CPU and Dask execution.

The benchmark workflow:
1. Generates DNA sequence pairs.
2. Executes alignments using the CPU implementation.
3. Executes the same workload using Dask.
4. Checks that both approaches return matching results.
5. Measures execution time.
6. Saves results as JSON.

`plot_benchmark.py` reads the benchmark results and generates comparison graphs.

Generated reports are stored in `reports/`.

## 9. Current Limitations

- The current application uses CPU-based alignment.
- CUDA/GPU acceleration is not part of the verified working implementation.
- Dask batch scheduling is implemented separately and is not connected to the current FastAPI endpoints.
- Benchmark results show that Dask has additional scheduling overhead for the tested workloads.
- The empty GPU-related Python modules are not active parts of the current application.

## 10. Future Improvements

Possible future improvements include:
- Integrating Dask batch scheduling into the API.
- Evaluating larger sequence workloads.
- Improving batch-processing efficiency.
- Expanding automated test coverage.
- Improving result visualization.
- Exploring GPU acceleration if a compatible and reliable environment becomes available.

## 11. Architecture Summary

GeneWeaver follows a modular architecture.

The frontend handles user interaction, FastAPI manages communication and request processing, and dedicated Python modules perform DNA sequence operations.

The CPU alignment engine provides the core alignment functionality. PAM recognition and FASTA parsing support CRISPR-related analysis, while Dask provides a separate batch-processing capability.

Automated tests and benchmark reports help verify correctness and evaluate performance.
