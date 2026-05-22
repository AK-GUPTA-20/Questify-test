import OpenAI from 'openai';

const openai = process.env.OPENAI_API_KEY ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null;

// ─── Phase Prompt Templates ───────────────────────────────────────────────────
const PHASE_PROMPTS = {
  codequest: {
    phase1_understand: (ctx) => `You are a patient senior software engineer guiding a student. Analyze this coding problem in plain English.
Problem: ${ctx.problemStatement}
Language: ${ctx.language}
Difficulty: ${ctx.difficulty}

Provide:
1. Plain-English breakdown of what the problem asks
2. What inputs are given (data types, sizes)
3. What the expected output should be
4. At least 3 edge cases to consider
5. Key constraints highlighted

Format with clear headers. Be thorough but conversational. Do NOT provide any code or solution hints yet.`,

    phase2_io: (ctx) => `Continue guiding the student on this problem.
Problem: ${ctx.problemStatement}
Identify:
1. Exact data types for input and output
2. Input size estimation (small/medium/large dataset?)
3. Pattern recognition — does this look like: Array manipulation? Sliding window? Two pointers? Graph traversal? Dynamic programming? Backtracking? Greedy?
4. Which algorithmic category does this belong to?
5. Similar problems the student might have seen before

Do NOT provide pseudocode or solution yet.`,

    phase3_brute: (ctx) => `Guide the student through the brute-force approach.
Problem: ${ctx.problemStatement}

Provide:
1. A naive solution in PSEUDOCODE only (not actual ${ctx.language} code)
2. Walk through WHY this naive approach works step by step
3. Time complexity of the brute force: O(?)
4. Space complexity of the brute force: O(?)
5. End with: "Don't code this yet — understand the approach first."

Use pseudocode, not actual code.`,

    phase4_optimize: (ctx) => `Guide the student to optimize their approach.
Problem: ${ctx.problemStatement}
Brute force identified. Now provide:
1. 2-3 optimization strategies (describe each briefly)
2. Walk through the BEST optimal approach with clear explanation
3. Hint at the key data structure or algorithm (but don't write code)
4. State the optimal time complexity: O(?)
5. State the optimal space complexity: O(?)

Still no actual code. Build their intuition.`,

    phase5_dryrun: (ctx) => `Do a step-by-step dry run of the algorithm.
Problem: ${ctx.problemStatement}
Test case input: ${ctx.testCase || 'use a simple example'}
Language: ${ctx.language}

Trace through the optimal algorithm step by step:
1. Show a table or list tracking: index, current values, pointers, running totals, etc.
2. At each step, explain WHAT is happening and WHY
3. Show how the algorithm reaches the correct output
4. Point out any tricky moments in the trace

Be visual and detailed. Use markdown tables if helpful.`,

    phase6_solution: (ctx) => `Now provide the complete, clean solution.
Problem: ${ctx.problemStatement}
Language: ${ctx.language}

Provide:
1. Complete working solution in ${ctx.language} with inline comments on EVERY key line
2. Time complexity analysis with explanation
3. Space complexity analysis with explanation
4. 1-2 alternative approaches (briefly)
5. Common mistakes to avoid in this problem type

The code should be production-quality, clean, and idiomatic ${ctx.language}.`,

    hint: (ctx) => `Provide a single helpful hint for this coding problem without giving away the solution.
Problem: ${ctx.problemStatement}
Current phase: ${ctx.currentPhase}
Hint should nudge the student in the right direction without solving it for them. Keep it to 2-3 sentences.`,
  },

  tripflow: {
    plan: (ctx) => `You are an expert travel planner. Create a comprehensive travel plan.
From: ${ctx.source}
To: ${ctx.destination}
Budget: ${ctx.budgetType} (cheap/medium/comfort)
Travel Mode: ${ctx.travelMode}
Travelers: ${ctx.travelers}
Departure: ${ctx.departureDate || 'flexible'}
Preferences: ${ctx.preferences?.join(', ') || 'none'}

Provide a detailed JSON response with this exact structure:
{
  "routeName": "descriptive name",
  "totalDistance": "X km",
  "estimatedDuration": "X hours",
  "estimatedCostRange": "₹X - ₹Y",
  "overallComfortScore": 7,
  "bestTimeToLeave": "advice",
  "cheapestRoute": { "steps": ["step1", "step2"], "cost": "₹X", "duration": "X hours", "comfortScore": 5, "pros": ["p1"], "cons": ["c1"] },
  "recommendedRoute": { "steps": [], "cost": "", "duration": "", "comfortScore": 8, "pros": [], "cons": [] },
  "fastestRoute": { "steps": [], "cost": "", "duration": "", "comfortScore": 6, "pros": [], "cons": [] },
  "budgetBreakdown": { "transport": "₹X", "food": "₹X", "accommodation": "₹X", "misc": "₹X", "total": "₹X" },
  "stops": [{ "name": "place", "type": "food", "description": "why stop here" }],
  "tips": ["tip1", "tip2", "tip3"],
  "weatherAdvisory": "weather advice for travel date",
  "packingList": ["item1", "item2"],
  "visaInfo": "visa information or ID requirements",
  "accommodation": [{ "name": "hotel", "type": "hotel/hostel/resort", "pricePerNight": "₹X", "tier": "budget/mid/luxury" }],
  "emergencyContacts": [{ "type": "Police/Hospital/Support", "number": "112", "area": "Local" }],
  "localPhrases": [{ "phrase": "Hello", "translation": "Namaste", "phonetic": "nuh-muh-stay" }]
}

Return ONLY the JSON, no markdown wrapping.`,
  },

  learnsprint: {
    roadmap: (ctx) => `You are a curriculum director. Create a structured learning roadmap.
Topic: ${ctx.topic}
Level: ${ctx.level}
Available Time: ${ctx.availableTime}
Learning Goal: ${ctx.learningGoal || 'general understanding'}
Preferred Style: ${ctx.learningStyle?.join(', ') || 'mixed'}

Number of phases based on time:
- 15min: 2 phases
- 1hour: 3 phases
- 1day: 5 phases
- 1week: 7 phases

Return JSON:
{
  "roadmap": [
    {
      "phaseNumber": 1,
      "title": "Phase 1: Core Concepts",
      "estimatedTime": "20 min",
      "concepts": ["concept1", "concept2"],
      "keyTerms": ["term1", "term2"],
      "resources": ["resource description 1"]
    }
  ],
  "notesSummary": "3-5 paragraph summary of the entire topic",
  "relatedTopics": ["topic1", "topic2", "topic3"],
  "flashcards": [
    {
      "front": "term or question",
      "back": "explanation or answer",
      "phase": 1
    }
  ]
}

Return ONLY valid JSON.`,

    quiz: (ctx) => `Generate a quiz for this learning topic.
Topic: ${ctx.topic}
Level: ${ctx.level}
Time Available: ${ctx.availableTime}

Generate ${ctx.availableTime === '15min' ? 5 : ctx.availableTime === '1hour' ? 7 : 10} multiple-choice questions.

Return JSON:
{
  "quiz": [
    {
      "question": "question text?",
      "options": ["A. option", "B. option", "C. option", "D. option"],
      "correct": 0,
      "explanation": "why this answer is correct"
    }
  ]
}

Return ONLY valid JSON. correct is 0-indexed (0=A, 1=B, 2=C, 3=D).`,
  },

  taskpilot: {
    plan: (ctx) => `You are a productivity expert. Convert this goal into a concrete action plan.
Goal: ${ctx.goal}
Urgency: ${ctx.urgency}
Context: ${ctx.context || 'general'}
Resources Available: ${ctx.resources?.join(', ') || 'standard'}

Return JSON:
{
  "title": "clean goal title",
  "category": "tech",
  "difficulty": "moderate",
  "totalEstimatedTime": "X hours",
  "toolsNeeded": ["tool1", "tool2"],
  "warnings": ["Watch out for: warning1", "Watch out for: warning2"],
  "tips": ["tip1", "tip2"],
  "steps": [
    {
      "id": 1,
      "title": "Step title",
      "description": "Detailed what-to-do description (2-3 sentences)",
      "estimatedTime": "15 min",
      "tools": ["tool1"],
      "resources": [{ "label": "Resource Name", "url": "https://..." }],
      "tip": "Pro tip for this step"
    }
  ]
}

Category must be one of: tech, study, work, life, creative, health
difficulty: easy, moderate, or challenging
Generate 5-10 steps depending on complexity. Return ONLY valid JSON.`,

    breakdown: (ctx) => `Break down this task step into 3-5 smaller sub-steps.
Step: ${ctx.stepTitle}
Context: ${ctx.goal}

Return JSON:
{
  "subSteps": [
    { "title": "sub-step title", "description": "what to do" }
  ]
}

Return ONLY valid JSON.`,

    explain: (ctx) => `Explain this task step in simple, beginner-friendly terms.
Step: ${ctx.stepTitle}
Full Description: ${ctx.stepDescription}
Overall Goal: ${ctx.goal}

Explain in plain language:
1. What exactly needs to be done (ELI5 version)
2. Why this step matters
3. A concrete example or analogy
4. Common mistake to avoid

Keep it conversational and encouraging. Max 200 words.`,
  },
};

// ─── Mock responses for demo mode ────────────────────────────────────────────
const MOCK_RESPONSES = {
  codequest: {
    phase1_understand: `## 🔍 Understanding the Problem\n\n**Demo Mode** — Connect your OpenAI API key for real AI analysis.\n\n### What's Given\nYou have an array of integers and need to find a specific result.\n\n### Expected Output\nA single value (number or array) based on the problem constraints.\n\n### Edge Cases to Consider\n1. Empty array input\n2. Array with single element\n3. All negative numbers\n4. Duplicate values\n\n### Key Constraints\n- Input size can vary from 1 to 10⁵\n- Values may be negative, zero, or positive\n\nThis is a classic array manipulation problem. Let's identify the patterns next!`,
    phase2_io: `## 📊 Input/Output Pattern Analysis\n\n**Demo Mode** — Connect OpenAI for real analysis.\n\n### Data Types\n- **Input**: Integer array (int[])\n- **Output**: Integer or array\n\n### Pattern Recognition\n🎯 This looks like a **sliding window** or **two pointer** problem based on the constraints.\n\n### Algorithmic Category\n- Array manipulation\n- Prefix sums (possibly)\n- Linear scan with state tracking`,
    phase3_brute: `## 🐌 Brute Force Approach\n\n**Demo Mode** — Connect OpenAI for real analysis.\n\n\`\`\`\nFOR each possible starting position i:\n  FOR each possible ending position j:\n    compute result for subarray[i..j]\n    update best_result if better\nRETURN best_result\n\`\`\`\n\n⏱ **Time Complexity**: O(n²)\n💾 **Space Complexity**: O(1)\n\n> Don't code this yet — understand the approach first.`,
    phase4_optimize: `## ⚡ Optimization Strategies\n\n**Demo Mode** — Connect OpenAI for real analysis.\n\n### Strategy 1: Kadane's Algorithm\nUse a running maximum, resetting when the running sum drops below starting fresh.\n\n### Strategy 2: Prefix Sums\nPrecompute cumulative sums for O(1) range queries.\n\n### Optimal Approach\nKadane's algorithm achieves **O(n)** time — iterate once, track local and global max.\n\n⏱ **Optimal Time**: O(n)\n💾 **Optimal Space**: O(1)`,
    phase5_dryrun: `## 🏃 Dry Run Trace\n\n**Demo Mode** — Connect OpenAI for real analysis.\n\n| Step | Index | Current | Local Max | Global Max |\n|------|-------|---------|-----------|------------|\n| 1    | 0     | -2      | -2        | -2         |\n| 2    | 1     | 1       | 1         | 1          |\n| 3    | 2     | -3      | -2        | 1          |\n| 4    | 3     | 4       | 4         | 4          |\n| 5    | 4     | -1      | 3         | 4          |\n\n✅ **Final Answer**: 4`,
    phase6_solution: `## ✅ Final Solution\n\n**Demo Mode** — Connect OpenAI for real solution in your language.\n\n\`\`\`javascript\n// Kadane's Algorithm — Maximum Subarray Sum\nfunction maxSubArray(nums) {\n  // Track the best sum ending at current position\n  let localMax = nums[0];\n  // Track the overall best sum found\n  let globalMax = nums[0];\n  \n  for (let i = 1; i < nums.length; i++) {\n    // Either extend previous subarray or start fresh\n    localMax = Math.max(nums[i], localMax + nums[i]);\n    // Update global best\n    globalMax = Math.max(globalMax, localMax);\n  }\n  \n  return globalMax;\n}\n\`\`\`\n\n⏱ **Time**: O(n) | 💾 **Space**: O(1)`,
  },
  tripflow: `{"routeName":"Scenic Highway Route (Demo)","totalDistance":"550 km","estimatedDuration":"10-12 hours","estimatedCostRange":"₹3,000 - ₹5,000","overallComfortScore":7,"bestTimeToLeave":"Early morning 5-6 AM to avoid traffic","cheapestRoute":{"steps":["Take state transport bus from source","Change at major junction","Local bus to destination"],"cost":"₹800","duration":"14 hours","comfortScore":4,"pros":["Very budget friendly","Frequent departures"],"cons":["Uncomfortable","Multiple changes"]},"recommendedRoute":{"steps":["Drive on NH-44","Take scenic mountain bypass","Arrive destination"],"cost":"₹2,500","duration":"10 hours","comfortScore":8,"pros":["Comfortable","Scenic views","Flexible stops"],"cons":["Fuel costs","Requires own vehicle"]},"fastestRoute":{"steps":["Take express highway","Minimal stops","Direct route"],"cost":"₹4,000","duration":"8 hours","comfortScore":7,"pros":["Fastest option","Comfortable"],"cons":["Higher cost","Less scenic"]},"budgetBreakdown":{"transport":"₹2,500","food":"₹600","accommodation":"₹1,500","misc":"₹400","total":"₹5,000"},"stops":[{"name":"Dhaba on Highway","type":"food","description":"Famous roadside restaurant, great local cuisine"},{"name":"Mountain Viewpoint","type":"scenic","description":"Breathtaking valley views, great photo spot"}],"tips":["Start early to avoid afternoon traffic","Carry cash as some areas are card-unfriendly","Book accommodation in advance during peak season"],"weatherAdvisory":"Check weather forecast 24 hours before travel. Mountain roads may be affected by rain.","packingList":["Warm jacket","Comfortable driving shoes","Offline maps downloaded","First aid kit"],"visaInfo":"No visa required for domestic travel. Carry valid national ID cards (Aadhaar/License) for checkpoints.","accommodation":[{"name":"Highway Budget Inn","type":"hotel","pricePerNight":"₹800","tier":"budget"},{"name":"Comfort Stay","type":"hotel","pricePerNight":"₹2,000","tier":"mid"},{"name":"Mountain Resort","type":"resort","pricePerNight":"₹5,000","tier":"luxury"}],"emergencyContacts":[{"type":"National Emergency","number":"112","area":"All India"},{"type":"Highway Patrol","number":"1033","area":"NH-44"}],"localPhrases":[{"phrase":"Thank you","translation":"Dhanyavaad","phonetic":"Dhun-yuh-vaad"},{"phrase":"How much is this?","translation":"Yeh kitne ka hai?","phonetic":"Yay kit-nay ka hai?"}]}`,
  taskpilot: `{"title":"Deploy MERN App to the Internet","category":"tech","difficulty":"moderate","totalEstimatedTime":"4-6 hours","toolsNeeded":["Laptop","GitHub Account","Vercel Account","Render Account","MongoDB Atlas"],"warnings":["Watch out for: CORS errors when connecting frontend to backend","Watch out for: Environment variables not set in production"],"tips":["Test locally before deploying","Use environment variables for all secrets"],"steps":[{"id":1,"title":"Prepare your codebase for production","description":"Review your code, remove console.logs, ensure all environment variables use .env files. Add a .gitignore file.","estimatedTime":"30 min","tools":["VS Code","Git"],"resources":[{"label":"Node.js Best Practices","url":"https://github.com/goldbergyoni/nodebestpractices"}],"tip":"Never commit your .env file to GitHub"},{"id":2,"title":"Push code to GitHub","description":"Initialize a Git repository if not done, create a new repo on GitHub, and push your code.","estimatedTime":"15 min","tools":["Git","GitHub"],"resources":[{"label":"GitHub Docs","url":"https://docs.github.com"}],"tip":"Use a descriptive commit message like 'initial production build'"},{"id":3,"title":"Set up MongoDB Atlas","description":"Create a free M0 cluster on MongoDB Atlas, whitelist all IPs (0.0.0.0/0), and copy your connection string.","estimatedTime":"20 min","tools":["MongoDB Atlas"],"resources":[{"label":"MongoDB Atlas Quickstart","url":"https://www.mongodb.com/docs/atlas/getting-started"}],"tip":"Name your cluster after your project"},{"id":4,"title":"Deploy backend to Render","description":"Create a new Web Service on Render.com, connect your GitHub repo, set environment variables, and deploy.","estimatedTime":"30 min","tools":["Render.com"],"resources":[{"label":"Render Node.js Deploy","url":"https://render.com/docs/node-express-app"}],"tip":"Set NODE_ENV=production in Render environment variables"},{"id":5,"title":"Deploy frontend to Vercel","description":"Import your GitHub repo to Vercel, set VITE_API_URL to your Render backend URL, and deploy.","estimatedTime":"20 min","tools":["Vercel"],"resources":[{"label":"Vercel Deployment Guide","url":"https://vercel.com/docs"}],"tip":"Update CORS in your backend to allow your Vercel domain"}]}`,
};

// ─── Mock streaming helper ────────────────────────────────────────────────────
async function mockStream(text, socketId, io, phase) {
  const words = text.split(' ');
  for (const word of words) {
    io.to(socketId).emit('token', { text: word + ' ' });
    await new Promise(r => setTimeout(r, 30));
  }
  io.to(socketId).emit('phase_complete', { phase });
}

// ─── Main stream function ─────────────────────────────────────────────────────
async function streamToSocket({ prompt, systemPrompt, socketId, io, phase, model = 'gpt-4o-mini' }) {
  if (!openai) {
    await mockStream(prompt, socketId, io, phase);
    return;
  }

  const stream = await openai.chat.completions.create({
    model,
    messages: [
      { role: 'system', content: systemPrompt || 'You are a helpful AI assistant.' },
      { role: 'user', content: prompt },
    ],
    stream: true,
    max_tokens: 2000,
  });

  for await (const chunk of stream) {
    const token = chunk.choices[0]?.delta?.content || '';
    if (token) io.to(socketId).emit('token', { text: token });
  }

  io.to(socketId).emit('phase_complete', { phase });
}

// ─── Main orchestrate function ────────────────────────────────────────────────
export async function orchestrate({ mode, phase, context, userInput, socketId, io }) {
  const isDemoMode = !process.env.OPENAI_API_KEY;

  if (isDemoMode) {
    io.to(socketId).emit('demo_mode', {
      message: 'Running in demo mode — Connect OpenAI API for real AI responses.',
    });
  }

  try {
    if (mode === 'codequest') {
      const phaseKey = `phase${phase + 1}_${['understand', 'io', 'brute', 'optimize', 'dryrun', 'solution'][phase]}`;
      const promptFn = PHASE_PROMPTS.codequest[phaseKey] || PHASE_PROMPTS.codequest.phase1_understand;
      const promptText = promptFn(context);

      if (isDemoMode) {
        const mockText = MOCK_RESPONSES.codequest[phaseKey] || MOCK_RESPONSES.codequest.phase1_understand;
        await mockStream(mockText, socketId, io, phase);
      } else {
        await streamToSocket({
          prompt: promptText,
          socketId,
          io,
          phase,
          model: 'gpt-4o',
        });
      }
    } else if (mode === 'codequest_hint') {
      const promptText = PHASE_PROMPTS.codequest.hint(context);
      if (isDemoMode) {
        await mockStream('💡 **Hint (Demo)**: Think about what data structure would let you access elements in O(1) time...', socketId, io, 'hint');
      } else {
        await streamToSocket({ prompt: promptText, socketId, io, phase: 'hint', model: 'gpt-4o-mini' });
      }
    } else if (mode === 'tripflow') {
      const promptText = PHASE_PROMPTS.tripflow.plan(context);
      if (isDemoMode) {
        await mockStream(MOCK_RESPONSES.tripflow, socketId, io, 'plan');
      } else {
        await streamToSocket({ prompt: promptText, socketId, io, phase: 'plan', model: 'gpt-4o-mini' });
      }
    } else if (mode === 'learnsprint_roadmap') {
      const promptText = PHASE_PROMPTS.learnsprint.roadmap(context);
      if (isDemoMode) {
        const mockRoadmap = JSON.stringify({
          roadmap: [
            { phaseNumber: 1, title: 'Phase 1: Foundations', estimatedTime: '20 min', concepts: ['Core concept A', 'Core concept B', 'Core concept C'], keyTerms: ['Term1', 'Term2'], resources: ['Official documentation'] },
            { phaseNumber: 2, title: 'Phase 2: Application', estimatedTime: '25 min', concepts: ['Practical use case A', 'Building your first example', 'Common patterns'], keyTerms: ['Pattern', 'Implementation'], resources: ['Tutorial series', 'Practice exercises'] },
            { phaseNumber: 3, title: 'Phase 3: Mastery', estimatedTime: '15 min', concepts: ['Advanced techniques', 'Optimization tips', 'Real-world examples'], keyTerms: ['Best practices', 'Advanced'], resources: ['Community resources'] },
          ],
          notesSummary: `This is a demo learning plan for "${context.topic}". Connect your OpenAI API key for a personalized, detailed curriculum tailored to your level and goals. The AI will generate phase-by-phase learning with concept explanations, key terms, and curated resources.`,
          relatedTopics: ['Advanced ' + context.topic, context.topic + ' best practices', context.topic + ' projects'],
          flashcards: [
            { front: `What is ${context.topic}?`, back: `A modular system built for optimization and efficient handling of processes.`, phase: 1 },
            { front: `Key advantage of ${context.topic}`, back: `It scales predictably and aligns structure with core functional rules.`, phase: 1 },
            { front: `Common mistake with ${context.topic}`, back: `Over-engineering the baseline layout instead of staying modular.`, phase: 2 }
          ]
        });
        await mockStream(mockRoadmap, socketId, io, 'roadmap');
      } else {
        await streamToSocket({ prompt: promptText, socketId, io, phase: 'roadmap', model: 'gpt-4o-mini' });
      }
    } else if (mode === 'learnsprint_quiz') {
      const promptText = PHASE_PROMPTS.learnsprint.quiz(context);
      if (isDemoMode) {
        const mockQuiz = JSON.stringify({ quiz: [{ question: `Which of the following best describes ${context.topic}?`, options: ['A. A programming language', 'B. A framework or tool', 'C. A concept or methodology', 'D. A database'], correct: 2, explanation: 'This is a demo explanation. Connect OpenAI for real quiz questions.' }, { question: 'What is the primary advantage of this approach?', options: ['A. Speed', 'B. Simplicity', 'C. Both speed and simplicity', 'D. Neither'], correct: 2, explanation: 'Demo mode explanation.' }] });
        await mockStream(mockQuiz, socketId, io, 'quiz');
      } else {
        await streamToSocket({ prompt: promptText, socketId, io, phase: 'quiz', model: 'gpt-4o-mini' });
      }
    } else if (mode === 'taskpilot') {
      const promptText = PHASE_PROMPTS.taskpilot.plan(context);
      if (isDemoMode) {
        await mockStream(MOCK_RESPONSES.taskpilot, socketId, io, 'plan');
      } else {
        await streamToSocket({ prompt: promptText, socketId, io, phase: 'plan', model: 'gpt-4o-mini' });
      }
    } else if (mode === 'taskpilot_breakdown') {
      const promptText = PHASE_PROMPTS.taskpilot.breakdown(context);
      if (isDemoMode) {
        const mockBreakdown = JSON.stringify({ subSteps: [{ title: 'Research the topic', description: 'Spend 5 minutes understanding what needs to be done' }, { title: 'Set up environment', description: 'Prepare all necessary tools and accounts' }, { title: 'Execute the task', description: 'Follow the main steps carefully' }] });
        await mockStream(mockBreakdown, socketId, io, 'breakdown');
      } else {
        await streamToSocket({ prompt: promptText, socketId, io, phase: 'breakdown', model: 'gpt-4o-mini' });
      }
    } else if (mode === 'taskpilot_explain') {
      const promptText = PHASE_PROMPTS.taskpilot.explain(context);
      if (isDemoMode) {
        await mockStream(`**Simple Explanation (Demo Mode)**\n\nThis step asks you to "${context.stepTitle}". Think of it like this: you're building with LEGO — you need to place each piece in the right order.\n\nConnect your OpenAI API key for a personalized, detailed explanation tailored to your specific situation.`, socketId, io, 'explain');
      } else {
        await streamToSocket({ prompt: promptText, socketId, io, phase: 'explain', model: 'gpt-4o-mini' });
      }
    }
  } catch (err) {
    console.error('[Orchestrator] Error:', err.message);
    io.to(socketId).emit('error', { message: `AI processing error: ${err.message}` });
  }
}
