import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { AddRepositoryPage } from './pages/AddRepositoryPage';
import { AIChatPage } from './pages/AIChatPage';
import { ChatHistoryPage } from './pages/ChatHistoryPage';
import { DashboardPage } from './pages/DashboardPage';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { RepositoryIndexingPage } from './pages/RepositoryIndexingPage';
import { SettingsPage } from './pages/SettingsPage';
import { SourceReferencesPage } from './pages/SourceReferencesPage';

function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/repositories/add" element={<AddRepositoryPage />} />
          <Route path="/repositories/indexing" element={<RepositoryIndexingPage />} />
          <Route path="/chat" element={<AIChatPage />} />
          <Route path="/sources" element={<SourceReferencesPage />} />
          <Route path="/history" element={<ChatHistoryPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
