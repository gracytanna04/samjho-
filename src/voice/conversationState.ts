// ConversationStateManager: the voice conversation's state machine.
// The UI only ever shows the state stored here, and the state only changes
// when something really happens (permission prompt, recording, network, audio).

export type VoiceState =
  | "IDLE"
  | "PERMISSION_REQUESTED"
  | "LISTENING"
  | "PROCESSING"
  | "RESPONDING"
  | "SPEAKING"
  | "INTERRUPTED"
  | "ERROR";

export type VoiceEvent =
  | { type: "MIC_PRESSED" } // asks for the microphone
  | { type: "PERMISSION_GRANTED" } // recording has started
  | { type: "STOP_LISTENING" } // user finished speaking
  | { type: "TRANSCRIBED" } // text is ready, preparing the answer
  | { type: "AUDIO_STARTED" } // speech is really playing
  | { type: "AUDIO_DONE" } // finished speaking (or nothing to speak)
  | { type: "INTERRUPT" } // RUKO / stop pressed
  | { type: "FAIL" }
  | { type: "RESET" };

const TRANSITIONS: Record<VoiceState, Partial<Record<VoiceEvent["type"], VoiceState>>> = {
  IDLE: { MIC_PRESSED: "PERMISSION_REQUESTED", TRANSCRIBED: "RESPONDING", AUDIO_STARTED: "SPEAKING", FAIL: "ERROR" },
  PERMISSION_REQUESTED: { PERMISSION_GRANTED: "LISTENING", FAIL: "ERROR", INTERRUPT: "INTERRUPTED" },
  LISTENING: { STOP_LISTENING: "PROCESSING", INTERRUPT: "INTERRUPTED", FAIL: "ERROR" },
  PROCESSING: { TRANSCRIBED: "RESPONDING", INTERRUPT: "INTERRUPTED", FAIL: "ERROR" },
  RESPONDING: { AUDIO_STARTED: "SPEAKING", AUDIO_DONE: "IDLE", INTERRUPT: "INTERRUPTED", FAIL: "ERROR" },
  SPEAKING: { AUDIO_DONE: "IDLE", INTERRUPT: "INTERRUPTED", FAIL: "ERROR", MIC_PRESSED: "PERMISSION_REQUESTED" },
  INTERRUPTED: { MIC_PRESSED: "PERMISSION_REQUESTED", RESET: "IDLE", TRANSCRIBED: "RESPONDING", AUDIO_STARTED: "SPEAKING" },
  ERROR: { MIC_PRESSED: "PERMISSION_REQUESTED", RESET: "IDLE", TRANSCRIBED: "RESPONDING" },
};

/** Returns the next state, or the same state if the event doesn't apply. */
export function nextVoiceState(state: VoiceState, event: VoiceEvent): VoiceState {
  if (event.type === "RESET") return "IDLE";
  return TRANSITIONS[state][event.type] ?? state;
}
