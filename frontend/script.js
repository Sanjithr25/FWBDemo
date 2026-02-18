async function searchStudent() {
    const id = document.getElementById("studentId").value;

    clearLogs();

    logFrontend("User entered ID: " + id);
    logFrontend("Sending request to backend...");

    const response = await fetch(`http://localhost:5000/student/${id}`);
    const result = await response.json();

    logFrontend("Response received from backend");

    result.logs.forEach(log => {
        if (log.startsWith("Middleware")) {
            logMiddleware(log);
        } else if (log.startsWith("Backend")) {
            logBackend(log);
        }
    });

    if (result.data) {
        document.getElementById("result").innerText =
            `Name: ${result.data.name}, Dept: ${result.data.department}`;
    } else {
        document.getElementById("result").innerText =
            "Student not found";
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

function append(id, message) {
    const div = document.querySelector(`#${id} .console`);
    div.innerHTML += `<div>> ${message}</div>`;
}

function clearLogs() {
    document.querySelectorAll(".console").forEach(c => c.innerHTML = "");
}
