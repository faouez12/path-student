import { describe, expect, it } from "vitest";
import { computeAudioRoute, getAcousticZoneBadge } from "../audio-routing";

const OPEN_ALL = { boardroom: true, study: true, interview: true };
const CLOSED_ALL = { boardroom: false, study: false, interview: false };
const UNLOCKED_ALL = { boardroom: false, study: false, interview: false };

describe("computeAudioRoute", () => {
  it("gives 100% clear audio for close hall conversations (< 3m)", () => {
    const route = computeAudioRoute([0, 0, 5], [1.5, 0, 5], OPEN_ALL, UNLOCKED_ALL);
    expect(route.gain).toBe(1);
    expect(route.lowPassHz).toBe(20000);
    expect(route.audible).toBe(true);
    expect(route.reason).toBe("hall-proximity");
  });

  it("smoothly attenuates hall voices between 3m and 9m and mutes past 9m", () => {
    const mid = computeAudioRoute([0, 0, 5], [6, 0, 5], OPEN_ALL, UNLOCKED_ALL);
    expect(mid.gain).toBeGreaterThan(0);
    expect(mid.gain).toBeLessThan(1);
    expect(mid.audible).toBe(true);

    const far = computeAudioRoute([-5, 0, 5], [6, 0, 5], OPEN_ALL, UNLOCKED_ALL);
    expect(far.gain).toBe(0);
    expect(far.audible).toBe(false);
    expect(far.reason).toBe("hall-too-far");
  });

  it("keeps flat 100% crisp volume for everyone inside the same room", () => {
    const route = computeAudioRoute([0, 0, -10], [0, 0, -21], CLOSED_ALL, {
      ...UNLOCKED_ALL,
      boardroom: true,
    });
    expect(route.gain).toBe(1);
    expect(route.lowPassHz).toBe(20000);
    expect(route.reason).toBe("same-room");
  });

  it("allows muffled low-volume leak from an open doorway within 4m", () => {
    // Boardroom door is at [0, 0, -9]
    const route = computeAudioRoute([0, 0, -7], [0, 0, -14], OPEN_ALL, UNLOCKED_ALL);
    expect(route.gain).toBeGreaterThan(0);
    expect(route.gain).toBeLessThanOrEqual(0.25);
    expect(route.lowPassHz).toBe(900);
    expect(route.reason).toBe("door-open-leak");
  });

  it("silences open-door spill when hall listener walks far from the door", () => {
    const route = computeAudioRoute([0, 0, 6], [0, 0, -14], OPEN_ALL, UNLOCKED_ALL);
    expect(route.gain).toBe(0);
    expect(route.audible).toBe(false);
  });

  it("hard-isolates closed and locked rooms from the Center Hall (0% leak)", () => {
    const closed = computeAudioRoute([0, 0, -8], [0, 0, -12], CLOSED_ALL, UNLOCKED_ALL);
    expect(closed.gain).toBe(0);
    expect(closed.audible).toBe(false);
    expect(closed.reason).toBe("door-closed-isolated");

    const locked = computeAudioRoute(
      [0, 0, -8],
      [0, 0, -12],
      OPEN_ALL,
      { ...UNLOCKED_ALL, boardroom: true }
    );
    expect(locked.gain).toBe(0);
    expect(locked.audible).toBe(false);
    expect(locked.reason).toBe("door-locked-isolated");
  });

  it("never leaks audio between two different meeting rooms", () => {
    const route = computeAudioRoute([-14, 0, 0], [14, 0, 0], OPEN_ALL, UNLOCKED_ALL);
    expect(route.gain).toBe(0);
    expect(route.audible).toBe(false);
    expect(route.reason).toBe("different-rooms");
  });
});

describe("getAcousticZoneBadge", () => {
  it("labels hall, open room, closed room, and locked room accurately", () => {
    expect(getAcousticZoneBadge("hall", OPEN_ALL, UNLOCKED_ALL)).toEqual({
      label: "Center Hall",
      detail: "Proximity Audio",
      tone: "hall",
    });

    expect(getAcousticZoneBadge("boardroom", OPEN_ALL, UNLOCKED_ALL).tone).toBe("open");
    expect(getAcousticZoneBadge("study", CLOSED_ALL, UNLOCKED_ALL).detail).toBe(
      "Soundproof · Closed"
    );
    expect(
      getAcousticZoneBadge("interview", OPEN_ALL, { ...UNLOCKED_ALL, interview: true }).detail
    ).toBe("Soundproof · Locked");
  });
});
