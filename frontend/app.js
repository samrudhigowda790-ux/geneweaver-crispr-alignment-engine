
async function runAlignment() {
    const button = document.getElementById("alignButton");
    const message = document.getElementById("message");
    const results = document.getElementById("results");

    const payload = {
        sequence_a: document.getElementById("sequenceA").value.trim(),
        sequence_b: document.getElementById("sequenceB").value.trim(),
        match_score: Number(document.getElementById("match").value),
        mismatch_penalty: Number(document.getElementById("mismatch").value),
        gap_penalty: Number(document.getElementById("gap").value)
    };
    // Validate DNA sequences
if (!payload.sequence_a || !payload.sequence_b) {
    message.textContent = "Please enter both DNA sequences.";
    results.classList.add("hidden");
    return;
}

const dnaPattern = /^[ACGTN]+$/i;

if (!dnaPattern.test(payload.sequence_a) ||
    !dnaPattern.test(payload.sequence_b)) {
    message.textContent =
        "Invalid DNA sequence. Only A, T, C, G and N characters are allowed.";
    results.classList.add("hidden");
    return;
}

// Validate scoring parameters
if (
    !Number.isFinite(payload.match_score) ||
    !Number.isFinite(payload.mismatch_penalty) ||
    !Number.isFinite(payload.gap_penalty)
) {
    message.textContent = "Please enter valid numeric scoring parameters.";
    results.classList.add("hidden");
    return;
}

    button.disabled = true;
    message.textContent = "";
    results.classList.add("hidden");

    try {
        const response = await fetch("/api/align", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });

        const data = await response.json();

        console.log("ALIGNMENT API RESPONSE:", data);

        if (!response.ok) {
            throw new Error(data.detail || "Alignment failed");
        }

        // Support common API response field names.
        const alignedA =
            data.aligned_a ??
            data.aligned_sequence_a ??
            data.aligned_reference ??
            data.aligned_seq_a ??
            data.alignment?.aligned_a ??
            data.alignment?.aligned_sequence_a ??
            payload.sequence_a;

        const alignedB =
            data.aligned_b ??
            data.aligned_sequence_b ??
            data.aligned_target ??
            data.aligned_seq_b ??
            data.alignment?.aligned_b ??
            data.alignment?.aligned_sequence_b ??
            payload.sequence_b;

        const mismatchPositions = Array.isArray(data.mismatch_positions)
            ? data.mismatch_positions
            : [];

        document.getElementById("score").textContent =
            data.alignment_score ?? data.score ?? "N/A";

        document.getElementById("mismatchCount").textContent =
            mismatchPositions.length;

        const calculatedGaps =
            (String(alignedA).match(/-/g) || []).length +
            (String(alignedB).match(/-/g) || []).length;

        document.getElementById("gapCount").textContent =
            data.gap_count ?? calculatedGaps;

        renderAlignedSequences(alignedA, alignedB);
        const summary = document.getElementById("alignmentSummary") ||
    document.createElement("div");

summary.id = "alignmentSummary";
summary.className = "alignment-summary";

const validColumns = Math.min(alignedA.length, alignedB.length);

let matches = 0;

for (let i = 0; i < validColumns; i++) {
    if (alignedA[i] === alignedB[i] &&
        alignedA[i] !== "-") {
        matches++;
    }
}

const identity = validColumns > 0
    ? ((matches / validColumns) * 100).toFixed(2)
    : "0.00";

summary.innerHTML = `
    <h3>Alignment Summary</h3>
    <p>Reference Length: <strong>${payload.sequence_a.length}</strong></p>
    <p>Target Length: <strong>${payload.sequence_b.length}</strong></p>
    <p>Alignment Length: <strong>${validColumns}</strong></p>
    <p>Sequence Identity: <strong>${identity}%</strong></p>
`;

results.appendChild(summary);

const exportButton = document.getElementById("exportCSV") ||
    document.createElement("button");

exportButton.id = "exportCSV";
exportButton.textContent = "Download Alignment CSV";
exportButton.className = "export-button";
exportButton.type = "button";

exportButton.onclick = () => {
    exportAlignmentCSV({
        reference: payload.sequence_a,
        target: payload.sequence_b,
        alignedA: alignedA,
        alignedB: alignedB,
        score: data.alignment_score ?? data.score ?? "N/A",
        mismatches: mismatchPositions,
        gaps: data.gap_count ?? calculatedGaps,
        identity: identity,
        alignmentLength: validColumns
    });
};

results.appendChild(exportButton);

        document.getElementById("positions").textContent =
            "Mismatch positions: " +
            (mismatchPositions.join(", ") || "None");

        results.classList.remove("hidden");

    } catch (error) {
        message.textContent = error.message;
        results.classList.add("hidden");
        console.error("Alignment error:", error);
    } finally {
        button.disabled = false;
    }
}


function renderAlignedSequences(sequenceA, sequenceB) {
    const alignedA = document.getElementById("alignedA");
    const alignedB = document.getElementById("alignedB");

    alignedA.replaceChildren();
    alignedB.replaceChildren();

    const seqA = String(sequenceA ?? "");
    const seqB = String(sequenceB ?? "");

    if (!seqA || !seqB) {
        alignedA.textContent = "Alignment sequence unavailable";
        alignedB.textContent = "Alignment sequence unavailable";
        return;
    }

    const maxLength = Math.max(seqA.length, seqB.length);

    for (let i = 0; i < maxLength; i++) {
        const a = seqA[i] ?? "";
        const b = seqB[i] ?? "";

        const baseA = document.createElement("span");
        const baseB = document.createElement("span");

        let className = "match";

        if (a === "-" || b === "-") {
            className = "gap";
        } else if (a !== b) {
            className = "mismatch";
        }

        baseA.className = className;
        baseB.className = className;

        baseA.textContent = a;
        baseB.textContent = b;

        alignedA.appendChild(baseA);
        alignedB.appendChild(baseB);
    }
}


let uploadedSequences = [];


async function uploadFasta() {
    const fileInput = document.getElementById("fastaFile");
    const button = document.getElementById("uploadButton");
    const message = document.getElementById("uploadMessage");
    const preview = document.getElementById("fastaPreview");

    const file = fileInput.files[0];

    if (!file) {
        message.textContent = "Please select a FASTA file first.";
        return;
    }

    const formData = new FormData();
    formData.append("file", file);

    button.disabled = true;
    message.textContent = "Uploading and parsing...";
    preview.classList.add("hidden");

    try {
        const response = await fetch("/api/fasta", {
            method: "POST",
            body: formData
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "FASTA upload failed");
        }

        uploadedSequences = data.sequences;

        populateSequenceSelectors();
        displaySequencePreview();

        document.getElementById("sequenceCount").textContent =
            data.sequence_count + " sequence(s) found in " + data.filename;

        preview.classList.remove("hidden");
        message.textContent = "FASTA file parsed successfully.";

    } catch (error) {
        uploadedSequences = [];
        message.textContent = error.message;
    } finally {
        button.disabled = false;
    }
}


function populateSequenceSelectors() {
    const referenceSelect = document.getElementById("referenceSelect");
    const targetSelect = document.getElementById("targetSelect");

    referenceSelect.replaceChildren();
    targetSelect.replaceChildren();

    uploadedSequences.forEach((record, index) => {
        const referenceOption = document.createElement("option");
        referenceOption.value = index;
        referenceOption.textContent = record.id;
        referenceSelect.appendChild(referenceOption);

        const targetOption = document.createElement("option");
        targetOption.value = index;
        targetOption.textContent = record.id;
        targetSelect.appendChild(targetOption);
    });

    if (uploadedSequences.length > 1) {
        targetSelect.value = "1";
    }
}


function displaySequencePreview() {
    const sequenceList = document.getElementById("sequenceList");
    sequenceList.replaceChildren();

    uploadedSequences.forEach((record) => {
        const card = document.createElement("div");
        card.className = "alignment-card";

        const heading = document.createElement("h3");
        heading.textContent = record.id;

        const description = document.createElement("p");
        description.textContent = record.description;

        const sequence = document.createElement("code");
        sequence.textContent = record.sequence;

        card.append(heading, description, sequence);
        sequenceList.appendChild(card);
    });
}


function useSelectedSequences() {
    const referenceIndex = document.getElementById("referenceSelect").value;
    const targetIndex = document.getElementById("targetSelect").value;
    const message = document.getElementById("uploadMessage");

    if (uploadedSequences.length < 2) {
        message.textContent = "Upload at least two sequences to perform alignment.";
        return;
    }

    if (referenceIndex === targetIndex) {
        message.textContent = "Please select two different sequences.";
        return;
    }

    document.getElementById("sequenceA").value =
        uploadedSequences[Number(referenceIndex)].sequence;

    document.getElementById("sequenceB").value =
        uploadedSequences[Number(targetIndex)].sequence;

    message.textContent = "Selected sequences added to the alignment workspace.";

    document.querySelector(".workspace:not(.upload-workspace)").scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}


async function scanPamSites() {
    const sequence = document.getElementById("pamSequence").value.trim();
    const pamPattern = document.getElementById("pamPattern").value.trim();

    const message = document.getElementById("pamMessage");
    const results = document.getElementById("pamResults");
    const count = document.getElementById("pamCount");
    const output = document.getElementById("pamOutput");

    results.classList.add("hidden");
    output.replaceChildren();
    count.textContent = "";

    if (!sequence) {
        message.textContent = "Please enter a DNA sequence.";
        return;
    }

    message.textContent = "Scanning DNA sequence...";

    try {
        const response = await fetch("/api/pam", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                sequence: sequence,
                pam_pattern: pamPattern
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "PAM detection failed.");
        }

        message.textContent = "PAM scan completed.";
        count.textContent = `Found ${data.site_count} PAM site(s).`;

        if (data.pam_sites.length === 0) {
            output.textContent = "No PAM sites found.";
        } else {
            output.replaceChildren();

            data.pam_sites.forEach((site, index) => {
                const card = document.createElement("div");
                card.className = "pam-card";

                const heading = document.createElement("h4");
                heading.textContent = `PAM Site ${index + 1}`;

                const details = document.createElement("div");
                details.className = "pam-details";

                Object.entries(site).forEach(([key, value]) => {
                    const item = document.createElement("p");

                    const label = document.createElement("strong");
                    label.textContent =
                        key.replaceAll("_", " ").replace(/\b\w/g, char => char.toUpperCase()) + ": ";

                    const result = document.createElement("span");
                    result.textContent = String(value);

                    item.append(label, result);
                    details.appendChild(item);
                });

                card.append(heading, details);
                output.appendChild(card);
            });
        }

        results.classList.remove("hidden");

    } catch (error) {
        message.textContent = error.message;
    }
}


async function scanProtospacers() {
    const sequence = document.getElementById("protospacerSequence").value.trim();
    const pamPattern = document.getElementById("protospacerPam").value.trim();
    const length = Number(document.getElementById("protospacerLength").value);

    const message = document.getElementById("protospacerMessage");
    const results = document.getElementById("protospacerResults");
    const count = document.getElementById("protospacerCount");
    const output = document.getElementById("protospacerOutput");

    results.classList.add("hidden");
    count.textContent = "";
    output.replaceChildren();

    if (!sequence) {
        message.textContent = "Please enter a DNA sequence.";
        return;
    }

    if (!Number.isInteger(length) || length <= 0) {
        message.textContent = "Please enter a valid protospacer length.";
        return;
    }

    message.textContent = "Detecting protospacers...";

    try {
        const response = await fetch("/api/protospacers", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                sequence: sequence,
                pam_pattern: pamPattern,
                protospacer_length: length
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "Protospacer detection failed.");
        }

        message.textContent = "Protospacer detection completed.";
        count.textContent = `Found ${data.site_count} protospacer(s).`;

        if (data.protospacers.length === 0) {
            output.textContent = "No valid protospacers found.";
        } else {
            output.innerHTML = data.protospacers.map((item, index) => `
                <div class="protospacer-card">
                    <h4>Target ${index + 1}</h4>

                    <p><strong>Protospacer:</strong></p>
                    <code class="protospacer-sequence">${item.protospacer_sequence}</code>

                    <div class="protospacer-details">
                        <p><strong>Start:</strong> ${item.protospacer_start}</p>
                        <p><strong>End:</strong> ${item.protospacer_end}</p>
                        <p><strong>PAM:</strong> ${item.pam_sequence}</p>
                        <p><strong>PAM Position:</strong> ${item.pam_position}</p>
                        <p><strong>Strand:</strong> ${item.strand === "+" ? "Forward (+)" : "Reverse (-)"}</p>
                    </div>
                </div>
            `).join("");
        }

        results.classList.remove("hidden");

    } catch (error) {
        message.textContent = error.message;
    }
}
function exportAlignmentCSV(alignment) {
    const rows = [
        ["Field", "Value"],
        ["Reference Sequence", alignment.reference],
        ["Target Sequence", alignment.target],
        ["Aligned Reference", alignment.alignedA],
        ["Aligned Target", alignment.alignedB],
        ["Alignment Score", alignment.score],
        ["Mismatch Count", alignment.mismatches.length],
        ["Mismatch Positions", alignment.mismatches.join(", ") || "None"],
        ["Gap Count", alignment.gaps],
        ["Reference Length", alignment.reference.length],
        ["Target Length", alignment.target.length],
        ["Alignment Length", alignment.alignmentLength],
        ["Sequence Identity", alignment.identity + "%"]
    ];

    const csvContent = rows.map(row =>
        row.map(value =>
            `"${String(value).replace(/"/g, '""')}"`
        ).join(",")
    ).join("\n");

    const blob = new Blob([csvContent], {
        type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "geneweaver_alignment_results.csv";

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
}