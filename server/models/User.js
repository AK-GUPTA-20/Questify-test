import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const AVATAR_COLORS = ['#6EE7B7', '#60A5FA', '#F59E0B', '#C084FC', '#F87171', '#34D399', '#818CF8', '#FB923C'];

const badgeSchema = new mongoose.Schema({
  id:       String,
  name:     String,
  earnedAt: Date,
}, { _id: false });

const userSchema = new mongoose.Schema({
  // --- Core ---
  name:     { type: String, required: [true, 'Name is required'], trim: true, maxlength: 50 },
  email:    { type: String, required: [true, 'Email is required'], unique: true, lowercase: true, trim: true },
  password: { type: String, required: [true, 'Password is required'], minlength: 6, select: false },
  avatar:      { type: String, default: '' },
  avatarColor: { type: String, default: '#6EE7B7' },
  role:        { type: String, enum: ['user', 'admin'], default: 'user' },

  // --- Profile & Preferences ---
  bio: { type: String, default: '', maxlength: 200 },
  username: {
    type: String,
    unique: true,
    sparse: true,
    lowercase: true,
    trim: true,
    match: [/^[a-z0-9_]{3,20}$/, 'Username must be 3-20 chars, letters/numbers/underscore only'],
  },
  timezone:          { type: String, default: 'Asia/Kolkata' },
  preferredLanguage: { type: String, default: 'javascript' },

  // --- Stats (denormalised for fast dashboard) ---
  stats: {
    totalSessions:        { type: Number, default: 0 },
    codequestSessions:    { type: Number, default: 0 },
    tripflowSessions:     { type: Number, default: 0 },
    learnsprintSessions:  { type: Number, default: 0 },
    taskpilotSessions:    { type: Number, default: 0 },
    problemsSolved:       { type: Number, default: 0 },
    tasksCompleted:       { type: Number, default: 0 },
    activeSprints:        { type: Number, default: 0 },
    favouritesCount:      { type: Number, default: 0 },
    totalHintTokensUsed:  { type: Number, default: 0 },
    longestStreak:        { type: Number, default: 0 },
    currentStreak:        { type: Number, default: 0 },
    lastActiveDate:       { type: Date },
  },

  // --- Activity Heatmap (YYYY-MM-DD → count) ---
  activityLog: { type: Map, of: Number, default: {} },

  // --- Gamification ---
  hintTokens: { type: Number, default: 10 },
  xp:         { type: Number, default: 0 },
  level:      { type: Number, default: 1 },
  badges:     [badgeSchema],

  // --- Settings ---
  settings: {
    theme:              { type: String, enum: ['dark', 'darker', 'midnight', 'light'], default: 'dark' },
    accentMode:         { type: String, enum: ['auto', 'codequest', 'tripflow', 'learnsprint', 'taskpilot'], default: 'auto' },
    editorFontSize:     { type: Number, default: 14, min: 10, max: 22 },
    editorTabSize:      { type: Number, default: 2, enum: [2, 4] },
    streamingSpeed:     { type: String, enum: ['slow', 'normal', 'fast'], default: 'normal' },
    soundEnabled:       { type: Boolean, default: true },
    emailNotifications: { type: Boolean, default: true },
    showHintWarning:    { type: Boolean, default: true },
  },

  // --- Auth & Security ---
  isEmailVerified:    { type: Boolean, default: false },
  emailVerifyToken:   { type: String, select: false },
  emailVerifyExpire:  Date,
  loginAttempts:      { type: Number, default: 0 },
  lockUntil:          Date,
  lastLoginAt:        Date,
  lastLoginIp:        String,
  refreshToken:       { type: String, select: false },
  refreshTokenExpire: Date,

  // --- Legacy (kept for backward compat) ---
  totalSessions:       { type: Number, default: 0 },
  resetPasswordToken:  { type: String, select: false },
  resetPasswordExpire: Date,
}, { timestamps: true });

// ─── Indexes ────────────────────────────────────────────────────────────────
userSchema.index({ email: 1 });
userSchema.index({ username: 1 });
userSchema.index({ 'stats.xp': -1 });
userSchema.index({ createdAt: -1 });

// ─── Virtuals ────────────────────────────────────────────────────────────────
userSchema.virtual('isLocked').get(function () {
  return !!(this.lockUntil && this.lockUntil > Date.now());
});

// ─── Pre-save (Mongoose 8 — no next()) ───────────────────────────────────────
userSchema.pre('save', async function () {
  if (this.isNew) {
    let hash = 0;
    for (let i = 0; i < this.name.length; i++) hash = this.name.charCodeAt(i) + ((hash << 5) - hash);
    this.avatarColor = AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
    this.avatar = this.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  }
  if (this.isModified('password')) {
    this.password = await bcrypt.hash(this.password, 12);
  }
});

// ─── Instance Methods ────────────────────────────────────────────────────────
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.incrementLoginAttempts = async function () {
  if (this.lockUntil && this.lockUntil < Date.now()) {
    return this.updateOne({ $set: { loginAttempts: 1 }, $unset: { lockUntil: 1 } });
  }
  const updates = { $inc: { loginAttempts: 1 } };
  if (this.loginAttempts + 1 >= 5 && !this.isLocked) {
    updates.$set = { lockUntil: Date.now() + 2 * 60 * 60 * 1000 };
  }
  return this.updateOne(updates);
};

userSchema.methods.successfulLogin = async function (ip) {
  return this.updateOne({
    $set: { loginAttempts: 0, lastLoginAt: new Date(), lastLoginIp: ip },
    $unset: { lockUntil: 1 },
  });
};

userSchema.methods.logActivity = async function (mode) {
  const today = new Date().toISOString().split('T')[0];
  
  // Update activityLog Map
  const currentCount = this.activityLog.get(today) || 0;
  this.activityLog.set(today, currentCount + 1);

  // Update stats
  this.stats.totalSessions = (this.stats.totalSessions || 0) + 1;
  if (mode === 'codequest') this.stats.codequestSessions = (this.stats.codequestSessions || 0) + 1;
  if (mode === 'tripflow') this.stats.tripflowSessions = (this.stats.tripflowSessions || 0) + 1;
  if (mode === 'learnsprint') this.stats.learnsprintSessions = (this.stats.learnsprintSessions || 0) + 1;
  if (mode === 'taskpilot') this.stats.taskpilotSessions = (this.stats.taskpilotSessions || 0) + 1;

  // Streak calculations
  const lastActive = this.stats.lastActiveDate;
  const todayDate = new Date(today);
  this.stats.lastActiveDate = todayDate;

  if (lastActive) {
    const diffTime = Math.abs(todayDate - new Date(lastActive.toISOString().split('T')[0]));
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    if (diffDays === 1) {
      this.stats.currentStreak += 1;
      if (this.stats.currentStreak > this.stats.longestStreak) {
        this.stats.longestStreak = this.stats.currentStreak;
      }
    } else if (diffDays > 1) {
      this.stats.currentStreak = 1;
    }
  } else {
    this.stats.currentStreak = 1;
    this.stats.longestStreak = 1;
  }

  this.checkBadges();
  return this.save();
};

userSchema.methods.addXP = async function (amount) {
  this.xp = (this.xp || 0) + amount;
  const newLevel = Math.floor(1 + Math.sqrt(this.xp / 100));
  if (newLevel > (this.level || 1)) {
    this.level = newLevel;
    this.hintTokens = Math.min((this.hintTokens || 0) + 5, 20); // Award 5 hint tokens on level up!
  }
  this.checkBadges();
  return this.save();
};

userSchema.methods.replenishHints = async function () {
  const newTokens = Math.min((this.hintTokens || 0) + 3, 10);
  this.hintTokens = newTokens;
  return this.save();
};

userSchema.methods.checkBadges = function () {
  const earnedBadges = new Set(this.badges.map(b => b.id));
  const newBadges = [];

  const possibleBadges = [
    { id: 'first_step', name: 'First Step', condition: () => this.stats.totalSessions >= 1 },
    { id: 'code_warrior', name: 'Algorithm Ace', condition: () => this.stats.codequestSessions >= 5 },
    { id: 'traveler', name: 'Wanderlust', condition: () => this.stats.tripflowSessions >= 3 },
    { id: 'scholar', name: 'Sprint King', condition: () => this.stats.learnsprintSessions >= 3 },
    { id: 'executor', name: 'Task Pilot', condition: () => this.stats.taskpilotSessions >= 5 },
    { id: 'streak_3', name: 'Streak Star', condition: () => this.stats.currentStreak >= 3 },
    { id: 'xp_1000', name: 'Elite Questor', condition: () => (this.xp || 0) >= 1000 },
  ];

  for (const b of possibleBadges) {
    if (!earnedBadges.has(b.id) && b.condition()) {
      newBadges.push({ id: b.id, name: b.name, earnedAt: new Date() });
    }
  }

  if (newBadges.length > 0) {
    this.badges.push(...newBadges);
  }
};

// ─── Static Methods ──────────────────────────────────────────────────────────
userSchema.statics.findByEmailWithPassword = function (email) {
  return this.findOne({ email }).select('+password +refreshToken');
};

export default mongoose.model('User', userSchema);
