import React, { lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { StationProvider } from './context/StationContext';
import { SettingsProvider } from './context/SettingsContext';
import { PwaProvider } from './context/PwaContext';
import MainLayout from './layouts/MainLayout';

const MantaroMapPage = lazy(() => import('./pages/MantaroMapPage'));
const PredictEvening = lazy(() => import('./pages/PredictEvening'));
const PredictionHistory = lazy(() => import('./pages/PredictionHistory'));
const StationDataExplorer = lazy(() => import('./pages/StationDataExplorer'));
const ModelTransparency = lazy(() => import('./pages/ModelTransparency'));
const MorePage = lazy(() => import('./pages/MorePage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));
const DownloadAppPage = lazy(() => import('./pages/DownloadAppPage'));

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
