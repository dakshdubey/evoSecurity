import { SecurityContext, RiskAnalysisResult, EvoPolicyConfig } from '../types/security.types';
export declare class RiskEngine {
    private profiler;
    private analyzer;
    private guard;
    private config;
    constructor(config: EvoPolicyConfig);
    evaluate(context: SecurityContext): RiskAnalysisResult;
}
