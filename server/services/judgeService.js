import axios from 'axios';
import vm from 'vm';

const LANGUAGE_IDS = {
  javascript: 63,
  python: 71,
  cpp: 54,
  java: 62,
  go: 60,
  rust: 73,
  c: 50,
};

export async function executeCode({ code, language, testCases }) {
  const langKey = language.toLowerCase().replace(/[^a-z]/g, '');
  const hasJudge0 = !!process.env.JUDGE0_API_KEY;

  if (!hasJudge0) {
    // JS sandbox fallback via vm module
    if (langKey === 'javascript' || langKey === 'js') {
      return runJavaScriptSandbox(code, testCases);
    }
    return testCases.map((tc, i) => ({
      testCase: i + 1,
      input: tc.input,
      expected: tc.expectedOutput,
      output: '[Mock] Code execution unavailable. Judge0 API key not configured.',
      passed: null,
      status: 'mock',
      time: null,
      memory: null,
    }));
  }

  const languageId = LANGUAGE_IDS[langKey] || 63;
  const results = [];

  for (let i = 0; i < testCases.length; i++) {
    const tc = testCases[i];
    try {
      // Submit
      const submitRes = await axios.post(
        `${process.env.JUDGE0_BASE_URL}/submissions`,
        {
          source_code: btoa(code),
          language_id: languageId,
          stdin: btoa(tc.input || ''),
          expected_output: tc.expectedOutput ? btoa(tc.expectedOutput) : undefined,
          base64_encoded: true,
        },
        {
          headers: {
            'X-RapidAPI-Key': process.env.JUDGE0_API_KEY,
            'X-RapidAPI-Host': 'judge0-ce.p.rapidapi.com',
          },
        }
      );
      const token = submitRes.data.token;

      // Poll for result
      let result;
      for (let attempt = 0; attempt < 10; attempt++) {
        await new Promise(r => setTimeout(r, 1000));
        const pollRes = await axios.get(
          `${process.env.JUDGE0_BASE_URL}/submissions/${token}?base64_encoded=true`,
          {
            headers: {
              'X-RapidAPI-Key': process.env.JUDGE0_API_KEY,
              'X-RapidAPI-Host': 'judge0-ce.p.rapidapi.com',
            },
          }
        );
        result = pollRes.data;
        if (result.status?.id > 2) break; // Not queued/processing
      }

      const output = result.stdout ? atob(result.stdout).trim() : result.stderr ? atob(result.stderr).trim() : '';
      const expected = tc.expectedOutput?.trim() || '';
      const passed = expected ? output === expected : null;

      results.push({
        testCase: i + 1,
        input: tc.input,
        expected: tc.expectedOutput,
        output,
        passed,
        status: result.status?.description || 'Unknown',
        time: result.time ? `${result.time}s` : null,
        memory: result.memory ? `${result.memory} KB` : null,
      });
    } catch (err) {
      results.push({
        testCase: i + 1,
        input: tc.input,
        expected: tc.expectedOutput,
        output: `Error: ${err.message}`,
        passed: false,
        status: 'error',
        time: null,
        memory: null,
      });
    }
  }

  return results;
}

function runJavaScriptSandbox(code, testCases) {
  return testCases.map((tc, i) => {
    try {
      const outputs = [];
      const sandbox = {
        console: { log: (...args) => outputs.push(args.join(' ')) },
        Math, JSON, Array, Object, String, Number, parseInt, parseFloat,
        input: tc.input,
      };
      const script = new vm.Script(code);
      const ctx = vm.createContext(sandbox);
      script.runInContext(ctx, { timeout: 5000 });
      const output = outputs.join('\n').trim();
      const expected = tc.expectedOutput?.trim() || '';
      const passed = expected ? output === expected : null;
      return { testCase: i + 1, input: tc.input, expected: tc.expectedOutput, output, passed, status: 'Accepted', time: '<1ms', memory: 'N/A' };
    } catch (err) {
      return { testCase: i + 1, input: tc.input, expected: tc.expectedOutput, output: `Runtime Error: ${err.message}`, passed: false, status: 'Runtime Error', time: null, memory: null };
    }
  });
}
