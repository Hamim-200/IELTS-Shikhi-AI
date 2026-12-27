// A review from a student or teacher, as the homepage shows it once an admin approved it.
export type Review = {
  id: string;
  name: string;
  /** What they learn or teach, for example "IELTS learner". */
  goal: string;
  rating: 1 | 2 | 3 | 4 | 5;
  text: string;
  teacher?: boolean;
};