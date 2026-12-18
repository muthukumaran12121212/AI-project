
const resumeForm = document.getElementById("resumeForm");

resumeForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const resumeFile = document.getElementById("resume").files[0];
    const jobRole = document.getElementById("job_role").value;
    const jobDescription = document.getElementById("job_description").value;

    const loading = document.getElementById("loading");
    const results = document.getElementById("results");
    const error = document.getElementById("error");
    const analyzeBtn = document.getElementById("analyzeBtn");

    error.textContent = "";
    results.hidden = true;

    if (!resumeFile) {
        error.textContent = "Please upload your resume.";
        return;
    }

    const formData = new FormData();

    formData.append("resume", resumeFile);
    formData.append("job_role", jobRole);
    formData.append("job_description", jobDescription);

    loading.hidden = false;
    analyzeBtn.disabled = true;
    analyzeBtn.textContent = "Analyzing...";

    try {
        const response = await fetch("http://127.0.0.1:5000/api/analyze", {
            method: "POST",
            body: formData
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Analysis failed.");
        }

        document.getElementById("score").textContent =
            data.ats_score + "/100";

        displayList("matched", data.matched_skills);
        displayList("missing", data.missing_skills);
        displayList("strengths", data.strengths);
        displayList("weaknesses", data.weaknesses);
        displayList("suggestions", data.suggestions);
        displayList("keywords", data.keywords);

        document.getElementById("feedback").textContent =
            data.feedback || "No feedback available.";

        results.hidden = false;

        results.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    } catch (err) {
        error.textContent = "Error: " + err.message;

    } finally {
        loading.hidden = true;
        analyzeBtn.disabled = false;
        analyzeBtn.textContent = "Analyze Resume";
    }
});


function displayList(elementId, items) {
    const list = document.getElementById(elementId);
    list.innerHTML = "";

    if (!Array.isArray(items) || items.length === 0) {
        const li = document.createElement("li");
        li.textContent = "No information available.";
        list.appendChild(li);
        return;
    }

    items.forEach(item => {
        const li = document.createElement("li");
        li.textContent = item;
        list.appendChild(li);
    });
}
