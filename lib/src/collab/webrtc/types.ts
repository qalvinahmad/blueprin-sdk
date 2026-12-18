/**
 * @alvinahmad/blueprin-sdk - WebRTC Voice Call & Media Mesh Signaling Types
 *
 * Types for peer-to-peer audio calls, STUN/TURN ICE negotiation,
 * participant presence, mute states, and mesh signaling.
 */

export type CallState =
  | 'idle'
  | 'requesting'
  | 'calling'
  | 'ringing'
  | 'connecting'
  | 'connected'
  | 'ended';

export interface CallParticipant {
  id: string;
  name: string;
  avatar?: string;
  role?: string;
  isMuted: boolean;
  isSpeaking?: boolean;
  isYou: boolean;
  joinedAt?: string;
}

export interface IceServerConfig {
  urls: string | string[];
  username?: string;
  credential?: string;
}

export const DEFAULT_STUN_SERVERS: IceServerConfig[] = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
  { urls: 'stun:stun2.l.google.com:19302' },
  { urls: 'stun:stun3.l.google.com:19302' },
  { urls: 'stun:stun4.l.google.com:19302' },
];

export type SignalingMessageType =
  | 'offer'
  | 'answer'
  | 'ice_candidate'
  | 'mute_state'
  | 'call_request'
  | 'call_ended'
  | 'participant_joined'
  | 'participant_left';

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- payload defaults to `any` in the 1.x API
export interface WebRTCSignalingMessage<T = any> {
  type: SignalingMessageType;
  roomId: string;
  senderId: string;
  senderName?: string;
  senderAvatar?: string;
  targetId?: string;
  payload: T;
  timestamp: string;
}

export interface RTCSessionDescriptionInit {
  type: 'offer' | 'answer' | 'pranswer' | 'rollback';
  sdp: string;
}

export interface RTCIceCandidateInit {
  candidate: string;
  sdpMid?: string | null;
  sdpMLineIndex?: number | null;
  usernameFragment?: string | null;
}

export interface VoiceCallOptions {
  /** STUN/TURN ICE server configuration */
  iceServers?: IceServerConfig[];
  /** Audio media track constraints or boolean flag */
  audioConstraints?: boolean | object;
  /** Auto answer incoming ringing calls */
  autoAnswer?: boolean;
  /** Custom signaling send handler */
  onSendSignaling?: (msg: WebRTCSignalingMessage) => void | Promise<void>;
  /** Permit the in-memory mock only for tests/non-browser development. */
  allowMock?: boolean;
  /** Recreate a failed peer connection after ICE failure. */
  reconnectOnIceFailure?: boolean;
}

export interface VoiceCallEvents {
  onStateChange?: (state: CallState) => void;
  onParticipantsChange?: (participants: CallParticipant[]) => void;
  /** Receives the remote `MediaStream` (or the platform's equivalent, e.g. react-native-webrtc). */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- platform-specific stream type; `any` is part of the 1.x API
  onRemoteStream?: (stream: any, participantId: string) => void;
  onError?: (error: Error) => void;
  onMuteChange?: (isMuted: boolean) => void;
  onSpeakingChange?: (userId: string, isSpeaking: boolean) => void;
}
