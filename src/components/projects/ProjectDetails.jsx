import ProjectGallery from "./ProjectGallery";
import formatCompletionMonth from "../../utils/formatCompletionMonth";

const ProjectDetails = ({ project }) => {
  const acf = project.acf ?? {};
  const technologies = Array.isArray(acf.technologies)
    ? acf.technologies.map((item) => item.technology).filter(Boolean)
    : [];
  const projectUrl =
    typeof acf.urls === "string" && /^https?:\/\//i.test(acf.urls)
      ? acf.urls
      : "";
  const caseStudySections = [
    { title: "Project Overview", content: acf.project_overview },
    { title: "My Contribution", content: acf.my_contribution },
    { title: "Reflection", content: acf.reflection },
  ].filter(({ content }) => typeof content === "string" && content.trim());

  return (
    <article className="project-preview" key={project.id}>
      <h2>{project.title.rendered}</h2>
      {acf.completion_date && (
        <p>{formatCompletionMonth(acf.completion_date)}</p>
      )}
      <ProjectGallery key={project.id} project={project} />
      {technologies.length > 0 && (
        <ul className="technology-list" aria-label="Technologies">
          {technologies.map((technology) => (
            <li key={technology}>{technology}</li>
          ))}
        </ul>
      )}
      {caseStudySections.map(({ title, content }) => (
        <section className="project-case-study-section" key={title}>
          <h3>{title}</h3>
          <p>{content}</p>
        </section>
      ))}
      {projectUrl && (
        <a href={projectUrl} target="_blank" rel="noreferrer">
          Visit {project.title.rendered}
        </a>
      )}
    </article>
  );
};

export default ProjectDetails;
