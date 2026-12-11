import fs from 'fs';
import path from 'path';
import { ApiError, asyncHandler } from '../middleware/errorHandler.js';
import { saveUploadedImageAsset, UPLOADS_DIR } from '../services/imageService.js';

export const handleUploadImageAsset = asyncHandler(async (req, res) => {
  const { dataUrl, filename } = req.body || {};
  if (!dataUrl) {
    throw new ApiError(400, 'Image dataUrl is required.');
  }
  try {
    const asset = saveUploadedImageAsset({ dataUrl, filename });
    res.status(201).json({ success: true, asset });
  } catch (err) {
    throw new ApiError(400, err.message || 'Image upload failed.');
  }
});

export const handleServeAsset = asyncHandler(async (req, res) => {
  const safeName = path.basename(String(req.params.filename || ''));
  if (!safeName || safeName.includes('..')) {
    throw new ApiError(400, 'Invalid asset filename.');
  }
  const fullPath = path.join(UPLOADS_DIR, safeName);
  if (!fs.existsSync(fullPath)) {
    throw new ApiError(404, 'Asset not found.');
  }
  res.sendFile(fullPath);
});
