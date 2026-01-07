"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BehaviorAnalyzer = void 0;
class BehaviorAnalyzer {
    // Cleanup interval to prevent memory leaks in long-running processes
    constructor() {
        this.ipStats = new Map();
        this.WINDOW_SIZE_MS = 60000; // 1 minute
        this.BURST_THRESHOLD_MS = 200; // Requests faster than 200ms apart are "bursts"
        setInterval(() => this.cleanup(), 60000 * 5); // Cleanup every 5 minutes
    }
    analyze(context) {
        const findings = [];
        const clientIp = context.ip;
        const now = Date.now();
        let stats = this.ipStats.get(clientIp);
        if (!stats) {
            stats = { count: 1, lastRequestTime: now, burstCount: 0, windowStart: now };
        }
        else {
            // Check for window reset
            if (now - stats.windowStart > this.WINDOW_SIZE_MS) {
                stats.count = 1;
                stats.windowStart = now;
                stats.burstCount = 0; // Reset burst count on new window? or maybe keep rolling. Let's reset for simplicity.
            }
            else {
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
    getRequestCount(ip) {
        return this.ipStats.get(ip)?.count || 0;
    }
    cleanup() {
        const now = Date.now();
        for (const [ip, stats] of this.ipStats.entries()) {
            if (now - stats.lastRequestTime > this.WINDOW_SIZE_MS * 2) { // Remove IPs idle for 2 mins
                this.ipStats.delete(ip);
            }
        }
    }
}
exports.BehaviorAnalyzer = BehaviorAnalyzer;
