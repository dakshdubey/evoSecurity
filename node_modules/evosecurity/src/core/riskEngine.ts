import { BehaviorAnalyzer } from './behaviorAnalyzer';
import { RuntimeProfiler } from './runtimeProfiler';
import { TokenGuard } from './tokenGuard';
import { SecurityContext, RiskAnalysisResult, EvoPolicyConfig } from '../types/security.types';
import * as crypto from 'crypto';

export class RiskEngine {
    private profiler: RuntimeProfiler;
    private analyzer: BehaviorAnalyzer;
    private guard: TokenGuard;
    private config: EvoPolicyConfig;

    constructor(config: EvoPolicyConfig) {
        this.config = config;
        this.profiler = new RuntimeProfiler();
        this.analyzer = new BehaviorAnalyzer();
        this.guard = new TokenGuard();
    }

    public evaluate(context: SecurityContext): RiskAnalysisResult {
        let score = 0;
        const reasons: string[] = [];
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
            } else if (count > this.config.maxRequestsPerMinute * 0.8) {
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
        let level: 'LOW' | 'MEDIUM' | 'HIGH' = 'LOW';
        if (score >= 70) level = 'HIGH';
        else if (score >= 30) level = 'MEDIUM';

        return {
            score,
            level,
            reasons,
            requestId
        };
    }
}
