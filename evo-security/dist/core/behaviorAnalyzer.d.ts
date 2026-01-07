import { SecurityContext } from '../types/security.types';
export declare class BehaviorAnalyzer {
    private ipStats;
    private readonly WINDOW_SIZE_MS;
    private readonly BURST_THRESHOLD_MS;
    constructor();
    analyze(context: SecurityContext): string[];
    getRequestCount(ip: string): number;
    private cleanup;
}
