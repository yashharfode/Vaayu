'use client';

import React, { useEffect, useRef } from 'react';
import {
  OutdoorExerciseHabit,
  TransportMode,
  UserProfile,
} from '@/types/userProfile';
import { Button } from '@/components/ui/Button';
import { X, User } from 'lucide-react';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: UserProfile;
  onUpdateProfile: (updated: UserProfile) => void;
}

export function ProfileModal({ isOpen, onClose, profile, onUpdateProfile }: ProfileModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    closeBtnRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleApplyPreset = (presetType: 'student' | 'family' | 'outdoor_worker' | 'office') => {
    if (presetType === 'student') {
      onUpdateProfile({
        ...profile,
        occupation: 'student',
        householdSize: 2,
        hasChildren: false,
        hasElderly: false,
        primaryTransportMode: 'petrol_car',
        commuteDistanceKm: 10,
        outdoorExercise: 'early_morning',
        hasAirPurifier: true,
      });
    } else if (presetType === 'family') {
      onUpdateProfile({
        ...profile,
        occupation: 'homemaker',
        householdSize: 5,
        hasChildren: true,
        hasElderly: true,
        primaryTransportMode: 'bus',
        commuteDistanceKm: 6,
        outdoorExercise: 'none',
        hasAirPurifier: false,
      });
    } else if (presetType === 'outdoor_worker') {
      onUpdateProfile({
        ...profile,
        occupation: 'outdoor_worker',
        householdSize: 3,
        hasChildren: true,
        hasElderly: false,
        primaryTransportMode: 'petrol_bike',
        commuteDistanceKm: 30,
        outdoorExercise: 'none',
        hasAirPurifier: false,
      });
    } else {
      onUpdateProfile({
        ...profile,
        occupation: 'office_worker',
        householdSize: 4,
        hasChildren: true,
        hasElderly: true,
        primaryTransportMode: 'petrol_car',
        commuteDistanceKm: 14,
        outdoorExercise: 'early_morning',
        hasAirPurifier: true,
      });
    }
  };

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

        {/* Quick Presets */}
        <div className="space-y-2">
          <span className="text-xs font-semibold text-slate-400">
            Quick Persona Presets:
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <button
              type="button"
              onClick={() => handleApplyPreset('student')}
              className={`p-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                profile.occupation === 'student'
                  ? 'border-cyan-400 bg-cyan-950/60 text-cyan-300'
                  : 'border-slate-800 bg-slate-800/60 hover:bg-slate-800 text-slate-300'
              }`}
            >
              🎓 Student
            </button>
            <button
              type="button"
              onClick={() => handleApplyPreset('family')}
              className={`p-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                profile.hasChildren && profile.hasElderly && profile.occupation === 'homemaker'
                  ? 'border-cyan-400 bg-cyan-950/60 text-cyan-300'
                  : 'border-slate-800 bg-slate-800/60 hover:bg-slate-800 text-slate-300'
              }`}
            >
              👨‍👩‍👧‍👦 Family
            </button>
            <button
              type="button"
              onClick={() => handleApplyPreset('outdoor_worker')}
              className={`p-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                profile.occupation === 'outdoor_worker'
                  ? 'border-cyan-400 bg-cyan-950/60 text-cyan-300'
                  : 'border-slate-800 bg-slate-800/60 hover:bg-slate-800 text-slate-300'
              }`}
            >
              🛵 Delivery Worker
            </button>
            <button
              type="button"
              onClick={() => handleApplyPreset('office')}
              className={`p-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                profile.occupation === 'office_worker'
                  ? 'border-cyan-400 bg-cyan-950/60 text-cyan-300'
                  : 'border-slate-800 bg-slate-800/60 hover:bg-slate-800 text-slate-300'
              }`}
            >
              💼 Office Commuter
            </button>
          </div>
        </div>

        {/* Form Inputs */}
        <div className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label htmlFor="modal-transport-mode" className="text-slate-300 font-semibold block">
                Primary Commute Vehicle
              </label>
              <select
                id="modal-transport-mode"
                value={profile.primaryTransportMode}
                onChange={(e) =>
                  onUpdateProfile({
                    ...profile,
                    primaryTransportMode: e.target.value as TransportMode,
                  })
                }
                className="w-full rounded-xl border border-slate-700 bg-slate-800 p-2 text-slate-100"
              >
                <option value="petrol_car">Personal Petrol Car</option>
                <option value="diesel_car">Personal Diesel Car</option>
                <option value="petrol_bike">Motorcycle (Petrol 2W)</option>
                <option value="ev_scooter">Electric Two-Wheeler</option>
                <option value="metro">Delhi Metro / Urban Rail</option>
                <option value="bus">City Bus</option>
                <option value="walking_cycling">Walking / Cycling</option>
              </select>
            </div>

            <div className="space-y-1">
              <label htmlFor="modal-commute-distance" className="text-slate-300 font-semibold block">
                Commute Distance (km)
              </label>
              <input
                id="modal-commute-distance"
                type="number"
                min="1"
                max="100"
                value={profile.commuteDistanceKm}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  onUpdateProfile({
                    ...profile,
                    commuteDistanceKm: Number.isFinite(val) && val > 0 ? val : 1,
                  });
                }}
                className="w-full rounded-xl border border-slate-700 bg-slate-800 p-2 text-slate-100 font-mono"
              />
            </div>
          </div>

          <div className="rounded-2xl bg-slate-800/50 p-3 space-y-2">
            <span className="font-semibold text-slate-300 block">
              Vulnerable Household Members &amp; Home Setup:
            </span>
            <div className="flex flex-wrap gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={profile.hasChildren}
                  onChange={(e) => onUpdateProfile({ ...profile, hasChildren: e.target.checked })}
                  className="rounded accent-cyan-400"
                />
                <span>Children Present</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={profile.hasElderly}
                  onChange={(e) => onUpdateProfile({ ...profile, hasElderly: e.target.checked })}
                  className="rounded accent-cyan-400"
                />
                <span>Elderly Members (60+)</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={profile.hasAirPurifier}
                  onChange={(e) => onUpdateProfile({ ...profile, hasAirPurifier: e.target.checked })}
                  className="rounded accent-cyan-400"
                />
                <span>Air Purifier Available</span>
              </label>
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor="modal-exercise-habit" className="text-slate-300 font-semibold block">
              Outdoor Workout Routine
            </label>
            <select
              id="modal-exercise-habit"
              value={profile.outdoorExercise}
              onChange={(e) =>
                onUpdateProfile({
                  ...profile,
                  outdoorExercise: e.target.value as OutdoorExerciseHabit,
                })
              }
              className="w-full rounded-xl border border-slate-700 bg-slate-800 p-2 text-slate-100"
            >
              <option value="early_morning">Early Morning Outdoor Running/Walking (06:00 - 08:00 AM)</option>
              <option value="evening">Evening Outdoor Activity (06:00 - 08:00 PM)</option>
              <option value="indoor_gym">Indoor Gym / Studio Workout</option>
              <option value="none">No Regular Outdoor Fitness</option>
            </select>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-800 flex justify-end gap-2">
          <Button type="button" variant="primary" size="md" onClick={onClose}>
            Apply &amp; View Decisions
          </Button>
        </div>
      </div>
    </div>
  );
}
