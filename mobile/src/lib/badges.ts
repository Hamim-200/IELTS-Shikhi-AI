const titles: Record<string, string> = {
  "first-steps": "First Steps", bookworm: "Bookworm", "sharp-eye": "Sharp Eye", "accuracy-ace": "Accuracy Ace", "steady-learner": "Steady Learner", "week-warrior": "Week Warrior",
  "first-draft": "First Draft", reviser: "Reviser", "speed-climber": "Speed Climber", explorer: "Explorer", "daily-hero": "Daily Hero",
};
/** A badge's name. New badges on the website still get a readable name here. */
export const badgeTitle = (id: string) => titles[id] ?? id.split("-").map((word) => word[0].toUpperCase() + word.slice(1)).join(" ");
