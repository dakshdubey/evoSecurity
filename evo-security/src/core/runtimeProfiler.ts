import * as os from 'os';

export class RuntimeProfiler {
    public scanEnvironment(): Record<string, boolean | string> {
        const signals: Record<string, boolean | string> = {};

        // 1. Detect Debug Mode
        // Check if Node was started with --inspect, --debug, or related flags
        const execArgs = process.execArgv.join(' ');
        if (execArgs.includes('--inspect') || execArgs.includes('--debug')) {
            signals['debugMode'] = true;
        }

        // 2. Detect Container / VM Hints (Basic checks)
        if (process.env.DOCKER_CONTAINER || process.env.KUBERNETES_SERVICE_HOST) {
            signals['containerized'] = true;
        }

        // 3. Process Uptime & Load
        // Low uptime might indicate a fresh restart/crash loop which provides a small attack surface for race conditions
        // High load average might indicate DoS attempt or heavy usage
        const uptime = process.uptime();
        signals['uptimeSeconds'] = uptime.toFixed(2);

        // Note: loadavg returns [0,0,0] on Windows usually, but useful on Linux/Mac
        const load = os.loadavg();
        if (load[0] > 5) { // Arbitrary threshold for "high load"
            signals['highLoad'] = true;
        }

        return signals;
    }
}
