"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ResponseController = void 0;
const policyEngine_1 = require("../policy/policyEngine");
class ResponseController {
    handle(decision, req, res, next) {
        const { action, metadata } = decision;
        // Attach security context to request for downstream use (e.g. logging)
        req.evoSecurity = metadata;
        switch (action) {
            case policyEngine_1.PolicyAction.BLOCK:
                // Hard block
                res.status(403).json({
                    error: 'Access Denied',
                    message: 'Security policy violation detected.',
                    requestId: metadata.requestId,
                    riskLevel: metadata.level,
                    reasons: process.env.NODE_ENV === 'development' ? metadata.reasons : undefined
                });
                return; // Do not call next()
            case policyEngine_1.PolicyAction.LOG:
                // Soft block / Alerting
                // Real implementation would log to a file or external service
                if (metadata.reasons.length > 0) {
                    console.warn(`[EvoSecurity] Risk Detected [${metadata.level}] for req ${metadata.requestId}:`, metadata.reasons);
                }
                next();
                break;
            case policyEngine_1.PolicyAction.ALLOW:
            default:
                next();
                break;
        }
    }
}
exports.ResponseController = ResponseController;
