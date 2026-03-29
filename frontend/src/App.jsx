import { useState, useEffect, useRef } from 'react';

const API_URL = 'http://localhost:3001/api';

const STAGES = [
  { id: 'generation', name: 'Content Generation' },
  { id: 'compliance', name: 'Compliance Checks' },
  { id: 'brand_voice', name: 'Brand Voice Enforcement' },
  { id: 'localization', name: 'Localization' },
  { id: 'formatting', name: 'Channel Formatting' },
  { id: 'analytics', name: 'Analytics Simulation' }
];

function App() {
  const [input, setInput] = useState('');
  const [requireApproval, setRequireApproval] = useState(false);
  const [runId, setRunId] = useState(null);
  const [statusText, setStatusText] = useState('Idle');
  const [pipelineState, setPipelineState] = useState(null);
  const [isPolling, setIsPolling] = useState(false);
  const logEndRef = useRef(null);

  // Poll status
  useEffect(() => {
    let intervalId;
    if (isPolling && runId) {
      intervalId = setInterval(async () => {
        try {
          const res = await fetch(`${API_URL}/status/${runId}`);
          if (res.ok) {
            const data = await res.json();
            setPipelineState(data);
            setStatusText(data.status);
            
            if (data.status === 'completed' || data.status === 'error') {
              setIsPolling(false);
            }
          }
        } catch (e) {
          console.error("Polling error:", e);
        }
      }, 1000);
    }
    return () => clearInterval(intervalId);
  }, [isPolling, runId]);

  // Auto-scroll minimal logs terminal
  useEffect(() => {
    if (logEndRef.current) {
      logEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [pipelineState?.logs]);

  const handleStart = async () => {
    if (!input) return;
    try {
      const res = await fetch(`${API_URL}/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input, requireApproval })
      });
      const data = await res.json();
      setRunId(data.runId);
      setIsPolling(true);
      setPipelineState(null);
      setStatusText('running');
    } catch (e) {
      console.error(e);
      alert('Failed to connect to backend.');
    }
  };

  const handleApprove = async () => {
    if (!runId) return;
    setStatusText('running'); 
    setPipelineState(prev => ({ ...prev, status: 'running' }));
    
    // Simulate "The Snap" transition out delay
    setTimeout(async () => {
      try {
        await fetch(`${API_URL}/approve`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ runId })
        });
        setIsPolling(true);
      } catch (e) {
        console.error(e);
      }
    }, 200);
  };

  const isRunning = statusText === 'running' || statusText === 'waiting_approval' || statusText === 'completed';
  const showResults = pipelineState?.status === 'completed' && Object.keys(pipelineState?.results || {}).length > 0;
  
  // Pipeline Step Logic
  const getBladeClass = (stepId, index) => {
    if (!pipelineState) return 'blade inactive';
    if (pipelineState.completedStages.includes(stepId)) return 'blade completed';
    if (pipelineState.currentStage === stepId) {
      if (pipelineState.status === 'waiting_approval') return 'blade';
      return 'blade active';
    }
    // Handle pending approval index
    if (pipelineState.status === 'waiting_approval' && pipelineState.pendingStageIndex === index) {
      return 'blade';
    }
    return 'blade inactive';
  };

  const getBladeStatus = (stepId, idx) => {
    if (!pipelineState) return 'STANDBY';
    if (pipelineState.completedStages.includes(stepId)) return 'VERIFIED';
    if (pipelineState.currentStage === stepId) {
      return pipelineState.status === 'waiting_approval' ? 'AWAITING AUTH' : 'EXECUTING';
    }
    if (pipelineState.status === 'waiting_approval' && pipelineState.pendingStageIndex === idx) {
      return 'AWAITING AUTH';
    }
    return 'STANDBY';
  };

  return (
    <>
      <main className="command-center">

        <section className="sidebar">
          <h1 className="headline">Command<br/>the<br/>Narrative</h1>
        </section>

        {!showResults && (
           <section className={`monolith ${isRunning ? 'receding' : ''}`}>
             <textarea
               className="glass-input"
               placeholder="Enter sequence logic, internal documentation, or raw transmission content here."
               value={input}
               onChange={(e) => setInput(e.target.value)}
               disabled={isRunning}
             />
             <div className="toggles">
                <label className="toggle-wrapper">
                  <input
                    type="checkbox"
                    checked={requireApproval}
                    onChange={(e) => setRequireApproval(e.target.checked)}
                    disabled={isRunning}
                  />
                  <div className="toggle-switch"></div>
                  Strict Human Oversight
                </label>
                <button
                  className="btn-primary"
                  onClick={handleStart}
                  disabled={!input || isRunning}
                >
                  Initiate Sequence
                </button>
             </div>
           </section>
        )}

        {/* ORCHESTRATION TIMELINE */}
        {isRunning && !showResults && (
          <div className="orchestration-layer">
            {STAGES.map((stage, idx) => (
               <div key={stage.id} className={getBladeClass(stage.id, idx)}>
                 <div style={{ display: 'flex', alignItems: 'center' }}>
                   <span className="blade-id">0{idx + 1}</span>
                   <span className="blade-name">{stage.name}</span>
                 </div>
                 <span className="blade-status">{getBladeStatus(stage.id, idx)}</span>
                 <div className="laser-stripe"></div>
               </div>
            ))}
          </div>
        )}

        {/* DASHBOARD / RESULTS GRID */}
        {showResults && (
           <div className="dashboard-results">
              <div className="dashboard-header">
                  <h2 className="success-headline">Orchestration<br/>Complete</h2>
                  <div className="analytics-hero">
                     <span className="analytics-score">{pipelineState.results.analytics?.engagement_score || 99}</span>
                     <div className="analytics-meta">
                        <span className="analytics-label">Engagement Projection</span>
                        <p className="analytics-insight">{pipelineState.results.analytics?.suggestion || "Optimal brand resonance achieved."}</p>
                     </div>
                  </div>
              </div>

              <div className="channel-grid">
                  {/* Twitter */}
                  <div className="channel-card tweet">
                    <div className="card-top">
                       <span className="card-tag">X / TWITTER</span>
                    </div>
                    <p className="card-content">{pipelineState.results.formatting?.twitter || "No content generated."}</p>
                  </div>

                  {/* LinkedIn */}
                  <div className="channel-card linkedin">
                    <div className="card-top">
                       <span className="card-tag">LINKEDIN</span>
                    </div>
                    <p className="card-content">{pipelineState.results.formatting?.linkedin || "No content generated."}</p>
                  </div>

                  {/* Newsletter */}
                  <div className="channel-card newsletter">
                    <div className="card-top">
                       <span className="card-tag">NEWSLETTER</span>
                    </div>
                    <p className="card-content">{pipelineState.results.formatting?.newsletter || "No content generated."}</p>
                  </div>

                  {/* Meta Stats */}
                  <div className="meta-stats">
                     <div className="stat-brick">
                       <h4>Compliance</h4>
                       <p>{pipelineState.results.compliance}</p>
                     </div>
                     <div className="stat-brick">
                       <h4>Brand Voice</h4>
                       <p>{pipelineState.results.brand_voice}</p>
                     </div>
                     <div className="stat-brick">
                       <h4>Localization</h4>
                       <p className="text-dim">{pipelineState.results.localization}</p>
                     </div>
                  </div>
              </div>
           </div>
        )}
      </main>

      {/* TERMINAL LOGS (LOW DEPTH) */}
      {!showResults && (
        <div className="terminal">
           {pipelineState ? (
              pipelineState.logs.map((log, i) => (
                <p key={i}>&gt; {log}</p>
              ))
            ) : (
              <p>&gt; sys.standby</p>
            )}
            <div ref={logEndRef} />
        </div>
      )}

      {/* INTERCEPTION MODAL */}
      <div className={`interception-overlay ${pipelineState?.status === 'waiting_approval' ? 'visible' : ''}`}>
        <div className="interception-modal">
          <h2 className="modal-title">Review Required</h2>
          <p className="modal-body">
            The orchestration process has halted. Immediate human authority is required to verify the output of step 0{pipelineState?.pendingStageIndex} before advancing the timeline.
          </p>
          <div className="modal-actions">
            <button className="btn-secondary" onClick={() => {/* Reject Mock */ alert('Rejected.')}}>Reject</button>
            <button className="btn-primary" style={{ flex: 1 }} onClick={handleApprove}>Advance Sequence</button>
          </div>
        </div>
      </div>
    </>
  );
}

export default App;
