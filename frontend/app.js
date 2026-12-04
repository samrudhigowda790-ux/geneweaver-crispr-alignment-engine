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

    button.disabled = true;
    message.textContent = "";

    try {
        const response = await fetch("/api/align", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify(payload)
        });

        const data = await response.json();
        if (!response.ok) throw new Error(data.detail || "Alignment failed");

        document.getElementById("score").textContent = data.alignment_score;
        document.getElementById("mismatchCount").textContent = data.mismatch_positions.length;
        document.getElementById("gapCount").textContent = data.gap_count;
        document.getElementById("alignedA").textContent = data.aligned_sequence_a;
        document.getElementById("alignedB").textContent = data.aligned_sequence_b;
        document.getElementById("positions").textContent =
            "Mismatch positions: " + (data.mismatch_positions.join(", ") || "None");

        results.classList.remove("hidden");
    } catch (error) {
        message.textContent = error.message;
        results.classList.add("hidden");
    } finally {
        button.disabled = false;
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
    output.textContent = "";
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
    output.textContent = "";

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
