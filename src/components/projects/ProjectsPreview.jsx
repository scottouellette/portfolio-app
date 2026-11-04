import { useEffect, useRef, useState } from "react";
import StarIcon from "../StarIcon";
import Loading from "../Loading";
import portrait from "../../assets/me.png";
import { restBase } from "../../config/api";
import ProjectDetails from "./ProjectDetails";
import ProjectDetailsDialog from "./ProjectDetailsDialog";
import PortraitDialog from "./PortraitDialog";
import formatCompletionMonth from "../../utils/formatCompletionMonth";

const ProjectsPreview = ({ children, contact }) => {
  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [showPortrait, setShowPortrait] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [isMobile, setIsMobile] = useState(() =>
    window.matchMedia("(max-width: 768px)").matches,
  );
  const selectedProjectButtonRef = useRef(null);
  const portraitLinkRef = useRef(null);

  const handleContentClick = (event) => {
    const portraitLink = event.target.closest('a[href="#portrait"]');
    if (!portraitLink) return;

    event.preventDefault();
    portraitLinkRef.current = portraitLink;
    setSelectedProjectId(null);
    setShowPortrait((isVisible) => !isVisible);
  };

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
          setError("Projects could not be loaded.");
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

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 768px)");
    const updateIsMobile = (event) => setIsMobile(event.matches);

    mediaQuery.addEventListener("change", updateIsMobile);
    return () => mediaQuery.removeEventListener("change", updateIsMobile);
  }, []);

  useEffect(() => {
    if (selectedProjectId !== null && !isMobile) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [isMobile, selectedProjectId]);

  return (
    <main id="main" className="home-layout">
      <section className="home-content" onClick={handleContentClick}>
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
                  onClick={(event) => {
                    selectedProjectButtonRef.current = event.currentTarget;
                    setShowPortrait(false);
                    setSelectedProjectId((currentId) =>
                      currentId === project.id ? null : project.id,
                    );
                  }}
                >
                  <span className="project-picker-name">
                    {project.title.rendered}
                  </span>
                  <span
                    className="project-picker-connector"
                    aria-hidden="true"
                  >
                    {Array.from({ length: 80 }, (_, starIndex) => (
                      <StarIcon
                        className="star-icon"
                        key={starIndex}
                      />
                    ))}
                  </span>
                  <span className="project-picker-date">
                    {formatCompletionMonth(project.acf?.completion_date)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
        {contact}
      </section>
      <aside
        className={`projects-column${showPortrait ? " projects-column-portrait" : ""}${!selectedProject && !showPortrait ? " projects-column-empty" : ""}`}
        aria-label={
          selectedProject
            ? `${selectedProject.title.rendered} details`
            : showPortrait
              ? "Portrait of Scott Ouellette"
            : "Project details"
        }
        aria-live="polite"
      >
        {selectedProject ? (
          <ProjectDetails project={selectedProject} />
        ) : showPortrait ? (
          <figure className="portrait-view">
            <img src={portrait} alt="Portrait of Scott Ouellette" />
          </figure>
        ) : (
          <div className="projects-empty-state" aria-hidden="true">
            {[0, 1, 2].map((starIndex) => (
              <StarIcon className="star-icon" key={starIndex} />
            ))}
          </div>
        )}
      </aside>
      {isMobile && selectedProject && (
        <ProjectDetailsDialog
          project={selectedProject}
          onClose={() => setSelectedProjectId(null)}
          returnFocusRef={selectedProjectButtonRef}
        />
      )}
      {isMobile && showPortrait && (
        <PortraitDialog
          onClose={() => setShowPortrait(false)}
          returnFocusRef={portraitLinkRef}
        />
      )}
    </main>
  );
};

export default ProjectsPreview;
