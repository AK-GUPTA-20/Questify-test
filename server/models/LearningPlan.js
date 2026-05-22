import mongoose from 'mongoose';

const roadmapPhaseSchema = new mongoose.Schema({
  phaseNumber:   Number,
  title:         String,
  concepts:      [String],
  keyTerms:      [String],
  estimatedTime: String,
  resources:     [String],
  isCompleted:   { type: Boolean, default: false },
  completedAt:   Date,
  timeSpent:     Number,
  notes:         String,
  difficulty:    { type: String, enum: ['easy','medium','hard'], default: 'medium' },
}, { _id: false });

const videoSchema = new mongoose.Schema({
  title:       String,
  url:         String,
  channel:     String,
  thumbnail:   String,
  duration:    String,
  viewCount:   String,
  publishedAt: String,
  isWatched:   { type: Boolean, default: false },
  watchedAt:   Date,
  isFallback:  { type: Boolean, default: false },
}, { _id: false });

const quizQuestionSchema = new mongoose.Schema({
  question:    String,
  options:     [String],
  correct:     Number,
  explanation: String,
  difficulty:  { type: String, enum: ['easy','medium','hard'] },
  topic:       String,
  userAnswer:  Number,
  isCorrect:   Boolean,
  timeTaken:   Number,
}, { _id: false });

const reviewScheduleSchema = new mongoose.Schema({
  reviewDate:       Date,
  phaseNumber:      Number,
  conceptsToReview: [String],
  isCompleted:      Boolean,
}, { _id: false });

const flashcardSchema = new mongoose.Schema({
  front:        String,
  back:         String,
  phase:        Number,
  mastered:     { type: Boolean, default: false },
  lastReviewed: Date,
  reviewCount:  { type: Number, default: 0 },
}, { _id: false });

const learningPlanSchema = new mongoose.Schema({
  sessionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Session', required: true, unique: true },
  userId:    { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  topic:     { type: String, required: true },
  level:     { type: String, enum: ['beginner','intermediate','advanced'], default: 'beginner' },
  availableTime: { type: String, enum: ['15min','1hour','1day','1week'], default: '1hour' },
  learningGoal:  String,
  learningStyle: [String],

  // --- Enhanced Input ---
  prerequisiteTopics:      [String],
  estimatedCompletionDate: Date,

  // --- Roadmap ---
  roadmap:         [roadmapPhaseSchema],
  completedPhases: [Number],

  // --- Videos ---
  videos: [videoSchema],

  // --- Quiz ---
  quiz:        [quizQuestionSchema],
  quizScore:   Number,
  quizAnswers: [Number],

  // --- Spaced Repetition ---
  reviewSchedule: [reviewScheduleSchema],
  nextReviewDate: Date,

  // --- Flashcards ---
  flashcards: [flashcardSchema],

  // --- Progress & Outcomes ---
  notesSummary:      String,
  relatedTopics:     [String],
  overallProgress:   { type: Number, default: 0, min: 0, max: 100 },
  certificateEarned: { type: Boolean, default: false },
  xpEarned:          { type: Number, default: 0 },
  timeSpentTotal:    { type: Number, default: 0 },

  // --- Sharing ---
  isPublic: { type: Boolean, default: false },
  upvotes:  { type: Number, default: 0 },
}, { timestamps: true });

// ─── Indexes ─────────────────────────────────────────────────────────────────
learningPlanSchema.index({ sessionId: 1 }, { unique: true });
learningPlanSchema.index({ topic: 'text' });
learningPlanSchema.index({ isPublic: 1, upvotes: -1 });
learningPlanSchema.index({ nextReviewDate: 1 });

// ─── Instance Methods ─────────────────────────────────────────────────────────
learningPlanSchema.methods.completePhase = async function (phaseNumber) {
  const phase = this.roadmap.find(p => p.phaseNumber === phaseNumber);
  if (!phase || phase.isCompleted) return;
  phase.isCompleted = true;
  phase.completedAt = new Date();
  if (!this.completedPhases.includes(phaseNumber)) this.completedPhases.push(phaseNumber);
  this.overallProgress = Math.round((this.completedPhases.length / this.roadmap.length) * 100);
  if (this.overallProgress === 100) this.certificateEarned = true;
  return this.save();
};

learningPlanSchema.methods.submitQuiz = async function (answers) {
  let score = 0;
  answers.forEach(({ questionIndex, selectedOption }) => {
    const q = this.quiz[questionIndex];
    if (!q) return;
    q.userAnswer = selectedOption;
    q.isCorrect = selectedOption === q.correct;
    if (q.isCorrect) score++;
  });
  this.quizScore = score;
  this.quizAnswers = answers.map(a => a.selectedOption);
  return this.save();
};

learningPlanSchema.methods.scheduleNextReview = function () {
  const intervals = [1, 3, 7, 14, 30];
  const reviewCount = this.reviewSchedule.filter(r => r.isCompleted).length;
  const days = intervals[Math.min(reviewCount, intervals.length - 1)];
  this.nextReviewDate = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  return this.save();
};

export default mongoose.model('LearningPlan', learningPlanSchema);
