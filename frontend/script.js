// Helper to introduce artificial delay for visualization
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

async function searchStudent() {
    const startInput = document.getElementById("studentId");
    const id = startInput.value.trim();
    const resultDiv = document.getElementById("result");

    if (!id) {
        resultDiv.innerHTML = `<span style="color:var(--error-color); font-weight:600;">⚠ ID IS REQUIRED</span>`;
        return;
    }

    clearLogs();
    resultDiv.innerHTML = `<div class="placeholder-text" style="color:var(--accent-color); font-weight:600; font-style:normal;">⚡ TRACING REQUEST...</div>`;

    // Step 1: Frontend initial logs
    logFrontend(`User initiated search for ID: ${id}`);
    await sleep(600);
    logFrontend("Validating input format...");
    await sleep(400);
    logFrontend("Constructing HTTP GET request...");
    await sleep(500);
    logFrontend(`Dispatching request to server: /student/${id}`);
    await sleep(800);

    try {
        // Step 2: The actual network request (relative path for Render compatibility)
        const response = await fetch(`/student/${id}`);
        const result = await response.json();

        // Step 3: Sequential playback of server-side logs
        if (result.logs && Array.isArray(result.logs)) {
            for (const log of result.logs) {
                if (log.startsWith("Middleware")) {
                    logMiddleware(log.replace("Middleware:", "").trim());
                    await sleep(700); // Wait for user to read middleware action
                } else if (log.startsWith("Backend")) {
                    logBackend(log.replace("Backend:", "").trim());
                    await sleep(700); // Wait for user to read backend action
                }
            }
        }

        logFrontend(`Server responded with ${response.status} ${response.statusText}`);
        await sleep(500);

        // Step 4: Final rendering
        if (result.data) {
            const s = result.data;
            resultDiv.innerHTML = `
                <div class="data-row">
                    <span style="color: var(--success-color); font-weight:700; font-size: 0.8rem; margin-right:10px;">FOUND</span>
                    <div class="data-item"><span class="data-label">Name:</span> ${s.name}</div>
                    <div class="data-item"><span class="data-label">Age:</span> ${s.age}</div>
                    <div class="data-item"><span class="data-label">Dept:</span> ${s.department}</div>
                    <div class="data-item"><span class="data-label">Year:</span> ${s.yearOfStudy}</div>
                    <div class="data-item" style="border-color: var(--accent-color);"><span class="data-label">CGPA:</span> <span style="color:var(--accent-color); font-weight:bold">${s.cgpa}</span></div>
                </div>
            `;
            resultDiv.style.color = "var(--text-primary)";
            logFrontend("Rendering student profile in Frontend.");
        } else {
            resultDiv.innerText = result.message || "Student record not found in database";
            resultDiv.style.color = "var(--error-color)";
            logFrontend("UI updated with 'Not Found' state.");
        }
    } catch (error) {
        console.error(error);
        logFrontend(`Network Error: ${error.message}`);
        resultDiv.innerText = "Connection to server failed";
        resultDiv.style.color = "var(--error-color)";
    }
}

function logFrontend(message) {
    append("frontendLog", message);
}

function logMiddleware(message) {
    append("middlewareLog", message);
}

function logBackend(message) {
    append("backendLog", message);
}

function append(containerId, message) {
    const container = document.querySelector(`#${containerId} .console-content`);
    if (!container) return;

    const entry = document.createElement("div");
    entry.className = "log-entry new";

    const time = new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
    entry.innerHTML = `<span style="opacity:0.4; font-size:0.8em; margin-right:10px">[${time}]</span> ${message}`;

    container.appendChild(entry);

    // Auto-scroll logic
    const windowDiv = container.parentElement;
    windowDiv.scrollTo({
        top: windowDiv.scrollHeight,
        behavior: 'smooth'
    });

    // Remove the 'new' highlight after a second
    setTimeout(() => entry.classList.remove('new'), 1500);
}

function clearLogs() {
    document.querySelectorAll(".console-content").forEach(c => c.innerHTML = "");
}

// Support for 'Enter' key
document.getElementById("studentId").addEventListener("keypress", (e) => {
    if (e.key === "Enter") searchStudent();
});
