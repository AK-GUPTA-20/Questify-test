import Session from '../models/Session.js';
import CodeAnalysis from '../models/CodeAnalysis.js';
import User from '../models/User.js';
import { executeCode } from '../services/judgeService.js';
import { createError } from '../middleware/errorHandler.js';

export const startSession = async (req, res, next) => {
  try {
    const { problemTitle, problemStatement, problemLink, language, difficulty, testCases } = req.body;
    const session = await Session.create({
      userId: req.user._id,
      mode: 'codequest',
      title: problemTitle || 'Untitled Problem',
      input: { problemTitle, problemStatement, problemLink, language, difficulty },
    });
    const analysis = await CodeAnalysis.create({
      sessionId: session._id,
      userId: req.user._id,
      problemTitle: problemTitle || '',
      problemStatement: problemStatement || '',
      problemLink: problemLink || '',
      language: language || 'javascript',
      difficulty: difficulty || 'medium',
      testCases: testCases || [],
      currentPhase: 0,
    });
    const user = await User.findById(req.user._id);
    if (user) {
      await user.logActivity('codequest');
      await user.addXP(25);
    }
    res.status(201).json({ success: true, sessionId: session._id, analysisId: analysis._id });
  } catch (err) { next(err); }
};

export const nextPhase = async (req, res, next) => {
  try {
    const { sessionId, phase, content } = req.body;
    const analysis = await CodeAnalysis.findOne({ sessionId, userId: req.user._id });
    if (!analysis) return next(createError('Session not found.', 404));
    analysis.phases.push({ phase: `phase_${phase}`, content, timestamp: new Date() });
    analysis.currentPhase = phase + 1;
    if (phase === 5) {
      analysis.finalSolution = content;
      await Session.findByIdAndUpdate(sessionId, { isCompleted: true, output: { finalSolution: content } });
      const user = await User.findById(req.user._id);
      if (user) {
        user.stats.problemsSolved = (user.stats.problemsSolved || 0) + 1;
        await user.addXP(100);
      }
    }
    await analysis.save();
    res.json({ success: true, currentPhase: analysis.currentPhase });
  } catch (err) { next(err); }
};

export const executeUserCode = async (req, res, next) => {
  try {
    const { code, language, testCases, sessionId } = req.body;
    const results = await executeCode({ code, language, testCases });

    if (sessionId) {
      const analysis = await CodeAnalysis.findOne({ sessionId, userId: req.user._id });
      if (analysis) {
        analysis.codeHistory.push({
          code,
          language,
          label: `Run #${analysis.codeHistory.length + 1}`,
          savedAt: new Date()
        });
        analysis.executionResults = results.map(r => ({
          input: r.input,
          output: r.output,
          expected: r.expected,
          passed: r.passed,
          time: r.time,
          memory: r.memory,
          statusCode: r.statusCode,
          statusDescription: r.statusDescription,
          isMock: r.isMock,
        }));
        await analysis.save();
      }
    }

    res.json({ success: true, results });
  } catch (err) { next(err); }
};

export const getSession = async (req, res, next) => {
  try {
    const session = await Session.findOne({ _id: req.params.id, userId: req.user._id });
    const analysis = await CodeAnalysis.findOne({ sessionId: req.params.id });
    if (!session) return next(createError('Session not found.', 404));
    res.json({ success: true, session, analysis });
  } catch (err) { next(err); }
};
