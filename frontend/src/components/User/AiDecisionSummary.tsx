import React from 'react';
import { GlassContainer } from '../Layout/GlassContainer';
import { StatusBadge } from '../Common/StatusBadge';
import { CheckCircle, XCircle, Clock } from 'lucide-react';
import { Return } from '../../api/userApi';

interface AiDecisionSummaryProps {
  returnData: Return;
}

export const AiDecisionSummary: React.FC<AiDecisionSummaryProps> = ({ returnData }) => {
  const isManualReviewPending = returnData.status.includes('MANUAL_REVIEW_PENDING') || 
                                 (returnData.status.includes('PENDING') && !returnData.admin_decision);
  const isApproved = returnData.status.includes('APPROVED');
  const isRejected = returnData.status.includes('REJECTED');
  const hasAdminDecision = returnData.admin_decision !== null && returnData.admin_decision !== undefined;
  const hasAiDecision = returnData.ai_decision !== null && returnData.ai_decision !== undefined;
  const isManuallyReviewed = returnData.status.includes('APPROVED_MANUAL') || returnData.status.includes('REJECTED_MANUAL');

  const getIcon = () => {
    if (isManualReviewPending) return <Clock className="w-8 h-8 text-yellow-400" />;
    if (isApproved) return <CheckCircle className="w-8 h-8 text-green-400" />;
    if (isRejected) return <XCircle className="w-8 h-8 text-red-400" />;
    return <Clock className="w-8 h-8 text-white/60" />;
  };

  const getTitle = () => {
    if (isManualReviewPending) return 'Under Manual Review';
    if (isApproved && hasAdminDecision) return 'Return Approved by Admin';
    if (isRejected && hasAdminDecision) return 'Return Rejected by Admin';
    if (isApproved) return 'Return Approved';
    if (isRejected) return 'Return Rejected';
    return 'Processing';
  };

  const getDecisionDisplay = () => {
    const decision = returnData.ai_decision || returnData.decision_type;
    if (!decision) return null;
    
    if (decision === 'APPROVED') {
      return <span className="text-green-400">✓ APPROVED</span>;
    } else if (decision === 'REJECTED') {
      return <span className="text-red-400">✗ REJECTED</span>;
    } else if (decision === 'ESCALATE_TO_HUMAN') {
      return <span className="text-yellow-400">⏳ ESCALATED TO HUMAN REVIEW</span>;
    }
    return <span className="text-white/60">{decision}</span>;
  };

  return (
    <GlassContainer className="p-6">
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          {getIcon()}
          <div className="flex-1">
            <h3 className="text-xl font-bold mb-1">{getTitle()}</h3>
            <StatusBadge status={returnData.status} />
          </div>
        </div>

        {/* Admin Decision (if available) - Show this first if present */}
        {hasAdminDecision && (
          <div className="p-4 glass rounded-lg border border-purple-500/40">
            <h4 className="text-sm font-semibold mb-2 text-purple-300">Admin Decision</h4>
            <p className="text-lg font-bold text-white">
              {returnData.admin_decision === 'APPROVED' ? (
                <span className="text-green-400">✓ APPROVED</span>
              ) : (
                <span className="text-red-400">✗ REJECTED</span>
              )}
            </p>
          </div>
        )}

        {/* AI Decision (if available and no admin decision) */}
        {hasAiDecision && !hasAdminDecision && (
          <div className="p-4 glass rounded-lg border border-white/20">
            <h4 className="text-sm font-semibold mb-2 text-white/70">AI Decision</h4>
            <p className="text-lg font-bold text-white">
              {getDecisionDisplay()}
            </p>
          </div>
        )}

        {/* Admin Note - Show prominently if present */}
        {returnData.admin_note && (
          <div className="p-4 glass rounded-lg border border-purple-500/40">
            <h4 className="text-sm font-semibold mb-2 text-purple-300">Admin Review Note</h4>
            <p className="text-white/90 leading-relaxed">{returnData.admin_note}</p>
          </div>
        )}

        {/* AI Confidence Score - Only show if no admin decision */}
        {!hasAdminDecision && !isManualReviewPending && returnData.ai_confidence !== null && returnData.ai_confidence !== undefined && (
          <div className="p-4 glass rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-white/70">AI Confidence Score</span>
              <span className="text-lg font-bold">
                {(returnData.ai_confidence * 100).toFixed(1)}%
              </span>
            </div>
            <div className="w-full bg-white/10 rounded-full h-2">
              <div
                className={`h-2 rounded-full transition-all duration-500 ${
                  returnData.ai_decision === 'APPROVED' 
                    ? 'bg-gradient-to-r from-green-600 to-green-700'
                    : returnData.ai_decision === 'REJECTED'
                    ? 'bg-gradient-to-r from-red-600 to-red-700'
                    : 'bg-gradient-to-r from-yellow-600 to-yellow-700'
                }`}
                style={{ width: `${returnData.ai_confidence * 100}%` }}
              />
            </div>
          </div>
        )}

        {/* Probable Cause */}
        {returnData.probable_cause && (
          <div className="p-4 glass rounded-lg border border-white/10">
            <h4 className="text-sm font-semibold mb-2 text-white/70">Probable Cause</h4>
            <div className="flex items-center gap-2">
              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                returnData.probable_cause === 'manufacturing'
                  ? 'bg-green-500/20 text-green-300'
                  : returnData.probable_cause === 'user_damage'
                  ? 'bg-red-500/20 text-red-300'
                  : 'bg-yellow-500/20 text-yellow-300'
              }`}>
                {returnData.probable_cause === 'manufacturing' ? 'Manufacturing Defect' :
                 returnData.probable_cause === 'user_damage' ? 'User Damage' :
                 'Uncertain'}
              </span>
            </div>
          </div>
        )}

        {/* Escalation Reason */}
        {returnData.escalation_reason && (
          <div className="p-4 glass rounded-lg border border-yellow-500/30">
            <h4 className="text-sm font-semibold mb-2 text-yellow-300">Escalation Reason</h4>
            <p className="text-white/80 text-sm">{returnData.escalation_reason}</p>
          </div>
        )}

        {/* AI Analysis & Communication - Only show if no admin decision */}
        {returnData.ai_reason && !hasAdminDecision && (
          <div className="p-4 glass rounded-lg border border-white/20">
            <h4 className="text-sm font-semibold mb-2 text-white">AI Analysis & Communication</h4>
            <p className="text-white/90 leading-relaxed whitespace-pre-wrap">{returnData.ai_reason}</p>
          </div>
        )}

        {/* Show if has admin decision */}
        {hasAdminDecision && (
          <div className="p-4 glass rounded-lg border border-purple-500/40">
            <h4 className="text-sm font-semibold mb-2 text-purple-300">Decision Status</h4>
            <p className="text-white/90">
              Your return request has been {returnData.admin_decision?.toLowerCase()} by our admin team.
              {returnData.admin_decision === 'APPROVED'
                ? ' You will receive return instructions via email shortly.'
                : ' If you have questions about this decision, please contact our support team.'}
            </p>
          </div>
        )}

        {/* Show if no AI reason but has AI decision and no admin decision */}
        {hasAiDecision && !returnData.ai_reason && !hasAdminDecision && (
          <div className="p-4 glass rounded-lg border border-white/20">
            <h4 className="text-sm font-semibold mb-2 text-white">Decision Status</h4>
            <p className="text-white/90">
              Your return request has been {returnData.ai_decision?.toLowerCase() || returnData.decision_type?.toLowerCase()}.
              {returnData.ai_decision === 'APPROVED' || returnData.decision_type === 'APPROVED'
                ? ' You will receive return instructions via email shortly.'
                : returnData.ai_decision === 'ESCALATE_TO_HUMAN' || returnData.decision_type === 'ESCALATE_TO_HUMAN'
                ? ' Your case requires manual review and will be processed within 1-2 business days.'
                : ' If you have questions, please contact our support team.'}
            </p>
          </div>
        )}

        {/* Show message if no AI decision yet but processing */}
        {!hasAiDecision && !hasAdminDecision && !isManualReviewPending && (
          <div className="p-4 glass rounded-lg border border-yellow-500/30">
            <p className="text-white/80">
              Your return request is being processed by our AI system. Please check back in a moment.
            </p>
          </div>
        )}

        {isManualReviewPending && !hasAdminDecision && (
          <div className="p-4 glass rounded-lg border border-yellow-500/30">
            <p className="text-white/80">
              Your return request is under manual review. Our team will examine your case and get back to you soon.
            </p>
          </div>
        )}
      </div>
    </GlassContainer>
  );
};

