import type { RoomStatus } from '../core/types';

interface ActivityScaleProps {
  rating: number; // 0 (calm) to 10 (chaotic)
  calmCount: number;
  chaoticCount: number;
  roomStatus: RoomStatus;
  topic: string;
}

const TICKS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

function describeRating(rating: number, roomStatus: RoomStatus): {
  label: string;
  textClass: string;
} {
  if (roomStatus === 'needs cleaning') {
    return { label: 'Needs Cleaning', textClass: 'text-sky-800' };
  }
  if (roomStatus === 'offline') {
    return { label: 'Offline', textClass: 'text-slate-600' };
  }
  if (roomStatus === 'empty') {
    return { label: 'Empty', textClass: 'text-indigo-700' };
  }
  if (rating <= 3) return { label: 'Calm', textClass: 'text-teal-800' };
  if (rating < 6) return { label: 'Mild', textClass: 'text-amber-800' };
  if (rating <= 9) return { label: 'Busy', textClass: 'text-orange-800' };
  return { label: 'Chaotic', textClass: 'text-rose-800' };
}

/**
 * Tactile Liquid Glass & 3D Pastel 0–10 Activity Rating Scale (0 = Calm, 10 = Chaotic).
 * Computes visual position directly from the calm-to-chaotic balance published over MQTT.
 */
export function ActivityScale({
  rating,
  calmCount,
  chaoticCount,
  roomStatus,
  topic,
}: ActivityScaleProps) {
  const isOffline = roomStatus === 'offline';
  const isCleaning = roomStatus === 'needs cleaning';
  const isInactive = isOffline || isCleaning;
  const clamped = isInactive ? 0 : Math.min(10, Math.max(0, rating));
  const percent = (clamped / 10) * 100;
  const meta = describeRating(clamped, roomStatus);
  const total = calmCount + chaoticCount;

  return (
    <div
      className="liquid-glass rounded-2xl px-5 py-4 space-y-3"
      aria-label="Room activity rating scale from 0 calm to 10 chaotic"
    >
      {/* Top Row: Title + Balance Metadata + Large Tabular Score */}
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
          <h2 className="text-sm font-semibold text-slate-900">Room Activity Rating</h2>
          <span className="text-slate-300" aria-hidden="true">
            ·
          </span>
          <span className={`text-xs font-semibold ${meta.textClass}`}>{meta.label}</span>
          <span className="text-slate-300 hidden sm:inline" aria-hidden="true">
            ·
          </span>
          <span className="text-xs text-slate-500 hidden sm:inline">
            {isCleaning
              ? 'Video paused for cleaning'
              : isOffline
              ? 'Camera offline'
              : total === 0
              ? 'No occupants detected'
              : `${calmCount} stationary vs ${chaoticCount} active`}
          </span>
        </div>

        <div className="flex items-baseline gap-2">
          <span className="font-mono-tabular text-2xl font-bold tracking-tight text-slate-900">
            {isInactive ? '—' : clamped.toFixed(1)}
          </span>
          <span className="font-mono-tabular text-xs font-medium text-slate-500">/ 10</span>
        </div>
      </div>

      {/* 0 to 10 Liquid Glass Gradient Bar & 3D Pastel Marker */}
      <div className="pt-1 pb-0.5">
        <div className="relative h-5 flex items-center">
          {/* Frosted Glass Spectrum Track (0 Mint-Teal -> 5 Pastel Amber -> 10 Coral-Rose) */}
          <div
            className={`relative h-3.5 w-full overflow-hidden rounded-full border border-white/90 shadow-[inset_0_2px_4px_rgba(51,65,85,0.14),0_2px_6px_rgba(72,90,136,0.1)] ${
              isInactive ? 'opacity-45 grayscale' : ''
            }`}
            style={{
              background:
                'linear-gradient(90deg, #5EEAD4 0%, #2DD4BF 20%, #A7F3D0 36%, #FDE68A 50%, #FDBA74 70%, #FB7185 88%, #E11D48 100%)',
            }}
          >
            {/* Top specular liquid-glass sheen */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-1/2 rounded-t-full bg-gradient-to-b from-white/65 to-white/10"
            />
          </div>

          {/* Sculpted 3D Pearlescent Glass Indicator Thumb */}
          {!isInactive && (
            <div
              role="meter"
              aria-label="Room activity rating"
              aria-valuemin={0}
              aria-valuemax={10}
              aria-valuenow={clamped}
              aria-valuetext={`${clamped.toFixed(1)} out of 10 (${meta.label})`}
              className="pointer-events-none absolute top-1/2 left-0 -translate-y-1/2 transition-transform duration-300 ease-out"
              style={{
                width: '100%',
                transform: `translateX(${percent}%)`,
              }}
            >
              <div className="-ml-3 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-gradient-to-br from-white via-[#F4F7FF] to-[#C7D2FE] shadow-[0_6px_14px_-3px_rgba(51,65,85,0.38),inset_0_2px_2px_rgba(255,255,255,0.98)]">
                <span
                  className={`h-2 w-2 rounded-full ${
                    clamped <= 3
                      ? 'bg-teal-600'
                      : clamped < 6
                      ? 'bg-amber-500'
                      : clamped <= 9
                      ? 'bg-orange-500'
                      : 'bg-rose-600'
                  }`}
                />
              </div>
            </div>
          )}
        </div>

        {/* Numbered 0..10 Scale Ticks */}
        <div className="mt-2 flex items-center justify-between px-0.5">
          {TICKS.map((tick) => {
            const isNearest = !isInactive && Math.round(clamped) === tick;
            return (
              <span
                key={tick}
                className={`font-mono-tabular text-[11px] transition-colors ${
                  isNearest ? 'font-bold text-slate-900' : 'text-slate-500'
                }`}
              >
                {tick}
              </span>
            );
          })}
        </div>

        {/* Scale Tier Legend + MQTT Topic Info */}
        <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
            <span className="font-medium text-teal-800">0–3 Calm</span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span className="font-medium text-amber-800">&gt;3–&lt;6 Mild</span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span className="font-medium text-orange-800">6–9 Busy</span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span className="font-medium text-rose-800">&gt;9 Chaotic</span>
          </div>
          <span className="text-slate-500">
            Published on <code className="font-mono-tabular text-slate-700">{topic}</code>
          </span>
        </div>
      </div>
    </div>
  );
}
