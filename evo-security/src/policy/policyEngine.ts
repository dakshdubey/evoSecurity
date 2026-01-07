import { RiskAnalysisResult, EvoPolicyConfig } from '../types/security.types';

export enum PolicyAction {
    ALLOW = 'ALLOW',
    BLOCK = 'BLOCK',
    LOG = 'LOG'
}

export interface PolicyDecision {
    action: PolicyAction;
    metadata: RiskAnalysisResult;
}

export class PolicyEngine {
    private config: EvoPolicyConfig;

    constructor(config: EvoPolicyConfig) {
        this.config = config;
    }

    public decide(analysis: RiskAnalysisResult): PolicyDecision {
        // 1. Dry Run Mode Check
        if (this.config.dryRun) {
            if (analysis.level === 'HIGH' || analysis.level === 'MEDIUM') {
                // In dry run, we would technically BLOCK, but we downgrade to LOG
                return { action: PolicyAction.LOG, metadata: analysis };
            }
            return { action: PolicyAction.ALLOW, metadata: analysis };
        }

        // 2. High Risk Blocking
        if (analysis.level === 'HIGH' && this.config.blockOnHighRisk) {
            return { action: PolicyAction.BLOCK, metadata: analysis };
        }

        // 3. Warning / Logging for Medium Risk
        if (analysis.level === 'MEDIUM') {
            // You could have a 'blockOnMediumRisk' or just log it
            return { action: PolicyAction.LOG, metadata: analysis };
        }

        // 4. Default Allow
        return { action: PolicyAction.ALLOW, metadata: analysis };
    }
}
