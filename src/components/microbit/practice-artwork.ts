import type { Kit } from "./homework";

const artwork = (name: string) =>
  "/microbit/practice/artwork/" + name + ".webp?v=2";
const legacyArtwork = (name: string) =>
  "/microbit/practice/" + name + "-v1.webp?v=2";

const kitArtwork: Record<Kit, string> = {
  board: "/catalog/covers/microbit-v2.webp",
  sensors: "/catalog/covers/microbit-v2.webp",
  traffic: "/catalog/covers/traffic-v2.webp",
  rain: "/catalog/covers/rain-v2.webp",
  magnet: "/catalog/covers/microbit-v2.webp",
  door: "/catalog/covers/microbit-v2.webp",
  sonar: "/catalog/covers/ultrasonic-v2.webp",
  smart: legacyArtwork("distance-alert"),
  parking: legacyArtwork("distance-ruler"),
};

// Artwork follows the stable exercise ID, independent of its position in the list.
const exerciseArtwork: Record<string, string> = {
  "01-0": legacyArtwork("two-buttons"),
  "01-1": legacyArtwork("heartbeat"),
  "01-2": legacyArtwork("dice"),
  "01-3": legacyArtwork("expressions"),
  "01-4": legacyArtwork("name-tag"),
  "si-01-classroom-signal": artwork("signal-choices"),
  "si-01-count-visitors": artwork("tally-counter"),
  "si-01-arrow-guide": artwork("direction-arrows"),
  "si-01-signal-timer": artwork("countdown"),
  "si-01-desk-status": artwork("status-sequence"),

  "02-0": artwork("single-pixel"),
  "02-1": artwork("star-catcher"),
  "02-2": artwork("meteor-dodge"),
  "02-3": artwork("game-score"),
  "02-4": artwork("game-controller"),
  "si-02-edge-guard": artwork("edge-guard"),
  "si-02-moving-target": artwork("moving-target"),
  "si-02-tilt-orientation": artwork("tilt-board"),
  "si-02-escape-lane": artwork("escape-lane"),
  "si-02-three-lives": artwork("three-lives"),

  "03-0": artwork("sensor-selector"),
  "03-1": artwork("compass"),
  "03-2": artwork("light-sensor"),
  "03-3": artwork("hot-temperature"),
  "03-4": artwork("weather-station"),
  "si-03-temperature-levels": artwork("temperature-levels"),
  "si-03-thermal-range": artwork("minimum-temperature"),
  "si-03-compass-target": artwork("compass"),
  "si-03-sound-edge": artwork("clap-counter"),
  "si-03-sensor-selector": artwork("sensor-selector"),

  "04-0": kitArtwork.traffic,
  "04-1": artwork("day-night-light"),
  "04-2": artwork("traffic-timer"),
  "04-3": artwork("pedestrian-crossing"),
  "04-4": artwork("traffic-intersection"),
  "si-04-lamp-check": artwork("three-colors"),
  "si-04-countdown-red": artwork("red-countdown"),
  "si-04-lamp-function": artwork("traffic-cycle"),
  "si-04-light-hysteresis": artwork("day-night-light"),
  "si-04-traffic-mode": artwork("yellow-flash"),

  "si-05-review-buttons": artwork("square-cross"),
  "si-05-find-bug-coordinate": artwork("edge-guard"),
  "si-05-review-sensor": artwork("threshold-test"),
  "si-05-review-traffic": artwork("traffic-timer"),
  "si-05-prototype-plan": artwork("project-plan"),

  "06-0": artwork("magnetic-door"),
  "06-1": artwork("door-keypad"),
  "06-2": artwork("servo-angle"),
  "06-3": artwork("doorbell"),
  "06-4": artwork("magnet-latch"),
  "si-06-magnet-meter": artwork("magnet-meter"),
  "si-06-door-open-warning": artwork("magnet-alert"),
  "si-06-door-angle": artwork("servo-angle"),
  "si-06-door-alarm-latch": artwork("magnet-latch"),
  "si-06-door-counter": artwork("tally-counter"),

  "07-0": artwork("ultrasonic-gate"),
  "07-1": artwork("ultrasonic-warning"),
  "07-2": artwork("rain-icon"),
  "07-3": artwork("rain-gate"),
  "07-4": artwork("parking-barrier"),
  "si-07-distance-zones": artwork("distance-zones"),
  "si-07-hold-door": artwork("servo-switches"),
  "si-07-rain-duration": artwork("rain-timer"),
  "si-07-distance-stable": artwork("distance-threshold"),
  "si-07-weather-gate": artwork("rain-gate"),

  "08-0": artwork("gesture-gate"),
  "08-1": artwork("training-cards"),
  "08-2": artwork("classification"),
  "08-3": artwork("gesture-confirm"),
  "08-4": artwork("smart-house"),
  "si-08-classification-log": artwork("classification"),
  "si-08-data-diversity": artwork("training-cards"),
  "si-08-ai-vote": artwork("gesture-confirm"),
  "si-08-ai-evaluation": artwork("prototype-checks"),
  "si-08-gesture-cancel": artwork("gesture-gate"),

  "si-09-review-magnet": artwork("magnetic-door"),
  "si-09-review-servo": artwork("servo-angle"),
  "si-09-review-distance": artwork("distance-threshold"),
  "si-09-review-combination": artwork("smart-house"),
  "si-09-project-idea": artwork("project-plan"),

  "si-10-prototype-check": artwork("prototype-test"),
  "si-10-prototype-input": artwork("sensor-selector"),
  "si-10-prototype-output": artwork("three-colors"),
  "si-10-prototype-door": artwork("servo-angle"),
  "si-10-prototype-integration": artwork("ultrasonic-gate"),

  "si-11-refactor-states": artwork("traffic-cycle"),
  "si-11-sensor-noise": artwork("threshold-test"),
  "si-11-project-user-control": artwork("servo-switches"),
  "si-11-peer-test": artwork("distance-count-dots"),
  "si-11-status-display": artwork("smart-house"),

  "si-12-startup-recovery": artwork("restart"),
  "si-12-traffic-endurance": artwork("traffic-timer"),
  "si-12-door-failsafe": artwork("ultrasonic-warning"),
  "si-12-backup-check": artwork("project-backup"),
  "si-12-demo-flow": artwork("module-integration"),

  "si-13-demo-story": artwork("project-presentation"),
  "si-13-demo-sensor": artwork("sensor-selector"),
  "si-13-demo-traffic": artwork("traffic-timer"),
  "si-13-demo-questions": artwork("distance-threshold"),
  "si-13-demo-rehearsal": artwork("servo-switches"),

  "si-14-exhibit-welcome": artwork("exhibit-welcome"),
  "si-14-exhibit-visitor": artwork("visitor-count"),
  "si-14-exhibit-feedback": artwork("feedback-vote"),
  "si-14-exhibit-live-test": artwork("traffic-cycle"),
  "si-14-exhibit-improve": artwork("exhibit-feedback"),
};

export function getExerciseArtwork(id: string, kit: Kit): string {
  return exerciseArtwork[id] ?? kitArtwork[kit] ?? kitArtwork.board;
}

const extensionArtwork: Record<string, string[]> = {
  ketnoi: [
    legacyArtwork("two-buttons"),
    artwork("clear-screen"),
    artwork("letter-buttons"),
    artwork("pixel-letter"),
    artwork("brightness"),
    artwork("vertical-control"),
  ],
  den: [
    artwork("traffic-timer"),
    artwork("yellow-flash"),
    artwork("red-start"),
    artwork("red-pulse"),
    artwork("traffic-cycle"),
    artwork("traffic-stop"),
  ],
  mua: [
    artwork("rain-comparison"),
    artwork("rain-icon"),
    artwork("rain-readings"),
    artwork("rain-timer"),
    artwork("rain-confirm"),
    artwork("rain-history"),
  ],
  hongngoai: [
    artwork("ir-states"),
    artwork("ir-counter"),
    artwork("ir-read-button"),
    artwork("ir-duration"),
    artwork("ir-pause"),
    artwork("ir-memory"),
  ],
  sieum: [
    artwork("distance-ruler"),
    artwork("ultrasonic-warning"),
    artwork("distance-average"),
    artwork("distance-minimum"),
    artwork("distance-zones"),
    artwork("distance-counter"),
  ],
};

export function getExtensionArtwork(lesson: string, index: number): string {
  return extensionArtwork[lesson]?.[index] ?? kitArtwork.board;
}
