import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import App from "./App";
import Login from "./Login";
import Registro from "./Registro";
import Perfil from "./Perfil";
import AdminPanel from "./AdminPanel";
import FormularioSolastalgiaPage from "./FormularioSolastalgiaPage";

function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/perfil" element={<Perfil />} />
        <Route path="/admin" element={<AdminPanel />} />
        <Route path="/solastalgia/:incendioId" element={<FormularioSolastalgiaPage />} />
        <Route path="/app" element={<App />} />
        <Route path="*" element={<Navigate to="/app" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default AppRouter;
