document.addEventListener("DOMContentLoaded", () => {
    const mainHeader = document.getElementById("mainHeader");
    const headerTagline = document.getElementById("headerTagline");
    const navButtons = document.querySelectorAll(".nav-item");
    const views = document.querySelectorAll(".component-view");
    const jumpCards = document.querySelectorAll(".mini-card");
    const paymentForm = document.getElementById("paymentForm");
    const qrButtons = document.querySelectorAll(".btn-simulate-qr");
    const qrPlaceholder = document.getElementById("scannerPlaceholder");
    const qrFileInput = document.getElementById("qrFileInput");
    const warningModal = document.getElementById("warningModal");
    const successModal = document.getElementById("successModal");
    const modalHeader = document.getElementById("modalHeader");
    const modalIcon = document.getElementById("modalIcon");
    const modalTitle = document.getElementById("modalTitle");
    const modalRiskExplanation = document.getElementById("modalRiskExplanation");
    const modalEducationText = document.getElementById("modalEducationText");
    const cancelPayBtn = document.getElementById("cancelPayBtn");
    const proceedPayBtn = document.getElementById("proceedPayBtn");
    const closeSuccessBtn = document.getElementById("closeSuccessBtn");

    const scamKeywords = [
        "lottery",
        "prize",
        "lucky draw",
        "urgent",
        "won",
        "reward",
        "customer care",
        "electricity bill",
        "claim"
    ];
    const suspiciousDomains = [".xyz", ".biz", "-free-", "win-cash", "secure-login", "upi-verify", "verify-now"];

    const sectionThemes = {
        "dashboard-component": {
            className: "header-dashboard",
            tagline: "AI Safeguard Dashboard Active"
        },
        "payment-component": {
            className: "header-payment",
            tagline: "Secure Payment Analyzer Live"
        },
        "qr-component": {
            className: "header-qr",
            tagline: "QR Integrity Lens Scanning"
        },
        "education-component": {
            className: "header-academy",
            tagline: "Real-Time Scam Awareness Training"
        }
    };

    function setActiveView(targetId) {
        navButtons.forEach((button) => {
            button.classList.toggle("active", button.dataset.target === targetId);
        });

        views.forEach((view) => {
            view.classList.toggle("active-view", view.id === targetId);
        });

        const theme = sectionThemes[targetId] || sectionThemes["dashboard-component"];
        mainHeader.className = `header ${theme.className}`;
        headerTagline.textContent = theme.tagline;
    }

    function showSuccess(contentHeadline, contentMessage) {
        document.getElementById("successHeadline").textContent = contentHeadline;
        document.getElementById("successMessage").textContent = contentMessage;
        successModal.style.display = "flex";
    }

    function showWarning(title, reasons, education, severity) {
        modalTitle.textContent = title;
        modalEducationText.textContent = education;
        modalRiskExplanation.innerHTML = `
            <p style="margin-bottom: 10px;">Fraud Shield detected a risky pattern in this transaction.</p>
            <ul style="padding-left: 20px; text-align: left; margin-bottom: 12px;">
                ${reasons.map((reason) => `<li style="margin-bottom: 8px;">${reason}</li>`).join("")}
            </ul>
        `;

        modalHeader.className = severity === "danger" ? "modal-header bg-danger" : "modal-header bg-warning";
        modalIcon.className = severity === "danger" ? "fa-solid fa-circle-exclamation" : "fa-solid fa-triangle-exclamation";
        warningModal.style.display = "flex";
    }

    function updateScanStatus(state, title, detail, accentClass = "safe") {
        qrPlaceholder.innerHTML = `
            <div class="scanner-status ${accentClass}">
                <i class="fa-solid fa-${state === "safe" ? "shield-check" : state === "warning" ? "triangle-exclamation" : "circle-exclamation"} placeholder-qr-icon"></i>
                <p><strong>${title}</strong></p>
                <p>${detail}</p>
            </div>
        `;
    }

    navButtons.forEach((button) => {
        button.addEventListener("click", () => setActiveView(button.dataset.target));
    });

    jumpCards.forEach((card) => {
        card.addEventListener("click", () => setActiveView(card.dataset.jump));
    });

    paymentForm.addEventListener("submit", (event) => {
        event.preventDefault();

        const receiver = document.getElementById("receiverName").value.toLowerCase();
        const amount = parseFloat(document.getElementById("amount").value);
        const note = document.getElementById("paymentNote").value.toLowerCase();
        const behavior = document.querySelector('input[name="behavior"]:checked').value;

        let score = 0;
        const reasons = [];

        const combinedText = `${receiver} ${note}`;

        scamKeywords.forEach((keyword) => {
            if (combinedText.includes(keyword)) {
                score += 35;
                reasons.push(`The text contains scam language like "${keyword}". Scammers often use urgent or prize-style wording.`);
            }
        });

        suspiciousDomains.forEach((domain) => {
            if (note.includes(domain)) {
                score += 45;
                reasons.push("The note includes a suspicious link pattern that looks like a fake login or reward page.");
            }
        });

        if (amount > 10000) {
            score += 20;
            reasons.push("This amount is unusually high and should be checked carefully before sending.");
        }

        if (behavior === "rushed") {
            score += 25;
            reasons.push("The user appears rushed or pressured, which is a common scam pattern.");
        }

        if (receiver.includes("agent") || receiver.includes("lucky") || receiver.includes("winner")) {
            score += 12;
            reasons.push("The payee name looks suspicious or unfamiliar.");
        }

        if (score >= 70) {
            showWarning(
                "Warning! This payment may be trying to steal your money.",
                reasons,
                "Real banks never pressure you to pay immediately, and they never ask for personal payment details through strange links or urgent messages.",
                "danger"
            );
        } else if (score > 0) {
            showWarning(
                "Caution: double-check this payment before proceeding.",
                reasons,
                "Take a pause and verify the receiver, payment note, and the reason before sending money.",
                "warning"
            );
        } else {
            showSuccess("Payment Verified", "No fraud pattern was detected. The transaction appears safe.");
        }
    });

    qrButtons.forEach((button) => {
        button.addEventListener("click", () => {
            const selected = button.dataset.qr;

            if (selected === "safe-grocery") {
                updateScanStatus("safe", "Safe QR Detected", "This QR points to a verified grocery checkout. No suspicious action found.", "safe");
                showSuccess("QR Check Passed", "This code looks safe and is verified for normal payment use.");
            }

            if (selected === "scam-lottery") {
                updateScanStatus("warning", "Suspicious Reward QR", "This QR looks like a fake prize or lottery link. Stop and verify the source.", "warning");
                showWarning(
                    "Warning! This QR may lead to a scam.",
                    ["The QR points to a fake reward or lottery flow.", "Scammers use prize claims to trick people into entering payment details."],
                    "Never scan a QR code promising rewards or cash prizes. Legitimate businesses do not ask you to scan to receive money.",
                    "warning"
                );
            }

            if (selected === "scam-hidden") {
                updateScanStatus("danger", "Hidden Money Request Detected", "This QR appears to trigger a payment request without clear merchant details.", "danger");
                showWarning(
                    "Danger! Hidden payment request detected.",
                    ["The QR may be trying to push an unauthorized money request.", "The merchant or destination is unclear, which is risky."],
                    "Do not authorize payments from QR codes that hide the destination or pressure you to act quickly.",
                    "danger"
                );
            }
        });
    });

    qrFileInput.addEventListener("change", (event) => {
        const file = event.target.files[0];

        if (!file) return;

        const fileName = file.name;
        updateScanStatus("warning", "Screenshot Uploaded", `Preview uploaded: ${fileName}. Fraud Shield will review the image next.`, "warning");
        showWarning(
            "Review Needed",
            ["The uploaded QR image has not been verified yet."],
            "Always check the destination and company name before approving a payment from a scanned image.",
            "warning"
        );
    });

    cancelPayBtn.addEventListener("click", () => {
        warningModal.style.display = "none";
        paymentForm.reset();
    });

    proceedPayBtn.addEventListener("click", () => {
        warningModal.style.display = "none";
        showSuccess("Payment Blocked by Safety Check", "You chose to stop after the fraud warning. Your money stays protected.");
    });

    closeSuccessBtn.addEventListener("click", () => {
        successModal.style.display = "none";
        paymentForm.reset();
    });

    window.addEventListener("click", (event) => {
        if (event.target === warningModal) {
            warningModal.style.display = "none";
        }

        if (event.target === successModal) {
            successModal.style.display = "none";
        }
    });

    setActiveView("dashboard-component");
    updateScanStatus("safe", "Safe Lens Feed Ready", "Choose a QR scenario to simulate a scan and test the AI shield.", "safe");
});