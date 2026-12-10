import type { OfflinePacket, RoomStatus, TelemetryPacket } from './types.ts';

const VALID_ROOM_STATUSES = new Set<RoomStatus>([
  'calm',
  'mild',
  'busy',
  'chaotic',
  'empty',
  'offline',
  'needs cleaning',
]);
const VALID_OFFLINE_REASONS = new Set(['camera_lost', 'shutdown', 'tab_closed']);

export interface ValidationResult {
  valid: boolean;
  error?: string;
  packet?: TelemetryPacket | OfflinePacket;
}

/**
 * Validates outgoing/incoming telemetry payloads against the Section 6 packet schema.
 * Accepts both full activity packets and compact offline packets.
 */
export function validateTelemetryPacket(input: unknown): ValidationResult {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { valid: false, error: 'Payload must be a JSON object' };
  }

  const obj = input as Record<string, unknown>;
  const roomStatus = obj.room_status;

  if (typeof roomStatus !== 'string' || !VALID_ROOM_STATUSES.has(roomStatus as RoomStatus)) {
    return { valid: false, error: 'Invalid or missing room_status' };
  }

  // Offline packet may omit counts and frame
  if (roomStatus === 'offline') {
    if (obj.reason !== undefined) {
      if (typeof obj.reason !== 'string' || !VALID_OFFLINE_REASONS.has(obj.reason)) {
        return { valid: false, error: 'Invalid offline reason' };
      }
      return {
        valid: true,
        packet: {
          room_status: 'offline',
          reason: obj.reason as 'camera_lost' | 'shutdown' | 'tab_closed',
        },
      };
    }
    return { valid: true, packet: { room_status: 'offline' } };
  }

  // Full telemetry packet validation
  if (typeof obj.timestamp !== 'string' || Number.isNaN(Date.parse(obj.timestamp))) {
    return { valid: false, error: 'Invalid or missing ISO timestamp' };
  }

  if (
    typeof obj.total_people !== 'number' ||
    !Number.isInteger(obj.total_people) ||
    obj.total_people < 0
  ) {
    return { valid: false, error: 'total_people must be a non-negative integer' };
  }

  if (
    typeof obj.calm_count !== 'number' ||
    !Number.isInteger(obj.calm_count) ||
    obj.calm_count < 0
  ) {
    return { valid: false, error: 'calm_count must be a non-negative integer' };
  }

  if (
    typeof obj.chaotic_count !== 'number' ||
    !Number.isInteger(obj.chaotic_count) ||
    obj.chaotic_count < 0
  ) {
    return { valid: false, error: 'chaotic_count must be a non-negative integer' };
  }

  if (obj.calm_count + obj.chaotic_count !== obj.total_people) {
    return { valid: false, error: 'calm_count + chaotic_count must equal total_people' };
  }

  let rating: number;
  if (obj.rating !== undefined) {
    if (
      typeof obj.rating !== 'number' ||
      !Number.isFinite(obj.rating) ||
      obj.rating < 0 ||
      obj.rating > 10
    ) {
      return { valid: false, error: 'rating must be a finite number between 0 and 10' };
    }
    rating = Number(obj.rating.toFixed(1));
  } else {
    rating =
      obj.total_people === 0
        ? 0
        : Number(((obj.chaotic_count / obj.total_people) * 10).toFixed(1));
  }

  if (!obj.frame || typeof obj.frame !== 'object' || Array.isArray(obj.frame)) {
    return { valid: false, error: 'Missing frame dimensions object' };
  }

  const frame = obj.frame as Record<string, unknown>;
  if (
    typeof frame.width !== 'number' ||
    !Number.isInteger(frame.width) ||
    frame.width <= 0 ||
    typeof frame.height !== 'number' ||
    !Number.isInteger(frame.height) ||
    frame.height <= 0
  ) {
    return { valid: false, error: 'frame.width and frame.height must be positive integers' };
  }

  return {
    valid: true,
    packet: {
      timestamp: obj.timestamp,
      room_status: roomStatus as RoomStatus,
      rating,
      total_people: obj.total_people,
      calm_count: obj.calm_count,
      chaotic_count: obj.chaotic_count,
      frame: { width: frame.width, height: frame.height },
    },
  };
}
