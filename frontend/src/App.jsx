import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { StationProvider } from './context/StationContext';
import { SettingsProvider } from './context/SettingsContext';
import { PwaProvider } from './context/PwaContext';
import MainLayout from './layouts/MainLayout';
import MantaroMapPage from './pages/MantaroMapPage';
import PredictEvening from './pages/PredictEvening';
import PredictionHistory from './pages/PredictionHistory';
import StationDataExplorer from './pages/StationDataExplorer';
import ModelTransparency from './pages/ModelTransparency';
import MorePage from './pages/MorePage';
import SettingsPage from './pages/SettingsPage';
import DownloadAppPage from './pages/DownloadAppPage';

export default function App() {
  return (
    <SettingsProvider>
      <PwaProvider>
        <StationProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<MainLayout />}>
                <Route index element={<MantaroMapPage />} />
                <Route path="predict" element={<PredictEvening />} />
                <Route path="history" element={<PredictionHistory />} />
                <Route path="more" element={<MorePage />} />
                <Route path="explorer" element={<StationDataExplorer />} />
                <Route path="model" element={<ModelTransparency />} />
                <Route path="ajustes" element={<SettingsPage />} />
                <Route path="descargar" element={<DownloadAppPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </StationProvider>
      </PwaProvider>
    </SettingsProvider>
  );
}
