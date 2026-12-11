import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import {
  getHealth,
  getTestCasesMetadata,
  handleAnalyseRequirements,
  handleExportPresentation,
  handleFixValidation,
  handleGenerateFullPipeline,
  handleGeneratePresentation,
  handleGeneratePrompt,
  handleImprovePrompt,
  handleRegenerateSlide,
  handleRefreshSlideImages,
  handleResolveImages,
  handleRunTestCases,
  handleScorePrompt,
  handleValidatePresentation,
} from '../controllers/presentationController.js';
import { handleServeAsset, handleUploadImageAsset } from '../controllers/assetController.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { validateRequirementsPayload } from '../middleware/validateRequest.js';
import {
  confirmPasswordReset,
  loginUser,
  requestPasswordReset,
  requireAuth,
  signupUser,
  updateUserProfile,
} from '../services/authService.js';
import {
  deleteUserProject,
  duplicateUserProject,
  importGuestProjects,
  listUserProjects,
  renameOrUpdateProject,
  upsertUserProject,
} from '../services/projectService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const MESSAGES_FILE = path.resolve(__dirname, '../../data/messages.json');

const router = express.Router();

// Core health, metadata & assets
router.get('/health', getHealth);
router.get('/test-cases', getTestCasesMetadata);
router.get('/resolve-images', handleResolveImages);
router.post('/refresh-slide-images', handleRefreshSlideImages);
router.post('/assets/upload', handleUploadImageAsset);
router.get('/assets/:filename', handleServeAsset);

// AI Prompt & Presentation Generation Pipeline
router.post('/analyse-requirements', validateRequirementsPayload, handleAnalyseRequirements);
router.post('/generate-prompt', validateRequirementsPayload, handleGeneratePrompt);
router.post('/improve-prompt', validateRequirementsPayload, handleImprovePrompt);
router.post('/score-prompt', handleScorePrompt);
router.post('/generate-presentation', validateRequirementsPayload, handleGeneratePresentation);
router.post('/generate-full-pipeline', validateRequirementsPayload, handleGenerateFullPipeline);
router.post('/regenerate-slide', validateRequirementsPayload, handleRegenerateSlide);
router.post('/validate-presentation', handleValidatePresentation);
router.post('/fix-validation', validateRequirementsPayload, handleFixValidation);
router.post('/run-test-cases', handleRunTestCases);
router.post('/export-presentation', handleExportPresentation);

// Authentication & User Profiles
router.post(
  '/auth/signup',
  asyncHandler(async (req, res) => {
    const { guestProjects, ...details } = req.body || {};
    const result = signupUser(details);
    const projects = Array.isArray(guestProjects) && guestProjects.length
      ? importGuestProjects(result.user.id, guestProjects)
      : [];
    res.status(201).json({ success: true, ...result, projects });
  })
);

router.post(
  '/auth/login',
  asyncHandler(async (req, res) => {
    const result = loginUser(req.body || {});
    const projects = listUserProjects(result.user.id);
    res.json({ success: true, ...result, projects });
  })
);

router.post('/auth/logout', (_req, res) => {
  res.json({ success: true });
});

router.post(
  '/auth/request-reset',
  asyncHandler(async (req, res) => {
    const data = requestPasswordReset(req.body?.email);
    res.json({ success: true, ...data });
  })
);

router.post(
  '/auth/confirm-reset',
  asyncHandler(async (req, res) => {
    const result = confirmPasswordReset(req.body || {});
    res.json({ success: true, ...result });
  })
);

router.get('/auth/me', requireAuth, (req, res) => {
  res.json({ success: true, user: req.user, projects: listUserProjects(req.user.id) });
});

router.put(
  '/auth/profile',
  requireAuth,
  asyncHandler(async (req, res) => {
    const updated = updateUserProfile(req.user.id, req.body || {});
    res.json({ success: true, user: updated });
  })
);

// Per-user Project Store CRUD
router.get('/projects', requireAuth, (req, res) => {
  res.json({ success: true, projects: listUserProjects(req.user.id) });
});

router.post(
  '/projects',
  requireAuth,
  asyncHandler(async (req, res) => {
    const saved = upsertUserProject(req.user.id, req.body?.project || req.body || {});
    res.status(201).json({ success: true, project: saved });
  })
);

router.post(
  '/projects/import',
  requireAuth,
  asyncHandler(async (req, res) => {
    const projects = importGuestProjects(req.user.id, req.body?.projects || []);
    res.json({ success: true, projects });
  })
);

router.put(
  '/projects/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const updated = renameOrUpdateProject(req.user.id, req.params.id, req.body || {});
    res.json({ success: true, project: updated });
  })
);

router.post(
  '/projects/:id/duplicate',
  requireAuth,
  asyncHandler(async (req, res) => {
    const copy = duplicateUserProject(req.user.id, req.params.id);
    res.status(201).json({ success: true, project: copy });
  })
);

router.delete(
  '/projects/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const resDel = deleteUserProject(req.user.id, req.params.id);
    res.json({ success: true, ...resDel });
  })
);

// Contact Me Form Submission
router.post(
  '/contact',
  asyncHandler(async (req, res) => {
    const name = String(req.body?.name || '').trim();
    const phone = String(req.body?.phone || '').trim();
    const email = String(req.body?.email || '').trim();
    const message = String(req.body?.message || '').trim();

    if (name.length < 2) {
      return res.status(400).json({ success: false, error: 'Please enter your name.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ success: false, error: 'Please enter a valid email address.' });
    }

    const dir = path.dirname(MESSAGES_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    let existing = [];
    if (fs.existsSync(MESSAGES_FILE)) {
      try {
        existing = JSON.parse(fs.readFileSync(MESSAGES_FILE, 'utf8'));
        if (!Array.isArray(existing)) existing = [];
      } catch {
        existing = [];
      }
    }
    const entry = {
      id: `msg-${Date.now()}`,
      name,
      phone,
      email,
      message,
      receivedAt: new Date().toISOString(),
    };
    existing.unshift(entry);
    fs.writeFileSync(MESSAGES_FILE, JSON.stringify(existing, null, 2), 'utf8');
    res.status(201).json({ success: true, entry });
  })
);

export default router;
