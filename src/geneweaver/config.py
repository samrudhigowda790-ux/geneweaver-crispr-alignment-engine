
"""Central configuration settings for GeneWeaver."""

# Application information
APP_NAME = "GeneWeaver"
APP_TITLE = "GeneWeaver API"
APP_VERSION = "1.0.0"

# Default Needleman-Wunsch alignment scores
DEFAULT_MATCH_SCORE = 2
DEFAULT_MISMATCH_PENALTY = -1
DEFAULT_GAP_PENALTY = -2

# FASTA upload settings
MAX_FASTA_SIZE = 5 * 1024 * 1024  # 5 MB

ALLOWED_FASTA_EXTENSIONS = {".fasta", ".fa", ".fna"}
