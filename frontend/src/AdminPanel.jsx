import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./AdminPanel.css";

function AdminPanel() {
  const [usuario, setUsuario] = useState(null);
  const [incendios, setIncendios] = useState([]);
  const [formData, setFormData] = useState({
    nombre: "",
    descripcion: "",
    provincia: "",
    fecha: "",
    latitud: "",
    longitud: "",
    intensidad: "media",
    superficie_ha: ""
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("authToken");
    const user = JSON.parse(localStorage.getItem("user"));
    
    if (!token || !user) {
      navigate("/login");
      return;
    }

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
      .then(data => {
        // Verificar que es admin
        if (!data.is_admin) {
          navigate("/app");
          return;
        }
        setUsuario(data);
        cargarIncendios(token);
      })
      .catch(() => navigate("/login"));
  }, [navigate]);

  const cargarIncendios = (token) => {
    fetch("http://localhost:8000/api/incendios_admin/", {
      credentials: "include",
      headers: {
        "Authorization": `Token ${token}`
      }
    })
      .then(res => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then(data => {
        setIncendios(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage("");

    const token = localStorage.getItem("authToken");

    // Validar que todos los campos requeridos estén completos
    if (!formData.nombre || !formData.provincia || !formData.fecha || 
        !formData.latitud || !formData.longitud || !formData.superficie_ha) {
      setMessage("Por favor completa todos los campos requeridos");
      setSubmitting(false);
      return;
    }

    fetch("http://localhost:8000/api/incendios_crear/", {
      method: "POST",
      credentials: "include",
      headers: {
        "Authorization": `Token ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        nombre: formData.nombre,
        descripcion: formData.descripcion,
        provincia: formData.provincia,
        fecha: formData.fecha,
        latitud: parseFloat(formData.latitud),
        longitud: parseFloat(formData.longitud),
        intensidad: formData.intensidad,
        superficie_ha: parseFloat(formData.superficie_ha)
      })
    })
      .then(res => {
        if (!res.ok) {
          return res.json().then(data => {
            throw new Error(data.error || "Error al crear incendio");
          });
        }
        return res.json();
      })
      .then(data => {
        setMessage("✅ Incendio creado exitosamente");
        setFormData({
          nombre: "",
          descripcion: "",
          provincia: "",
          fecha: "",
          latitud: "",
          longitud: "",
          intensidad: "media",
          superficie_ha: ""
        });
        cargarIncendios(token);
        setTimeout(() => setMessage(""), 3000);
      })
      .catch(err => {
        setMessage(`❌ ${err.message}`);
      })
      .finally(() => setSubmitting(false));
  };

  const handleEliminar = (incendioId) => {
    if (!window.confirm("¿Estás seguro de que quieres eliminar este incendio? Se eliminarán también todas las respuestas asociadas.")) {
      return;
    }

    const token = localStorage.getItem("authToken");

    fetch(`http://localhost:8000/api/incendios_eliminar/${incendioId}/`, {
      method: "DELETE",
      credentials: "include",
      headers: {
        "Authorization": `Token ${token}`
      }
    })
      .then(res => {
        if (!res.ok) {
          return res.json().then(data => {
            throw new Error(data.error || "Error al eliminar incendio");
          });
        }
        return res.json();
      })
      .then(data => {
        setMessage("✅ Incendio eliminado exitosamente");
        cargarIncendios(token);
        setTimeout(() => setMessage(""), 3000);
      })
      .catch(err => {
        setMessage(`❌ ${err.message}`);
      });
  };

  if (loading) {
    return <div className="admin-container"><div className="loading">Cargando...</div></div>;
  }

  if (!usuario || !usuario.is_admin) {
    return null;
  }

  return (
    <div className="admin-container">
      <div className="admin-wrapper">
        {/* Header */}
        <div className="admin-header">
          <button className="btn-volver" onClick={() => navigate("/perfil")}>
            ← Volver a Perfil
          </button>
          <h1>🔧 Panel de Administrador</h1>
        </div>

        {message && (
          <div className={`message ${message.includes("✅") ? "success" : "error"}`}>
            {message}
          </div>
        )}

        {/* Sección: Crear Incendio */}
        <div className="admin-card">
          <h2>📍 Crear Nuevo Incendio</h2>

          <form onSubmit={handleSubmit} className="admin-form">
            {/* Fila 1 */}
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="nombre">Nombre del Incendio *</label>
                <input
                  id="nombre"
                  type="text"
                  name="nombre"
                  value={formData.nombre}
                  onChange={handleInputChange}
                  placeholder="Ej: Incendio Sierra de Guadarrama"
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="provincia">Provincia *</label>
                <input
                  id="provincia"
                  type="text"
                  name="provincia"
                  value={formData.provincia}
                  onChange={handleInputChange}
                  placeholder="Ej: Madrid"
                  required
                />
              </div>
            </div>

            {/* Fila 2 */}
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="fecha">Fecha *</label>
                <input
                  id="fecha"
                  type="date"
                  name="fecha"
                  value={formData.fecha}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="intensidad">Intensidad *</label>
                <select
                  id="intensidad"
                  name="intensidad"
                  value={formData.intensidad}
                  onChange={handleInputChange}
                >
                  <option value="baja">Baja</option>
                  <option value="media">Media</option>
                  <option value="alta">Alta</option>
                </select>
              </div>
            </div>

            {/* Fila 3 */}
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="latitud">Latitud *</label>
                <input
                  id="latitud"
                  type="number"
                  name="latitud"
                  value={formData.latitud}
                  onChange={handleInputChange}
                  placeholder="Ej: 40.7580"
                  step="0.0001"
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="longitud">Longitud *</label>
                <input
                  id="longitud"
                  type="number"
                  name="longitud"
                  value={formData.longitud}
                  onChange={handleInputChange}
                  placeholder="Ej: -3.6456"
                  step="0.0001"
                  required
                />
              </div>
            </div>

            {/* Fila 4 */}
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="superficie_ha">Superficie (hectáreas) *</label>
                <input
                  id="superficie_ha"
                  type="number"
                  name="superficie_ha"
                  value={formData.superficie_ha}
                  onChange={handleInputChange}
                  placeholder="Ej: 250.5"
                  step="0.1"
                  required
                />
              </div>
            </div>

            {/* Descripción */}
            <div className="form-group full-width">
              <label htmlFor="descripcion">Descripción</label>
              <textarea
                id="descripcion"
                name="descripcion"
                value={formData.descripcion}
                onChange={handleInputChange}
                placeholder="Descripción adicional del incendio"
                rows="4"
              />
            </div>

            {/* Botón submit */}
            <button 
              type="submit" 
              className="btn-primary"
              disabled={submitting}
            >
              {submitting ? "Creando..." : "Crear Incendio"}
            </button>
          </form>
        </div>

        {/* Sección: Lista de Incendios */}
        <div className="admin-card">
          <h2>🔥 Incendios Registrados ({incendios.length})</h2>
          
          {incendios.length === 0 ? (
            <p className="no-data">No hay incendios registrados aún</p>
          ) : (
            <div className="incendios-lista">
              {incendios.map(incendio => (
                <div key={incendio.id} className="incendio-item">
                  <div className="incendio-info">
                    <h3>{incendio.nombre}</h3>
                    <p className="provincia">📍 {incendio.provincia}</p>
                    <div className="incendio-details">
                      <span>📅 {new Date(incendio.fecha).toLocaleDateString('es-ES')}</span>
                      <span className={`intensidad ${incendio.intensidad}`}>
                        🔥 {incendio.intensidad.toUpperCase()}
                      </span>
                      <span>📐 {incendio.superficie_ha} ha</span>
                    </div>
                    {incendio.descripcion && (
                      <p className="descripcion">{incendio.descripcion}</p>
                    )}
                  </div>
                  <button 
                    className="btn-eliminar"
                    onClick={() => handleEliminar(incendio.id)}
                    title="Eliminar incendio"
                  >
                    🗑️ Eliminar
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AdminPanel;
