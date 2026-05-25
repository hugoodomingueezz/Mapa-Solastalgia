import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import "./FormularioSolastalgiaPage.css";

function FormularioSolastalgiaPage() {
  const { incendioId } = useParams();
  const navigate = useNavigate();
  const [incendio, setIncendio] = useState(null);
  const [usuario, setUsuario] = useState(null);
  const [solastalgia, setSolastalgia] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Estado del formulario
  const [tristeza, setTristeza] = useState(5);
  const [ansiedad, setAnsiedad] = useState(5);
  const [apego, setApego] = useState(5);
  const [identidad, setIdentidad] = useState(5);
  const [desesperacion, setDesesperacion] = useState(5);
  const [impotencia, setImpotencia] = useState(5);
  const [rabia, setRabia] = useState(5);
  const [comentario, setComentario] = useState("");

  const [yaRespondio, setYaRespondio] = useState(false);

  // Cargar incendio y datos de solastalgia
  useEffect(() => {
    const cargarDatos = async () => {
      const token = localStorage.getItem("authToken");
      const storedUser = JSON.parse(localStorage.getItem("user"));
      setUsuario(storedUser);

      try {
        // Obtener incendios
        const resIncendios = await fetch("http://localhost:8000/api/incendios_es/");
        const incendios = await resIncendios.json();
        const incendioActual = incendios.find(i => i.id === parseInt(incendioId));
        
        if (!incendioActual) {
          setError("Incendio no encontrado");
          setLoading(false);
          return;
        }

        setIncendio(incendioActual);

        // Obtener respuestas de solastalgia
        const resSolastalgia = await fetch(
          `http://localhost:8000/api/solastalgia/${incendioId}/`
        );
        const solastalgiaData = await resSolastalgia.json();
        setSolastalgia(solastalgiaData);

        // Verificar si el usuario ya respondió
        if (storedUser && solastalgiaData.respuestas) {
          const yaExiste = solastalgiaData.respuestas.some(
            r => r.autor === storedUser.username
          );
          setYaRespondio(yaExiste);
        }

        setLoading(false);
      } catch (err) {
        setError("Error al cargar los datos");
        setLoading(false);
      }
    };

    cargarDatos();
  }, [incendioId]);

  const puedeResponder =
    usuario &&
    incendio &&
    usuario.localidad.toLowerCase() === incendio.provincia.toLowerCase() &&
    !yaRespondio;

  const enviarRespuesta = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);

    if (!puedeResponder) {
      setError("No puedes responder este formulario");
      setSubmitting(false);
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
          desesperacion,
          impotencia,
          rabia,
          comentario
        })
      });

      const text = await response.text();
      
      if (!response.ok) {
        try {
          const data = JSON.parse(text);
          throw new Error(data.error || `Error ${response.status}: ${response.statusText}`);
        } catch (parseErr) {
          // Si no es JSON válido, mostrar mensaje genérico
          console.error("Response text:", text);
          throw new Error(`Error ${response.status}: ${response.statusText}`);
        }
      }

      const data = JSON.parse(text);
      setSuccess("¡Respuesta enviada correctamente!");
      setTristeza(5);
      setAnsiedad(5);
      setApego(5);
      setIdentidad(5);
      setDesesperacion(5);
      setImpotencia(5);
      setRabia(5);
      setComentario("");
      setYaRespondio(true);

      // Recargar solastalgia
      setTimeout(() => {
        window.location.reload();
      }, 2000);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="solastalgia-page loading">Cargando...</div>;
  }

  if (!incendio) {
    return <div className="solastalgia-page error">Incendio no encontrado</div>;
  }

  const puedeResponderZona =
    usuario && usuario.localidad.toLowerCase() === incendio.provincia.toLowerCase();

  return (
    <div className="solastalgia-page">
      <button className="back-button" onClick={() => navigate("/app")}>
        ← Volver al mapa
      </button>

      <div className="solastalgia-container">
        {/* SECCIÓN IZQUIERDA: FORMULARIO */}
        <div className="solastalgia-left">
          <div className="form-card">
            <div className="form-header">
              <h1>🔥 {incendio.nombre}</h1>
              <p className="incendio-info">
                📍 {incendio.provincia} • 📅 {incendio.fecha}
              </p>
              <p className="incendio-desc">{incendio.descripcion}</p>
              <div className="incendio-stats">
                <div className="stat">
                  <span>🔴 Intensidad</span>
                  <strong>{incendio.intensidad}</strong>
                </div>
                <div className="stat">
                  <span>📏 Superficie</span>
                  <strong>{incendio.superficie_ha} ha</strong>
                </div>
              </div>
            </div>

            {/* FORMULARIO */}
            {puedeResponderZona && !yaRespondio ? (
              <form onSubmit={enviarRespuesta} className="emotion-form">
                <h3>¿Qué sientes ante este incendio?</h3>
                <p className="form-subtitle">
                  Comparte cómo te afecta (0: nada, 10: mucho)
                </p>

                {/* TRISTEZA */}
                <div className="emotion-input">
                  <div className="emotion-header">
                    <span className="emotion-emoji">😢</span>
                    <label>Tristeza</label>
                    <span className="emotion-value">{tristeza}</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="10"
                    value={tristeza}
                    onChange={(e) => setTristeza(parseInt(e.target.value))}
                    disabled={submitting}
                    className="slider"
                  />
                </div>

                {/* ANSIEDAD */}
                <div className="emotion-input">
                  <div className="emotion-header">
                    <span className="emotion-emoji">😰</span>
                    <label>Ansiedad</label>
                    <span className="emotion-value">{ansiedad}</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="10"
                    value={ansiedad}
                    onChange={(e) => setAnsiedad(parseInt(e.target.value))}
                    disabled={submitting}
                    className="slider"
                  />
                </div>

                {/* APEGO */}
                <div className="emotion-input">
                  <div className="emotion-header">
                    <span className="emotion-emoji">❤️</span>
                    <label>Apego al territorio</label>
                    <span className="emotion-value">{apego}</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="10"
                    value={apego}
                    onChange={(e) => setApego(parseInt(e.target.value))}
                    disabled={submitting}
                    className="slider"
                  />
                </div>

                {/* IDENTIDAD */}
                <div className="emotion-input">
                  <div className="emotion-header">
                    <span className="emotion-emoji">🪪</span>
                    <label>Identidad amenazada</label>
                    <span className="emotion-value">{identidad}</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="10"
                    value={identidad}
                    onChange={(e) => setIdentidad(parseInt(e.target.value))}
                    disabled={submitting}
                    className="slider"
                  />
                </div>

                {/* DESESPERACIÓN */}
                <div className="emotion-input">
                  <div className="emotion-header">
                    <span className="emotion-emoji">😔</span>
                    <label>Desesperación</label>
                    <span className="emotion-value">{desesperacion}</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="10"
                    value={desesperacion}
                    onChange={(e) => setDesesperacion(parseInt(e.target.value))}
                    disabled={submitting}
                    className="slider"
                  />
                </div>

                {/* IMPOTENCIA */}
                <div className="emotion-input">
                  <div className="emotion-header">
                    <span className="emotion-emoji">🤝</span>
                    <label>Impotencia</label>
                    <span className="emotion-value">{impotencia}</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="10"
                    value={impotencia}
                    onChange={(e) => setImpotencia(parseInt(e.target.value))}
                    disabled={submitting}
                    className="slider"
                  />
                </div>

                {/* RABIA */}
                <div className="emotion-input">
                  <div className="emotion-header">
                    <span className="emotion-emoji">😠</span>
                    <label>Rabia</label>
                    <span className="emotion-value">{rabia}</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="10"
                    value={rabia}
                    onChange={(e) => setRabia(parseInt(e.target.value))}
                    disabled={submitting}
                    className="slider"
                  />
                </div>

                {/* COMENTARIO */}
                <div className="form-group">
                  <label>Cuéntanos tu experiencia (opcional)</label>
                  <textarea
                    value={comentario}
                    onChange={(e) => setComentario(e.target.value)}
                    placeholder="¿Cómo te ha afectado? ¿Qué observaste? ¿Cómo te sientes?"
                    rows="4"
                    maxLength="500"
                    disabled={submitting}
                    className="comment-textarea"
                  />
                  <small className="char-count">
                    {comentario.length}/500
                  </small>
                </div>

                {error && <div className="error-message">❌ {error}</div>}
                {success && <div className="success-message">✅ {success}</div>}

                <button
                  type="submit"
                  className="submit-button"
                  disabled={submitting}
                >
                  {submitting ? "Enviando..." : "Compartir mi respuesta"}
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
                {usuario && (
                  <p className="user-location">Tu localidad: {usuario.localidad}</p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* SECCIÓN DERECHA: ESTADÍSTICAS Y COMENTARIOS */}
        <div className="solastalgia-right">
          {/* ESTADÍSTICAS ARRIBA */}
          {solastalgia?.medias && solastalgia.total_respuestas > 0 && (
            <div className="stats-section-right">
              <h3>📊 Lo que siente la comunidad</h3>
              <div className="stats-display">
                <div className="stat-card">
                  <span className="stat-emoji">😢</span>
                  <div className="stat-content">
                    <p className="stat-name">Tristeza</p>
                    <div className="stat-bar">
                      <div
                        className="stat-bar-fill"
                        style={{
                          width: `${(solastalgia.medias.tristeza / 10) * 100}%`
                        }}
                      />
                    </div>
                    <p className="stat-value">{solastalgia.medias.tristeza}/10</p>
                  </div>
                </div>

                <div className="stat-card">
                  <span className="stat-emoji">😰</span>
                  <div className="stat-content">
                    <p className="stat-name">Ansiedad</p>
                    <div className="stat-bar">
                      <div
                        className="stat-bar-fill"
                        style={{
                          width: `${(solastalgia.medias.ansiedad / 10) * 100}%`
                        }}
                      />
                    </div>
                    <p className="stat-value">{solastalgia.medias.ansiedad}/10</p>
                  </div>
                </div>

                <div className="stat-card">
                  <span className="stat-emoji">❤️</span>
                  <div className="stat-content">
                    <p className="stat-name">Apego</p>
                    <div className="stat-bar">
                      <div
                        className="stat-bar-fill"
                        style={{
                          width: `${(solastalgia.medias.apego / 10) * 100}%`
                        }}
                      />
                    </div>
                    <p className="stat-value">{solastalgia.medias.apego}/10</p>
                  </div>
                </div>

                <div className="stat-card">
                  <span className="stat-emoji">🪪</span>
                  <div className="stat-content">
                    <p className="stat-name">Identidad</p>
                    <div className="stat-bar">
                      <div
                        className="stat-bar-fill"
                        style={{
                          width: `${(solastalgia.medias.identidad / 10) * 100}%`
                        }}
                      />
                    </div>
                    <p className="stat-value">{solastalgia.medias.identidad}/10</p>
                  </div>
                </div>

                <div className="stat-card">
                  <span className="stat-emoji">😔</span>
                  <div className="stat-content">
                    <p className="stat-name">Desesperación</p>
                    <div className="stat-bar">
                      <div
                        className="stat-bar-fill"
                        style={{
                          width: `${(solastalgia.medias.desesperacion / 10) * 100}%`
                        }}
                      />
                    </div>
                    <p className="stat-value">{solastalgia.medias.desesperacion}/10</p>
                  </div>
                </div>

                <div className="stat-card">
                  <span className="stat-emoji">🤝</span>
                  <div className="stat-content">
                    <p className="stat-name">Impotencia</p>
                    <div className="stat-bar">
                      <div
                        className="stat-bar-fill"
                        style={{
                          width: `${(solastalgia.medias.impotencia / 10) * 100}%`
                        }}
                      />
                    </div>
                    <p className="stat-value">{solastalgia.medias.impotencia}/10</p>
                  </div>
                </div>

                <div className="stat-card">
                  <span className="stat-emoji">😠</span>
                  <div className="stat-content">
                    <p className="stat-name">Rabia</p>
                    <div className="stat-bar">
                      <div
                        className="stat-bar-fill"
                        style={{
                          width: `${(solastalgia.medias.rabia / 10) * 100}%`
                        }}
                      />
                    </div>
                    <p className="stat-value">{solastalgia.medias.rabia}/10</p>
                  </div>
                </div>
              </div>
              <p className="responses-count">
                {solastalgia.total_respuestas} persona{solastalgia.total_respuestas !== 1 ? "s" : ""} han respondido
              </p>
            </div>
          )}

          {/* COMENTARIOS DEBAJO */}
          <div className="comments-section">
            <div className="comments-header">
              <h2>💬 Historias de la comunidad</h2>
              <p className="comments-subtitle">
                {solastalgia?.respuestas?.length || 0} persona{solastalgia?.respuestas?.length !== 1 ? "s" : ""} compartiendo
              </p>
            </div>

            <div className="comments-feed">
              {solastalgia?.respuestas && solastalgia.respuestas.length > 0 ? (
                solastalgia.respuestas.map((respuesta) => (
                  <div key={respuesta.id} className="comment-post">
                    <div className="post-header">
                      <div className="post-user">
                        <div className="user-avatar">{respuesta.autor[0].toUpperCase()}</div>
                        <div className="user-meta">
                          <p className="username">{respuesta.autor}</p>
                          <p className="user-location">📍 {respuesta.localidad}</p>
                        </div>
                      </div>
                      <time className="post-time">
                        {new Date(respuesta.fecha).toLocaleDateString("es-ES", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit"
                        })}
                      </time>
                    </div>

                    {/* COMENTARIO */}
                    {respuesta.comentario && (
                      <p className="post-comment">{respuesta.comentario}</p>
                    )}

                    {!respuesta.comentario && (
                      <p className="post-comment no-comment">
                        Sin comentario
                      </p>
                    )}
                  </div>
                ))
              ) : (
                <div className="no-comments">
                  <p className="no-comments-icon">💭</p>
                  <p className="no-comments-text">
                    No hay comentarios aún. ¡Sé el primero en compartir tu experiencia!
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default FormularioSolastalgiaPage;
