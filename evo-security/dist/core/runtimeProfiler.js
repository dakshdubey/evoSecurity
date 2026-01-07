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
exports.RuntimeProfiler = void 0;
const os = __importStar(require("os"));
class RuntimeProfiler {
    scanEnvironment() {
        const signals = {};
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
exports.RuntimeProfiler = RuntimeProfiler;
