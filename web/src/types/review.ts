// A student review. Later, reviews come from the database and are shown only once an admin approves them.
export type Review = {
  id: string;
  name: string;
  /** What the student is learning, for example "IELTS learner". */
  goal: string;
  rating: 1 | 2 | 3 | 4 | 5;
  text: string;
  /** True for placeholder reviews that are not from real students. */
  demo?: boolean;
};