import { useEffect, useRef } from "react";
import ProjectDetails from "./ProjectDetails";

const ProjectDetailsDialog = ({ project, onClose, returnFocusRef }) => {
  const dialogRef = useRef(null);
  const closeButtonRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;

    const previousBodyOverflow = document.body.style.overflow;
    if (!dialog.open) dialog.showModal();
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    return () => {
      if (dialog.open) dialog.close();
      document.body.style.overflow = previousBodyOverflow;
      returnFocusRef.current?.focus();
    };
  }, [returnFocusRef]);

  return (
    <dialog
      ref={dialogRef}
      className="project-details-dialog"
      aria-label={`${project.title.rendered} details`}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <div className="project-details-dialog-header">
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
        >
          Back
        </button>
      </div>
      <ProjectDetails project={project} />
    </dialog>
  );
};

export default ProjectDetailsDialog;
