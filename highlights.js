const projects = document.querySelector(".projects");
const highlightIds = new Set();
const highlightedProjects = [];

for (const [key, value] of new URLSearchParams(window.location.search)) {
  if (key !== "h" && key !== "highlight") continue;

  for (const part of value.split(",")) {
    const id = part.trim();
    if (id) highlightIds.add(id);
  }
}

for (const id of highlightIds) {
  const project = document.getElementById(id);

  if (project?.parentElement === projects) {
    project.classList.add("is-highlighted");
    highlightedProjects.push(project);
  }
}

projects.prepend(...highlightedProjects);
