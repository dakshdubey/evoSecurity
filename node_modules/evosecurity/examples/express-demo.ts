import express from 'express';
import { EvoSecurity } from '../src/index';

const app = express();
const port = 3000;

// Initialize EvoSecurity
const evo = new EvoSecurity({
    appId: 'demo-app-001',
    policy: {
        blockOnHighRisk: true,     // Block requests with Score >= 70
        maxRequestsPerMinute: 60,  // Stricter than default for demo
        tokenReplayTolerance: 0,   // Strict token replay check
        logLevel: 'verbose',
        dryRun: false              // Set to true to just log without blocking
    }
});

// Apply Middleware globally
app.use(evo.middleware());

// Dummy Routes
app.get('/', (req, res) => {
    res.send('Hello! This endpoint is protected by EvoSecurity.');
});

app.get('/api/data', (req, res) => {
    // Access security context if needed
    const securityContext = (req as any).evoSecurity;
    res.json({
        data: 'Secret Data',
        securityContext
    });
});

// Simulate a high-load endpoint
app.post('/api/action', (req, res) => {
    res.send('Action performed');
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
    console.log('Try spamming requests to trigger the rate limiter!');
});
