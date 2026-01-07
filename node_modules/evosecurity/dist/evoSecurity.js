"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EvoSecurity = void 0;
const riskEngine_1 = require("./core/riskEngine");
const policyEngine_1 = require("./policy/policyEngine");
const responseController_1 = require("./response/responseController");
class EvoSecurity {
    constructor(options) {
        this.options = options;
        this.riskEngine = new riskEngine_1.RiskEngine(options.policy);
        this.policyEngine = new policyEngine_1.PolicyEngine(options.policy);
        this.responseController = new responseController_1.ResponseController();
    }
    middleware() {
        return (req, res, next) => {
            // 1. Build Security Context
            const context = {
                ip: req.ip || req.socket.remoteAddress || 'unknown',
                method: req.method,
                path: req.path,
                headers: req.headers,
                token: this.extractToken(req),
                timestamp: Date.now()
            };
            // 2. Risk Analysis
            const riskResult = this.riskEngine.evaluate(context);
            // 3. Policy Decision
            const decision = this.policyEngine.decide(riskResult);
            // 4. Response Control
            this.responseController.handle(decision, req, res, next);
        };
    }
    extractToken(req) {
        // Standard Bearer token extraction
        const authHeader = req.headers.authorization;
        if (authHeader && authHeader.startsWith('Bearer ')) {
            return authHeader.split(' ')[1];
        }
        // Could support other methods via config
        return undefined;
    }
}
exports.EvoSecurity = EvoSecurity;
