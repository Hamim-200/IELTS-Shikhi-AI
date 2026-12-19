import type { TypingExercise } from "@/lib/games/typing/types";

// The 3 demo passages. They are saved to MongoDB automatically the first time the games open
// (see lib/db/typing-exercises.ts). Teachers' uploads come after them.

export type DemoExercise = Omit<TypingExercise, "id" | "createdBy" | "createdAt" | "updatedAt">;

export const demoExercises: DemoExercise[] = [
  {
    slug: "introducing-yourself",
    title: "Introducing Yourself",
    order: 1,
    isDemo: true,
    passage:
      "Hello, my name is Rafi Ahmed. I am nineteen years old and I am from Dhaka, the capital of Bangladesh. I am a first-year student at a university, where I study business. I live with my parents and my younger sister. In my free time, I enjoy reading novels and playing cricket with my friends. I am learning English because I want to study abroad in the future. I also want to feel confident when I speak with people from other countries. Nice to meet you!",
    passageBn:
      "হ্যালো, আমার নাম রাফি আহমেদ। আমার বয়স উনিশ বছর এবং আমি বাংলাদেশের রাজধানী ঢাকা থেকে এসেছি। আমি একটি বিশ্ববিদ্যালয়ের প্রথম বর্ষের ছাত্র, সেখানে আমি ব্যবসায় শিক্ষা পড়ি। আমি আমার বাবা-মা এবং ছোট বোনের সাথে থাকি। অবসর সময়ে আমি উপন্যাস পড়তে এবং বন্ধুদের সাথে ক্রিকেট খেলতে ভালোবাসি। আমি ইংরেজি শিখছি কারণ আমি ভবিষ্যতে বিদেশে পড়াশোনা করতে চাই। অন্য দেশের মানুষের সাথে কথা বলার সময় আমি আত্মবিশ্বাসী থাকতে চাই। আপনার সাথে পরিচিত হয়ে ভালো লাগলো!",
    keyWords: [
      { word: "capital", meaningBn: "রাজধানী" },
      { word: "university", meaningBn: "বিশ্ববিদ্যালয়" },
      { word: "free time", meaningBn: "অবসর সময়" },
      { word: "enjoy", meaningBn: "উপভোগ করা / ভালোবাসা" },
      { word: "abroad", meaningBn: "বিদেশে" },
      { word: "confident", meaningBn: "আত্মবিশ্বাসী" },
    ],
    questions: [
      "What is your name and how old are you?",
      "Where are you from?",
      "What do you study or do?",
      "Who do you live with?",
      "What do you enjoy doing in your free time?",
      "Why are you learning English?",
    ],
  },
  {
    slug: "my-hometown",
    title: "My Hometown",
    order: 2,
    isDemo: true,
    passage:
      "I come from Sylhet, a green city in the north-east of Bangladesh. It is famous for its tea gardens, rolling hills and friendly people. My neighbourhood is quiet, but the city centre is always busy with shops, restaurants and traffic. One thing I really like about my hometown is the fresh air, especially after the rain. However, the roads can be crowded during rush hour, and public transport is not always reliable. In the future, I hope the city will have better roads and more parks for children.",
    passageBn:
      "আমি বাংলাদেশের উত্তর-পূর্বের সবুজ শহর সিলেট থেকে এসেছি। শহরটি চা বাগান, ঢেউ খেলানো পাহাড় আর বন্ধুসুলভ মানুষের জন্য বিখ্যাত। আমার এলাকা শান্ত, কিন্তু শহরের কেন্দ্র সবসময় দোকান, রেস্টুরেন্ট আর যানবাহনে ব্যস্ত থাকে। আমার শহরের যে জিনিসটা আমার সবচেয়ে ভালো লাগে তা হলো বিশুদ্ধ বাতাস, বিশেষ করে বৃষ্টির পরে। তবে ব্যস্ত সময়ে রাস্তায় ভিড় হয়, আর গণপরিবহন সবসময় নির্ভরযোগ্য নয়। ভবিষ্যতে আমি আশা করি শহরে আরও ভালো রাস্তা আর শিশুদের জন্য আরও পার্ক হবে।",
    keyWords: [
      { word: "famous", meaningBn: "বিখ্যাত" },
      { word: "neighbourhood", meaningBn: "পাড়া / এলাকা" },
      { word: "crowded", meaningBn: "ভিড়পূর্ণ" },
      { word: "rush hour", meaningBn: "অফিস যাওয়া-আসার ব্যস্ত সময়" },
      { word: "reliable", meaningBn: "নির্ভরযোগ্য" },
      { word: "However", meaningBn: "তবে / তবুও" },
    ],
    questions: [
      "Where is your hometown?",
      "What is it famous for?",
      "What do you like most about it?",
      "What problem does it have?",
      "What would you like to change in the future?",
    ],
  },
  {
    slug: "my-hobbies",
    title: "My Hobbies",
    order: 3,
    isDemo: true,
    passage:
      "I have several hobbies, but photography is the one I am most passionate about. I started taking photos about three years ago, when my uncle gave me his old camera. At first, I only took pictures of my family, but gradually I became interested in street photography. On weekends, I usually wander around old Dhaka and capture everyday moments, such as rickshaw pullers resting or children playing cricket in narrow lanes. This hobby has taught me to be patient and to notice small details. It also helps me relax after a stressful week of classes.",
    passageBn:
      "আমার কয়েকটি শখ আছে, তবে ছবি তোলাই আমার সবচেয়ে প্রিয়। প্রায় তিন বছর আগে, যখন আমার চাচা আমাকে তাঁর পুরনো ক্যামেরাটি দেন, তখন থেকে আমি ছবি তোলা শুরু করি। প্রথমে আমি শুধু পরিবারের ছবি তুলতাম, কিন্তু ধীরে ধীরে রাস্তার জীবনের ছবি তোলায় আগ্রহী হয়ে উঠি। ছুটির দিনে আমি সাধারণত পুরান ঢাকায় ঘুরে বেড়াই আর প্রতিদিনের মুহূর্তগুলো ক্যামেরায় ধরে রাখি, যেমন রিকশাচালকদের বিশ্রাম বা সরু গলিতে শিশুদের ক্রিকেট খেলা। এই শখ আমাকে ধৈর্যশীল হতে এবং ছোট ছোট জিনিস খেয়াল করতে শিখিয়েছে। ক্লাসের চাপের একটি সপ্তাহের পর এটি আমাকে আরাম পেতেও সাহায্য করে।",
    keyWords: [
      { word: "passionate", meaningBn: "গভীর আগ্রহী" },
      { word: "gradually", meaningBn: "ধীরে ধীরে" },
      { word: "wander", meaningBn: "ঘুরে বেড়ানো" },
      { word: "capture", meaningBn: "(ছবিতে) ধরে রাখা" },
      { word: "patient", meaningBn: "ধৈর্যশীল" },
      { word: "stressful", meaningBn: "চাপপূর্ণ" },
    ],
    questions: [
      "What is your favourite hobby?",
      "When and how did you start it?",
      "What do you usually do for this hobby?",
      "What has this hobby taught you?",
      "How does it make you feel?",
    ],
  },
];
