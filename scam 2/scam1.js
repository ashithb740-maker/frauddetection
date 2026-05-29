document.addEventListener("DOMContentLoaded", () => {

    /* ==========================================================================
       A. ROUTING & CORE ENGINE VIEW ROUTER
       ========================================================================== */
    const views = document.querySelectorAll(".app-view");
    const viewTriggers = document.querySelectorAll(".view-trigger");
    const logoHomeTrigger = document.getElementById("nav-logo-home");

    function switchView(targetViewId) {
        if (targetViewId === "profile-view") {
            renderProfilePage();
        }

        if (targetViewId === "admin-view") {
            renderAdminDashboard();
        }

        views.forEach(view => {
            if (view.id === targetViewId) {
                view.classList.remove("hidden");
                view.classList.add("active-view");
            } else {
                view.classList.add("hidden");
                view.classList.remove("active-view");
            }
        });
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    viewTriggers.forEach(trigger => {
        trigger.addEventListener("click", (e) => {
            e.preventDefault();
            const targetView = trigger.getAttribute("data-view");
            switchView(targetView);
        });
    });

    logoHomeTrigger.addEventListener("click", (e) => {
        e.preventDefault();
        const storedAccount = getStoredAccount();
        switchView(storedAccount ? "landing-view" : "register-view");
    });

    /* ==========================================================================
       B. INTERACTIVE HEURISTIC SCAM SCANNER ENGINE
       ========================================================================== */
    const scanInput = document.getElementById("scanner-input");
    const scanBtn = document.getElementById("scanner-submit-btn");
    const resultPanel = document.getElementById("scanner-result");
    const statusText = document.getElementById("verdict-status");
    const progressFill = document.getElementById("verdict-progress");
    const scoreBadge = document.getElementById("verdict-score");
    const explanationText = document.getElementById("verdict-desc");
    const analysisBreakdown = document.getElementById("analysis-breakdown");
    const analysisList = document.getElementById("analysis-list");
    const latestGuidance = document.getElementById("latest-guidance");
    const scanCount = document.getElementById("scan-count");
    const dangerCount = document.getElementById("danger-count");
    const safeCount = document.getElementById("safe-count");

    const scenarioPresets = {
        safe: {
            input: "https://bank.example.com/login?secure=true",
            risk: 8,
            status: "Verified Clean",
            description: "This looks like a normal secure banking page with no pressure, prize language, or payment trick patterns.",
            action: "You can continue cautiously. Double-check the site address before entering your login details.",
            findings: [
                "Standard banking URL shape matched trusted authentication patterns.",
                "No urgent payment or reward language detected.",
                "No risky redirect or shortened domain indicators were found."
            ]
        },
        suspicious: {
            input: "Urgent: your account needs verification now. Click secure-login.xyz to avoid suspension.",
            risk: 66,
            status: "Suspicious Behavior Detected",
            description: "The message uses urgency and a brand-like domain, which are classic phishing signals.",
            action: "Stop and verify through the official app or website before clicking anything.",
            findings: [
                "Urgency keywords like 'urgent' and 'verify now' were found.",
                "The domain uses a suspicious lookalike structure.",
                "The message asks for quick action instead of giving a safe verification path."
            ]
        },
        danger: {
            input: "Congratulations! You won ₹50,000. Claim your prize now at prize-win.xyz before it expires.",
            risk: 91,
            status: "Dangerous Scam Triggered",
            description: "Prize and cash claims are a strong scam pattern, especially when paired with a redirect link.",
            action: "Do not click or share anything. Real prizes do not ask for your bank or OTP details.",
            findings: [
                "Winning prize language and cash reward wording were detected.",
                "The link uses a suspicious reward domain.",
                "The message pressures immediate action and asks for trust."
            ]
        },
        otp: {
            input: "Your OTP is 786542. Never share it with anyone. Verify now at otp-claim.xyz",
            risk: 83,
            status: "OTP Scam Warning",
            description: "An OTP request combined with a suspicious link is a common fraud setup.",
            action: "Never share your OTP. Close the message and check the official app or bank contact.",
            findings: [
                "One-time password wording appeared in the message.",
                "A suspicious link was attached after the OTP prompt.",
                "The message attempts to combine private code collection with urgency."
            ]
        }
    };

    let scanTotals = { total: 0, dangerous: 0, safe: 0 };

    const userMessageInput = document.getElementById("user-message-input");
    const userLinkInput = document.getElementById("user-link-input");
    const userAccessCheckBtn = document.getElementById("user-access-check-btn");
    const userAccessClearBtn = document.getElementById("user-access-clear-btn");
    const userAccessResults = document.getElementById("user-access-results");
    const accessSummaryValue = document.getElementById("access-summary-value");
    const accessRiskPill = document.getElementById("access-risk-pill");
    const messageDetectionList = document.getElementById("message-detection-list");
    const linkDetectionList = document.getElementById("link-detection-list");
    const patternDetectionList = document.getElementById("pattern-detection-list");
    const accessActionCopy = document.getElementById("access-action-copy");
    const userAccessHistory = document.getElementById("user-access-history");
    const loginForm = document.querySelector(".login-form");
    const registerForm = document.querySelector(".register-form");
    const accountStorageKey = "fraudshield-user-account";
    const usersStorageKey = "fraudshield-users";
    const accessStorageKey = "fraudshield-access-history";

    let savedAccessRecords = loadSavedAccessRecords();
    renderAccessHistory();

    function getStoredAccount() {
        try {
            const parsed = JSON.parse(localStorage.getItem(accountStorageKey) || "null");
            return parsed && typeof parsed === "object" ? parsed : null;
        } catch (error) {
            return null;
        }
    }

    function getStoredUsers() {
        try {
            const parsed = JSON.parse(localStorage.getItem(usersStorageKey) || "[]");
            return Array.isArray(parsed) ? parsed : [];
        } catch (error) {
            return [];
        }
    }

    function saveStoredUsers(users) {
        localStorage.setItem(usersStorageKey, JSON.stringify(users));
    }

    function syncStoredUsers(account) {
        if (!account) return getStoredUsers();

        const users = getStoredUsers();
        const existingIndex = users.findIndex((entry) => entry.email === account.email);

        const normalizedAccount = {
            ...account,
            email: account.email,
            name: account.name,
            createdAt: account.createdAt || new Date().toISOString(),
            lastLogin: account.lastLogin || new Date().toISOString(),
            scanCount: account.scanCount || 0
        };

        if (existingIndex >= 0) {
            users[existingIndex] = {
                ...users[existingIndex],
                ...normalizedAccount,
                lastLogin: new Date().toISOString()
            };
        } else {
            users.unshift(normalizedAccount);
        }

        saveStoredUsers(users);
        return users;
    }

    function renderAdminDashboard() {
        const userList = document.getElementById("admin-users-list");
        const userCountBadge = document.getElementById("admin-user-count-badge");
        const chartSvg = document.getElementById("admin-risk-chart");
        const chartCenter = document.getElementById("admin-chart-center-copy");
        const chartLegend = document.getElementById("admin-chart-legend");

        const users = getStoredUsers();

        if (userList) {
            if (!users.length) {
                userList.innerHTML = "<div class=\"admin-user-row\"><div class=\"admin-user-copy\"><span class=\"admin-user-name\">No registered accounts yet</span><span class=\"admin-user-meta\">Create an account to populate admin data.</span></div></div>";
            } else {
                userList.innerHTML = users.map((user) => {
                    const memberDate = user.createdAt ? new Date(user.createdAt).toLocaleDateString() : "Unknown";
                    const statusClass = user.lastLogin ? "active" : "weak";
                    const statusText = user.lastLogin ? "Active" : "New";
                    return `
                        <div class="admin-user-row">
                            <div class="admin-user-copy">
                                <span class="admin-user-name">${user.name || "Protected User"}</span>
                                <span class="admin-user-meta">${user.email || "No email"} • Joined ${memberDate}</span>
                            </div>
                            <div class="admin-user-stats">
                                <span class="admin-user-badge ${statusClass}">${statusText}</span>
                                <span class="admin-user-meta">${user.scanCount || 0} scans</span>
                            </div>
                        </div>
                    `;
                }).join("");
            }
        }

        if (userCountBadge) {
            userCountBadge.textContent = `${users.length} user${users.length === 1 ? "" : "s"}`;
        }

        const breakdown = {
            safe: savedAccessRecords.filter((entry) => entry.riskScore < 30).length,
            review: savedAccessRecords.filter((entry) => entry.riskScore >= 30 && entry.riskScore < 70).length,
            danger: savedAccessRecords.filter((entry) => entry.riskScore >= 70).length
        };

        const totalScans = breakdown.safe + breakdown.review + breakdown.danger;

        if (chartSvg) {
            const radius = 52;
            const circumference = 2 * Math.PI * radius;
            const segments = [
                { key: "danger", label: "High risk", color: "#ef4444", value: breakdown.danger },
                { key: "review", label: "Review", color: "#f59e0b", value: breakdown.review },
                { key: "safe", label: "Safe", color: "#10b981", value: breakdown.safe }
            ];

            const centerText = totalScans ? `${totalScans} scans` : "No scans";
            chartCenter.textContent = centerText;

            let currentOffset = 0;
            chartSvg.innerHTML = "";

            segments.forEach((segment) => {
                const dashLength = totalScans ? (circumference * segment.value) / totalScans : 0;
                const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
                circle.setAttribute("cx", "110");
                circle.setAttribute("cy", "110");
                circle.setAttribute("r", String(radius));
                circle.setAttribute("fill", "none");
                circle.setAttribute("stroke", segment.color);
                circle.setAttribute("stroke-width", "18");
                circle.setAttribute("stroke-linecap", "round");
                circle.setAttribute("stroke-dasharray", `${dashLength} ${circumference - dashLength}`);
                circle.setAttribute("stroke-dashoffset", String(-currentOffset));
                circle.setAttribute("transform", "rotate(-90 110 110)");
                chartSvg.appendChild(circle);
                currentOffset += dashLength;
            });
        }

        if (chartLegend) {
            const legendRows = [
                { key: "danger", label: "High risk", value: breakdown.danger, color: "#ef4444" },
                { key: "review", label: "Review", value: breakdown.review, color: "#f59e0b" },
                { key: "safe", label: "Safe", value: breakdown.safe, color: "#10b981" }
            ];

            chartLegend.innerHTML = legendRows.map((row) => `
                <div class="admin-legend-item">
                    <span class="admin-legend-swatch" style="background:${row.color};"></span>
                    <div class="admin-legend-copy">
                        <strong>${row.label}</strong>
                        <span>${row.value} scans • ${totalScans ? Math.round((row.value / totalScans) * 100) : 0}%</span>
                    </div>
                </div>
            `).join("");
        }
    }

    const storedAccount = getStoredAccount();
    if (storedAccount) {
        syncStoredUsers(storedAccount);
        renderProfilePage();
        renderAdminDashboard();
    }

    if (!storedAccount) {
        switchView("register-view");
    } else {
        switchView("landing-view");
    }

    const profileBackBtn = document.getElementById("profile-back-dashboard-btn");
    if (profileBackBtn) {
        profileBackBtn.addEventListener("click", () => {
            switchView("user-view");
        });
    }

    document.getElementById("banner-trigger-scan").addEventListener("click", () => {
        scanInput.scrollIntoView({ behavior: "smooth", block: "center" });
        scanInput.focus();
    });

    document.querySelectorAll(".scenario-chip").forEach(chip => {
        chip.addEventListener("click", () => {
            document.querySelectorAll(".scenario-chip").forEach(item => item.classList.remove("active"));
            chip.classList.add("active");
            const scenarioKey = chip.dataset.scenario;
            const preset = scenarioPresets[scenarioKey];
            scanInput.value = preset.input;
            executeDiagnosticScan(preset);
        });
    });

    userAccessCheckBtn.addEventListener("click", () => analyzeUserAccessContent());
    userAccessClearBtn.addEventListener("click", () => {
        savedAccessRecords = [];
        localStorage.removeItem(accessStorageKey);
        renderAccessHistory();
        accessSummaryValue.textContent = "No content checked yet.";
        accessSummaryValue.className = "access-summary-value";
        accessRiskPill.textContent = "0% Risk";
        accessRiskPill.className = "access-risk-pill";
        accessRiskPill.style.background = "rgba(56, 182, 255, 0.12)";
        accessRiskPill.style.color = "#38b6ff";
        messageDetectionList.innerHTML = `
            <div class="detection-item-card neutral-item">
                <span class="detection-item-badge neutral">Awaiting check</span>
                <p class="detection-item-copy">No message signals detected yet.</p>
            </div>
        `;
        linkDetectionList.innerHTML = `
            <div class="detection-item-card neutral-item">
                <span class="detection-item-badge neutral">Awaiting check</span>
                <p class="detection-item-copy">No links detected yet.</p>
            </div>
        `;
        patternDetectionList.innerHTML = `
            <div class="detection-item-card neutral-item">
                <span class="detection-item-badge neutral">Awaiting check</span>
                <p class="detection-item-copy">No pattern signals detected yet.</p>
            </div>
        `;
        accessActionCopy.textContent = "Check your message and link to get safe guidance.";
        renderProfilePage();
        renderAdminDashboard();
    });

    if (registerForm) {
        registerForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const nameValue = document.getElementById("register-name").value.trim();
            const emailValue = document.getElementById("register-email").value.trim();
            const passwordValue = document.getElementById("register-password").value;
            const confirmPasswordValue = document.getElementById("register-confirm-password").value;

            if (!nameValue || !emailValue || !passwordValue) {
                alert("Please fill in your name, email, and password.");
                return;
            }
            if (passwordValue !== confirmPasswordValue) {
                alert("Passwords do not match. Please try again.");
                return;
            }

            const accountRecord = {
                name: nameValue,
                email: emailValue,
                password: passwordValue,
                createdAt: new Date().toISOString(),
                lastLogin: new Date().toISOString(),
                scanCount: 0
            };

            localStorage.setItem(accountStorageKey, JSON.stringify(accountRecord));
            syncStoredUsers(accountRecord);

            alert(`Account created successfully for ${emailValue}. You can now explore FraudShield.`);
            registerForm.reset();
            renderProfilePage();
            renderAdminDashboard();
            switchView("landing-view");
        });
    }

    if (loginForm) {
        loginForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const emailValue = document.getElementById("login-email").value.trim();
            const passwordValue = document.getElementById("login-password").value;
            const storedAccount = getStoredAccount();

            if (!storedAccount) {
                alert("No account found. Please create an account first.");
                switchView("register-view");
                loginForm.reset();
                return;
            }

            if (emailValue === storedAccount.email && passwordValue === storedAccount.password) {
                storedAccount.lastLogin = new Date().toISOString();
                storedAccount.scanCount = savedAccessRecords.length;
                localStorage.setItem(accountStorageKey, JSON.stringify(storedAccount));
                syncStoredUsers(storedAccount);
                renderProfilePage();
                renderAdminDashboard();
                alert(`Welcome back, ${storedAccount.name}. Your secure dashboard is loading.`);
                switchView("user-view");
                loginForm.reset();
            } else {
                alert("Email or password does not match the stored account. Please try again.");
            }
        });
    }

    scanBtn.addEventListener("click", () => executeDiagnosticScan());
    scanInput.addEventListener("keypress", (e) => {
        if (e.key === "Enter") executeDiagnosticScan();
    });

    function loadSavedAccessRecords() {
        try {
            const parsed = JSON.parse(localStorage.getItem(accessStorageKey) || "[]");
            return Array.isArray(parsed) ? parsed : [];
        } catch (error) {
            return [];
        }
    }

    function saveAccessRecord(record) {
        savedAccessRecords.unshift(record);
        if (savedAccessRecords.length > 8) savedAccessRecords.length = 8;
        localStorage.setItem(accessStorageKey, JSON.stringify(savedAccessRecords));

        const storedAccount = getStoredAccount();
        if (storedAccount) {
            storedAccount.scanCount = savedAccessRecords.length;
            storedAccount.lastLogin = new Date().toISOString();
            localStorage.setItem(accountStorageKey, JSON.stringify(storedAccount));
            syncStoredUsers(storedAccount);
        }

        renderAccessHistory();
    }

    function renderAccessHistory() {
        userAccessHistory.innerHTML = "";

        if (!savedAccessRecords.length) {
            userAccessHistory.innerHTML = "<li>No saved message or link checks yet. Start with a new review.</li>";
            return;
        }

        savedAccessRecords.forEach((entry) => {
            const preview = entry.message.length > 36 ? entry.message.substring(0, 33) + "..." : entry.message;
            const resultTag = entry.riskScore >= 70 ? "⚠️" : entry.riskScore >= 40 ? "⚡" : "✅";
            const level = entry.riskScore >= 70 ? "HIGH" : entry.riskScore >= 40 ? "MEDIUM" : "LOW";
            const toneClass = entry.riskScore >= 70 ? "text-danger" : entry.riskScore >= 40 ? "text-warning" : "text-success";

            const newItem = document.createElement("li");
            newItem.className = "history-item";
            newItem.innerHTML = `
                <div class="history-meta">
                    <span class="${toneClass}">${resultTag} ${preview || "Empty message"}</span>
                    <small class="history-level ${toneClass}">Risk ${level}</small>
                </div>
                <strong class="${toneClass}">${entry.riskScore}%</strong>
            `;
            userAccessHistory.appendChild(newItem);
        });

        renderProfilePage();
        renderAdminDashboard();
    }

    function renderProfilePage() {
        const storedAccount = getStoredAccount();
        if (!storedAccount) return;

        const profileName = document.getElementById("profile-name-display");
        const profileEmail = document.getElementById("profile-email-display");
        const profileMemberSince = document.getElementById("profile-member-since");
        const profileRiskBadge = document.getElementById("profile-security-pill");
        const profileSummaryCopy = document.getElementById("profile-summary-copy");
        const profileScanCount = document.getElementById("profile-scan-count");
        const profileDangerCount = document.getElementById("profile-danger-count");
        const profileSafeCount = document.getElementById("profile-safe-count");
        const profileRecentChecks = document.getElementById("profile-recent-checks");
        const profileLastReview = document.getElementById("profile-last-review");
        const profileActivity = document.getElementById("profile-activity-list");

        if (profileName) profileName.textContent = storedAccount.name || "Protected User";
        if (profileEmail) profileEmail.textContent = storedAccount.email || "email@example.com";

        if (profileMemberSince) {
            const joinedDate = storedAccount.createdAt ? new Date(storedAccount.createdAt) : new Date();
            profileMemberSince.textContent = `Member since ${joinedDate.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}`;
        }

        if (profileScanCount) profileScanCount.textContent = scanTotals.total;
        if (profileDangerCount) profileDangerCount.textContent = scanTotals.dangerous;
        if (profileSafeCount) profileSafeCount.textContent = scanTotals.safe;
        if (profileRecentChecks) profileRecentChecks.textContent = savedAccessRecords.length;

        const flaggedScans = scanTotals.dangerous;
        if (profileRiskBadge) {
            const badgeState = flaggedScans > 0 ? "review" : "protected";
            profileRiskBadge.className = `profile-security-badge ${badgeState}`;
            profileRiskBadge.textContent = flaggedScans > 0 ? "Review needed" : "Protected";
        }

        if (profileSummaryCopy) {
            profileSummaryCopy.textContent = flaggedScans > 0
                ? `${flaggedScans} flagged scan${flaggedScans === 1 ? "" : "s"} need attention. Keep checking links and messages before acting.`
                : "Your current protection summary is stable, with no high-risk scans flagged in this session.";
        }

        if (profileLastReview) {
            profileLastReview.textContent = savedAccessRecords.length ? savedAccessRecords[0].timestamp : "No scans yet";
        }

        if (profileActivity) {
            profileActivity.innerHTML = savedAccessRecords.length
                ? savedAccessRecords.slice(0, 4).map((entry) => `
                    <li class="profile-detail-list-item">
                        <strong>${entry.status}</strong>
                        ${entry.message || "No message text provided"} — ${entry.riskScore}% risk
                    </li>
                `).join("")
                : `<li class="profile-detail-list-item"><strong>No checks yet</strong>Start analyzing messages and links to build your protection timeline.</li>`;
        }
    }

    function extractLinksFromText(text) {
        const matches = text.match(/(https?:\/\/[^\s]+|www\.[^\s]+)/gi) || [];
        return [...new Set(matches.map(link => link.replace(/^www\./, "https://www.")))];
    }

    function analyzeUserAccessContent() {
        const messageText = userMessageInput.value.trim();
        const directLink = userLinkInput.value.trim();

        if (!messageText && !directLink) {
            alert("Enter a message or link to analyze.");
            return;
        }

        const extractedLinks = directLink ? extractLinksFromText(directLink + " " + messageText) : extractLinksFromText(messageText);
        let riskScore = 10;
        const messageSignals = [];
        const linkSignals = [];
        const patternSignals = [];
        const lowerText = (messageText + " " + directLink).toLowerCase();

        if (/otp|one time password|verification code/.test(lowerText)) {
            riskScore += 22;
            messageSignals.push("OTP-style code request detected.");
            patternSignals.push("Private code collection pattern matched.");
        } else {
            messageSignals.push("No OTP-style code request detected.");
        }

        if (/(urgent|act now|verify now|immediate|suspend|expires)/.test(lowerText)) {
            riskScore += 18;
            messageSignals.push("Urgency pressure language detected.");
            patternSignals.push("High-pressure urgency pattern matched.");
        } else {
            messageSignals.push("No urgent pressure language detected.");
        }

        if (/(prize|winner|won|claim now|cash reward|reward)/.test(lowerText)) {
            riskScore += 24;
            messageSignals.push("Prize or reward bait language detected.");
            patternSignals.push("Reward scam bait pattern matched.");
        } else {
            messageSignals.push("No prize or reward bait detected.");
        }

        if (extractedLinks.length > 0) {
            riskScore += 10;
            extractedLinks.forEach((link) => {
                const linkLower = link.toLowerCase();
                if (/(\.xyz|tinyurl|bit\.ly|secure-login|verify-account|win-cash|upi-verify)/.test(linkLower)) {
                    linkSignals.push(`Suspicious link flagged: ${link}`);
                    patternSignals.push(`Suspicious link pattern matched for ${link}`);
                } else {
                    linkSignals.push(`Standard link extracted: ${link}`);
                }
            });
        } else {
            linkSignals.push("No links detected in the pasted content.");
        }

        if (patternSignals.length === 0) {
            patternSignals.push("No scam pattern markers matched in this scan.");
        }

        const suspiciousDomainCount = extractedLinks.filter(link => /(\.xyz|tinyurl|bit\.ly|secure-login|verify-account|win-cash|upi-verify)/.test(link.toLowerCase())).length;

        if (suspiciousDomainCount > 0) {
            patternSignals.push(`${suspiciousDomainCount} suspicious domain indicator${suspiciousDomainCount > 1 ? "s" : ""} matched.`);
        }

        riskScore = Math.min(100, Math.max(0, riskScore));

        let status = "Verified Clean";
        let statusTone = "text-success";
        let pillTone = "#10b981";
        let actionText = "The content looks safe. Keep checking sender details before sharing private information.";

        if (riskScore >= 70) {
            status = "Dangerous scam signal detected";
            statusTone = "text-danger";
            pillTone = "#ef4444";
            actionText = "Do not click, do not share your OTP, and verify through a trusted official channel before taking action.";
        } else if (riskScore >= 40) {
            status = "Suspicious behavior detected";
            statusTone = "text-warning";
            pillTone = "#f59e0b";
            actionText = "Pause and verify the sender or destination link before continuing.";
        }

        accessSummaryValue.textContent = `${status}. ${patternSignals[0] || "No strong scam markers were found."}`;
        accessSummaryValue.className = `access-summary-value ${statusTone}`;
        accessRiskPill.textContent = `${riskScore}% Risk`;
        accessRiskPill.style.background = riskScore >= 70 ? "rgba(239,68,68,0.16)" : riskScore >= 40 ? "rgba(245,158,11,0.16)" : "rgba(16,185,129,0.16)";
        accessRiskPill.style.color = pillTone;

        const badgeClass = riskScore >= 70 ? "danger" : riskScore >= 40 ? "warning" : "safe";

        messageDetectionList.innerHTML = messageSignals.map((item) => `
            <div class="detection-item-card ${riskScore >= 70 ? "danger-item" : riskScore >= 40 ? "warning-item" : "safe-item"}">
                <span class="detection-item-badge ${badgeClass}">${riskScore >= 70 ? "High risk" : riskScore >= 40 ? "Review" : "Safe"}</span>
                <p class="detection-item-copy">${item}</p>
            </div>
        `).join("");

        linkDetectionList.innerHTML = linkSignals.length ? linkSignals.map((item) => `
            <div class="detection-item-card ${riskScore >= 70 ? "danger-item" : riskScore >= 40 ? "warning-item" : "safe-item"}">
                <span class="detection-item-badge ${badgeClass}">${riskScore >= 70 ? "High risk" : riskScore >= 40 ? "Review" : "Safe"}</span>
                <p class="detection-item-copy">${item}</p>
            </div>
        `).join("") : `
            <div class="detection-item-card neutral-item">
                <span class="detection-item-badge neutral">Awaiting check</span>
                <p class="detection-item-copy">No links detected yet.</p>
            </div>
        `;

        patternDetectionList.innerHTML = patternSignals.map((item) => `
            <div class="detection-item-card ${riskScore >= 70 ? "danger-item" : riskScore >= 40 ? "warning-item" : "safe-item"}">
                <span class="detection-item-badge ${badgeClass}">${riskScore >= 70 ? "High risk" : riskScore >= 40 ? "Review" : "Safe"}</span>
                <p class="detection-item-copy">${item}</p>
            </div>
        `).join("");

        accessActionCopy.textContent = actionText;

        const record = {
            message: messageText || "No message text provided",
            links: extractedLinks,
            riskScore,
            status,
            timestamp: new Date().toLocaleString()
        };

        saveAccessRecord(record);
        updateProtectionSummary(riskScore, status);
        userMessageInput.value = "";
        userLinkInput.value = "";
    }

    function executeDiagnosticScan(predefinedResult = null) {
        const rawQuery = predefinedResult ? predefinedResult.input : scanInput.value.trim();
        if (!rawQuery) {
            alert("Please enter a valid link or message content block to initiate verification.");
            return;
        }

        resultPanel.classList.remove("hidden");
        statusText.textContent = "Analyzing Indicators...";
        statusText.className = "result-status-text text-warning";
        progressFill.style.width = "15%";
        progressFill.style.backgroundColor = "#f59e0b";
        scoreBadge.textContent = "--%";
        explanationText.textContent = "Running pattern checks, text heuristics, and redirect risk scoring...";
        analysisBreakdown.textContent = "";
        analysisList.innerHTML = "";

        setTimeout(() => {
            let riskScore = 0;
            let status = "Verified Clean";
            let cssClass = "text-success";
            let colorHex = "#10b981";
            let explanation = "No malicious signatures matched. This content appears safe to access.";
            let findings = [
                "No obvious payment or prize bait keywords were identified.",
                "No suspicious shortened-domain indicators were matched.",
                "The message does not pressure the user into immediate action."
            ];
            let recommendation = "Stay cautious and avoid entering personal or payment details into unknown pages.";

            const queryLower = rawQuery.toLowerCase();

            if (predefinedResult) {
                riskScore = predefinedResult.risk;
                status = predefinedResult.status;
                cssClass = riskScore >= 70 ? "text-danger" : riskScore >= 40 ? "text-warning" : "text-success";
                colorHex = riskScore >= 70 ? "#ef4444" : riskScore >= 40 ? "#f59e0b" : "#10b981";
                explanation = predefinedResult.description;
                findings = predefinedResult.findings;
                recommendation = predefinedResult.action;
            } else {
                let matched = [];

                if (/otp|one time password|verification code/.test(queryLower)) {
                    matched.push("OTP-style messaging detected");
                }
                if (/urgent|immediate|act now|verify now|suspend|expires/.test(queryLower)) {
                    matched.push("Urgency language detected");
                }
                if (/prize|winner|won|claim now|cash reward/.test(queryLower)) {
                    matched.push("Prize or reward bait detected");
                }
                if (/(\.xyz|\.ru|bit\.ly|tinyurl|shorturl|secure-login|verify-account)/.test(queryLower)) {
                    matched.push("Suspicious link or domain pattern detected");
                }
                if (/bank|login|payment|wallet/.test(queryLower)) {
                    matched.push("Financial platform keyword detected");
                }

                if (matched.length === 0) {
                    riskScore = Math.floor(Math.random() * 15) + 3;
                } else {
                    riskScore = Math.min(100, 24 + matched.length * 18 + (queryLower.includes("urgent") ? 8 : 0) + (queryLower.includes("otp") ? 10 : 0));
                }

                if (riskScore >= 70) {
                    status = "Dangerous scam signal detected";
                    cssClass = "text-danger";
                    colorHex = "#ef4444";
                    explanation = "The message contains several scam indicators such as urgency, bait, or suspicious domains.";
                    recommendation = "Do not click, share details, or continue. Verify through a trusted official channel instead.";
                } else if (riskScore >= 40) {
                    status = "Suspicious behavior detected";
                    cssClass = "text-warning";
                    colorHex = "#f59e0b";
                    explanation = "The content triggers some suspicious patterns and should be reviewed before acting.";
                    recommendation = "Double-check the sender, the source URL, and whether the request could be fake.";
                } else {
                    status = "Verified Clean";
                    explanation = "No strong scam markers were matched, though safe checking remains important.";
                    recommendation = "Proceed carefully and keep your personal information private.";
                }

                findings = matched.length ? matched : [
                    "No obviously fraudulent patterns were found in this text.",
                    "The input appears to be ordinary, but caution is still useful on unknown links."
                ];
            }

            statusText.textContent = status;
            statusText.className = `result-status-text ${cssClass}`;
            progressFill.style.width = `${riskScore}%`;
            progressFill.style.backgroundColor = colorHex;
            scoreBadge.textContent = `${riskScore}% Risk`;
            explanationText.textContent = explanation;
            analysisBreakdown.innerHTML = `<strong>Recommendation:</strong> ${recommendation}`;
            analysisList.innerHTML = findings.map(item => `<li>${item}</li>`).join("");

            updateProtectionSummary(riskScore, status);
            logScanToDashboardHistory(rawQuery, riskScore, cssClass);

        }, 1200);
    }

    function updateProtectionSummary(riskScore, status) {
        scanTotals.total += 1;
        scanCount.textContent = scanTotals.total;

        if (riskScore >= 70) {
            scanTotals.dangerous += 1;
            dangerCount.textContent = scanTotals.dangerous;
        } else if (riskScore < 30) {
            scanTotals.safe += 1;
            safeCount.textContent = scanTotals.safe;
        }

        latestGuidance.textContent = riskScore >= 70
            ? "High risk detected: do not click or share details. Verify the source through a trusted channel."
            : riskScore >= 40
                ? "Suspicious signs found: pause, check the sender, and avoid urgent actions."
                : "Low risk score: the content looks clean, but stay mindful of unexpected follow-up messages.";

        const storedAccount = getStoredAccount();
        if (storedAccount) {
            storedAccount.scanCount = scanTotals.total;
            storedAccount.lastLogin = new Date().toISOString();
            localStorage.setItem(accountStorageKey, JSON.stringify(storedAccount));
            syncStoredUsers(storedAccount);
        }

        renderAdminDashboard();
    }

    function logScanToDashboardHistory(query, score, themeClass) {
        const historyLog = document.getElementById("user-history-log");
        const shortenedQuery = query.length > 30 ? query.substring(0, 27) + "..." : query;

        const newLogItem = document.createElement("li");
        newLogItem.className = "history-item";

        let indicator = themeClass === "text-success" ? "✅" : themeClass === "text-warning" ? "⚡" : "⚠️";
        let severity = score >= 70 ? "HIGH" : score >= 40 ? "MEDIUM" : "LOW";
        let toneClass = score >= 70 ? "text-danger" : score >= 40 ? "text-warning" : "text-success";

        newLogItem.innerHTML = `
            <div class="history-meta">
                <span class="${toneClass}">${indicator} ${shortenedQuery}</span>
                <small class="history-level ${toneClass}">Risk ${severity}</small>
            </div>
            <strong class="${toneClass}">${score}%</strong>
        `;

        if (historyLog.firstChild) {
            historyLog.insertBefore(newLogItem, historyLog.firstChild);
        } else {
            historyLog.appendChild(newLogItem);
        }
    }

    /* ==========================================================================
       C. ANCHOR SMOOTH SCROLLING MANAGEMENT
       ========================================================================== */
    const anchorLinks = document.querySelectorAll(".anchor-link");
    anchorLinks.forEach(link => {
        link.addEventListener("click", (e) => {
            e.preventDefault();
            switchView("landing-view");

            setTimeout(() => {
                const targetId = link.getAttribute("data-target");
                const targetElement = document.getElementById(targetId);
                if (targetElement) {
                    const offset = 100;
                    const elementPosition = targetElement.getBoundingClientRect().top + window.scrollY;
                    window.scrollTo({
                        top: elementPosition - offset,
                        behavior: "smooth"
                    });
                }
            }, 50);
        });
    });
});