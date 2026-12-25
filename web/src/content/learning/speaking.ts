import { BriefcaseBusiness, Coffee, GraduationCap, HandHeart, MessagesSquare, ShoppingBag, Stethoscope, Sun, type LucideIcon } from "lucide-react";

// Topics for talking with the AI friend, and the speaking tests. All questions are our own.
// To add one, copy an entry and give it a new id.

export type TalkTopic = {
  id: string;
  title: string;
  titleBn: string;
  icon: LucideIcon;
  /** The friend's first words. */
  opening: string;
  /** Tells the AI what this conversation is about. */
  scene: string;
  /** Open without a paid plan. */
  free: boolean;
};

export const talkTopics: TalkTopic[] = [
  { id: "about-me", title: "About me", titleBn: "নিজের পরিচয়", icon: HandHeart, free: true, opening: "Hi! I'm Buddy, your English friend. ভুল হলে ভয় নেই, আমি আছি। So, what's your name, and where do you live?", scene: "Getting to know each other: name, home, family, studies, likes and dislikes." },
  { id: "my-day", title: "My day", titleBn: "আমার দিন", icon: Sun, free: false, opening: "Hey, good to see you! আজকের দিনটা কেমন গেল? Tell me, what did you do this morning?", scene: "Daily routine, and what the learner did today and yesterday. Good practice for present simple and past simple." },
  { id: "food", title: "Food and restaurants", titleBn: "খাবার ও রেস্টুরেন্ট", icon: Coffee, free: false, opening: "I'm getting hungry! চলো খাবার নিয়ে কথা বলি। What's your favourite food, and who cooks it best?", scene: "Food, cooking, and later a role play: the learner orders food and you are the waiter." },
  { id: "shopping", title: "Shopping", titleBn: "কেনাকাটা", icon: ShoppingBag, free: false, opening: "Let's play a game. আমি দোকানদার, তুমি কাস্টমার। Hello, welcome to my shop! What are you looking for today?", scene: "A role play: you are a friendly shopkeeper, the learner is the customer. Sizes, colours, prices, asking for a discount." },
  { id: "doctor", title: "At the doctor", titleBn: "ডাক্তারের কাছে", icon: Stethoscope, free: false, opening: "Let's practise a visit to the doctor. এটা শুধু অনুশীলন, আমি আসল ডাক্তার নই। Good morning! Please sit down. What's the problem?", scene: "A role play: you are the doctor, the learner is the patient. Practise words for pain, time and feelings. Never give real medical advice. If the learner seems really ill, tell them to see a real doctor." },
  { id: "studies", title: "School and university", titleBn: "স্কুল ও বিশ্ববিদ্যালয়", icon: GraduationCap, free: false, opening: "Let's talk about your studies. পড়াশোনা কেমন চলছে? What do you study, and which part do you like most?", scene: "Subjects, teachers, exams, friends and plans after studying." },
  { id: "job-interview", title: "Job interview", titleBn: "চাকরির ইন্টারভিউ", icon: BriefcaseBusiness, free: false, opening: "Time for a practice interview. চিন্তা নেই, আমি সাহায্য করব। Good morning, and thank you for coming. Could you tell me a little about yourself?", scene: "A role play: you are a kind interviewer for a first job in Dhaka. Strengths, experience, why this job." },
  { id: "free-talk", title: "Talk about anything", titleBn: "যা খুশি বলো", icon: MessagesSquare, free: false, opening: "Hey! আজ তোমার যা ইচ্ছা তাই নিয়ে কথা বলি। What's on your mind today?", scene: "Free conversation. The learner picks the subject." },
];
export const getTopic = (id: string) => talkTopics.find((topic) => topic.id === id);

export type TestQuestion = { id: string; part: 1 | 2 | 3; text: string; /** Longest answer, in seconds. */ seconds: number };
export type SpeakingTest = {
  id: string;
  title: string;
  about: string;
  free: boolean;
  part1: string[];
  /** The Part 2 card. */
  card: { task: string; points: string[]; end: string };
  part3: string[];
};

export const speakingTests: SpeakingTest[] = [
  {
    id: "test-1", title: "Speaking test 1", about: "Your home, a helpful person, helping others", free: true,
    part1: ["Can you describe the place where you live now?", "What do you like about your neighbourhood?", "Do you spend more time at home or outside? Why?", "What do you usually do at the weekend?", "Would you like to move to a different city one day?"],
    card: { task: "Describe a person who helped you when you had a problem.", points: ["who this person is", "what the problem was", "how they helped you"], end: "and explain how you felt afterwards." },
    part3: ["Why do some people find it hard to ask for help?", "Do you think people in cities help each other less than people in villages?", "How can schools teach children to help others?", "Will technology make people help each other more or less in the future?"],
  },
  {
    id: "test-2", title: "Speaking test 2", about: "Phones, a useful app, technology and life", free: false,
    part1: ["How often do you use your phone?", "What do you use it for most?", "Did you have a phone when you were a child?", "Do you prefer calling people or sending messages?", "Is there anything you dislike about phones?"],
    card: { task: "Describe an app or a website that you find useful.", points: ["what it is", "how you found out about it", "how you use it"], end: "and explain why it is useful to you." },
    part3: ["How has the internet changed the way people learn?", "Should there be a limit on how long children use screens?", "Are older people slower to accept new technology? Why?", "What jobs might disappear because of technology?"],
  },
  {
    id: "test-3", title: "Speaking test 3", about: "Travel, a memorable journey, tourism", free: false,
    part1: ["How do you usually travel to your school or work?", "Do you enjoy long journeys?", "Which part of your country would you like to visit?", "Do you prefer travelling alone or with other people?", "What do you always take with you when you travel?"],
    card: { task: "Describe a journey that you remember well.", points: ["where you went", "who you were with", "what happened on the way"], end: "and explain why you still remember it." },
    part3: ["Why do people like to visit other countries?", "What problems can tourism cause for local people?", "Is it better to travel or to read about a place?", "How could public transport in big cities be improved?"],
  },
];
export const getTest = (id: string) => speakingTests.find((test) => test.id === id);

/** The questions in order, with the time limits of our practice test. */
export function testQuestions(test: SpeakingTest): TestQuestion[] {
  return [
    ...test.part1.map((text, i) => ({ id: `p1-${i + 1}`, part: 1 as const, text, seconds: 45 })),
    { id: "p2", part: 2 as const, text: `${test.card.task} You should say: ${test.card.points.join(", ")}, ${test.card.end}`, seconds: 120 },
    ...test.part3.map((text, i) => ({ id: `p3-${i + 1}`, part: 3 as const, text, seconds: 60 })),
  ];
}
