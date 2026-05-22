import mongoose from 'mongoose';

const subStepSchema = new mongoose.Schema({
  title:       String,
  description: String,
  isCompleted: { type: Boolean, default: false },
  completedAt: Date,
}, { _id: false });

const stepSchema = new mongoose.Schema({
  id:            Number,
  title:         String,
  description:   String,
  estimatedTime: String,
  actualTime:    Number,
  tools:         [String],
  resources:     [{ label: String, url: String }],
  tip:           String,
  status:        { type: String, enum: ['pending','in_progress','done'], default: 'pending' },
  completedAt:   Date,
  subSteps:      [subStepSchema],
  priority:      { type: String, enum: ['low','medium','high','critical'], default: 'medium' },
  isBlocked:     { type: Boolean, default: false },
  blockedReason:    String,
  stuckExplanation: String,
  notes:            String,
  pomodoroCount:    { type: Number, default: 0 },
  order:            Number,
}, { _id: false });

const pomodoroSessionSchema = new mongoose.Schema({
  stepId:      Number,
  startedAt:   Date,
  completedAt: Date,
  duration:    { type: Number, default: 1500 },
  isCompleted: Boolean,
}, { _id: false });

const taskPlanSchema = new mongoose.Schema({
  sessionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Session', required: true, unique: true },
  userId:    { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  goal:      { type: String, required: true },
  title:     String,
  category:  { type: String, enum: ['tech','study','work','life','creative','health'], default: 'work' },
  difficulty:{ type: String, enum: ['easy','moderate','challenging'], default: 'moderate' },
  urgency:   { type: String, enum: ['today','this_week','no_rush'], default: 'this_week' },
  context:   String,
  totalEstimatedTime: String,
  progressPercent:    { type: Number, default: 0, min: 0, max: 100 },
  warnings:           [String],
  steps:              [stepSchema],

  // --- Enhanced Input ---
  deadline:           Date,
  estimatedStartDate: Date,

  // --- Pomodoro Tracking ---
  pomodoroSessions:        [pomodoroSessionSchema],
  totalPomodorosCompleted: { type: Number, default: 0 },

  // --- Time Intelligence ---
  actualStartDate: Date,
  actualEndDate:   Date,
  timeVariance:    Number,
  isOverdue:       { type: Boolean, default: false },

  // --- Template Support ---
  isTemplate:         { type: Boolean, default: false },
  templateName:       String,
  clonedFromTemplate: { type: mongoose.Schema.Types.ObjectId, ref: 'TaskPlan' },
  cloneCount:         { type: Number, default: 0 },

  // --- Collaboration (future-ready) ---
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  sharedWith: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],

  // --- AI Metadata ---
  aiDetectedCategory: String,
  aiDetectedTags:     [String],
  complexityScore:    { type: Number, min: 1, max: 10 },
  estimatedXP:        { type: Number, default: 0 },
  xpEarned:           { type: Number, default: 0 },

  // --- Export ---
  markdownExport: String,
  lastExportedAt: Date,
}, { timestamps: true });

// ─── Indexes ─────────────────────────────────────────────────────────────────
taskPlanSchema.index({ sessionId: 1 }, { unique: true });
taskPlanSchema.index({ userId: 1, category: 1 });
taskPlanSchema.index({ userId: 1, isTemplate: 1 });
taskPlanSchema.index({ deadline: 1, isOverdue: 1 });
taskPlanSchema.index({ aiDetectedTags: 1 });

// ─── Instance Methods ─────────────────────────────────────────────────────────
taskPlanSchema.methods.cycleStepStatus = async function (stepId) {
  const step = this.steps.find(s => s.id === stepId);
  if (!step) throw new Error('Step not found');
  const cycle = { pending: 'in_progress', in_progress: 'done', done: 'pending' };
  if (cycle[step.status] === 'in_progress') {
    this.steps.forEach(s => { if (s.status === 'in_progress') s.status = 'pending'; });
  }
  step.status = cycle[step.status];
  if (step.status === 'done') step.completedAt = new Date();
  this.progressPercent = Math.round(
    (this.steps.filter(s => s.status === 'done').length / this.steps.length) * 100
  );
  return this.save();
};

taskPlanSchema.methods.reorderSteps = async function (orderedIds) {
  orderedIds.forEach((id, index) => {
    const step = this.steps.find(s => s.id === id);
    if (step) step.order = index;
  });
  this.steps.sort((a, b) => a.order - b.order);
  return this.save();
};

taskPlanSchema.methods.logPomodoro = async function (stepId) {
  const session = { stepId, startedAt: new Date(), duration: 1500, isCompleted: true, completedAt: new Date() };
  this.pomodoroSessions.push(session);
  this.totalPomodorosCompleted += 1;
  const step = this.steps.find(s => s.id === stepId);
  if (step) step.pomodoroCount += 1;
  return this.save();
};

taskPlanSchema.methods.generateMarkdown = function () {
  const lines = [
    `# ${this.title}`,
    `**Goal:** ${this.goal}`,
    `**Category:** ${this.category} | **Difficulty:** ${this.difficulty}`,
    `**Estimated Time:** ${this.totalEstimatedTime}`,
    `\n---\n`,
    `## Steps\n`,
    ...this.steps.map((s, i) => [
      `### ${i + 1}. ${s.title} (~${s.estimatedTime})`,
      s.description,
      s.tip ? `> 💡 ${s.tip}` : '',
      s.tools?.length ? `**Tools:** ${s.tools.join(', ')}` : '',
      s.resources?.length ? s.resources.map(r => `- [${r.label}](${r.url})`).join('\n') : '',
      s.subSteps?.length ? `\n**Sub-steps:**\n${s.subSteps.map(ss => `- [ ] ${ss.title}`).join('\n')}` : '',
    ].filter(Boolean).join('\n')),
    `\n---`,
    `*Generated by Questify AI TaskPilot*`,
  ];
  this.markdownExport = lines.join('\n\n');
  this.lastExportedAt = new Date();
  return this.markdownExport;
};

taskPlanSchema.methods.checkOverdue = function () {
  if (this.deadline && !this.isCompleted && new Date() > this.deadline) {
    this.isOverdue = true;
    return this.save();
  }
};

export default mongoose.model('TaskPlan', taskPlanSchema);
