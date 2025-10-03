const mongoose = require('mongoose');
const validator = require('validator');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    validate: [validator.isEmail, 'Invalid email'],
  },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['admin','user'], default: 'admin' }, // admin for dashboard
  createdAt: { type: Date, default: Date.now },
  // optional: store refresh tokens hashed or session IDs
  refreshTokens: [{ tokenHash: String, createdAt: Date }],
});

module.exports = mongoose.model('User', userSchema);
