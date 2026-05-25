import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./auth.css";

function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const validateForm = () => {
    if (!username.trim()) {
      setError("El usuario es requerido");
      return false;
    }
    if (!password.trim()) {
      setError("La contraseña es requerida");
      return false;
    }
    if (password.length < 3) {
      setError("La contraseña debe tener al menos 3 caracteres");
      return false;
    }
    return true;
  };

  const enviar = (e) => {
    e.preventDefault();
    setError("");

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    fetch("http://localhost:8000/api/login/", {
      method: "POST",
      credentials: "include",
      headers: {
        "Accept": "application/json",
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        username: username.trim(),
        password: password.trim()
      })
    })
      .then(res => {
        if (!res.ok) {
          throw new Error("Respuesta del servidor no exitosa");
        }
        return res.json();
      })
      .then(data => {
        setLoading(false);
        if (data.ok && data.token) {
          // Guardar token en localStorage
          localStorage.setItem("authToken", data.token);
          localStorage.setItem("user", JSON.stringify(data.user));
          
          setUsername("");
          setPassword("");
          setError("");
          
          // Navegar después de limpiar el estado
          setTimeout(() => navigate("/app"), 100);
        } else {
          setError(data.error || "Error al iniciar sesión");
        }
      })
      .catch((err) => {
        setLoading(false);
        setError("Error de conexión con el servidor. Intenta más tarde.");
        console.error("Error de login:", err);
      });
  };

  return (
    <div className="auth-container">
      <div className="auth-background-decoration"></div>
      
      <div className="auth-card">
        <div className="auth-header">
          <h1 className="auth-title">🌍 Mapa Solastalgia</h1>
          <p className="auth-subtitle">Monitoreo ambiental y reportes comunitarios</p>
        </div>

        <form onSubmit={enviar} className="auth-form">
          <div className="auth-field">
            <label htmlFor="username">Usuario o Email</label>
            <div className="auth-input-wrapper">
              <span className="auth-input-icon">👤</span>
              <input
                id="username"
                type="text"
                placeholder="Tu usuario o email"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  setError("");
                }}
                disabled={loading}
                autoComplete="username"
              />
            </div>
          </div>

          <div className="auth-field">
            <label htmlFor="password">Contraseña</label>
            <div className="auth-input-wrapper">
              <span className="auth-input-icon">🔒</span>
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Tu contraseña"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError("");
                }}
                disabled={loading}
                autoComplete="current-password"
              />
              <button
                type="button"
                className="auth-toggle-password"
                onClick={() => setShowPassword(!showPassword)}
                disabled={loading}
                tabIndex="-1"
              >
                {showPassword ? "👁️" : "👁️‍🗨️"}
              </button>
            </div>
          </div>

          {error && (
            <div className="auth-error">
              <span className="auth-error-icon">⚠️</span>
              <span>{error}</span>
            </div>
          )}

          <button
            className={`auth-button ${loading ? "auth-button-loading" : ""}`}
            type="submit"
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="auth-spinner"></span>
                Iniciando sesión...
              </>
            ) : (
              "Iniciar sesión"
            )}
          </button>
        </form>

        <div className="auth-divider">o</div>

        <div className="auth-register">
          <p>¿No tienes cuenta?</p>
          <button
            type="button"
            className="auth-register-button"
            onClick={() => navigate("/registro")}
            disabled={loading}
          >
            Crear una cuenta nueva
          </button>
        </div>

        <div className="auth-footer">
          <p>Protegido por encriptación de datos</p>
        </div>
      </div>
    </div>
  );
}

export default Login;
