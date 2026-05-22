import mongoose from 'mongoose';

const testCaseSchema = new mongoose.Schema({
  input:          String,
  expectedOutput: String,
}, { _id: false });

const executionResultSchema = new mongoose.Schema({
  input:             String,
  output:            String,
  expected:          String,
  passed:            Boolean,
  time:              String,
  memory:            String,
  statusCode:        Number,
  statusDescription: String,
  isMock:            { type: Boolean, default: false },
}, { _id: false });

const codeHistorySchema = new mongoose.Schema({
  code:     String,
  language: String,
  savedAt:  { type: Date, default: Date.now },
  label:    String,
}, { _id: false });

const alternativeSolutionSchema = new mongoose.Schema({
  language: String,
  code:     String,
  note:     String,
}, { _id: false });

const phaseSchema = new mongoose.Schema({
  phase:       String,
  phaseNumber: Number,
  content:     String,
  timestamp:   Date,
  tokensUsed:  Number,
  timeTaken:   Number,
}, { _id: false });

const codeAnalysisSchema = new mongoose.Schema({
  sessionId:        { type: mongoose.Schema.Types.ObjectId, ref: 'Session', required: true, unique: true },
  userId:           { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  problemTitle:     { type: String, default: '' },
  problemStatement: { type: String, default: '' },
  problemLink:      { type: String, default: '' },
  difficulty:       { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
  language:         { type: String, default: 'javascript' },
  rawCode:          { type: String, default: '' },
  testCases:        [testCaseSchema],
  hints:            [String],
  currentPhase:     { type: Number, default: 0 },
  timeComplexity:   String,
  spaceComplexity:  String,
  finalSolution:    String,
  hintTokensUsed:   { type: Number, default: 0 },

  // --- Problem Classification ---
  category: {
    type: String,
    enum: ['array','string','linkedlist','tree','graph','dp','backtracking',
           'greedy','sorting','searching','math','bit-manipulation','other'],
    default: 'other',
  },
  tags:     [String],
  platform: {
    type: String,
    enum: ['leetcode','hackerrank','codeforces','gfg','custom','other'],
    default: 'custom',
  },

  // --- Code History ---
  codeHistory: [codeHistorySchema],

  // --- Enhanced Phases ---
  phases: [phaseSchema],

  // --- Enhanced Execution Results ---
  executionResults: [executionResultSchema],

  // --- Learning Outcomes ---
  approachTaken:           { type: String, enum: ['brute-force','optimal','mixed','unknown'], default: 'unknown' },
  mistakesIdentified:      [String],
  optimizationSuggestions: [String],
  alternativeSolutions:    [alternativeSolutionSchema],

  // --- Gamification ---
  xpEarned:      { type: Number, default: 0 },
  solvedAt:      Date,
  attemptNumber: { type: Number, default: 1 },
}, { timestamps: true });

// ─── Indexes ─────────────────────────────────────────────────────────────────
codeAnalysisSchema.index({ userId: 1, category: 1 });
codeAnalysisSchema.index({ userId: 1, difficulty: 1 });
codeAnalysisSchema.index({ userId: 1, platform: 1 });
codeAnalysisSchema.index({ sessionId: 1 }, { unique: true });

// ─── Instance Methods ─────────────────────────────────────────────────────────
codeAnalysisSchema.methods.autoClassify = function () {
  const tagCategoryMap = {
    'binary-search': 'searching', 'two-pointer': 'array', 'sliding-window': 'array',
    'bfs': 'graph', 'dfs': 'graph', 'memoization': 'dp', 'tabulation': 'dp',
    'trie': 'tree', 'heap': 'tree',
  };
  for (const tag of this.tags) {
    if (tagCategoryMap[tag]) { this.category = tagCategoryMap[tag]; break; }
  }
};

codeAnalysisSchema.methods.saveCodeSnapshot = function (code, language, label) {
  this.codeHistory.push({ code, language, label, savedAt: new Date() });
  return this.save();
};

export default mongoose.model('CodeAnalysis', codeAnalysisSchema);
