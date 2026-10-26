import { useEffect, useState } from "react";

const ProjectGallery = ({ project }) => {
  const [screenshotIndex, setScreenshotIndex] = useState(0);
  const acf = project.acf ?? {};
  const featuredImage = project._embedded?.["wp:featuredmedia"]?.[0];
  const gallery = [acf.project_screenshots, acf.featured_screenshot].find(
    (value) => Array.isArray(value) && value.length > 0,
  );
  const singleScreenshot = Array.isArray(acf.featured_screenshot)
    ? featuredImage
    : (acf.featured_screenshot ?? featuredImage);
  const screenshots = gallery ?? [singleScreenshot].filter(Boolean);
  const activeScreenshot = screenshots.length
    ? screenshots[screenshotIndex % screenshots.length]
    : null;
  const screenshotUrl =
    typeof activeScreenshot === "string"
      ? activeScreenshot
      : (activeScreenshot?.url ??
        activeScreenshot?.source_url ??
        activeScreenshot?.sizes?.large ??
        activeScreenshot?.sizes?.medium_large);

  useEffect(() => {
    if (screenshots.length < 2) return undefined;

    const intervalId = window.setInterval(() => {
      setScreenshotIndex((index) => (index + 1) % screenshots.length);
    }, 5000);

    return () => window.clearInterval(intervalId);
  }, [screenshots.length]);

  if (!screenshotUrl) return null;

  return (
    <div
      className="project-screenshots"
      role="group"
      aria-roledescription="carousel"
      aria-label={`${project.title.rendered} screenshots`}
    >
      <img
        key={activeScreenshot.id ?? activeScreenshot.ID ?? screenshotUrl}
        src={screenshotUrl}
        alt={
          activeScreenshot.alt ||
          activeScreenshot.alt_text ||
          `${project.title.rendered} screenshot ${screenshotIndex + 1}`
        }
        loading="lazy"
      />
    </div>
  );
};

export default ProjectGallery;
