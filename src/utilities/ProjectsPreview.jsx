import { useEffect, useRef, useState } from "react";
import Loading from "./Loading";
import { restBase } from "./Utilities";

const formatCompletionMonth = (value) => {
  if (!value) return "Date not set";

  const formattedDate =
    /^([A-Za-z]+)\s+\d{1,2}(?:st|nd|rd|th)?,\s*(\d{4})$/.exec(value);
  if (formattedDate) return `${formattedDate[1]} ${formattedDate[2]}`;

  const compactDate = /^(\d{4})(\d{2})(\d{2})$/.exec(String(value));
  const date = compactDate
    ? new Date(Date.UTC(+compactDate[1], +compactDate[2] - 1, +compactDate[3]))
    : new Date(value);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
};

const ProjectsPreview = ({ children }) => {
  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const projectDetailsRef = useRef(null);

  useEffect(() => {
    let isActive = true;

    const fetchProjects = async () => {
      try {
        const firstResponse = await fetch(
          `${restBase}project?per_page=3&orderby=date&order=desc&_embed&acf_format=standard`,
        );
        if (!firstResponse.ok) throw new Error("Unable to load projects");

        const projectData = await firstResponse.json();

        if (isActive) setProjects(projectData);
      } catch {
        if (isActive) {
          setError(
            "Projects could not be loaded. Check that the projects post type is available in the WordPress REST API.",
          );
        }
      } finally {
        if (isActive) setIsLoading(false);
      }
    };

    fetchProjects();

    return () => {
      isActive = false;
    };
  }, []);

  const selectedProject = projects.find(
    (project) => project.id === selectedProjectId,
  );
  const acf = selectedProject?.acf ?? {};
  const featuredImage = selectedProject?._embedded?.["wp:featuredmedia"]?.[0];
  const screenshot = acf.featured_screenshot ?? featuredImage;
  const screenshotUrl =
    screenshot?.url ??
    screenshot?.source_url ??
    screenshot?.sizes?.large ??
    screenshot?.sizes?.medium_large;
  const technologies = Array.isArray(acf.technologies)
    ? acf.technologies.map((item) => item.technology).filter(Boolean)
    : [];
  const projectUrl =
    typeof acf.urls === "string" && /^https?:\/\//i.test(acf.urls)
      ? acf.urls
      : "";

  useEffect(() => {
    if (selectedProjectId !== null) {
      projectDetailsRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [selectedProjectId]);

  return (
    <main id="main" className="home-layout">
      <section className="home-content">
        {children}
        <section
          className="project-picker"
          aria-labelledby="project-list-title"
        >
          <h2 id="project-list-title">Projects</h2>
          {isLoading && <Loading />}
          {error && <p role="alert">{error}</p>}
          {!isLoading && !error && projects.length === 0 && (
            <p>No published projects found.</p>
          )}
          <ul className="project-picker-list">
            {projects.map((project) => (
              <li key={project.id}>
                <button
                  className="project-picker-button"
                  type="button"
                  aria-pressed={selectedProjectId === project.id}
                  onClick={() =>
                    setSelectedProjectId((currentId) =>
                      currentId === project.id ? null : project.id,
                    )
                  }
                >
                  <span className="project-picker-name">
                    {project.title.rendered}
                  </span>
                  <span className="project-picker-date">
                    {formatCompletionMonth(project.acf?.completion_date)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      </section>
      <aside
        className="projects-column"
        aria-label={
          selectedProject
            ? `${selectedProject.title.rendered} details`
            : "Project details"
        }
        aria-live="polite"
      >
        {selectedProject && (
          <article
            className="project-preview"
            key={selectedProject.id}
            ref={projectDetailsRef}
          >
            <h2>{selectedProject.title.rendered}</h2>
            {acf.completion_date && (
              <p>
                <strong>Completed:</strong> {acf.completion_date}
              </p>
            )}
            {screenshotUrl && (
              <img
                src={screenshotUrl}
                alt={
                  screenshot.alt ||
                  screenshot.alt_text ||
                  selectedProject.title.rendered
                }
                loading="lazy"
              />
            )}
            {technologies.length > 0 && (
              <ul className="technology-list" aria-label="Technologies">
                {technologies.map((technology) => (
                  <li key={technology}>{technology}</li>
                ))}
              </ul>
            )}
            {acf.project_highlights && (
              <p className="project-highlights">{acf.project_highlights}</p>
            )}
            {projectUrl && (
              <a href={projectUrl} target="_blank" rel="noreferrer">
                Visit project
              </a>
            )}
          </article>
        )}
      </aside>
    </main>
  );
};

export default ProjectsPreview;
