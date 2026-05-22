import mongoose from 'mongoose';

const stepSchema = new mongoose.Schema({
  phase:     String,
  content:   String,
  timestamp: { type: Date, default: Date.now },
}, { _id: false });

const sessionSchema = new mongoose.Schema({
  userId:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  mode:        { type: String, enum: ['codequest', 'tripflow', 'learnsprint', 'taskpilot'], required: true, index: true },
  title:       { type: String, default: 'Untitled Session' },
  input:       { type: mongoose.Schema.Types.Mixed },
  output:      { type: mongoose.Schema.Types.Mixed },
  steps:       [stepSchema],
  isFavourite: { type: Boolean, default: false, index: true },
  isCompleted: { type: Boolean, default: false },
  duration:    { type: Number, default: 0 },
  refId:       { type: mongoose.Schema.Types.ObjectId },

  // --- Enhanced Metadata ---
  tags:        [String],
  summary:     { type: String, default: '' },
  modeVersion: { type: String, default: '1.0' },

  // --- Time Tracking ---
  startedAt:      { type: Date, default: Date.now },
  completedAt:    Date,
  lastAccessedAt: { type: Date, default: Date.now },

  // --- Progress ---
  phaseCount:      { type: Number, default: 0 },
  currentPhase:    { type: Number, default: 0 },
  progressPercent: { type: Number, default: 0, min: 0, max: 100 },

  // --- Sharing ---
  isShared:       { type: Boolean, default: false },
  shareToken:     { type: String, sparse: true },
  shareExpiresAt: Date,

  // --- Engagement ---
  viewCount: { type: Number, default: 0 },
  rating:    { type: Number, min: 1, max: 5 },
  feedback:  String,

  // --- Device/Context ---
  deviceType: { type: String, enum: ['desktop', 'mobile', 'tablet'], default: 'desktop' },
  userAgent:  String,
}, { timestamps: true });

// ─── Indexes ─────────────────────────────────────────────────────────────────
sessionSchema.index({ userId: 1, createdAt: -1 });
sessionSchema.index({ userId: 1, isFavourite: 1 });
sessionSchema.index({ shareToken: 1 }, { sparse: true });
sessionSchema.index({ userId: 1, mode: 1, createdAt: -1 });
sessionSchema.index({ userId: 1, tags: 1 });
sessionSchema.index({ userId: 1, isCompleted: 1 });

// ─── Instance Methods ─────────────────────────────────────────────────────────
sessionSchema.methods.markComplete = async function () {
  const now = new Date();
  const duration = Math.floor((now - this.startedAt) / 1000);
  return this.updateOne({
    $set: { isCompleted: true, completedAt: now, duration, progressPercent: 100 },
  });
};

sessionSchema.methods.enableSharing = async function (expiryDays = 7) {
  const { randomBytes } = await import('crypto');
  const token = randomBytes(16).toString('hex');
  const expires = new Date(Date.now() + expiryDays * 24 * 60 * 60 * 1000);
  return this.updateOne({ $set: { isShared: true, shareToken: token, shareExpiresAt: expires } });
};

sessionSchema.methods.recordView = function () {
  return this.updateOne({ $inc: { viewCount: 1 }, $set: { lastAccessedAt: new Date() } });
};

export default mongoose.model('Session', sessionSchema);
