import { useState } from 'react';
import { Check, Volume2 } from 'lucide-react';
import { BACKGROUND_OPTIONS, THEME_OPTIONS } from '../data/presets';
import {
  AppSettings,
  ChimeSound,
  GoalMode,
  WeightUnit,
} from '../types/workout';
import { playRestCompleteFeedback } from '../utils/audio';
import { PWAInstallButton } from './PWAInstallButton';

interface SettingsViewProps {
  settings: AppSettings;
  unit: WeightUnit;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onChangeUnit: (unit: WeightUnit) => void;
  onApplyGoalToTemplates: (goalMode: GoalMode) => void;
  onResetDefaults: () => void;
}

const REST_PRESETS = [60, 90, 120, 180];
const KG_INCREMENTS = [1.25, 2.5, 5];
const LB_INCREMENTS = [2.5, 5, 10];
const DELOAD_OPTIONS = [5, 10, 15];
const WEEKLY_TARGETS = [3, 4, 5, 6];

export function SettingsView({
  settings,
  unit,
  onUpdateSettings,
  onChangeUnit,
  onApplyGoalToTemplates,
  onResetDefaults,
}: SettingsViewProps) {
  const [customRestInput, setCustomRestInput] = useState(String(settings.defaultRestSeconds));
  const [goalAppliedToast, setGoalAppliedToast] = useState(false);

  const increments = unit === 'kg' ? KG_INCREMENTS : LB_INCREMENTS;
  const activeIncrement =
    unit === 'kg' ? settings.weightIncrementKg : settings.weightIncrementLb;

  const handleApplyGoal = () => {
    onApplyGoalToTemplates(settings.goalMode);
    setGoalAppliedToast(true);
    window.setTimeout(() => setGoalAppliedToast(false), 2000);
  };

  return (
    <div className="space-y-6 pb-20">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-accent">Preferences &amp; Calibration</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-zinc-50 mt-0.5">
            Settings
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Customize themes, progressive overload math, rest timers, goals, and audio feedback.
          </p>
        </div>

        <button
          type="button"
          onClick={onResetDefaults}
          className="min-h-[44px] px-4 rounded-xl bg-surface-raised hover:bg-hairline text-xs font-medium text-zinc-300 whitespace-nowrap w-fit"
        >
          Reset Default Settings
        </button>
      </div>

      {/* Install App (PWA) */}
      <section className="rounded-2xl border border-hairline bg-surface p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-zinc-100">
            Install KAIZEN App
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Run standalone on your home screen with full offline app-shell caching.
          </p>
        </div>
        <div className="shrink-0">
          <PWAInstallButton variant="card" />
        </div>
      </section>

      {/* 1. Color Themes */}
      <section className="rounded-2xl border border-hairline bg-surface p-5 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-zinc-100">Accent Color Theme</h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Updates buttons, charts, streak rings, and PR confetti immediately.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {THEME_OPTIONS.map((t) => {
            const isSelected = settings.theme === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onUpdateSettings({ theme: t.id })}
                className={`min-h-[64px] p-3.5 rounded-xl border text-left flex items-center gap-3 transition-all active:scale-[0.98] ${
                  isSelected
                    ? 'border-accent bg-accent/10'
                    : 'border-hairline bg-canvas/60 hover:border-zinc-600'
                }`}
              >
                <span
                  className="w-9 h-9 rounded-xl shrink-0 border border-white/15 flex items-center justify-center"
                  style={{
                    background: `linear-gradient(135deg, ${t.fromHex}, ${t.toHex})`,
                  }}
                >
                  {isSelected && <Check className="w-4 h-4 text-zinc-950 stroke-[3]" />}
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-zinc-100 truncate">
                    {t.name}
                  </div>
                  <div className="text-xs text-zinc-400 truncate">{t.vibe}</div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. Background Style */}
      <section className="rounded-2xl border border-hairline bg-surface p-5 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-zinc-100">Background Style</h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Choose your preferred dark canvas contrast profile.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {BACKGROUND_OPTIONS.map((bg) => {
            const isSelected = settings.background === bg.id;
            return (
              <button
                key={bg.id}
                type="button"
                onClick={() => onUpdateSettings({ background: bg.id })}
                className={`min-h-[56px] p-3 rounded-xl border flex items-center gap-3 text-left transition-colors ${
                  isSelected
                    ? 'border-accent bg-accent/10'
                    : 'border-hairline bg-canvas/50 hover:border-zinc-600'
                }`}
              >
                <span
                  className="w-7 h-7 rounded-lg border border-zinc-700 shrink-0"
                  style={{ backgroundColor: bg.hex }}
                />
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-zinc-100 truncate">
                    {bg.name}
                  </div>
                  <div className="font-mono-tabular text-[11px] text-zinc-400">
                    {bg.hex}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* 3. Workout Settings */}
        <section className="rounded-2xl border border-hairline bg-surface p-5 space-y-5">
          <div>
            <h2 className="text-base font-semibold text-zinc-100">Workout Calibration</h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Rest timer defaults, progressive overload steps, and logging inputs.
            </p>
          </div>

          {/* Weight Unit */}
          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-medium text-zinc-100">Weight Unit</div>
              <div className="text-xs text-zinc-400">Kilograms or Pounds</div>
            </div>
            <div className="flex items-center gap-1 p-1 rounded-xl bg-canvas border border-hairline">
              {(['kg', 'lb'] as WeightUnit[]).map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => onChangeUnit(u)}
                  className={`min-h-[40px] px-4 rounded-lg font-mono-tabular text-xs font-semibold ${
                    unit === u
                      ? 'bg-gradient-to-r from-accent to-accent-to text-on-accent'
                      : 'text-zinc-400 hover:text-zinc-100'
                  }`}
                >
                  {u.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          {/* Rest Timer Presets + Custom */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-zinc-100">Default Rest Timer</span>
              <span className="font-mono-tabular text-xs text-accent">
                {settings.defaultRestSeconds}s
              </span>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {REST_PRESETS.map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => {
                    onUpdateSettings({ defaultRestSeconds: sec });
                    setCustomRestInput(String(sec));
                  }}
                  className={`min-h-[44px] rounded-xl border font-mono-tabular text-xs font-semibold ${
                    settings.defaultRestSeconds === sec
                      ? 'border-accent bg-accent/15 text-accent'
                      : 'border-hairline bg-canvas text-zinc-300 hover:border-zinc-600'
                  }`}
                >
                  {sec}s
                </button>
              ))}
              <input
                type="number"
                min={10}
                max={600}
                value={customRestInput}
                onChange={(e) => {
                  setCustomRestInput(e.target.value);
                  const num = parseInt(e.target.value, 10);
                  if (!Number.isNaN(num) && num >= 10) {
                    onUpdateSettings({ defaultRestSeconds: Math.min(600, num) });
                  }
                }}
                aria-label="Custom rest seconds"
                className="min-h-[44px] px-2 rounded-xl border border-hairline bg-canvas font-mono-tabular text-xs text-center text-zinc-100 focus:outline-none focus:border-accent"
              />
            </div>
          </div>

          {/* Weight Increment Size */}
          <div className="space-y-2">
            <div className="text-sm font-medium text-zinc-100">
              Overload Weight Increment ({unit})
            </div>
            <div className="grid grid-cols-3 gap-2">
              {increments.map((inc) => (
                <button
                  key={inc}
                  type="button"
                  onClick={() =>
                    onUpdateSettings(
                      unit === 'kg'
                        ? { weightIncrementKg: inc }
                        : { weightIncrementLb: inc }
                    )
                  }
                  className={`min-h-[44px] rounded-xl border font-mono-tabular text-xs font-semibold ${
                    activeIncrement === inc
                      ? 'border-accent bg-accent/15 text-accent'
                      : 'border-hairline bg-canvas text-zinc-300 hover:border-zinc-600'
                  }`}
                >
                  +{inc} {unit}
                </button>
              ))}
            </div>
          </div>

          {/* Deload % */}
          <div className="space-y-2">
            <div className="text-sm font-medium text-zinc-100">
              Deload Percentage (After 2 Misses)
            </div>
            <div className="grid grid-cols-3 gap-2">
              {DELOAD_OPTIONS.map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => onUpdateSettings({ deloadPercent: pct })}
                  className={`min-h-[44px] rounded-xl border font-mono-tabular text-xs font-semibold ${
                    settings.deloadPercent === pct
                      ? 'border-accent bg-accent/15 text-accent'
                      : 'border-hairline bg-canvas text-zinc-300 hover:border-zinc-600'
                  }`}
                >
                  -{pct}%
                </button>
              ))}
            </div>
          </div>

          {/* RPE Toggle */}
          <div className="flex items-center justify-between gap-4 pt-1">
            <div>
              <div className="text-sm font-medium text-zinc-100">Track Set RPE</div>
              <div className="text-xs text-zinc-400">
                Show Rate of Perceived Exertion selector during workouts
              </div>
            </div>
            <button
              type="button"
              onClick={() => onUpdateSettings({ showRpe: !settings.showRpe })}
              className={`min-h-[44px] min-w-[76px] px-4 rounded-xl border font-semibold text-xs transition-colors ${
                settings.showRpe
                  ? 'bg-gradient-to-r from-accent to-accent-to border-transparent text-on-accent'
                  : 'bg-canvas border-hairline text-zinc-400'
              }`}
            >
              {settings.showRpe ? 'ON' : 'OFF'}
            </button>
          </div>
        </section>

        {/* 4. Goals, Feedback & Tracking */}
        <div className="space-y-5">
          {/* Goals */}
          <section className="rounded-2xl border border-hairline bg-surface p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold text-zinc-100">Training Goals</h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Adjusts target rep ranges and weekly streak ring target.
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-sm font-medium text-zinc-100">Goal Mode</div>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'strength', label: 'Strength', sub: '3–6 reps' },
                    { id: 'hypertrophy', label: 'Hypertrophy', sub: '8–12 reps' },
                    { id: 'endurance', label: 'Endurance', sub: '15+ reps' },
                  ] as const
                ).map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => onUpdateSettings({ goalMode: g.id })}
                    className={`min-h-[54px] p-2.5 rounded-xl border text-center transition-colors ${
                      settings.goalMode === g.id
                        ? 'border-accent bg-accent/15 text-zinc-50'
                        : 'border-hairline bg-canvas text-zinc-300 hover:border-zinc-600'
                    }`}
                  >
                    <div className="text-xs font-semibold">{g.label}</div>
                    <div className="text-[11px] font-mono-tabular text-zinc-400 mt-0.5">
                      {g.sub}
                    </div>
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={handleApplyGoal}
                className="w-full min-h-[42px] mt-1 rounded-xl bg-surface-raised hover:bg-hairline text-xs font-medium text-accent transition-colors"
              >
                {goalAppliedToast
                  ? 'Updated all template rep targets!'
                  : 'Sync Existing Templates to Goal Mode'}
              </button>
            </div>

            <div className="space-y-2">
              <div className="text-sm font-medium text-zinc-100">
                Weekly Workout Target
              </div>
              <div className="grid grid-cols-4 gap-2">
                {WEEKLY_TARGETS.map((days) => (
                  <button
                    key={days}
                    type="button"
                    onClick={() => onUpdateSettings({ weeklyTarget: days })}
                    className={`min-h-[44px] rounded-xl border font-mono-tabular text-xs font-semibold ${
                      settings.weeklyTarget === days
                        ? 'border-accent bg-accent/15 text-accent'
                        : 'border-hairline bg-canvas text-zinc-300 hover:border-zinc-600'
                    }`}
                  >
                    {days} days
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Feedback & Clock */}
          <section className="rounded-2xl border border-hairline bg-surface p-5 space-y-4">
            <h2 className="text-base font-semibold text-zinc-100">
              Timer Audio &amp; Calendar
            </h2>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-zinc-100">Rest Chime Sound</span>
                <button
                  type="button"
                  onClick={() =>
                    playRestCompleteFeedback(
                      settings.chimeSound,
                      settings.vibrateOnTimerEnd
                    )
                  }
                  className="min-h-[36px] px-3 rounded-lg bg-surface-raised hover:bg-hairline text-xs font-medium text-accent flex items-center gap-1.5"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  Test Sound
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(['bell', 'beep', 'gong'] as ChimeSound[]).map((sound) => (
                  <button
                    key={sound}
                    type="button"
                    onClick={() => {
                      onUpdateSettings({ chimeSound: sound });
                      playRestCompleteFeedback(sound, false);
                    }}
                    className={`min-h-[44px] rounded-xl border text-xs font-semibold capitalize ${
                      settings.chimeSound === sound
                        ? 'border-accent bg-accent/15 text-accent'
                        : 'border-hairline bg-canvas text-zinc-300 hover:border-zinc-600'
                    }`}
                  >
                    {sound}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-medium text-zinc-100">
                  Vibrate on Timer End
                </div>
                <div className="text-xs text-zinc-400">Haptic pulse on mobile</div>
              </div>
              <button
                type="button"
                onClick={() =>
                  onUpdateSettings({ vibrateOnTimerEnd: !settings.vibrateOnTimerEnd })
                }
                className={`min-h-[44px] min-w-[76px] px-4 rounded-xl border font-semibold text-xs ${
                  settings.vibrateOnTimerEnd
                    ? 'bg-gradient-to-r from-accent to-accent-to border-transparent text-on-accent'
                    : 'bg-canvas border-hairline text-zinc-400'
                }`}
              >
                {settings.vibrateOnTimerEnd ? 'ON' : 'OFF'}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div>
                <div className="text-xs font-medium text-zinc-400 mb-1.5">
                  Week Start Day
                </div>
                <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-canvas border border-hairline">
                  {(['mon', 'sun'] as const).map((day) => (
                    <button
                      key={day}
                      type="button"
                      onClick={() => onUpdateSettings({ weekStartDay: day })}
                      className={`min-h-[38px] rounded-lg text-xs font-semibold uppercase ${
                        settings.weekStartDay === day
                          ? 'bg-surface-raised text-accent'
                          : 'text-zinc-400'
                      }`}
                    >
                      {day}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-xs font-medium text-zinc-400 mb-1.5">
                  Clock Format
                </div>
                <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-canvas border border-hairline">
                  {(['12h', '24h'] as const).map((fmt) => (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => onUpdateSettings({ clockFormat: fmt })}
                      className={`min-h-[38px] rounded-lg font-mono-tabular text-xs font-semibold ${
                        settings.clockFormat === fmt
                          ? 'bg-surface-raised text-accent'
                          : 'text-zinc-400'
                      }`}
                    >
                      {fmt}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
