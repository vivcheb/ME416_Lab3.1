import type {
  BridgeConnectionState,
  BrokerConnectionState,
  CameraConnectionState,
  RoomStatus,
  VideoSourceType,
} from '../core/types';
import { ActivityScale } from './ActivityScale';

interface StatusStripProps {
  roomStatus: RoomStatus;
  rawRoomStatus: RoomStatus;
  offlineReason?: string | null;
  totalPeople: number;
  calmCount: number;
  chaoticCount: number;
  rating: number;
  mqttTopic: string;
  cameraState: CameraConnectionState;
  bridgeState: BridgeConnectionState;
  brokerState: BrokerConnectionState;
  source: VideoSourceType;
  brokerHostLabel: string;
  cleaningPauseRemainingSec?: number;
}

const ROOM_STATUS_THEMES: Record<
  RoomStatus,
  {
    label: string;
    glyph: string;
    subtitle: string;
    surface: string;
    text: string;
    accentText: string;
    border: string;
  }
> = {
  calm: {
    label: 'Calm',
    glyph: '●',
    subtitle: 'Rating 0–3 · Room is quiet with most people stationary',
    surface: 'from-[#E5FAF4]/92 via-[#EFFCF8]/86 to-[#D7F5EC]/82',
    text: 'text-teal-950',
    accentText: 'text-teal-700',
    border: 'border-teal-200/80',
  },
  mild: {
    label: 'Mild',
    glyph: '◐',
    subtitle: 'Rating >3 to <6 · Light mix of stationary and active movement',
    surface: 'from-[#FEF5DC]/92 via-[#FFF9EB]/86 to-[#FDEAC0]/82',
    text: 'text-amber-950',
    accentText: 'text-amber-700',
    border: 'border-amber-200/80',
  },
  busy: {
    label: 'Busy',
    glyph: '◈',
    subtitle: 'Rating 6–9 · High proportion of people actively moving',
    surface: 'from-[#FFECE0]/92 via-[#FFF4EC]/86 to-[#FDDCC6]/82',
    text: 'text-orange-950',
    accentText: 'text-orange-700',
    border: 'border-orange-200/80',
  },
  chaotic: {
    label: 'Chaotic',
    glyph: '▲',
    subtitle: 'Rating >9 · Nearly everyone in the room is in rapid motion',
    surface: 'from-[#FFE9EF]/92 via-[#FFF2F5]/86 to-[#FFDCE5]/82',
    text: 'text-rose-950',
    accentText: 'text-rose-700',
    border: 'border-rose-200/80',
  },
  empty: {
    label: 'Empty',
    glyph: '○',
    subtitle: 'No confirmed occupants inside the monitored area',
    surface: 'from-[#ECEBFF]/92 via-[#F4F3FF]/86 to-[#E2E0FF]/82',
    text: 'text-indigo-950',
    accentText: 'text-indigo-700',
    border: 'border-indigo-200/80',
  },
  offline: {
    label: 'Offline',
    glyph: '✖',
    subtitle: 'Camera feed unavailable — normal status resumes when frames return',
    surface: 'from-[#ECEFF6]/92 via-[#F4F6FA]/86 to-[#E3E7F0]/82',
    text: 'text-slate-900',
    accentText: 'text-slate-600',
    border: 'border-slate-300/80',
  },
  'needs cleaning': {
    label: 'Needs Cleaning',
    glyph: '✦',
    subtitle: 'Video source paused for 45 seconds — normal tracking resumes automatically',
    surface: 'from-[#E0F4FF]/92 via-[#EEF9FF]/86 to-[#CFEBFB]/82',
    text: 'text-sky-950',
    accentText: 'text-sky-700',
    border: 'border-sky-300/80',
  },
};

function connectionColor(state: string): { dot: string; text: string; label: string } {
  if (state === 'streaming' || state === 'connected') {
    return {
      dot: 'bg-teal-500',
      text: 'text-teal-800',
      label: state === 'streaming' ? 'Streaming' : 'Connected',
    };
  }
  if (state === 'reconnecting') {
    return {
      dot: 'bg-amber-500',
      text: 'text-amber-800',
      label: 'Reconnecting',
    };
  }
  return {
    dot: 'bg-rose-500',
    text: 'text-rose-800',
    label: state === 'offline' ? 'Offline' : 'Disconnected',
  };
}

export function StatusStrip({
  roomStatus,
  rawRoomStatus,
  offlineReason,
  totalPeople,
  calmCount,
  chaoticCount,
  rating,
  mqttTopic,
  cameraState,
  bridgeState,
  brokerState,
  source,
  brokerHostLabel,
  cleaningPauseRemainingSec = 0,
}: StatusStripProps) {
  const theme = ROOM_STATUS_THEMES[roomStatus];
  const camMeta = connectionColor(cameraState);
  const bridgeMeta = connectionColor(bridgeState);
  const brokerMeta = connectionColor(brokerState);

  const isDebouncing =
    rawRoomStatus !== roomStatus &&
    roomStatus !== 'offline' &&
    roomStatus !== 'needs cleaning';

  return (
    <section aria-label="Room activity overview" className="space-y-4">
      {/* Primary Row: Prominent Room Status Banner + 3 Tactile 3D Pastel KPI Chambers */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 items-stretch">
        {/* Prominent Room Status Banner */}
        <div
          className={`lg:col-span-6 rounded-2xl border ${theme.border} bg-gradient-to-br ${theme.surface} p-5 backdrop-blur-xl shadow-[0_12px_28px_-14px_rgba(72,90,136,0.16),0_3px_0_0_rgba(255,255,255,0.7),inset_0_2px_2px_rgba(255,255,255,0.92)] flex flex-col justify-between`}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-medium text-slate-600">Room Activity Status</p>
              <div className="flex items-baseline gap-2.5">
                <span className={`text-xl ${theme.accentText}`} aria-hidden="true">
                  {theme.glyph}
                </span>
                <h1 className={`text-3xl font-bold tracking-tight ${theme.text}`}>
                  {theme.label}
                </h1>
              </div>
            </div>

            {isDebouncing && (
              <span className="font-mono-tabular text-xs font-medium text-slate-600">
                Debouncing → {rawRoomStatus}
              </span>
            )}
            {roomStatus === 'offline' && offlineReason && (
              <span className="font-mono-tabular text-xs font-medium text-slate-700">
                reason: {offlineReason}
              </span>
            )}
            {roomStatus === 'needs cleaning' && cleaningPauseRemainingSec > 0 && (
              <span className="font-mono-tabular text-xs font-semibold text-sky-800">
                Resuming in {cleaningPauseRemainingSec}s
              </span>
            )}
          </div>

          <p className="mt-3 text-sm text-slate-700 leading-snug">{theme.subtitle}</p>
        </div>

        {/* 3 KPI Chambers */}
        <div className="lg:col-span-6 grid grid-cols-3 gap-4">
          <div className="pastel-3d-card rounded-2xl p-5 flex flex-col justify-between">
            <span className="text-xs font-medium text-slate-600">Total People</span>
            <div className="mt-3 flex items-baseline justify-between gap-2">
              <span className="font-mono-tabular text-4xl font-bold tracking-tight text-slate-900">
                {totalPeople}
              </span>
              <span className="text-xs text-slate-500">confirmed</span>
            </div>
          </div>

          <div className="pastel-3d-card rounded-2xl p-5 flex flex-col justify-between">
            <span className="text-xs font-medium text-teal-800">Calm Count</span>
            <div className="mt-3 flex items-baseline justify-between gap-2">
              <span className="font-mono-tabular text-4xl font-bold tracking-tight text-teal-800">
                {calmCount}
              </span>
              <span className="text-xs text-teal-700/80">stationary</span>
            </div>
          </div>

          <div className="pastel-3d-card rounded-2xl p-5 flex flex-col justify-between">
            <span className="text-xs font-medium text-rose-800">Chaotic Count</span>
            <div className="mt-3 flex items-baseline justify-between gap-2">
              <span className="font-mono-tabular text-4xl font-bold tracking-tight text-rose-700">
                {chaoticCount}
              </span>
              <span className="text-xs text-rose-700/80">active</span>
            </div>
          </div>
        </div>
      </div>

      {/* Visual 0 to 10 Activity Rating Scale (0 = Calm, 10 = Chaotic) */}
      <ActivityScale
        rating={rating}
        calmCount={calmCount}
        chaoticCount={chaoticCount}
        roomStatus={roomStatus}
        topic={mqttTopic}
      />

      {/* Clean Unboxed Live Connection Telemetry Row (zero static pill boxes) */}
      <div className="liquid-glass rounded-2xl px-5 py-3 flex flex-wrap items-center justify-between gap-x-8 gap-y-2 text-xs">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <div className="flex items-center gap-2 whitespace-nowrap">
            <span className={`h-2 w-2 rounded-full ${camMeta.dot}`} aria-hidden="true" />
            <span className="text-slate-500">Camera ↔ Bridge</span>
            <span className={`font-semibold ${camMeta.text}`}>{camMeta.label}</span>
            {source !== 'ip_camera' && (
              <span className="text-slate-400">
                ({source === 'simulation' ? 'Sim active' : 'Webcam active'})
              </span>
            )}
          </div>

          <span className="hidden sm:inline text-slate-300" aria-hidden="true">
            ·
          </span>

          <div className="flex items-center gap-2 whitespace-nowrap">
            <span className={`h-2 w-2 rounded-full ${bridgeMeta.dot}`} aria-hidden="true" />
            <span className="text-slate-500">Browser ↔ Bridge</span>
            <span className={`font-semibold ${bridgeMeta.text}`}>{bridgeMeta.label}</span>
          </div>

          <span className="hidden sm:inline text-slate-300" aria-hidden="true">
            ·
          </span>

          <div className="flex items-center gap-2 whitespace-nowrap">
            <span className={`h-2 w-2 rounded-full ${brokerMeta.dot}`} aria-hidden="true" />
            <span className="text-slate-500">Bridge ↔ Broker</span>
            <span className={`font-semibold ${brokerMeta.text}`}>{brokerMeta.label}</span>
            <span className="font-mono-tabular text-slate-500">({brokerHostLabel})</span>
          </div>
        </div>

        <span className="text-slate-500 hidden xl:inline">
          Keep dashboard tab visible in foreground to prevent browser detection throttling
        </span>
      </div>
    </section>
  );
}
