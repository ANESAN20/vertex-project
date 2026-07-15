import { useEffect, useState } from "react";
import { getFullImageUrl } from "../services/apiClient";

function UserProfileModal({
  user,
  previewUrl,
  updating,
  error,
  onClose,
  onChangeImage
}) {
  const imageUrl = user
    ? previewUrl || getFullImageUrl(user.profileImage)
    : "";

  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setImageLoaded(false);
    setImageFailed(false);
  }, [imageUrl]);

  if (!user) return null;

  const firstLetter = user.username
    ? user.username[0].toUpperCase()
    : "U";

  return (
    <div className="modal-overlay" onClick={onClose}>
      <section
        className="image-modal user-profile-modal"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="image-modal-header">
          <div>
            <h2>User Profile</h2>
            <p>{user.username}</p>
          </div>

          <button
            type="button"
            className="modal-close-button"
            onClick={onClose}
          >
            ×
          </button>
        </div>

        <div className="user-profile-preview">
          {imageUrl && !imageFailed ? (
            <>
              {!imageLoaded && (
                <span className="profile-preview-placeholder">
                  Loading profile image...
                </span>
              )}

              <img
                src={imageUrl}
                alt={`${user.username} profile`}
                style={{ display: imageLoaded ? "block" : "none" }}
                onLoad={() => setImageLoaded(true)}
                onError={() => setImageFailed(true)}
              />
            </>
          ) : (
            <div className="profile-preview-fallback">
              <span>{firstLetter}</span>
            </div>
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
            {updating ? "Updating..." : "Change Profile Image"}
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
          Profile images are cropped to 256x256 WebP for consistent avatar display.
        </p>
      </section>
    </div>
  );
}

export default UserProfileModal;