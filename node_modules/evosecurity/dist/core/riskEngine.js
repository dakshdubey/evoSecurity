"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.RiskEngine = void 0;
const behaviorAnalyzer_1 = require("./behaviorAnalyzer");
const runtimeProfiler_1 = require("./runtimeProfiler");
const tokenGuard_1 = require("./tokenGuard");
const crypto = __importStar(require("crypto"));
class RiskEngine {
    constructor(config) {
        this.config = config;
        this.profiler = new runtimeProfiler_1.RuntimeProfiler();
        this.analyzer = new behaviorAnalyzer_1.BehaviorAnalyzer();
        this.guard = new tokenGuard_1.TokenGuard();
    }
    evaluate(context) {
        let score = 0;
        const reasons = [];
        const requestId = crypto.randomUUID();
        // 1. Runtime Profiler Signals (System Level)
        const envSignals = this.profiler.scanEnvironment();
        if (envSignals['debugMode']) {
            score += 20;
            reasons.push('Server running in Debug Mode');
        }
        // 2. Behavior Analysis (Request Level)
        const behaviorFindings = this.analyzer.analyze(context);
        const requestCountFinding = behaviorFindings.find(f => f.startsWith('RequestRate:'));
        if (requestCountFinding) {
            const count = parseInt(requestCountFinding.split(':')[1], 10);
            if (count > this.config.maxRequestsPerMinute) {
                score += 50; // Significant penalty for rate limit violation
                reasons.push(`Rate Limit Exceeded (${count}/${this.config.maxRequestsPerMinute})`);
            }
            else if (count > this.config.maxRequestsPerMinute * 0.8) {
                score += 10;
                reasons.push('High Request Velocity');
            }
        }
        if (behaviorFindings.includes('High Request Burst Detected')) {
            score += 30;
            reasons.push('Abnormal Request Burst');
        }
        // 3. Token Guard (Identity Level)
        const tokenFindings = this.guard.validate(context);
        tokenFindings.forEach(finding => {
            score += 40; // Token issues are generally high risk
            reasons.push(`Token Issue: ${finding}`);
        });
        // Cap score at 100
        score = Math.min(score, 100);
        // Determine Level
        let level = 'LOW';
        if (score >= 70)
            level = 'HIGH';
        else if (score >= 30)
            level = 'MEDIUM';
        return {
            score,
            level,
            reasons,
            requestId
        };
    }
}
exports.RiskEngine = RiskEngine;
