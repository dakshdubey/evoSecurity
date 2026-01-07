export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH';

export interface EvoSecurityOptions {
    appId: string;
    policy: EvoPolicyConfig;
}

export interface EvoPolicyConfig {
    blockOnHighRisk: boolean;
    maxRequestsPerMinute: number;
    tokenReplayTolerance: number;
    logLevel?: 'debug' | 'info' | 'warn' | 'error' | 'verbose';
    dryRun?: boolean; // If true, only log violations, don't block
}

export interface RiskAnalysisResult {
    score: number; // 0-100
    level: RiskLevel;
    reasons: string[];
    requestId: string;
}

export interface SecurityContext {
    ip: string;
    method: string;
    path: string;
    headers: Record<string, string | string[] | undefined>;
    token?: string;
    timestamp: number;
}
