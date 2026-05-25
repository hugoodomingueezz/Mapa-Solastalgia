import { useState, useEffect } from "react";
import "./FormularioSolastalgia.css";

function FormularioSolastalgia({ incendio, usuario, onClose }) {
  const [tab, setTab] = useState("formulario"); // 'formulario' o 'comentarios'
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Estado del formulario
  const [tristeza, setTristeza] = useState(5);
  const [ansiedad, setAnsiedad] = useState(5);
  const [apego, setApego] = useState(5);
  const [identidad, setIdentidad] = useState(5);
  const [comentario, setComentario] = useState("");

  // Estado de respuestas
  const [solastalgia, setSolastalgia] = useState(null);
  const [yaRespondio, setYaRespondio] = useState(false);

  // Cargar datos de solastalgia del incendio
  useEffect(() => {
    if (incendio.solastalgia) {
      setSolastalgia(incendio.solastalgia);
      // Verificar si el usuario actual ya respondió
      if (usuario && incendio.solastalgia.comentarios) {
        const yaExiste = incendio.solastalgia.comentarios.some(
          c => c.autor === usuario.username
        );
        setYaRespondio(yaExiste);
      }
    }
  }, [incendio, usuario]);

  // Verificar si el usuario es de la zona
  const puedeResponder = usuario && usuario.localidad.toLowerCase() === incendio.provincia.toLowerCase();

  const enviarRespuesta = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    if (!puedeResponder) {
      setError("No puedes responder porque no eres de esta zona");
      setLoading(false);
      return;
    }

    if (yaRespondio) {
      setError("Ya has respondido este formulario");
      setLoading(false);
      return;
    }

    const token = localStorage.getItem("authToken");

    try {
      const response = await fetch("http://localhost:8000/api/solastalgia/", {
        method: "POST",
        headers: {
          "Authorization": `Token ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          incendio_id: incendio.id,
          tristeza,
          ansiedad,
          apego,
          identidad,
          comentario
        })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Error al enviar la respuesta");
      }

      setSuccess("¡Respuesta enviada correctamente!");
      setTristeza(5);
      setAnsiedad(5);
      setApego(5);
      setIdentidad(5);
      setComentario("");
      setYaRespondio(true);

      // Recargar datos
      setTimeout(() => {
        window.location.reload();
      }, 2000);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const EmotionSlider = ({ label, value, onChange, emoji }) => (
    <div className="emotion-slider">
      <div className="emotion-header">
        <span className="emotion-emoji">{emoji}</span>
        <label>{label}</label>
        <span className="emotion-value">{value}/10</span>
      </div>
      <input
        type="range"
        min="0"
        max="10"
        value={value}
        onChange={(e) => onChange(parseInt(e.target.value))}
        className="slider"
        disabled={!puedeResponder || yaRespondio || loading}
      />
    </div>
  );

  return (
    <div className="solastalgia-popup">
      <div className="solastalgia-header">
        <h2>🔥 {incendio.nombre}</h2>
        <p className="incendio-info">📍 {incendio.provincia} • {incendio.fecha}</p>
      </div>

      <div className="tabs">
        <button
          className={`tab ${tab === "formulario" ? "active" : ""}`}
          onClick={() => setTab("formulario")}
        >
          Formulario
          {solastalgia?.n_respuestas > 0 && ` (${solastalgia.n_respuestas})`}
        </button>
        <button
          className={`tab ${tab === "comentarios" ? "active" : ""}`}
          onClick={() => setTab("comentarios")}
        >
          Comentarios
          {solastalgia?.comentarios?.length > 0 && ` (${solastalgia.comentarios.length})`}
        </button>
      </div>

      {tab === "formulario" ? (
        <div className="form-section">
          {solastalgia?.n_respuestas > 0 && (
            <div className="stats-card">
              <h3>📊 Respuestas de la comunidad</h3>
              <div className="stats-grid">
                <div className="stat-item">
                  <span className="stat-label">😢 Tristeza</span>
                  <span className="stat-value">{solastalgia.media_tristeza}/10</span>
                </div>
                <div className="stat-item">
                  <span className="stat-label">😰 Ansiedad</span>
                  <span className="stat-value">{solastalgia.media_ansiedad}/10</span>
                </div>
                <div className="stat-item">
                  <span className="stat-label">❤️ Apego</span>
                  <span className="stat-value">{solastalgia.media_apego}/10</span>
                </div>
                <div className="stat-item">
                  <span className="stat-label">🪪 Identidad</span>
                  <span className="stat-value">{solastalgia.media_identidad}/10</span>
                </div>
              </div>
            </div>
          )}

          {puedeResponder && !yaRespondio ? (
            <form onSubmit={enviarRespuesta} className="emotion-form">
              <h3>¿Qué sientes ante este incendio?</h3>
              <p className="form-subtitle">Valora tus emociones del 0 (nada) al 10 (mucho)</p>

              <EmotionSlider
                label="Tristeza"
                value={tristeza}
                onChange={setTristeza}
                emoji="😢"
              />
              <EmotionSlider
                label="Ansiedad"
                value={ansiedad}
                onChange={setAnsiedad}
                emoji="😰"
              />
              <EmotionSlider
                label="Apego al territorio"
                value={apego}
                onChange={setApego}
                emoji="❤️"
              />
              <EmotionSlider
                label="Identidad amenazada"
                value={identidad}
                onChange={setIdentidad}
                emoji="🪪"
              />

              <div className="form-group">
                <label>Cuéntanos tu experiencia (opcional)</label>
                <textarea
                  value={comentario}
                  onChange={(e) => setComentario(e.target.value)}
                  placeholder="¿Cómo te ha afectado? ¿Qué observaste? ¿Cómo te sientes?"
                  rows="4"
                  maxLength="500"
                  disabled={loading}
                />
                <small>{comentario.length}/500</small>
              </div>

              {error && <div className="error-message">❌ {error}</div>}
              {success && <div className="success-message">✅ {success}</div>}

              <button type="submit" className="submit-button" disabled={loading}>
                {loading ? "Enviando..." : "Enviar respuesta"}
              </button>
            </form>
          ) : yaRespondio ? (
            <div className="already-responded">
              <div className="check-icon">✅</div>
              <h3>¡Gracias por tu respuesta!</h3>
              <p>Ya has respondido este formulario. Solo puedes hacerlo una vez por incendio.</p>
            </div>
          ) : (
            <div className="cannot-respond">
              <div className="warning-icon">⚠️</div>
              <h3>No puedes responder</h3>
              <p>
                Solo pueden responder usuarios que viven en <strong>{incendio.provincia}</strong>.
              </p>
              <p className="user-location">Tu localidad: {usuario?.localidad}</p>
            </div>
          )}
        </div>
      ) : (
        <div className="comments-section">
          {solastalgia?.comentarios && solastalgia.comentarios.length > 0 ? (
            <div className="comments-list">
              {solastalgia.comentarios.map((resp) => (
                <div key={resp.id} className="comment-card">
                  <div className="comment-header">
                    <div className="comment-user">
                      <span className="user-avatar">👤</span>
                      <div className="user-info">
                        <p className="username">{resp.autor}</p>
                        <p className="user-location">{resp.localidad}</p>
                      </div>
                    </div>
                    <span className="comment-date">
                      {new Date(resp.fecha).toLocaleDateString("es-ES")}
                    </span>
                  </div>
                  <p className="comment-text">{resp.comentario}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="no-comments">
              <p>No hay comentarios aún. ¡Sé el primero en compartir tu experiencia!</p>
            </div>
          )}
        </div>
      )}

      <button className="close-button" onClick={onClose}>✕</button>
    </div>
  );
}

export default FormularioSolastalgia;
