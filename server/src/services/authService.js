import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { env } from '../config/env.js';
import { ApiError } from '../middleware/errorHandler.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '../../data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

function readUsers() {
  if (!fs.existsSync(USERS_FILE)) return [];
  try {
    const raw = fs.readFileSync(USERS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeUsers(users) {
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), 'utf8');
}

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return { salt, hash };
}

function verifyPassword(password, salt, expectedHash) {
  const { hash } = hashPassword(password, salt);
  const a = Buffer.from(hash, 'hex');
  const b = Buffer.from(expectedHash, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function signSessionToken(user) {
  const payload = {
    sub: user.id,
    username: user.username,
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', env.authSecret)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token = '') {
  const parts = String(token || '').split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', env.authSecret)
    .update(encoded)
    .digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (!payload.sub || (payload.exp && payload.exp < Date.now())) return null;
    return payload;
  } catch {
    return null;
  }
}

export function sanitizeUser(user) {
  if (!user) return null;
  const { passwordHash, salt, resetCode, resetExpiresAt, ...safe } = user;
  return safe;
}

export function signupUser({ displayName, username, email, password, preferredLanguage, defaultTheme }) {
  const cleanName = String(displayName || '').trim();
  const cleanUser = String(username || '').trim().toLowerCase().replace(/[^a-z0-9_.-]/g, '');
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanPass = String(password || '');

  if (cleanName.length < 2) throw new ApiError(400, 'Display name must be at least 2 characters.');
  if (cleanUser.length < 3) throw new ApiError(400, 'Username must be at least 3 alphanumeric characters.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    throw new ApiError(400, 'Please enter a valid email address.');
  }
  if (cleanPass.length < 6) {
    throw new ApiError(400, 'Password must be at least 6 characters.');
  }

  const users = readUsers();
  if (users.some((u) => u.email === cleanEmail)) {
    throw new ApiError(409, 'An account with this email already exists.');
  }
  if (users.some((u) => u.username === cleanUser)) {
    throw new ApiError(409, 'This username is already taken.');
  }

  const { salt, hash } = hashPassword(cleanPass);
  const now = new Date().toISOString();
  const newUser = {
    id: `usr-${crypto.randomBytes(6).toString('hex')}`,
    displayName: cleanName,
    username: cleanUser,
    email: cleanEmail,
    passwordHash: hash,
    salt,
    age: '',
    gender: '',
    avatarId: 'nova',
    customAvatarUrl: '',
    preferredLanguage: preferredLanguage || 'English',
    defaultTheme: defaultTheme || 'editorial',
    settings: {
      themeMode: 'light',
      accentColor: '#FF705B',
      interfaceDensity: 'comfortable',
      reducedMotion: false,
      defaultSlideCount: 8,
      defaultDepth: 'Moderate',
      defaultLanguage: preferredLanguage || 'English',
      defaultTone: 'Professional',
      defaultTransition: 'fade',
      autoGenerateSpeakerNotes: true,
      autoSearchImages: true,
      autoSaveLocal: true,
    },
    createdAt: now,
    updatedAt: now,
  };

  users.push(newUser);
  writeUsers(users);

  return {
    token: signSessionToken(newUser),
    user: sanitizeUser(newUser),
  };
}

export function loginUser({ identifier, password }) {
  const key = String(identifier || '').trim().toLowerCase();
  const pass = String(password || '');
  if (!key || !pass) {
    throw new ApiError(400, 'Email/username and password are required.');
  }

  const users = readUsers();
  const user = users.find((u) => u.email === key || u.username === key);
  if (!user || !verifyPassword(pass, user.salt, user.passwordHash)) {
    throw new ApiError(401, 'Invalid credentials. Please check your email/username and password.');
  }

  return {
    token: signSessionToken(user),
    user: sanitizeUser(user),
  };
}

export function getUserById(userId) {
  const users = readUsers();
  const user = users.find((u) => u.id === userId);
  return sanitizeUser(user);
}

export function updateUserProfile(userId, patch = {}) {
  const users = readUsers();
  const idx = users.findIndex((u) => u.id === userId);
  if (idx === -1) throw new ApiError(404, 'User account not found.');

  const current = users[idx];
  if (patch.email) {
    const nextEmail = String(patch.email).trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nextEmail)) {
      throw new ApiError(400, 'Invalid email format.');
    }
    if (users.some((u, i) => i !== idx && u.email === nextEmail)) {
      throw new ApiError(409, 'Email is already used by another account.');
    }
    current.email = nextEmail;
  }

  if (patch.username) {
    const nextUser = String(patch.username).trim().toLowerCase().replace(/[^a-z0-9_.-]/g, '');
    if (nextUser.length < 3) throw new ApiError(400, 'Username must be at least 3 characters.');
    if (users.some((u, i) => i !== idx && u.username === nextUser)) {
      throw new ApiError(409, 'Username is already taken.');
    }
    current.username = nextUser;
  }

  if (typeof patch.displayName === 'string' && patch.displayName.trim().length >= 2) {
    current.displayName = patch.displayName.trim();
  }
  if (patch.age !== undefined) current.age = String(patch.age || '').slice(0, 10);
  if (patch.gender !== undefined) current.gender = String(patch.gender || '').slice(0, 40);
  if (patch.avatarId !== undefined) current.avatarId = String(patch.avatarId || 'nova');
  if (patch.customAvatarUrl !== undefined) current.customAvatarUrl = String(patch.customAvatarUrl || '');
  if (patch.preferredLanguage !== undefined) current.preferredLanguage = String(patch.preferredLanguage || 'English');
  if (patch.defaultTheme !== undefined) current.defaultTheme = String(patch.defaultTheme || 'editorial');
  if (patch.settings && typeof patch.settings === 'object') {
    current.settings = { ...(current.settings || {}), ...patch.settings };
  }

  current.updatedAt = new Date().toISOString();
  users[idx] = current;
  writeUsers(users);
  return sanitizeUser(current);
}

export function requestPasswordReset(email) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  const users = readUsers();
  const idx = users.findIndex((u) => u.email === cleanEmail);
  if (idx === -1) {
    throw new ApiError(404, 'No local account found matching that email.');
  }
  const code = crypto.randomInt(100000, 999999).toString();
  users[idx].resetCode = code;
  users[idx].resetExpiresAt = Date.now() + 15 * 60 * 1000;
  writeUsers(users);
  return {
    message:
      'Local recovery code issued (no external email server configured; use this verification code directly to set a new password).',
    verificationCode: code,
  };
}

export function confirmPasswordReset({ email, verificationCode, newPassword }) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  const users = readUsers();
  const idx = users.findIndex((u) => u.email === cleanEmail);
  if (idx === -1) throw new ApiError(404, 'Account not found.');
  const user = users[idx];
  if (!user.resetCode || user.resetCode !== String(verificationCode || '').trim()) {
    throw new ApiError(400, 'Invalid recovery code.');
  }
  if (user.resetExpiresAt && user.resetExpiresAt < Date.now()) {
    throw new ApiError(400, 'Recovery code expired. Please request a new one.');
  }
  if (String(newPassword || '').length < 6) {
    throw new ApiError(400, 'New password must be at least 6 characters.');
  }

  const { salt, hash } = hashPassword(newPassword);
  user.salt = salt;
  user.passwordHash = hash;
  delete user.resetCode;
  delete user.resetExpiresAt;
  user.updatedAt = new Date().toISOString();
  users[idx] = user;
  writeUsers(users);

  return { token: signSessionToken(user), user: sanitizeUser(user) };
}

export function requireAuth(req, _res, next) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  const payload = verifySessionToken(token);
  if (!payload) {
    return next(new ApiError(401, 'Authentication required. Please log in.'));
  }
  req.user = getUserById(payload.sub);
  if (!req.user) {
    return next(new ApiError(401, 'User session no longer exists.'));
  }
  next();
}
