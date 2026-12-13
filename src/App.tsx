import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import CadastroPage from "./pages/CadastroPage";
import LoginPage from "./pages/LoginPage";
import PainelPage from "./pages/PainelPage";
import { RotaProtegida } from "./routes/RotaProtegida";
import { DashboardLayout } from "./layouts/DashboardLayout";
import RecuperarSenhaPage from "./pages/RecuperarSenhaPage";
import RedefinirSenhaPage from "./pages/RedefinirSenhaPage";
import { BotaoTema } from "./components/BotaoTema";

export default function App() {
  return (
    <BrowserRouter>
      <BotaoTema />
      <Routes>
        <Route path="/" element={<Navigate to="/painel" replace />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/cadastro" element={<CadastroPage />} />
        <Route path="/recuperar-senha" element={<RecuperarSenhaPage />} />
        <Route path="/redefinir-senha" element={<RedefinirSenhaPage />} />
        <Route
          path="/painel"
          element={
            <RotaProtegida>
              <DashboardLayout>
                <PainelPage />
              </DashboardLayout>
            </RotaProtegida>
          }
        />
        <Route path="*" element={<Navigate to="/painel" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
