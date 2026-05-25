import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { useEffect, useState } from 'react';
import 'leaflet/dist/leaflet.css';
import L from "leaflet";
import iconUrl from "leaflet/dist/images/marker-icon.png";
import iconShadow from "leaflet/dist/images/marker-shadow.png";
import MarkerClusterGroup from 'react-leaflet-cluster';
import { useNavigate } from "react-router-dom";
import "./App.css";

import provinciaToComunidad from "./provinciaToComunidad";

import fireHigh from "./icons/fire_high.png";
import fireMedium from "./icons/fire_medium.png";
import fireLow from "./icons/fire_low.png";



// ICONOS
const defaultIcon = L.icon({
  iconUrl,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});

const icons = {
  alta: L.icon({ iconUrl: fireHigh, iconSize: [55, 55] }),
  media: L.icon({ iconUrl: fireMedium, iconSize: [55, 55] }),
  baja: L.icon({ iconUrl: fireLow, iconSize: [55, 55] }),
  default: defaultIcon
};

// COLORES Y ESTILOS GLOBALES
const colors = {
  primary: "#667eea",
  secondary: "#764ba2",
  success: "#0f766e",
  danger: "#e74c3c",
  warning: "#f39c12",
  light: "#f8f9fa",
  dark: "#1a1a1a",
  text: "#555",
  border: "#e0e0e0"
};

function App() {
  const navigate = useNavigate();

  // USUARIO LOGUEADO
  const [usuario, setUsuario] = useState(null);
  const [openUserMenu, setOpenUserMenu] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("authToken");
    const storedUser = localStorage.getItem("user");
    
    if (token && storedUser) {
      // Si tenemos token y usuario guardados, usarlos directamente
      try {
        setUsuario(JSON.parse(storedUser));
      } catch (e) {
        // Si hay error al parsear, obtener del servidor
        fetch("http://localhost:8000/api/usuario/", {
          headers: {
            "Authorization": `Token ${token}`
          }
        })
          .then(res => {
            if (!res.ok) throw new Error();
            return res.json();
          })
          .then(data => setUsuario(data))
          .catch(() => setUsuario(false));
      }
    } else {
      // Si no hay token, no está autenticado
      setUsuario(false);
    }
  }, []);

  useEffect(() => {
    if (usuario === false) navigate("/login");
  }, [usuario, navigate]);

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

  // -----------------------------
  // INCENDIOS
  // -----------------------------
  const [incendios, setIncendios] = useState([]);

  useEffect(() => {
    fetch("http://localhost:8000/api/incendios_es/")
      .then(res => res.json())
      .then(data => setIncendios(data))
      .catch(err => console.error(err));
  }, []);

  // -----------------------------
  // FILTROS
  // -----------------------------
  const [filtroIntensidad, setFiltroIntensidad] = useState("todas");
  const [filtroComunidad, setFiltroComunidad] = useState("todas");
  const [filtroSuperficie, setFiltroSuperficie] = useState("todas");

  const [tempIntensidad, setTempIntensidad] = useState("todas");
  const [tempComunidad, setTempComunidad] = useState("todas");
  const [tempSuperficie, setTempSuperficie] = useState("todas");

  const [openFiltros, setOpenFiltros] = useState(false);

  const comunidadesDisponibles = Array.from(
    new Set(
      incendios
        .map(i => provinciaToComunidad[i.provincia])
        .filter(c => c && c.length > 0)
    )
  ).sort();

  const incendiosFiltrados = incendios.filter(i => {
    if (filtroIntensidad !== "todas" && i.intensidad !== filtroIntensidad) return false;

    if (filtroComunidad !== "todas") {
      const comunidad = provinciaToComunidad[i.provincia] || "";
      if (comunidad !== filtroComunidad) return false;
    }

    if (filtroSuperficie !== "todas") {
      if (i.superficie_ha < parseInt(filtroSuperficie, 10)) return false;
    }

    return true;
  });

  const aplicarFiltros = () => {
    setFiltroIntensidad(tempIntensidad);
    setFiltroComunidad(tempComunidad);
    setFiltroSuperficie(tempSuperficie);
    setOpenFiltros(false);
  };

  const limpiarFiltros = () => {
    setTempIntensidad("todas");
    setTempComunidad("todas");
    setTempSuperficie("todas");

    setFiltroIntensidad("todas");
    setFiltroComunidad("todas");
    setFiltroSuperficie("todas");
  };

  // -----------------------------
  // COMPONENTES INTERNOS
  const TopBar = () => (
    <div className="topbar">
      <div className="topbar-container">
        <div className="topbar-title">
          <span className="title-icon">🔥</span>
          <span>Mapa de Solastalgia</span>
        </div>

        <div className="topbar-actions">
          <button
            onClick={() => setOpenFiltros(true)}
            className="btn-filtros"
          >
            <span>⚙️</span> Filtros
          </button>

          {/* ICONO DE USUARIO */}
          <div
            onClick={() => setOpenUserMenu(!openUserMenu)}
            className="user-menu-button"
          >
            {usuario ? usuario.username[0].toUpperCase() : "?"}
          </div>

          {/* MENÚ DE USUARIO */}
          {openUserMenu && (
            <div className="user-menu-dropdown">
              <div className="user-menu-item" onClick={() => navigate("/perfil")}>
                👤 Mi perfil
              </div>
              <div className="user-menu-divider"></div>
              <div className="user-menu-item danger" onClick={logout}>
                🚪 Cerrar sesión
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const PanelFiltros = () =>
    openFiltros && (
      <div className="panel-filtros">
        <div className="filtros-header">
          <h3>⚙️ Filtros</h3>
          <button
            onClick={() => setOpenFiltros(false)}
            className="btn-close"
          >
            ×
          </button>
        </div>

        <div className="filtro-group">
          <label>Intensidad</label>
          <select
            value={tempIntensidad}
            onChange={(e) => setTempIntensidad(e.target.value)}
            className="filtro-select"
          >
            <option value="todas">Todas</option>
            <option value="alta">Alta</option>
            <option value="media">Media</option>
            <option value="baja">Baja</option>
          </select>
        </div>

        <div className="filtro-group">
          <label>Comunidad Autónoma</label>
          <select
            value={tempComunidad}
            onChange={(e) => setTempComunidad(e.target.value)}
            className="filtro-select"
          >
            <option value="todas">Todas</option>
            {comunidadesDisponibles.map((c, idx) => (
              <option key={idx} value={c}>{c}</option>
            ))}
          </select>
        </div>

        <div className="filtro-group">
          <label>Superficie mínima (ha)</label>
          <select
            value={tempSuperficie}
            onChange={(e) => setTempSuperficie(e.target.value)}
            className="filtro-select"
          >
            <option value="todas">Todas</option>
            <option value="50">Más de 50 ha</option>
            <option value="100">Más de 100 ha</option>
            <option value="200">Más de 200 ha</option>
          </select>
        </div>

        <div className="filtros-actions">
          <button
            onClick={limpiarFiltros}
            className="btn-filtros-clean"
          >
            Limpiar
          </button>

          <button
            onClick={aplicarFiltros}
            className="btn-filtros-apply"
          >
            Aplicar
          </button>
        </div>
      </div>
    );

  const Legend = () => (
    <div className="legend">
      <h4>📊 Leyenda</h4>
      <div className="legend-item">
        <span className="legend-dot alta"></span>
        <span>Alta intensidad</span>
      </div>
      <div className="legend-item">
        <span className="legend-dot media"></span>
        <span>Media intensidad</span>
      </div>
      <div className="legend-item">
        <span className="legend-dot baja"></span>
        <span>Baja intensidad</span>
      </div>
    </div>
  );

  // -----------------------------
  // RETURN PRINCIPAL
  // -----------------------------
  return (
    <div className="app-container">
      <TopBar />
      <PanelFiltros />

      <MapContainer center={[40.0, -3.7]} zoom={6} className="app-mapcontainer">
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <Legend />

        <MarkerClusterGroup chunkedLoading>
          {incendiosFiltrados.map((i, index) => (
            <Marker
              key={index}
              position={[i.latitud, i.longitud]}
              icon={icons[i.intensidad?.toLowerCase()] || icons.default}
              eventHandlers={{
                click: () => navigate(`/solastalgia/${i.id}`)
              }}
            >
              <Popup>
                <div className="popup-title">{i.nombre}</div>
                <div className="popup-desc">{i.descripcion}</div>
                <div className="popup-meta">Fecha: {i.fecha}</div>
                <div className="popup-meta">Intensidad: {i.intensidad}</div>
                <div className="popup-meta">Superficie: {i.superficie_ha} ha</div>
                
                {i.solastalgia?.n_respuestas > 0 && (
                  <div className="popup-solastalgia">
                    <div className="popup-solastalgia-title">📊 Solastalgia</div>
                    <div>😢 Tristeza: {i.solastalgia.media_tristeza}/10</div>
                    <div>😰 Ansiedad: {i.solastalgia.media_ansiedad}/10</div>
                    <div>❤️ Apego: {i.solastalgia.media_apego}/10</div>
                    <div>🪪 Identidad: {i.solastalgia.media_identidad}/10</div>
                  </div>
                )}

                <button
                  onClick={() => navigate(`/solastalgia/${i.id}`)}
                  className="popup-button"
                >
                  Ver formulario →
                </button>
              </Popup>
            </Marker>
          ))}
        </MarkerClusterGroup>
      </MapContainer>
    </div>
  );
}

export default App;
