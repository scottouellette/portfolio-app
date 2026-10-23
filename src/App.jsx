import { useState } from "react";
import Home from "./templates/Home";
import { restBase } from "./utilities/Utilities";

function App() {
  const [projectsOpen, setProjectsOpen] = useState(false);
  const [projects, setProjects] = useState([]);
  const [projectImages, setProjectImages] = useState({});
  const [projectsLoading, setProjectsLoading] = useState(false);
  const [projectsError, setProjectsError] = useState("");
  const [projectsLoaded, setProjectsLoaded] = useState(false);

  const toggleProjects = async () => {
    const shouldOpen = !projectsOpen;
    setProjectsOpen(shouldOpen);

    if (!shouldOpen || projectsLoaded || projectsLoading) return;

    setProjectsLoading(true);
    setProjectsError("");

    try {
      const firstResponse = await fetch(
        `${restBase}project?per_page=100&page=1&_embed`,
      );
      if (!firstResponse.ok) throw new Error("Unable to load projects");

      const firstPage = await firstResponse.json();
      const totalPages = Number(
        firstResponse.headers.get("X-WP-TotalPages") || 1,
      );
      const remainingPages = await Promise.all(
        Array.from({ length: totalPages - 1 }, (_, index) =>
          fetch(`${restBase}project?per_page=100&page=${index + 2}&_embed`),
        ),
      );

      if (remainingPages.some((response) => !response.ok)) {
        throw new Error("Unable to load all projects");
      }

      const remainingProjects = await Promise.all(
        remainingPages.map((response) => response.json()),
      );
      const allProjects = [...firstPage, ...remainingProjects.flat()];
      setProjects(allProjects);

      const imageIds = [
        ...new Set(
          allProjects
            .map((project) => project.acf?.featured_screenshot)
            .filter(Number.isInteger),
        ),
      ];

      if (imageIds.length > 0) {
        try {
          const imageBatches = Array.from(
            { length: Math.ceil(imageIds.length / 100) },
            (_, index) => imageIds.slice(index * 100, (index + 1) * 100),
          );
          const imageResponses = await Promise.all(
            imageBatches.map((ids) =>
              fetch(`${restBase}media?include=${ids.join(",")}&per_page=100`),
            ),
          );
          const imageRecords = await Promise.all(
            imageResponses
              .filter((response) => response.ok)
              .map((response) => response.json()),
          );
          setProjectImages(
            Object.fromEntries(
              imageRecords.flat().map((image) => [image.id, image]),
            ),
          );
        } catch {
          setProjectImages({});
        }
      }

      setProjectsLoaded(true);
    } catch {
      setProjectsError(
        "Projects could not be loaded. Check that the projects post type is available in the WordPress REST API.",
      );
    } finally {
      setProjectsLoading(false);
    }
  };

  return (
    <>
      <header id="masthead" className="site-header">
        <div className="site-branding">
          <p className="site-title">
            <a href="/">scott.</a>
          </p>
        </div>
        <nav className="site-navigation"></nav>
      </header>
      <main id="main" className="home-layout">
        <section className="home-content">
          <Home onProjectsToggle={toggleProjects} projectsOpen={projectsOpen} />
        </section>
        <aside
          id="projects-preview"
          className="projects-column"
          aria-label="Projects preview"
          hidden={!projectsOpen}
        >
          <h2>Projects</h2>
          {projectsLoading && <p role="status">Loading projects...</p>}
          {projectsError && <p role="alert">{projectsError}</p>}
          {!projectsLoading &&
            !projectsError &&
            projectsLoaded &&
            projects.length === 0 && <p>No published projects found.</p>}
          <div className="projects-list">
            {projects.map((project) => {
              const featuredImage =
                project._embedded?.["wp:featuredmedia"]?.[0];
              const acf = project.acf ?? {};
              const screenshot =
                projectImages[acf.featured_screenshot] ?? featuredImage;
              const technologies = Array.isArray(acf.technologies)
                ? acf.technologies
                    .map((item) => item.technology)
                    .filter(Boolean)
                : [];
              const projectUrl =
                typeof acf.urls === "string" && /^https?:\/\//i.test(acf.urls)
                  ? acf.urls
                  : "";

              return (
                <article className="project-preview" key={project.id}>
                  {screenshot?.source_url && (
                    <img
                      src={screenshot.source_url}
                      alt={screenshot.alt_text || project.title.rendered}
                    />
                  )}
                  <h3>{project.title.rendered}</h3>
                  {project.excerpt?.rendered && (
                    <div
                      className="entry-content"
                      dangerouslySetInnerHTML={{
                        __html: project.excerpt.rendered,
                      }}
                    />
                  )}
                  {acf.completion_date && (
                    <p>
                      <strong>Completed:</strong> {acf.completion_date}
                    </p>
                  )}
                  {technologies.length > 0 && (
                    <p>
                      <strong>Technologies:</strong> {technologies.join(", ")}
                    </p>
                  )}
                  {acf.project_highlights && (
                    <p className="project-highlights">
                      {acf.project_highlights}
                    </p>
                  )}
                  {projectUrl && (
                    <a href={projectUrl} target="_blank" rel="noreferrer">
                      Visit project
                    </a>
                  )}
                </article>
              );
            })}
          </div>
        </aside>
      </main>
    </>
  );
}

export default App;
