import { useState, useEffect, useRef } from 'react';
// import { useForm } from 'react-hook-form';
import Editor from '@monaco-editor/react';
import { useParams } from 'react-router';
import axiosClient from "../utils/axiosClient";
import SubmissionHistory from '../components/SubmissionHistory';
import Chatbot from '../components/Chatbot';
import Editorial from '../components/Editorial';
import Navbar from '../components/Navbar';
import { difficultyClass, capitalize } from '../utils/ui';
import { FileText, Video, BookOpen, History, Sparkles, Code2, Play, CloudUpload, CheckCircle2, XCircle, Terminal, ListChecks } from 'lucide-react';


const ProblemPage = () => {
  const [problem, setProblem] = useState(null);
  const [selectedLanguage, setSelectedLanguage] = useState('javascript');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [runResult, setRunResult] = useState(null);
  const [submitResult, setSubmitResult] = useState(null);
  const [activeLeftTab, setActiveLeftTab] = useState('description');
  const [activeRightTab, setActiveRightTab] = useState('code');
  const editorRef = useRef(null);
  let {problemId}  = useParams();

  // Solutions stay hidden until the user confirms, once per problem per visit
  const [revealedProblemId, setRevealedProblemId] = useState(null);
  const solutionDialogRef = useRef(null);

  const openLeftTab = (key) => {
    const needsConfirm =
      key === 'solutions' &&
      revealedProblemId !== problemId &&
      problem?.referenceSolution?.length > 0;

    if (needsConfirm) solutionDialogRef.current?.showModal();
    else setActiveLeftTab(key);
  };

  const revealSolutions = () => {
    setRevealedProblemId(problemId);
    setActiveLeftTab('solutions');
    solutionDialogRef.current?.close();
  };



  // Fetch problem data
  useEffect(() => {
    const fetchProblem = async () => {
        setLoading(true);

        try {
            const response = await axiosClient.get(
                `/problem/problemById/${problemId}`
            );


setProblem(response.data);
        } catch (error) {
            console.error('Error fetching problem:', error);
        } finally {
            setLoading(false);
        }
    };

    fetchProblem();
}, [problemId]);
  // Update code when language changes
useEffect(() => {
    if (!problem?.starterCode?.length) return;

    const initialCode =
        problem.starterCode.find(
            sc => sc.language === selectedLanguage
        )?.initialCode || '';

    setCode(initialCode);
}, [problem, selectedLanguage]);



  const handleEditorChange = (value) => {
    setCode(value || '');
  };

  const handleEditorDidMount = (editor) => {
    editorRef.current = editor;
  };

  const handleLanguageChange = (language) => {
    setSelectedLanguage(language);
  };

  const handleRun = async () => {
    setLoading(true);
    setRunResult(null);
    setActiveRightTab('testcase');
    
    try {
      const response = await axiosClient.post(`/submission/run/${problemId}`, {
        code,
        language: selectedLanguage
      });

      setRunResult(response.data);
      setLoading(false);
      setActiveRightTab('testcase');
      
    } catch (error) {
      console.error('Error running code:', error);
      setRunResult({
        success: false,
        error: error.response?.data?.error || (typeof error.response?.data === 'string' ? error.response.data : 'Internal server error'),
        testCases: []
      });
      setLoading(false);
      setActiveRightTab('testcase');
    }
  };

  const handleSubmitCode = async () => {
    setLoading(true);
    setSubmitResult(null);
    setActiveRightTab('result');
    
    try {
        const response = await axiosClient.post(`/submission/submit/${problemId}`, {
        code:code,
        language: selectedLanguage
      });

       setSubmitResult(response.data);
       setLoading(false);
       setActiveRightTab('result');
      
    } catch (error) {
      console.error('Error submitting code:', error);
      setSubmitResult({
        failed: true,
        message: error.response?.data?.error || (typeof error.response?.data === 'string' ? error.response.data : 'Submission failed. Please try again.'),
      });
      setLoading(false);
      setActiveRightTab('result');
    }
  };

  const getLanguageForMonaco = (lang) => {
    switch (lang) {
      case 'javascript': return 'javascript';
      case 'java': return 'java';
      case 'cpp': return 'cpp';
      default: return 'javascript';
    }
  };

  const LANGS = [
    ['javascript', 'JavaScript'],
    ['java', 'Java'],
    ['cpp', 'C++'],
  ];

  // Judge0 status ids: 3 accepted, 4 wrong answer, 5 time limit, 6 compile error, 7+ runtime error
  const verdictFor = (statusId) => {
    if (statusId === 3) return 'Accepted';
    if (statusId === 4) return 'Wrong Answer';
    if (statusId === 5) return 'Time Limit Exceeded';
    if (statusId === 6) return 'Compilation Error';
    if (statusId >= 7) return 'Runtime Error';
    return 'Pending';
  };

  const runVerdict = () => {
    if (!runResult) return null;
    if (runResult.error && !runResult.testCases?.length) return { title: 'Error', ok: false, detail: runResult.error };
    const failing = runResult.testCases.find((tc) => tc.status_id !== 3);
    if (!failing) return { title: 'Accepted', ok: true };
    return {
      title: verdictFor(failing.status_id),
      ok: false,
      detail: failing.compile_output || failing.stderr || null,
    };
  };

  const beforeEditorMount = (monaco) => {
    monaco.editor.defineTheme('codedojo', {
      base: 'vs-dark',
      inherit: true,
      rules: [],
      colors: {
        'editor.background': '#1b1c20',
        'editor.lineHighlightBackground': '#23252b',
        'editorLineNumber.foreground': '#4b4f58',
        'editorLineNumber.activeForeground': '#9aa0aa',
        'editorGutter.background': '#1b1c20',
      },
    });
  };

  const leftTabs = [
    ['description', 'Description', FileText],
    ['editorial', 'Editorial', Video],
    ['solutions', 'Solutions', BookOpen],
    ['submissions', 'Submissions', History],
    ['Chatbot', 'AI Assistant', Sparkles],
  ];

  if (loading && !problem) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-base-200">
        <span className="loading loading-spinner loading-md text-primary"></span>
      </div>
    );
  }

  const consoleTab = activeRightTab === 'result' ? 'result' : 'testcase';
  const verdict = runVerdict();

  return (
    <div className="h-screen flex flex-col bg-base-200">
      <Navbar wide>
        <div className="flex items-center gap-2">
          <button className="btn btn-sm btn-ghost gap-1.5" onClick={handleRun} disabled={loading}>
            {loading && consoleTab === 'testcase' ? <span className="loading loading-spinner loading-xs" /> : <Play size={15} />}
            Run
          </button>
          <button className="btn btn-sm btn-primary gap-1.5" onClick={handleSubmitCode} disabled={loading}>
            {loading && consoleTab === 'result' ? <span className="loading loading-spinner loading-xs" /> : <CloudUpload size={15} />}
            Submit
          </button>
        </div>
      </Navbar>

      <div className="flex-1 min-h-0 flex gap-2 p-2">
        {/* Left panel */}
        <section className="w-1/2 min-w-0 flex flex-col rounded-box border border-base-300 bg-base-100 overflow-hidden">
          <div className="flex items-center gap-1 px-2 h-11 border-b border-base-300 overflow-x-auto">
            {leftTabs.map(([key, label, icon]) => (
              <TabButton key={key} active={activeLeftTab === key} onClick={() => openLeftTab(key)} icon={icon}>
                {label}
              </TabButton>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-5">
            {problem && (
              <>
                {activeLeftTab === 'description' && (
                  <div>
                    <h1 className="text-xl font-semibold tracking-tight">{problem.title}</h1>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <span className={`rounded-full bg-base-300/60 px-2.5 py-0.5 text-xs font-medium ${difficultyClass(problem.difficulty)}`}>
                        {capitalize(problem.difficulty)}
                      </span>
                      {problem.tags.map((tag) => (
                        <span key={tag} className="rounded-full bg-base-300/60 px-2.5 py-0.5 text-xs text-base-content/70">
                          {tag}
                        </span>
                      ))}
                    </div>

                    <div className="mt-5 whitespace-pre-wrap text-sm leading-7 text-base-content/85">
                      {problem.description}
                    </div>

                    <div className="mt-6 space-y-5">
                      {problem.visibleTestCases.map((example, index) => (
                        <div key={index}>
                          <h3 className="text-sm font-semibold mb-2">Example {index + 1}</h3>
                          <div className="border-l-2 border-base-300 pl-4 space-y-1 font-mono text-[13px] leading-6">
                            <div><span className="text-base-content/50">Input: </span>{example.input}</div>
                            <div><span className="text-base-content/50">Output: </span>{example.output}</div>
                            {example.explanation && (
                              <div className="font-sans text-sm"><span className="text-base-content/50">Explanation: </span>{example.explanation}</div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeLeftTab === 'editorial' && (
                  <div>
                    <h2 className="text-base font-semibold mb-4">Video solution</h2>
                    <Editorial
                      secureUrl={problem.secureUrl}
                      thumbnailUrl={problem.thumbnailUrl}
                      duration={problem.duration}
                      videoSource={problem.videoSource}
                      youtubeId={problem.youtubeId}
                    />
                  </div>
                )}

                {activeLeftTab === 'solutions' && (revealedProblemId === problemId || !problem.referenceSolution?.length) && (
                  <div>
                    <h2 className="text-base font-semibold mb-4">Reference solutions</h2>
                    <div className="space-y-4">
                      {problem.referenceSolution?.length ? problem.referenceSolution.map((solution, index) => (
                        <div key={index} className="rounded-box border border-base-300 overflow-hidden">
                          <div className="flex items-center gap-2 bg-base-200 px-4 py-2 text-sm font-medium">
                            <Code2 size={15} className="text-base-content/50" />
                            {LANG_LABEL[solution?.language] || solution?.language}
                          </div>
                          <pre className="p-4 font-mono text-[13px] leading-6 overflow-x-auto">
                            <code>{solution?.completeCode}</code>
                          </pre>
                        </div>
                      )) : <p className="text-sm text-base-content/50">No reference solutions yet.</p>}
                    </div>
                  </div>
                )}

                {activeLeftTab === 'submissions' && (
                  <SubmissionHistory problemId={problemId} />
                )}

                {activeLeftTab === 'Chatbot' && (
                  <Chatbot problem={problem} />
                )}
              </>
            )}
          </div>
        </section>

        {/* Right panel */}
        <section className="w-1/2 min-w-0 flex flex-col gap-2">
          {/* Editor */}
          <div className="flex-1 min-h-0 flex flex-col rounded-box border border-base-300 bg-base-100 overflow-hidden">
            <div className="flex items-center justify-between px-3 h-11 border-b border-base-300">
              <div className="flex items-center gap-1.5 text-sm font-medium">
                <Code2 size={15} className="text-primary" />
                Code
              </div>
              <select
                className="select select-sm select-ghost w-auto"
                value={selectedLanguage}
                onChange={(e) => handleLanguageChange(e.target.value)}
                aria-label="Language"
              >
                {LANGS.map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </div>
            <div className="flex-1 min-h-0">
              <Editor
                height="100%"
                language={getLanguageForMonaco(selectedLanguage)}
                value={code}
                onChange={handleEditorChange}
                onMount={handleEditorDidMount}
                beforeMount={beforeEditorMount}
                theme="codedojo"
                options={{
                  fontSize: 14,
                  fontFamily: "'JetBrains Mono', Consolas, monospace",
                  fontLigatures: true,
                  minimap: { enabled: false },
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                  tabSize: 2,
                  insertSpaces: true,
                  wordWrap: 'on',
                  lineNumbers: 'on',
                  glyphMargin: false,
                  folding: true,
                  lineDecorationsWidth: 10,
                  lineNumbersMinChars: 3,
                  renderLineHighlight: 'line',
                  padding: { top: 12 },
                  selectOnLineNumbers: true,
                  roundedSelection: false,
                  readOnly: false,
                  cursorStyle: 'line',
                  mouseWheelZoom: true,
                }}
              />
            </div>
          </div>

          {/* Console */}
          <div className="h-[38%] min-h-48 flex flex-col rounded-box border border-base-300 bg-base-100 overflow-hidden">
            <div className="flex items-center gap-1 px-2 h-11 border-b border-base-300">
              <TabButton active={consoleTab === 'testcase'} onClick={() => setActiveRightTab('testcase')} icon={ListChecks}>
                Test results
              </TabButton>
              <TabButton active={consoleTab === 'result'} onClick={() => setActiveRightTab('result')} icon={Terminal}>
                Submission
              </TabButton>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {consoleTab === 'testcase' && (
                loading && !runResult ? (
                  <div className="h-full grid place-items-center text-sm text-base-content/50">
                    <span className="flex items-center gap-2"><span className="loading loading-spinner loading-sm" /> Running your code…</span>
                  </div>
                ) : verdict ? (
                  <div className="space-y-4">
                    <div className="flex items-baseline gap-3">
                      <h3 className={`text-lg font-semibold ${verdict.ok ? 'text-success' : 'text-error'}`}>{verdict.title}</h3>
                      {verdict.ok && (
                        <span className="text-xs text-base-content/50">Runtime {runResult.runtime} s · Memory {runResult.memory} KB</span>
                      )}
                    </div>
                    {verdict.detail && (
                      <pre className="rounded-md bg-error/10 text-error px-3 py-2 font-mono text-xs whitespace-pre-wrap">{verdict.detail}</pre>
                    )}
                    {runResult.testCases?.map((tc, i) => (
                      <div key={i} className="rounded-box border border-base-300 p-3 space-y-2">
                        <div className="flex items-center gap-1.5 text-sm font-medium">
                          {tc.status_id === 3
                            ? <CheckCircle2 size={15} className="text-success" />
                            : <XCircle size={15} className="text-error" />}
                          Case {i + 1}
                          {tc.status_id !== 3 && <span className="text-xs font-normal text-error">· {verdictFor(tc.status_id)}</span>}
                        </div>
                        <MonoBlock label="Input" value={tc.stdin} />
                        <div className="grid grid-cols-2 gap-2">
                          <MonoBlock label="Output" value={tc.stdout} tone={tc.status_id === 3 ? '' : 'text-error'} />
                          <MonoBlock label="Expected" value={tc.expected_output} />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-3">
                    <p className="text-sm text-base-content/50">Run your code to check it against these cases.</p>
                    {problem?.visibleTestCases?.map((tc, i) => (
                      <div key={i} className="grid grid-cols-2 gap-2">
                        <MonoBlock label={`Case ${i + 1} · Input`} value={tc.input} />
                        <MonoBlock label="Expected" value={tc.output} />
                      </div>
                    ))}
                  </div>
                )
              )}

              {consoleTab === 'result' && (
                loading && !submitResult ? (
                  <div className="h-full grid place-items-center text-sm text-base-content/50">
                    <span className="flex items-center gap-2"><span className="loading loading-spinner loading-sm" /> Judging against all test cases…</span>
                  </div>
                ) : submitResult?.failed ? (
                  <div>
                    <h3 className="text-lg font-semibold text-error">Submission failed</h3>
                    <p className="mt-2 text-sm text-base-content/70">{submitResult.message}</p>
                  </div>
                ) : submitResult ? (
                  <div className="space-y-4">
                    <h3 className={`text-lg font-semibold ${submitResult.accepted ? 'text-success' : 'text-error'}`}>
                      {submitResult.accepted ? 'Accepted' : submitResult.error ? 'Runtime / Compilation Error' : 'Wrong Answer'}
                    </h3>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        ['Test cases', `${submitResult.passedTestCases} / ${submitResult.totalTestCases}`],
                        ['Runtime', submitResult.accepted ? `${submitResult.runtime} s` : '—'],
                        ['Memory', submitResult.accepted ? `${submitResult.memory} KB` : '—'],
                      ].map(([label, value]) => (
                        <div key={label} className="rounded-md bg-base-200 px-3 py-2">
                          <div className="text-xs text-base-content/50">{label}</div>
                          <div className="font-mono text-sm mt-0.5">{value}</div>
                        </div>
                      ))}
                    </div>
                    {submitResult.error && (
                      <pre className="rounded-md bg-error/10 text-error px-3 py-2 font-mono text-xs whitespace-pre-wrap">{submitResult.error}</pre>
                    )}
                  </div>
                ) : (
                  <p className="text-sm text-base-content/50">Submit your code to judge it against all hidden test cases.</p>
                )
              )}
            </div>
          </div>
        </section>
      </div>

      {/* Asked before showing the solutions; Esc or a click outside cancels */}
      <dialog ref={solutionDialogRef} className="modal" aria-labelledby="solution-dialog-title">
        <div className="modal-box max-w-sm border border-base-300 bg-base-100">
          <h3 id="solution-dialog-title" className="text-lg font-semibold">View the solution?</h3>
          <p className="mt-2 text-sm text-base-content/60">
            This shows the full code. Trying it yourself first is the best practice, and the AI Assistant can give you a hint.
          </p>
          <div className="modal-action">
            <button type="button" className="btn btn-sm btn-ghost" onClick={revealSolutions}>View solution</button>
            <button type="button" className="btn btn-sm btn-primary" autoFocus onClick={() => solutionDialogRef.current?.close()}>Keep trying</button>
          </div>
        </div>
        <form method="dialog" className="modal-backdrop">
          <button tabIndex={-1}>close</button>
        </form>
      </dialog>
    </div>
  );
};

// Small presentational pieces, defined outside the page so React keeps their identity
const LANG_LABEL = { javascript: 'JavaScript', java: 'Java', cpp: 'C++', 'c++': 'C++', python: 'Python' };

function TabButton({ active, onClick, icon: Icon, children }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1.5 shrink-0 rounded-md px-2.5 py-1.5 text-sm ${
        active ? 'text-base-content bg-base-300/60' : 'text-base-content/50 hover:text-base-content'
      }`}
    >
      <Icon size={15} />
      {children}
    </button>
  );
}

function MonoBlock({ label, value, tone }) {
  return (
    <div className="min-w-0">
      <div className="text-xs text-base-content/50 mb-1">{label}</div>
      <pre className={`rounded-md bg-base-200 px-3 py-2 font-mono text-[13px] whitespace-pre-wrap break-all ${tone || ''}`}>
        {value === undefined || value === null || value === '' ? <span className="text-base-content/30">(empty)</span> : value}
      </pre>
    </div>
  );
}

export default ProblemPage;
