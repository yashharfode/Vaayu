'use client';

import { UserProfile } from '@/types/userProfile';
import {
  OutdoorExerciseHabitSchema,
  TransportModeSchema,
} from '@/lib/validation/schemas';

interface ProfileFormFieldsProps {
  profile: UserProfile;
  onUpdateProfile: (updated: UserProfile) => void;
}

/**
 * Household vulnerability, commute mode, distance, and workout inputs
 * with Zod-validated enum parsing on selection changes.
 */
export function ProfileFormFields({ profile, onUpdateProfile }: ProfileFormFieldsProps) {
  return (
    <div className="space-y-4 text-xs">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1">
          <label htmlFor="modal-transport-mode" className="text-slate-300 font-semibold block">
            Primary Commute Vehicle
          </label>
          <select
            id="modal-transport-mode"
            value={profile.primaryTransportMode}
            onChange={(e) => {
              const parsed = TransportModeSchema.safeParse(e.target.value);
              if (parsed.success) {
                onUpdateProfile({ ...profile, primaryTransportMode: parsed.data });
              }
            }}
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
          onChange={(e) => {
            const parsed = OutdoorExerciseHabitSchema.safeParse(e.target.value);
            if (parsed.success) {
              onUpdateProfile({ ...profile, outdoorExercise: parsed.data });
            }
          }}
          className="w-full rounded-xl border border-slate-700 bg-slate-800 p-2 text-slate-100"
        >
          <option value="early_morning">Early Morning Outdoor Running/Walking (06:00 - 08:00 AM)</option>
          <option value="evening">Evening Outdoor Activity (06:00 - 08:00 PM)</option>
          <option value="indoor_gym">Indoor Gym / Studio Workout</option>
          <option value="none">No Regular Outdoor Fitness</option>
        </select>
      </div>
    </div>
  );
}
