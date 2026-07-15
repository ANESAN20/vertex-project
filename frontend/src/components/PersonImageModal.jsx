import { useEffect, useState } from "react";
import { getFullImageUrl } from "../services/apiClient";

function PersonImageModal({
  person,
  previewUrl,
  updating,
  error,
  onClose,
  onChangeImage
}) {
  const imageUrl = person
    ? previewUrl || getFullImageUrl(person.image)
    : "";

  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setImageLoaded(false);
    setImageFailed(false);
  }, [imageUrl]);

  if (!person) return null;

  const formattedBirthDate = person.birthDate
    ? new Date(person.birthDate).toLocaleDateString("tr-TR")
    : "-";

  return (
    <div className="modal-overlay" onClick={onClose}>
      <section
        className="image-modal"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="image-modal-header">
          <div>
            <h2>
              {person.firstName} {person.lastName}
            </h2>
            <p>Birth Date: {formattedBirthDate}</p>
          </div>

          <button
            type="button"
            className="modal-close-button"
            onClick={onClose}
          >
            ×
          </button>
        </div>

        <div className="image-modal-preview">
          {imageUrl && !imageFailed ? (
            <>
              {!imageLoaded && (
                <span>
                  Loading preview...
                </span>
              )}

              <img
                src={imageUrl}
                alt={`${person.firstName} ${person.lastName}`}
                style={{ display: imageLoaded ? "block" : "none" }}
                onLoad={() => setImageLoaded(true)}
                onError={() => setImageFailed(true)}
              />
            </>
          ) : (
            <span>
              Image could not be loaded
            </span>
          )}
        </div>

        {error && (
          <p className="modal-error-message">
            {error}
          </p>
        )}

        <div className="image-modal-actions">
          <button
            type="button"
            className="change-image-button"
            onClick={onChangeImage}
            disabled={updating}
          >
            {updating ? "Updating..." : "Change Image"}
          </button>

          <button
            type="button"
            className="secondary-button"
            onClick={onClose}
            disabled={updating}
          >
            Close
          </button>
        </div>

        <p className="modal-helper-text">
          Selected image will be optimized by the backend and saved as WebP.
        </p>
      </section>
    </div>
  );
}

export default PersonImageModal;