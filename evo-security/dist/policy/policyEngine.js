"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PolicyEngine = exports.PolicyAction = void 0;
var PolicyAction;
(function (PolicyAction) {
    PolicyAction["ALLOW"] = "ALLOW";
    PolicyAction["BLOCK"] = "BLOCK";
    PolicyAction["LOG"] = "LOG";
})(PolicyAction || (exports.PolicyAction = PolicyAction = {}));
class PolicyEngine {
    constructor(config) {
        this.config = config;
    }
    decide(analysis) {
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
exports.PolicyEngine = PolicyEngine;
