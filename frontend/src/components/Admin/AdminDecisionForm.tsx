import React, { useState } from 'react';
import { GlassContainer } from '../Layout/GlassContainer';
import { Button } from '../Common/Button';

interface AdminDecisionFormProps {
  onSubmit: (decision: 'APPROVED' | 'REJECTED', note: string) => void;
  isLoading?: boolean;
}

export const AdminDecisionForm: React.FC<AdminDecisionFormProps> = ({
  onSubmit,
  isLoading = false,
}) => {
  const [decision, setDecision] = useState<'APPROVED' | 'REJECTED' | ''>('');
  const [note, setNote] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (decision && note.length >= 10) {
      onSubmit(decision as 'APPROVED' | 'REJECTED', note);
    }
  };

  return (
    <GlassContainer className="p-6">
      <h3 className="text-xl font-bold mb-4">Submit Decision</h3>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">Decision *</label>
          <div className="flex gap-4">
            <label className="flex items-center gap-2 p-3 glass rounded-lg cursor-pointer hover:bg-white/10 transition-colors flex-1">
              <input
                type="radio"
                name="decision"
                value="APPROVED"
                checked={decision === 'APPROVED'}
                onChange={(e) => setDecision(e.target.value as 'APPROVED')}
                className="w-4 h-4 text-green-600"
              />
              <span className="font-medium text-green-300">Approve</span>
            </label>
            <label className="flex items-center gap-2 p-3 glass rounded-lg cursor-pointer hover:bg-white/10 transition-colors flex-1">
              <input
                type="radio"
                name="decision"
                value="REJECTED"
                checked={decision === 'REJECTED'}
                onChange={(e) => setDecision(e.target.value as 'REJECTED')}
                className="w-4 h-4 text-red-600"
              />
              <span className="font-medium text-red-300">Reject</span>
            </label>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Note to User *</label>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Enter a note explaining your decision (minimum 10 characters)..."
            rows={5}
            className="w-full px-4 py-3 glass rounded-lg text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-red-500 resize-none"
            required
            minLength={10}
          />
          <p className="text-xs text-white/50 mt-1">
            {note.length}/10 characters (minimum 10 required)
          </p>
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          className="w-full"
          disabled={!decision || note.length < 10 || isLoading}
          isLoading={isLoading}
        >
          Submit Decision
        </Button>
      </form>
    </GlassContainer>
  );
};

