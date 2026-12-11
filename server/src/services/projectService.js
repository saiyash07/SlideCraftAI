import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { ApiError } from '../middleware/errorHandler.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECTS_DIR = path.resolve(__dirname, '../../data/projects');

if (!fs.existsSync(PROJECTS_DIR)) {
  fs.mkdirSync(PROJECTS_DIR, { recursive: true });
}

function getUserStorePath(userId) {
  const safe = String(userId || 'guest').replace(/[^a-zA-Z0-9_-]/g, '');
  return path.join(PROJECTS_DIR, `${safe}.json`);
}

export function listUserProjects(userId) {
  const p = getUserStorePath(userId);
  if (!fs.existsSync(p)) return [];
  try {
    const raw = fs.readFileSync(p, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeUserProjects(userId, list) {
  const p = getUserStorePath(userId);
  fs.writeFileSync(p, JSON.stringify(list, null, 2), 'utf8');
}

export function upsertUserProject(userId, project) {
  const list = listUserProjects(userId);
  const id = project.id || `proj-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`;
  const now = new Date().toISOString();
  const nextProj = {
    ...project,
    id,
    ownerId: userId,
    updatedAt: now,
    createdAt: project.createdAt || now,
  };
  const idx = list.findIndex((p) => p.id === id);
  if (idx >= 0) list[idx] = nextProj;
  else list.unshift(nextProj);
  writeUserProjects(userId, list);
  return nextProj;
}

export function importGuestProjects(userId, guestProjects = []) {
  if (!Array.isArray(guestProjects) || guestProjects.length === 0) {
    return listUserProjects(userId);
  }
  const existing = listUserProjects(userId);
  const existingIds = new Set(existing.map((p) => p.id));
  const merged = [...existing];
  for (const g of guestProjects) {
    if (!g || typeof g !== 'object') continue;
    const gid = g.id && !existingIds.has(g.id) ? g.id : `proj-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`;
    existingIds.add(gid);
    merged.push({
      ...g,
      id: gid,
      ownerId: userId,
    });
  }
  merged.sort((a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0));
  writeUserProjects(userId, merged);
  return merged;
}

export function renameOrUpdateProject(userId, projectId, patch) {
  const list = listUserProjects(userId);
  const idx = list.findIndex((p) => p.id === projectId);
  if (idx === -1) throw new ApiError(404, 'Presentation not found.');
  list[idx] = {
    ...list[idx],
    ...patch,
    updatedAt: new Date().toISOString(),
  };
  writeUserProjects(userId, list);
  return list[idx];
}

export function duplicateUserProject(userId, projectId) {
  const list = listUserProjects(userId);
  const source = list.find((p) => p.id === projectId);
  if (!source) throw new ApiError(404, 'Presentation not found.');
  const now = new Date().toISOString();
  const copy = {
    ...JSON.parse(JSON.stringify(source)),
    id: `proj-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
    title: `${source.title || 'Presentation'} (Copy)`,
    createdAt: now,
    updatedAt: now,
  };
  list.unshift(copy);
  writeUserProjects(userId, list);
  return copy;
}

export function deleteUserProject(userId, projectId) {
  const list = listUserProjects(userId);
  const next = list.filter((p) => p.id !== projectId);
  if (next.length === list.length) {
    throw new ApiError(404, 'Presentation not found.');
  }
  writeUserProjects(userId, next);
  return { deletedId: projectId };
}
