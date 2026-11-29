'use client';

import { useEffect, useRef } from 'react';
import { UserProfile } from '@/types/userProfile';
import { PERSONA_PRESETS } from '@/lib/profile/presets';
import { ProfileFormFields } from './ProfileFormFields';
import { Button } from '@/components/ui/Button';
import { X, User } from 'lucide-react';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: UserProfile;
  onUpdateProfile: (updated: UserProfile) => void;
}

/**
 * Full household, vehicle, and exercise profile customization modal
 * with Escape-key dismissal and initial focus management.
 */
export function ProfileModal({ isOpen, onClose, profile, onUpdateProfile }: ProfileModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    closeBtnRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200"
    >
      <div className="relative w-full max-w-lg rounded-3xl border border-slate-800 bg-slate-900 p-6 shadow-2xl text-slate-100 max-h-[90vh] overflow-y-auto space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <User className="h-5 w-5 text-cyan-400" aria-hidden="true" />
            <h2 id="profile-modal-title" className="text-lg font-bold text-white">
              Personalize Your Clean-Air Context
            </h2>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close personalization dialog"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-2">
          <span className="text-xs font-semibold text-slate-400">Quick Persona Presets:</span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {PERSONA_PRESETS.map((preset) => {
              const isSelected = preset.matches(profile);
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onUpdateProfile(preset.apply(profile))}
                  className={`p-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                    isSelected
                      ? 'border-cyan-400 bg-cyan-950/60 text-cyan-300'
                      : 'border-slate-800 bg-slate-800/60 hover:bg-slate-800 text-slate-300'
                  }`}
                >
                  {preset.modalLabel}
                </button>
              );
            })}
          </div>
        </div>

        <ProfileFormFields profile={profile} onUpdateProfile={onUpdateProfile} />

        <div className="pt-3 border-t border-slate-800 flex justify-end gap-2">
          <Button type="button" variant="primary" size="md" onClick={onClose}>
            Apply &amp; View Decisions
          </Button>
        </div>
      </div>
    </div>
  );
}
