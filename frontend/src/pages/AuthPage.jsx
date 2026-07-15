import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginUser, registerUser } from "../services/authService";
import { validateImageFile } from "../config/uploadConfig";

function AuthPage() {
  const [mode, setMode] = useState("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  const isRegisterMode = mode === "register";

  const handleModeChange = (newMode) => {
    setMode(newMode);
    setMessage("");
    setError("");

    if (newMode === "login") {
      setSelectedImage(null);
      setPreviewUrl("");
    }
  };

  const handleImageAreaClick = () => {
    if (!isRegisterMode) return;
    fileInputRef.current?.click();
  };

  const handleImageChange = (event) => {
  const file = event.target.files?.[0];

  if (!file) return;

  const validation = validateImageFile(file);

  if (!validation.valid) {
    setSelectedImage(null);
    setPreviewUrl("");
    setError(validation.message);
    event.target.value = "";
    return;
  }

  setError("");
  setSelectedImage(file);
  setPreviewUrl(URL.createObjectURL(file));
};

  const saveAuthData = (data) => {
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setLoading(true);
    setMessage("");
    setError("");

    try {
      let data;

      if (isRegisterMode) {
        data = await registerUser({
          username,
          password,
          profileImage: selectedImage
        });
      } else {
        data = await loginUser({
          username,
          password
        });
      }

      saveAuthData(data);

      setMessage(data.message || "Authentication successful");

      navigate("/people");
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Something went wrong";

      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-header">
          <h1>Vertex Project</h1>
          <p>
            Login or register to access the large data pool.
          </p>
        </div>

        <div className="mode-switch">
          <button
            type="button"
            className={mode === "login" ? "active" : ""}
            onClick={() => handleModeChange("login")}
          >
            Login
          </button>

          <button
            type="button"
            className={mode === "register" ? "active" : ""}
            onClick={() => handleModeChange("register")}
          >
            Register
          </button>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {isRegisterMode && (
            <>
              <div
                className="avatar-picker clickable"
                onClick={handleImageAreaClick}
              >
                {previewUrl ? (
                  <img src={previewUrl} alt="Selected profile preview" />
                ) : (
                  <div className="default-avatar">
                    <span>{username ? username[0].toUpperCase() : "U"}</span>
                  </div>
                )}
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/png, image/jpeg, image/webp, image/tiff, .tif, .tiff"
                className="hidden-file-input"
                onChange={handleImageChange}
              />

              <p className="avatar-helper">
                Click avatar to choose an optional profile image.
              </p>
            </>
          )}

          {!isRegisterMode && (
            <div className="login-info-box">
              <strong>Login</strong>
              <span>
                Profile image will be shown after successful authentication.
              </span>
            </div>
          )}

          <label>
            Username
            <input
              type="text"
              placeholder="Enter username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
            />
          </label>

          <label>
            Password
            <input
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>

          {message && <p className="success-message">{message}</p>}
          {error && <p className="error-message">{error}</p>}

          <button type="submit" className="submit-button" disabled={loading}>
            {loading
              ? "Please wait..."
              : isRegisterMode
                ? "Register"
                : "Login"}
          </button>
        </form>
      </section>
    </main>
  );
}

export default AuthPage;