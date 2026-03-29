const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 3001;
const STORE_FILE = path.join(__dirname, 'store.json');

// Initialize store if missing
if (!fs.existsSync(STORE_FILE)) {
    fs.writeFileSync(STORE_FILE, JSON.stringify({ runs: {} }));
}

function getStore() {
    return JSON.parse(fs.readFileSync(STORE_FILE, 'utf8'));
}

function saveStore(store) {
    fs.writeFileSync(STORE_FILE, JSON.stringify(store, null, 2));
}

function generateRunId() {
    return Date.now().toString() + Math.floor(Math.random() * 1000).toString();
}

// PIPELINE STAGES
const STAGES = [
    { id: 'generation', name: '1. Content Generation', time: 2000 },
    { id: 'compliance', name: '2. Compliance Checks', time: 1500 },
    { id: 'brand_voice', name: '3. Brand Voice Enforcement', time: 1500 },
    { id: 'localization', name: '4. Localization', time: 1000, mockResponse: 'Feature disabled (as requested)' },
    { id: 'formatting', name: '5. Formatting for Channels', time: 2000 },
    { id: 'analytics', name: '6. Simulated Analytics', time: 1500 }
];

// Async sleep helper
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function runPipelineStage(runId, stageIndex) {
    let store = getStore();
    let run = store.runs[runId];
    if (!run || run.status === 'error') return;

    if (stageIndex >= STAGES.length) {
        run.status = 'completed';
        saveStore(store);
        return;
    }

    const currentStage = STAGES[stageIndex];
    run.currentStage = currentStage.id;
    run.logs.push(`Started ${currentStage.name}...`);
    saveStore(store);

    // Mock processing time
    await sleep(currentStage.time);

    // Fetch latest store in case of approvals toggle changes
    store = getStore();
    run = store.runs[runId];

    // Mock specific output for stages
    if (currentStage.id === 'generation') {
        run.results.generation = `Generated Draft: The new "${run.input.substring(0, 10)}..." looks amazing!`;
    } else if (currentStage.id === 'compliance') {
        run.results.compliance = `Passed: 0 violations found. Readability score: 85/100.`;
    } else if (currentStage.id === 'brand_voice') {
        run.results.brand_voice = `Adjusted tone to be more 'Premium & Modern'.`;
    } else if (currentStage.id === 'localization') {
        run.results.localization = currentStage.mockResponse;
    } else if (currentStage.id === 'formatting') {
        run.results.formatting = {
            linkedin: "Excited to share our latest innovation! 🚀 #ModernTech",
            twitter: "Experience the next level. Check out our latest product. ✨",
            newsletter: "This week, we are unveiling something special..."
        };
    } else if (currentStage.id === 'analytics') {
        run.results.analytics = { engagement_score: 92, suggestion: "Add a question at the end to boost comments." };
    }

    run.logs.push(`Completed ${currentStage.name}.`);
    run.completedStages.push(currentStage.id);
    saveStore(store);

    // Check if wait for approval is enabled
    store = getStore();
    run = store.runs[runId];
    if (run.requireApproval) {
        run.status = 'waiting_approval';
        run.pendingStageIndex = stageIndex + 1;
        saveStore(store);
        return; // Paused until approved
    }

    // Continue to next stage immediately
    runPipelineStage(runId, stageIndex + 1);
}

app.post('/api/start', (req, res) => {
    const { input, requireApproval } = req.body;
    if (!input) return res.status(400).json({ error: 'Input required' });

    const runId = generateRunId();
    const newRun = {
        id: runId,
        input,
        status: 'running', // 'running', 'waiting_approval', 'completed', 'error'
        requireApproval: !!requireApproval,
        currentStage: null,
        completedStages: [],
        pendingStageIndex: null,
        logs: ["Received raw text input."],
        results: {}
    };

    const store = getStore();
    store.runs[runId] = newRun;
    saveStore(store);

    // Start asynchronously
    runPipelineStage(runId, 0);

    res.json({ runId });
});

app.get('/api/status/:id', (req, res) => {
    const store = getStore();
    const run = store.runs[req.params.id];
    if (!run) return res.status(404).json({ error: 'Run not found' });
    res.json(run);
});

app.post('/api/approve', (req, res) => {
    const { runId } = req.body;
    let store = getStore();
    let run = store.runs[runId];
    if (!run) return res.status(404).json({ error: 'Run not found' });

    if (run.status !== 'waiting_approval') {
        return res.status(400).json({ error: 'Run is not waiting for approval' });
    }

    run.status = 'running';
    run.logs.push(`Manually approved to continue.`);
    saveStore(store);

    runPipelineStage(runId, run.pendingStageIndex);
    res.json({ success: true, status: 'running' });
});

app.listen(PORT, () => {
    console.log(`Backend orchestrator running on port ${PORT}`);
});
