// Seven sorties, seven different goals, then the airship. Objectives live on the HUD.
export const SORTIES_7 = [
  { n: 1, name: "FIRST LIGHT PICKUP", goal: "RESCUE: slow pass over the beacon", kind: "rescue", target: 1 },
  { n: 2, name: "MEDICINE RUN", goal: "DROP medicine on the red cross", kind: "drop", target: 1 },
  { n: 3, name: "CANYON GATE RUN", goal: "Thread 4 glowing gates", kind: "gates", target: 4 },
  { n: 4, name: "BALLOON ESCORT", goal: "Escort the balloon, down 2 raiders", kind: "escort", target: 2 },
  { n: 5, name: "STORM CELL THREAD", goal: "Cross the storm, hit 3 gates", kind: "storm", target: 3 },
  { n: 6, name: "TWIN RESCUE", goal: "Rescue 2 crews under fire", kind: "rescue", target: 2 },
  { n: 7, name: "THE IRON LEVIATHAN", goal: "BOSS: break the airship in 3 phases", kind: "boss", target: 1 },
];
export function createSortieState() {
  return { index: 0, progress: 0, rescues: 0, drops: 0, gates: 0, kills: 0, done: false };
}
export function currentSortie(sorties) { return SORTIES_7[Math.min(sorties.index, 6)]; }
export function advanceSortieProgress(sorties, kind) {
  const s = currentSortie(sorties);
  if (kind === "rescue") sorties.rescues++;
  if (kind === "drop") sorties.drops++;
  if (kind === "gates") sorties.gates++;
  if (kind === "kill") sorties.kills++;
  if (s.kind === kind || (s.kind === "escort" && kind === "kill") || (s.kind === "storm" && kind === "gates")) {
    sorties.progress++;
  }
  if (sorties.progress >= s.target) {
    if (sorties.index >= 6) { sorties.done = true; return "all-done"; }
    sorties.index++; sorties.progress = 0;
    return "next-sortie";
  }
  return "progress";
}
export function objectiveText(sorties) {
  const s = currentSortie(sorties);
  return `SORTIE ${s.n}/7 ${s.name} — ${s.goal} (${sorties.progress}/${s.target})`;
}
