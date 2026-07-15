import { useState } from "react";
import { getFullImageUrl } from "../services/apiClient";

function PersonRow({ person, onImageClick }) {
  const imageUrl = getFullImageUrl(person.image);
  const [imageFailed, setImageFailed] = useState(false);

  const formattedBirthDate = person.birthDate
    ? new Date(person.birthDate).toLocaleDateString("tr-TR")
    : "-";

  const firstLetter = person.firstName
    ? person.firstName[0].toUpperCase()
    : "?";

  return (
    <article className="person-row">
      <button
        type="button"
        className="person-image-box person-image-button"
        onClick={() => onImageClick(person)}
        title="Click to preview and change image"
      >
        {imageUrl && !imageFailed ? (
          <img
            src={imageUrl}
            alt={`${person.firstName} ${person.lastName}`}
            loading="lazy"
            decoding="async"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <span className="person-image-placeholder-static">
            {imageFailed ? "!" : firstLetter}
          </span>
        )}
      </button>

      <div className="person-info">
        <strong>
          {person.firstName} {person.lastName}
        </strong>

        <span>
          Birth Date: {formattedBirthDate}
        </span>

        <small>
          Click image to preview or update.
        </small>
      </div>
    </article>
  );
}

export default PersonRow;