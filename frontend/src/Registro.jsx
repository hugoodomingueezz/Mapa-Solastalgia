import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./auth.css";

function Registro() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [localidad, setLocalidad] = useState("");
  const [password, setPassword] = useState("");

  const navigate = useNavigate();

  const enviar = () => {
    fetch("http://127.0.0.1:8000/api/registro/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, email, localidad, password })
    })
      .then(res => {
        if (!res.ok) throw new Error();
        alert("Registro completado");
        navigate("/login");
      })
      .catch(() => alert("Error al registrarse"));
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2 className="auth-title">Crear cuenta</h2>

        <div className="auth-field">
          <label>Usuario</label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </div>

        <div className="auth-field">
          <label>Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="auth-field">
          <label>Localidad</label>
          <input
            type="text"
            value={localidad}
            onChange={(e) => setLocalidad(e.target.value)}
          />
        </div>

        <div className="auth-field">
          <label>Contraseña</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <button className="auth-button" onClick={enviar}>
          Registrarse
        </button>

        <p className="auth-link">
          ¿Ya tienes cuenta?{" "}
          <span onClick={() => navigate("/login")}>Inicia sesión</span>
        </p>
      </div>
    </div>
  );
}

export default Registro;
