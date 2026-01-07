import { SecurityContext } from '../types/security.types';

interface IpStats {
    count: number;
    lastRequestTime: number;
    burstCount: number;
    windowStart: number;
}

export class BehaviorAnalyzer {
    private ipStats: Map<string, IpStats> = new Map();
    private readonly WINDOW_SIZE_MS = 60000; // 1 minute
    private readonly BURST_THRESHOLD_MS = 200; // Requests faster than 200ms apart are "bursts"

    // Cleanup interval to prevent memory leaks in long-running processes
    constructor() {
        setInterval(() => this.cleanup(), 60000 * 5); // Cleanup every 5 minutes
    }

    public analyze(context: SecurityContext): string[] {
        const findings: string[] = [];
        const clientIp = context.ip;
        const now = Date.now();

        let stats = this.ipStats.get(clientIp);

        if (!stats) {
            stats = { count: 1, lastRequestTime: now, burstCount: 0, windowStart: now };
        } else {
            // Check for window reset
            if (now - stats.windowStart > this.WINDOW_SIZE_MS) {
                stats.count = 1;
                stats.windowStart = now;
                stats.burstCount = 0; // Reset burst count on new window? or maybe keep rolling. Let's reset for simplicity.
            } else {
                stats.count++;
            }

            // Check for burst behavior
            if (now - stats.lastRequestTime < this.BURST_THRESHOLD_MS) {
                stats.burstCount++;
            }

            stats.lastRequestTime = now;
        }

        this.ipStats.set(clientIp, stats);

        // Analyze stats
        // Note: The actual rate limit POLICY is applied in RiskEngine/PolicyEngine, 
        // here we just return behavior observations.

        if (stats.burstCount > 5) {
            findings.push('High Request Burst Detected');
        }

        // Return the request count as a formatted string for the RiskEngine to parse or just general findings
        // For this design, let's pass specific behavior flags.
        findings.push(`RequestRate:${stats.count}`);

        return findings;
    }

    public getRequestCount(ip: string): number {
        return this.ipStats.get(ip)?.count || 0;
    }

    private cleanup() {
        const now = Date.now();
        for (const [ip, stats] of this.ipStats.entries()) {
            if (now - stats.lastRequestTime > this.WINDOW_SIZE_MS * 2) { // Remove IPs idle for 2 mins
                this.ipStats.delete(ip);
            }
        }
    }
}
