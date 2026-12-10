# GeneWeaver – CRISPR DNA Alignment Engine

GeneWeaver is a Python-based CRISPR DNA sequence analysis engine that provides DNA sequence alignment, FASTA processing, PAM site recognition and protospacer identification.

The project combines a CPU-based Needleman–Wunsch alignment algorithm with sequence chunking and Dask-based batch scheduling. It also provides a browser-based dashboard for interacting with the analysis features.

## Project Objectives

- Process DNA sequences from FASTA files.
- Perform global DNA sequence alignment.
- Calculate alignment scores, mismatches and gaps.
- Identify PAM sites on forward and reverse DNA strands.
- Identify potential protospacer sequences.
- Support batch alignment using Dask.
- Provide an interactive web interface for sequence analysis.

## Technology Stack

| Technology | Purpose |
|---|---|
| Python | Backend development |
| FastAPI | REST API development |
| NumPy | Numerical computing |
| Dask | Batch task scheduling |
| HTML | Frontend structure |
| CSS | Frontend styling |
| JavaScript | Frontend functionality |
| Uvicorn | Backend server |
| Pytest | Automated testing |

## Core Features

### 1. FASTA Processing
- Parses DNA sequences from FASTA files.
- Supports multiple sequence records.
- Provides FASTA file upload and sequence selection.
- Includes a 5 MB upload limit.

### 2. DNA Sequence Alignment
- Implements the Needleman–Wunsch global alignment algorithm.
- Uses configurable match, mismatch and gap scoring values.
- Displays aligned DNA sequences.
- Highlights matching bases, mismatches and gaps.
- Reports alignment score, mismatch count and gap count.

Default scoring:
- Match: +2
- Mismatch: -1
- Gap: -2

### 3. Alignment Summary and CSV Export
- Displays reference and target sequence lengths.
- Shows alignment length and sequence identity.
- Exports alignment results as a CSV file.
- Includes aligned sequences and scoring information in the exported file.

### 4. PAM Site Recognition
- Detects PAM motifs in DNA sequences.
- Supports forward and reverse-complement strand analysis.
- Displays detected PAM sequences, positions and strand information.

### 5. Protospacer Identification
- Identifies protospacer candidates associated with PAM sites.
- Supports both forward and reverse strands.
- Displays protospacer sequences, start and end coordinates, PAM positions and strand information.

### 6. Batch Processing
- Includes sequence chunking functionality.
- Uses Dask-based scheduling for batch alignment tasks.

### 7. Interactive Dashboard
- Browser-based interface built using HTML, CSS and JavaScript.
- Supports alignment, FASTA upload, PAM detection and protospacer identification.
- Includes input validation and readable result cards.
- Provides responsive dashboard styling.

## Project Structure

```text
geneweaver-crispr-alignment-engine/
│
├── src/
│   └── geneweaver/
│       ├── fasta_parser.py
│       ├── cpu_aligner.py
│       ├── scoring.py
│       ├── chunking.py
│       ├── scheduler.py
│       ├── pam_recognition.py
│       ├── api.py
│       ├── gpu_aligner.py
│       ├── config.py
│       └── dashboard.py
│
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── app.js
│
├── tests/
├── benchmarks/
├── data/
│   └── sample/
│       └── test_sequences.fasta
│
├── docs/
│   └── development_log.md
│
└── README.md
```

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Application health check |
| POST | `/api/align` | DNA sequence alignment |
| POST | `/api/fasta` | FASTA file upload |
| POST | `/api/pam` | PAM site detection |
| POST | `/api/protospacers` | Protospacer identification |

Interactive API documentation is available through FastAPI Swagger UI at `/docs`.

## Local Setup and Execution

### 1. Clone the repository

```powershell
git clone https://github.com/samrudhigowda790-ux/geneweaver-crispr-alignment-engine.git
```

### 2. Navigate to the project

```powershell
cd geneweaver-crispr-alignment-engine
```

### 3. Create a virtual environment

```powershell
python -m venv .venv
```

### 4. Activate the environment

```powershell
.\.venv\Scripts\Activate.ps1
```

Install the project's required Python dependencies in the virtual environment.

### 5. Set the Python source path

```powershell
$env:PYTHONPATH = "src"
```

### 6. Start the application

```powershell
python -m uvicorn geneweaver.api:app --app-dir src --reload
```

Open the dashboard:

`http://127.0.0.1:8000`

Open API documentation:

`http://127.0.0.1:8000/docs`

## Running Automated Tests

Activate the virtual environment and execute:

```powershell
$env:PYTHONPATH = "src"

python -m pytest -q
```

### Latest Recorded Test Results

- Total tests passed: 85
- Failed tests: 0
- One existing Starlette/httpx deprecation warning.

## Development Status

### Implemented
- FASTA parsing and file upload.
- CPU Needleman–Wunsch global alignment.
- Alignment scoring and result reporting.
- Sequence chunking.
- Dask-based batch scheduling.
- PAM detection on both DNA strands.
- Protospacer identification on both DNA strands.
- FastAPI backend integration.
- Interactive frontend dashboard.
- Alignment visualization and summary.
- CSV export.
- DNA input validation.

### Known Limitations
- CUDA/GPU alignment has not been verified as functional.
- The current verified alignment implementation uses the CPU.
- Dask-based batch scheduling is implemented as a separate module and is not currently integrated with the FastAPI endpoints. Benchmarks showed that Dask was slower than sequential CPU execution for all tested configurations.
- One existing Starlette/httpx deprecation warning remains in the test environment.

## Testing and Validation

The application has been manually tested for:

- DNA alignment with mismatches and gaps.
- Invalid DNA input validation.
- FASTA upload and sequence selection.
- PAM detection.
- Forward-strand protospacer detection.
- Reverse-strand protospacer detection.
- Alignment CSV export.

The latest recorded automated test run completed with 85 passing tests and no failures.

## Future Improvements

- Further performance evaluation of batch alignment.
- Additional benchmarking and optimization.
- GPU alignment implementation and verification, subject to a safe and supported environment.
- Expanded sequence analysis capabilities.
- Additional test coverage and documentation.

## Project Repository

GitHub: https://github.com/samrudhigowda790-ux/geneweaver-crispr-alignment-engine

For detailed implementation history and daily progress, refer to `docs/development_log.md`.
