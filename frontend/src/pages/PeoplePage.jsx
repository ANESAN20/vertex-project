import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getMe,
  updateMyProfileImage
} from "../services/authService";
import {
  getPeople,
  updatePersonImage
} from "../services/peopleService";
import { getFullImageUrl } from "../services/apiClient";
import { validateImageFile } from "../config/uploadConfig";
import PersonRow from "../components/PersonRow";
import PersonImageModal from "../components/PersonImageModal";
import PersonRowSkeleton from "../components/PersonRowSkeleton";
import { preloadPeopleImages } from "../utils/imagePreloader";
import UserProfileModal from "../components/UserProfileModal";

const PEOPLE_LIMIT = 20;

function PeoplePage() {
  const navigate = useNavigate();

  const userImageInputRef = useRef(null);
  const personImageInputRef = useRef(null);
  const loadMoreRef = useRef(null);

  const [currentUser, setCurrentUser] = useState(null);
  const [userProfilePreview, setUserProfilePreview] = useState("");
  const [loadingUser, setLoadingUser] = useState(true);
  const [updatingProfileImage, setUpdatingProfileImage] = useState(false);
  const [isUserProfileModalOpen, setIsUserProfileModalOpen] = useState(false);
  const [userProfileError, setUserProfileError] = useState("");
  const [people, setPeople] = useState([]);
  const [nextCursor, setNextCursor] = useState(null);
  const [hasMore, setHasMore] = useState(false);
  const [loadingPeople, setLoadingPeople] = useState(false);
  const [initialPeopleLoaded, setInitialPeopleLoaded] = useState(false);

  const [selectedPerson, setSelectedPerson] = useState(null);
  const [personImagePreview, setPersonImagePreview] = useState("");
  const [updatingPersonImage, setUpdatingPersonImage] = useState(false);
  const [personModalError, setPersonModalError] = useState("");
  const [showButton, setShowButton] = useState(false);
  const [error, setError] = useState("");

  const loadCurrentUser = async () => {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/");
        return;
      }

      const data = await getMe();

      setCurrentUser(data.user);
      localStorage.setItem("user", JSON.stringify(data.user));
    } catch (error) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      navigate("/");
    } finally {
      setLoadingUser(false);
    }
  };

  const loadPeople = useCallback(
    async ({ reset = false } = {}) => {
      if (loadingPeople) return;

      if (!reset && !hasMore && initialPeopleLoaded) return;

      try {
        setLoadingPeople(true);
        setError("");

        const data = await getPeople({
          limit: PEOPLE_LIMIT,
          cursor: reset ? null : nextCursor
        });
        preloadPeopleImages(data.data, 12);


        if (reset) {
          setPeople(data.data);
        } else {
          setPeople((previousPeople) => [
            ...previousPeople,
            ...data.data
          ]);
        }

        setNextCursor(data.pagination.nextCursor);
        setHasMore(data.pagination.hasMore);
        setInitialPeopleLoaded(true);
      } catch (error) {
        const errorMessage =
          error.response?.data?.message ||
          error.response?.data?.error ||
          "People list could not be loaded";

        setError(errorMessage);
      } finally {
        setLoadingPeople(false);
      }
    },
    [nextCursor, hasMore, loadingPeople, initialPeopleLoaded]
  );

  useEffect(() => {
    const handleScroll = () => {
    
    setShowButton(window.scrollY > 400);
  };

  window.addEventListener('scroll', handleScroll);
  return () => window.removeEventListener('scroll', handleScroll);
  }, []);


  useEffect(() => {
    loadCurrentUser();
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (token) {
      loadPeople({ reset: true });
    }
  }, []);

  useEffect(() => {
    const target = loadMoreRef.current;

    if (!target) return;
    if (!initialPeopleLoaded) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const firstEntry = entries[0];

        if (
          firstEntry.isIntersecting &&
          hasMore &&
          !loadingPeople
        ) {
          loadPeople();
        }
      },
      {
        root: null,
        rootMargin: "1200px",
        threshold: 0
      }
    );

    observer.observe(target);

    return () => {
      observer.unobserve(target);
    };
  }, [hasMore, loadingPeople, initialPeopleLoaded, loadPeople]);

  const handleUserProfileClick = () => {
    setIsUserProfileModalOpen(true);
    setUserProfileError("");
  };

  const handleChangeUserProfileImageClick = () => {
  userImageInputRef.current?.click();
};

  const handleUserProfileChange = async (event) => {
  const file = event.target.files?.[0];

  if (!file) return;

  const validation = validateImageFile(file);

  if (!validation.valid) {
    setUserProfileError(validation.message);
    event.target.value = "";
    return;
  }

  setUserProfilePreview(URL.createObjectURL(file));
  setUpdatingProfileImage(true);
  setError("");
  setUserProfileError("");

  try {
    const data = await updateMyProfileImage(file);

    setCurrentUser(data.user);
    localStorage.setItem("user", JSON.stringify(data.user));

    setUserProfilePreview("");

    console.log("Profile image optimization:", data.imageOptimization);
  } catch (error) {
    const errorMessage =
      error.response?.data?.message ||
      error.response?.data?.error ||
      "Profile image update failed";

    setUserProfileError(errorMessage);
    setUserProfilePreview("");
  } finally {
    setUpdatingProfileImage(false);
    event.target.value = "";
  }
};

  const handlePersonImageClick = (person) => {
    setSelectedPerson(person);
    setPersonImagePreview("");
    setPersonModalError("");
    setError("");
  };

  const handleChangePersonImageClick = () => {
    personImageInputRef.current?.click();
  };

  const handlePersonImageChange = async (event) => {
    const file = event.target.files?.[0];

    if (!file || !selectedPerson) return;

    const validation = validateImageFile(file);

    if (!validation.valid) {
      setPersonModalError(validation.message);
      event.target.value = "";
      return;
    }

    setPersonImagePreview(URL.createObjectURL(file));
    setUpdatingPersonImage(true);
    setError("");
    setPersonModalError("");

    try {
      const data = await updatePersonImage({
        personId: selectedPerson._id,
        image: file
      });

      const updatedPerson = data.person;

      setPeople((previousPeople) =>
        previousPeople.map((person) =>
          person._id === updatedPerson._id ? updatedPerson : person
        )
      );

      setSelectedPerson(updatedPerson);
      setPersonImagePreview("");

      console.log("Person image optimization:", data.imageOptimization);
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Person image update failed";

      setPersonModalError(errorMessage);
      setPersonImagePreview("");
    } finally {
      setUpdatingPersonImage(false);
      event.target.value = "";
    }
  };

  const handleClosePersonModal = () => {
    if (updatingPersonImage) return;

    setSelectedPerson(null);
    setPersonImagePreview("");
    setPersonModalError("");
  };

  const handleCloseUserProfileModal = () => {
  if (updatingProfileImage) return;

  setIsUserProfileModalOpen(false);
  setUserProfilePreview("");
  setUserProfileError("");
};


  const handleRefreshPeople = () => {
  setPeople([]);
  setNextCursor(null);
  setHasMore(false);
  setInitialPeopleLoaded(false);
  setError("");

  loadPeople({ reset: true });
};

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  if (loadingUser) {
    return (
      <main className="people-page">
        <section className="people-placeholder">
          <h2>Loading user...</h2>
        </section>
      </main>
    );
  }

  if (!currentUser) {
    return null;
  }

  const profileImageUrl =
    userProfilePreview || getFullImageUrl(currentUser.profileImage);

  return (
    <main className="people-page">
      <header className="people-header">
        <div>
          <h1>People Data Pool</h1>
        </div>

        <div className="current-user-box">
          <div
            className="current-user-avatar"
            onClick={handleUserProfileClick}
            title="Click to update your profile image"
          >
            {profileImageUrl ? (
              <img
                src={profileImageUrl}
                alt="Current user profile"
              />
            ) : (
              <span>
                {currentUser.username
                  ? currentUser.username[0].toUpperCase()
                  : "U"}
              </span>
            )}
          </div>

          <input
            ref={userImageInputRef}
            type="file"
            accept="image/png, image/jpeg, image/webp, image/tiff, .tif, .tiff"
            className="hidden-file-input"
            onChange={handleUserProfileChange}
          />

          <input
            ref={personImageInputRef}
            type="file"
            accept="image/png, image/jpeg, image/webp, image/tiff, .tif, .tiff"
            className="hidden-file-input"
            onChange={handlePersonImageChange}
          />

          <div className="current-user-info">
            <strong>{currentUser.username}</strong>
            <small>
              {updatingProfileImage
                ? "Updating image..."
                : "Click image to preview profile"}
            </small>
          </div>

          <button type="button" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>

      {error && (
        <section className="people-message-box error-message">
          {error}
        </section>
      )}

      <section className="people-list-card">
        <div className="people-list-header">
          <div>
            <h2>People List</h2>
            <p>
              Showing {people.length} loaded records. More records are loaded
              automatically before you reach the bottom.
            </p>
          </div>

          <button
            type="button"
            onClick={handleRefreshPeople}
            disabled={loadingPeople}
          >
            Refresh
          </button>
        </div>

        {people.length === 0 && loadingPeople && (
          <div className="people-list">
            {Array.from({ length: 6 }).map((_, index) => (
              <PersonRowSkeleton key={index} />
            ))}
          </div>
        )}
        {people.length === 0 && !loadingPeople && (
          <p className="list-status">No people found.</p>
        )}

        {people.length > 0 && (
          <div className="people-list">
            {people.map((person) => (
              <PersonRow
                key={person._id}
                person={person}
                onImageClick={handlePersonImageClick}
            />
         ))}
          </div>
        )}

        {people.length > 0 && loadingPeople && (
          <div className="people-list loading-more-skeletons">
            {Array.from({ length: 3 }).map((_, index) => (
              <PersonRowSkeleton key={index} />
           ))}
         </div>
       )}


        <div ref={loadMoreRef} className="infinite-scroll-sentinel">
          {loadingPeople && people.length > 0 && (
            <span>Loading more records...</span>
          )}

          {!hasMore && people.length > 0 && (
            <span>No more records for now.</span>
          )}

          {hasMore && !loadingPeople && people.length > 0 && (
            <span>Scroll down to load more records automatically.</span>
          )}
        </div>
      </section>
      
      {showButton && (
        <button 
          className="back-to-top" 
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          title="Başa Dön"
  >
↑
        </button>
     )}

      <UserProfileModal
        user={isUserProfileModalOpen ? currentUser : null}
        previewUrl={userProfilePreview}
        updating={updatingProfileImage}
        error={userProfileError}
        onClose={handleCloseUserProfileModal}
        onChangeImage={handleChangeUserProfileImageClick}
      />

      <PersonImageModal
        person={selectedPerson}
        previewUrl={personImagePreview}
        updating={updatingPersonImage}
        error={personModalError}
        onClose={handleClosePersonModal}
        onChangeImage={handleChangePersonImageClick}
      />
    </main>
  );
}

export default PeoplePage;