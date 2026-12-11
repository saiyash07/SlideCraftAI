import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { SlideCraftProvider } from './hooks/useSlideCraftStore';
import { ToastProvider } from './components/ToastProvider';
import { DashboardLayout } from './layouts/DashboardLayout';
import { LandingPage } from './pages/LandingPage';
import { DashboardPage } from './pages/DashboardPage';
import { CreatePresentationPage } from './pages/CreatePresentationPage';
import { MyPresentationsPage } from './pages/MyPresentationsPage';
import { PromptLabPage } from './pages/PromptLabPage';
import { PresentationEditorPage } from './pages/PresentationEditorPage';
import { TestAndValidatePage } from './pages/TestAndValidatePage';
import { TestCaseDetailPage } from './pages/TestCaseDetailPage';
import { SettingsPage } from './pages/SettingsPage';

export default function App() {
  return (
    <ToastProvider>
      <SlideCraftProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route element={<DashboardLayout />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/create" element={<CreatePresentationPage />} />
              <Route path="/presentations" element={<MyPresentationsPage />} />
              <Route path="/prompt-lab" element={<PromptLabPage />} />
              <Route path="/editor" element={<PresentationEditorPage />} />
              <Route path="/test-validate" element={<TestAndValidatePage />} />
              <Route path="/test-validate/:id" element={<TestCaseDetailPage />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </SlideCraftProvider>
    </ToastProvider>
  );
}
