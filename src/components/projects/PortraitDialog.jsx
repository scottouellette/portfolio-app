import { useEffect, useRef } from "react";
import portrait from "../../assets/me.png";

const PortraitDialog = ({ onClose, returnFocusRef }) => {
  const dialogRef = useRef(null);
  const backButtonRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;

    const previousBodyOverflow = document.body.style.overflow;
    if (!dialog.open) dialog.showModal();
    document.body.style.overflow = "hidden";
    backButtonRef.current?.focus();

    return () => {
      if (dialog.open) dialog.close();
      document.body.style.overflow = previousBodyOverflow;
      returnFocusRef.current?.focus();
    };
  }, [returnFocusRef]);

  return (
    <dialog
      ref={dialogRef}
      className="project-details-dialog portrait-dialog"
      aria-label="Scott Ouellette portrait"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <div className="project-details-dialog-header">
        <button ref={backButtonRef} type="button" onClick={onClose}>
          Back
        </button>
      </div>
      <figure className="portrait-view">
        <img src={portrait} alt="Portrait of Scott Ouellette" />
      </figure>
    </dialog>
  );
};

export default PortraitDialog;
