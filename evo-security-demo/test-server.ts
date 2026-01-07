import express from 'express';
import { EvoSecurity } from 'evosecurity';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const port = 4000;

// Initialize SDK
console.log('Initializing EvoSecurity SDK...');
const evo = new EvoSecurity({
    appId: 'consumer-test-app',
    policy: {
        blockOnHighRisk: true,
        maxRequestsPerMinute: 50,
        tokenReplayTolerance: 0,
        logLevel: 'debug'
    }
});

app.use(evo.middleware());

app.get('/', (req, res) => {
    res.send('Consumer App Verified!');
});

app.get('/risk', (req, res) => {
    // Access security context
    const securityContext = (req as any).evoSecurity;
    res.json({
        message: 'Risk Analysis Result',
        securityContext
    });
});

app.listen(port, () => {
    console.log(`Consumer Test App running on http://localhost:${port}`);
});
