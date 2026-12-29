import { router } from "expo-router";
import type { Role } from "@/lib/types";

/** Opens a page of the website: as a screen of the app when there is one, otherwise the page itself. */
export function openPath(path: string, role: Role | null, title = "IELTS Shikhi AI") {
  const [clean] = path.split("?");
  const [, area, page = "", id] = clean.split("/");
  if (area === "games" && role) {
    const screens = { "typing-speed-test": "/typing", "word-guess": "/word-guess", "vocabulary-match": "/vocabulary-match", "sentence-builder": "/sentence-builder" } as const;
    return router.push(screens[page as keyof typeof screens] ?? "/games");
  }
  if (area === "dashboard") {
    if (id) {
      if (page === "lessons") return router.push(`/lesson/${id}`);
      if (page === "practice" && role === "student") return router.push(`/practice/${id}`);
      if (page === "feedback" || page === "submissions") return router.push(`/work/${id}`);
    } else {
      const shared: Record<string, string> = { "": "/", profile: "/profile", help: role === "admin" ? "/tickets" : "/help" };
      const own: Record<Role, Record<string, string>> = {
        student: { "learning-path": "/learn", lessons: "/learn", practice: "/practice", "mock-tests": "/mocks", "ai-tutor": "/tutor", vocabulary: "/vocabulary", games: "/games", rewards: "/rewards", progress: "/progress", feedback: "/feedback", schedule: "/schedule" },
        teacher: { assistant: "/assistant", students: "/students", submissions: "/submissions", feedback: "/given-feedback", schedule: "/calendar" },
        admin: { approvals: "/approvals", students: "/people", teachers: "/people", reviews: "/reviews" },
      };
      const screen = shared[page] ?? (role ? own[role][page] : undefined);
      if (screen) return router.push(screen);
    }
  }
  router.push({ pathname: "/web", params: { path, title } });
}
