import { Route, Routes, Navigate } from "react-router-dom";
import GlobePage from "./GlobePage";
import AdminPage from "./AdminPage";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<GlobePage />} />
      <Route path="/admin" element={<AdminPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

