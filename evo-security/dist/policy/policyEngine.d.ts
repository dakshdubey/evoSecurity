import { RiskAnalysisResult, EvoPolicyConfig } from '../types/security.types';
export declare enum PolicyAction {
    ALLOW = "ALLOW",
    BLOCK = "BLOCK",
    LOG = "LOG"
}
export interface PolicyDecision {
    action: PolicyAction;
    metadata: RiskAnalysisResult;
}
export declare class PolicyEngine {
    private config;
    constructor(config: EvoPolicyConfig);
    decide(analysis: RiskAnalysisResult): PolicyDecision;
}
