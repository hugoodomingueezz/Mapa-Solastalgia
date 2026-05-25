import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Perfil.css";

function Perfil() {
  const [usuario, setUsuario] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("authToken");
    fetch("http://localhost:8000/api/usuario/", {
      credentials: "include",
      headers: {
        "Authorization": `Token ${token}`
      }
    })
      .then(res => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then(data => setUsuario(data))
      .catch(() => navigate("/login"));
  }, [navigate]);

  const logout = () => {
    const token = localStorage.getItem("authToken");
    fetch("http://localhost:8000/api/logout/", {
      method: "POST",
      headers: {
        "Authorization": `Token ${token}`
      }
    }).then(() => {
      localStorage.removeItem("authToken");
      localStorage.removeItem("user");
      window.location.href = "/login";
    });
  };

  if (!usuario) return <div className="perfil-container"><div className="loading">Cargando...</div></div>;

  const initials = usuario.username.substring(0, 2).toUpperCase();
  const rol = usuario.is_admin ? "Administrador" : "Ciudadano/a";

  return (
    <div className="perfil-container">
      <div className="perfil-wrapper">
        {/* Header con botón volver */}
        <div className="perfil-header">
          <button className="btn-volver" onClick={() => navigate("/app")}>
            ← Volver al mapa
          </button>
        </div>

        {/* Card principal del perfil */}
        <div className="perfil-card">
          {/* Avatar */}
          <div className="perfil-avatar">
            <div className="avatar-circle">{initials}</div>
          </div>

          {/* Información */}
          <div className="perfil-info">
            <h1 className="perfil-username">{usuario.username}</h1>
            
            <div className="perfil-field">
              <label>📧 Email</label>
              <p>{usuario.email}</p>
            </div>

            <div className="perfil-field">
              <label>📍 Localidad</label>
              <p>{usuario.localidad}</p>
            </div>

            <div className="perfil-field">
              <label>👤 Tipo de Usuario</label>
              <p className="user-role">{rol}</p>
            </div>
          </div>

          {/* Sección de acciones */}
          <div className="perfil-actions">
            {usuario.is_admin && (
              <button className="btn-admin" onClick={() => navigate("/admin")}>
                🔧 Panel de Administrador
              </button>
            )}
            <button className="btn-primary" onClick={() => navigate("/app")}>
              ← Volver al mapa
            </button>
            <button className="btn-danger" onClick={logout}>
              Cerrar sesión
            </button>
          </div>
        </div>

        {/* Card de información adicional */}
        <div className="perfil-info-card">
          <h3>ℹ️ Sobre Solastalgia</h3>
          <p>
            Solastalgia es la angustia causada por el cambio ambiental en el entorno. Tu participación ayuda a documentar el impacto emocional de los incendios forestales en las comunidades españolas.
          </p>
        </div>
      </div>
    </div>
  );
}

export default Perfil;
