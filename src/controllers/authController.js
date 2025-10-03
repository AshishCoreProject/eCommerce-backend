const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { generateAccessToken, generateRefreshToken } = require('../utils/generateTokens');
const crypto = require('crypto');

const SALT_ROUNDS = 12;

const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: 'Missing fields' });
    if (password.length < 6) return res.status(400).json({ message: 'Password too short (min 6 chars)' });

    const existing = await User.findOne({ email });
    if (existing) return res.status(409).json({ message: 'Email already in use' });

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const user = new User({ name, email, passwordHash });
    await user.save();

    // sign tokens
    const payload = { sub: user._id.toString(), role: user.role };
    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    // store refresh token hash (so we can revoke)
    const tokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');
    user.refreshTokens.push({ tokenHash, createdAt: new Date() });
    await user.save();

    // set httpOnly cookie for refresh token
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.COOKIE_SECURE === 'true',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.status(201).json({ user: { id: user._id, name: user.name, email: user.email, role: user.role }, accessToken });
  } catch (err) {
    next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Missing fields' });

    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ message: 'Invalid credentials' });

    const payload = { sub: user._id.toString(), role: user.role };
    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    const tokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');
    user.refreshTokens.push({ tokenHash, createdAt: new Date() });
    // optionally remove old refresh tokens here (cleanup)
    await user.save();

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.COOKIE_SECURE === 'true',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.json({ user: { id: user._id, name: user.name, email: user.email, role: user.role }, accessToken });
  } catch (err) {
    next(err);
  }
};

const refresh = async (req, res, next) => {
  try {
    const token = req.cookies.refreshToken;
    if (!token) return res.status(401).json({ message: 'No refresh token' });

    const payload = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    const userId = payload.sub;
    const user = await User.findById(userId);
    if (!user) return res.status(401).json({ message: 'Invalid token' });

    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const found = user.refreshTokens.find(t => t.tokenHash === tokenHash);
    if (!found) return res.status(401).json({ message: 'Refresh token revoked' });

    const newPayload = { sub: user._id.toString(), role: user.role };
    const newAccess = generateAccessToken(newPayload);
    const newRefresh = generateRefreshToken(newPayload);

    // rotate refresh tokens: remove old and add new
    user.refreshTokens = user.refreshTokens.filter(t => t.tokenHash !== tokenHash);
    user.refreshTokens.push({ tokenHash: crypto.createHash('sha256').update(newRefresh).digest('hex'), createdAt: new Date() });
    await user.save();

    res.cookie('refreshToken', newRefresh, {
      httpOnly: true,
      secure: process.env.COOKIE_SECURE === 'true',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.json({ accessToken: newAccess });
  } catch (err) {
    if (err.name === 'TokenExpiredError' || err.name === 'JsonWebTokenError') {
      return res.status(401).json({ message: 'Invalid refresh token' });
    }
    next(err);
  }
};

const logout = async (req, res, next) => {
  try {
    const token = req.cookies.refreshToken;
    if (token) {
      const payload = jwt.decode(token);
      if (payload && payload.sub) {
        const user = await User.findById(payload.sub);
        if (user) {
          const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
          user.refreshTokens = user.refreshTokens.filter(t => t.tokenHash !== tokenHash);
          await user.save();
        }
      }
    }
    res.clearCookie('refreshToken', { httpOnly: true, sameSite: 'lax', secure: process.env.COOKIE_SECURE === 'true' });
    res.json({ message: 'Logged out' });
  } catch (err) {
    next(err);
  }
};

const me = async (req, res, next) => {
  try {
    // authMiddleware sets req.user
    const user = await User.findById(req.user.sub).select('-passwordHash -refreshTokens');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ user });
  } catch (err) {
    next(err);
  }
};

module.exports = { register, login, refresh, logout, me };
