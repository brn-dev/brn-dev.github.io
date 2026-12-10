const projects = document.querySelector(".projects");
const highlightIds = new Set(new URLSearchParams(window.location.search).getAll("highlight"));
const highlightedProjects = [];

for (const id of highlightIds) {
  const project = document.getElementById(id);

  if (project?.parentElement === projects) {
    project.classList.add("is-highlighted");
    highlightedProjects.push(project);
  }
}

projects.prepend(...highlightedProjects);
