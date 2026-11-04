import { useEffect, useRef, useState } from "react";

const ProjectGallery = ({ project }) => {
  const [screenshotIndex, setScreenshotIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const lightboxRef = useRef(null);
  const screenshotButtonRef = useRef(null);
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
  const screenshotAlt =
    activeScreenshot?.alt ||
    activeScreenshot?.alt_text ||
    `${project.title.rendered} screenshot ${screenshotIndex + 1}`;

  useEffect(() => {
    const lightbox = lightboxRef.current;
    if (!isLightboxOpen || !lightbox) return undefined;

    const previousBodyOverflow = document.body.style.overflow;
    if (!lightbox.open) lightbox.showModal();
    document.body.style.overflow = "hidden";
    lightbox.focus();

    return () => {
      if (lightbox.open) lightbox.close();
      document.body.style.overflow = previousBodyOverflow;
      screenshotButtonRef.current?.focus();
    };
  }, [isLightboxOpen]);

  if (!screenshotUrl) return null;

  const changeScreenshot = (direction) => {
    setScreenshotIndex(
      (index) => (index + direction + screenshots.length) % screenshots.length,
    );
  };

  return (
    <div
      className="project-screenshots"
      role="group"
      aria-roledescription="carousel"
      aria-label={`${project.title.rendered} screenshots`}
    >
      <button
        ref={screenshotButtonRef}
        className="project-screenshot-open-button"
        type="button"
        aria-label={`Open screenshot ${screenshotIndex + 1} of ${screenshots.length} full size`}
        onClick={() => setIsLightboxOpen(true)}
      >
        <img
          key={activeScreenshot.id ?? activeScreenshot.ID ?? screenshotUrl}
          src={screenshotUrl}
          alt={screenshotAlt}
          loading="lazy"
        />
      </button>
      {screenshots.length > 1 && (
        <div className="project-screenshot-controls">
          <button
            type="button"
            aria-label="Previous screenshot"
            onClick={() => changeScreenshot(-1)}
          >
            ←
          </button>
          <span aria-live="polite">
            {screenshotIndex + 1} / {screenshots.length}
          </span>
          <button
            type="button"
            aria-label="Next screenshot"
            onClick={() => changeScreenshot(1)}
          >
            →
          </button>
        </div>
      )}
      {isLightboxOpen && (
        <dialog
          ref={lightboxRef}
          className="project-screenshot-lightbox"
          tabIndex={-1}
          aria-label={`${project.title.rendered} screenshot viewer`}
          onCancel={(event) => {
            event.preventDefault();
            setIsLightboxOpen(false);
          }}
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setIsLightboxOpen(false);
            }
          }}
          onKeyDown={(event) => {
            if (screenshots.length < 2) return;
            if (event.key === "ArrowLeft") {
              event.preventDefault();
              changeScreenshot(-1);
            } else if (event.key === "ArrowRight") {
              event.preventDefault();
              changeScreenshot(1);
            }
          }}
        >
          <div className="project-screenshot-lightbox-content">
            <img
              className="project-screenshot-lightbox-image"
              src={screenshotUrl}
              alt={screenshotAlt}
            />
            {screenshots.length > 1 && (
              <div className="project-screenshot-controls project-screenshot-lightbox-controls">
                <button
                  type="button"
                  aria-label="Previous screenshot"
                  onClick={() => changeScreenshot(-1)}
                >
                  ←
                </button>
                <span aria-live="polite">
                  {screenshotIndex + 1} / {screenshots.length}
                </span>
                <button
                  type="button"
                  aria-label="Next screenshot"
                  onClick={() => changeScreenshot(1)}
                >
                  →
                </button>
              </div>
            )}
          </div>
        </dialog>
      )}
    </div>
  );
};

export default ProjectGallery;
