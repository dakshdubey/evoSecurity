# Developer Guide 

This document is for developers contributing to or maintaining the **EvoSecurity SDK**. It details the project structure, build workflows, and internal architecture.

##  Project Architecture

EvoSecurity follows a modular **Pipeline Architecture**.
Every request passes through a series of "Sensors" (Profilers/Analyzers) before reaching the "Decision Engine".

### Workflow Diagram

```mermaid
graph TD
    A[Incoming Request] -->|Middleware| B(EvoSecurity Controller)
    
    subgraph "Detection Phase (Sensors)"
        B -->|Scan| C[Runtime Profiler]
        B -->|Analyze| D[Behavior Analyzer]
        B -->|Validate| E[Token Guard]
    end
    
    C -- Signals --> F{Risk Engine}
    D -- Metrics --> F
    E -- Findings --> F
    
    subgraph "Decision Phase"
        F -->|Risk Score & Reasons| G[Policy Engine]
        G -->|Decision: ALLOW/BLOCK/LOG| H[Response Controller]
    end
    
    H -->|Block| I[403 Forbidden Response]
    H -->|Allow/Log| J[Next Middleware / App]
```

##  Source Code Structure

- **`src/evoSecurity.ts`**: The main class. It ties everything together.
- **`src/core/`**: contains the logic for detecting threats.
    - `riskEngine.ts`: The "Brain". It weighs different signals.
    - `behaviorAnalyzer.ts`: Stateful (in-memory) tracking of request rates.
    - `tokenGuard.ts`: Stateless (mostly) checks on JWTs.
- **`src/policy/`**: Configuration logic (e.g., "If score > 80, then Block").
- **`src/response/`**: Handling the Express response object (setting headers, sending JSON errors).

##  Build & Release Workflow

### 1. Installation
```bash
npm install
```

### 2. Development Build
Watch for changes (if configured) or run one-off builds:
```bash
npm run build
```
Generates JS files in `dist/`.

### 3. Testing
Currently, we use a manual integration test via `examples/express-demo.ts`.
```bash
npm run example
```

### 4. Publishing
Ensure you update `package.json` version before publishing.
```bash
npm publish --access public
```

---

##  Deep Dive: Risk Scoring Logic

The **Risk Engine** (`src/core/riskEngine.ts`) uses a weighted additive model.

| Signal | Weight | Logic |
|os|---|---|
| **Debug Mode** | +20 | Detected via `process.execArgv` |
| **High Velocity** | +10 | > 80% of rate limit |
| **Rate Limit Exceeded** | +50 | > 100% of rate limit |
| **Burst Traffic** | +30 | > 5 requests in < 200ms |
| **Token Issues** | +40 | Invalid algo or replay detected |

**Thresholds:**
- **LOW**: 0 - 29
- **MEDIUM**: 30 - 69
- **HIGH**: 70 - 100
