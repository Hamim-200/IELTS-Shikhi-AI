import type { TypingExercise } from "@/lib/games/typing/types";

// The 3 demo exercises. They are saved to MongoDB once, the first time anyone opens the games
// (see lib/db/typing-exercises.ts). After that, teachers' uploads appear after them in the path.
// Editing this file later does NOT change exercises already in the database.

export type DemoExercise = Omit<TypingExercise, "id" | "createdBy" | "createdAt" | "updatedAt">;

export const demoExercises: DemoExercise[] = [
  {
    slug: "introducing-yourself",
    title: "Introducing Yourself",
    category: "Everyday English",
    subcategory: "About me",
    level: "beginner",
    order: 1,
    isDemo: true,
    status: "published",
    estimatedMinutes: 6,
    passage:
      "Hello, my name is Rafi Ahmed. I am nineteen years old and I am from Dhaka, the capital of Bangladesh. I am a first-year student at a university, where I study business. I live with my parents and my younger sister. In my free time, I enjoy reading novels and playing cricket with my friends. I am learning English because I want to study abroad in the future. I also want to feel confident when I speak with people from other countries. Nice to meet you!",
    instructions:
      "Read the introduction first. Then type it exactly as you see it, with the same capital letters and punctuation. Accuracy matters more than speed, so slow down if you make mistakes.",
    objectives: [
      "Introduce yourself with your name, age, home and studies",
      "Use the present simple to talk about facts and habits",
      "Type capital letters and full stops correctly",
    ],
    vocabulary: [
      { word: "capital", meaningEn: "the most important city of a country", meaningBn: "রাজধানী", example: "Dhaka is the capital of Bangladesh." },
      { word: "university", meaningEn: "a place where people study for a degree", meaningBn: "বিশ্ববিদ্যালয়", example: "She studies at a university in Chattogram." },
      { word: "enjoy", meaningEn: "to like doing something", meaningBn: "উপভোগ করা", example: "I enjoy reading novels." },
      { word: "abroad", meaningEn: "in or to another country", meaningBn: "বিদেশে", example: "He wants to study abroad." },
      { word: "confident", meaningEn: "sure about yourself and your abilities", meaningBn: "আত্মবিশ্বাসী", example: "Practice makes you more confident." },
    ],
    expressions: [
      { phrase: "My name is ...", meaningEn: "a simple way to say your name", meaningBn: "আমার নাম ..." },
      { phrase: "I am from ...", meaningEn: "to say where you come from", meaningBn: "আমি ... থেকে এসেছি" },
      { phrase: "In my free time, I enjoy ...", meaningEn: "to talk about hobbies", meaningBn: "অবসর সময়ে আমি ... উপভোগ করি" },
      { phrase: "Nice to meet you!", meaningEn: "a friendly way to end an introduction", meaningBn: "আপনার সাথে পরিচিত হয়ে ভালো লাগলো!" },
    ],
    grammarTips: [
      "Use the present simple for facts: I live, I study, I enjoy.",
      "After \"enjoy\", use the -ing form: I enjoy reading (not: I enjoy to read).",
      "Write \"I\" with a capital letter, always, even in the middle of a sentence.",
    ],
    completions: [
      { sentence: "Hello, my ___ is Rafi Ahmed.", answer: "name" },
      { sentence: "I am ___ Dhaka, the capital of Bangladesh.", answer: "from" },
      { sentence: "In my free time, I enjoy ___ novels.", answer: "reading" },
      { sentence: "I want to study ___ in the future.", answer: "abroad" },
      { sentence: "I want to feel ___ when I speak English.", answer: "confident" },
    ],
    writingTask: {
      prompt:
        "Now write your own introduction. Say your name, age, where you are from, what you study or do, who you live with, your hobbies, and why you are learning English.",
      minWords: 60,
      hints: ["Start with: Hello, my name is ...", "Use at least 3 words from the vocabulary list", "End with a friendly line"],
    },
  },
  {
    slug: "my-hometown",
    title: "My Hometown",
    category: "IELTS Speaking",
    subcategory: "Part 1: Hometown",
    level: "elementary",
    order: 2,
    isDemo: true,
    status: "published",
    estimatedMinutes: 7,
    passage:
      "I come from Sylhet, a green city in the north-east of Bangladesh. It is famous for its tea gardens, rolling hills and friendly people. My neighbourhood is quiet, but the city centre is always busy with shops, restaurants and traffic. One thing I really like about my hometown is the fresh air, especially after the rain. However, the roads can be crowded during rush hour, and public transport is not always reliable. In the future, I hope the city will have better roads and more parks for children.",
    instructions:
      "Read the description and notice how it moves from facts to opinions. Type it carefully. Watch the commas in lists, like \"shops, restaurants and traffic\".",
    objectives: [
      "Describe a place with adjectives",
      "Give a positive point and a negative point with \"However\"",
      "Answer IELTS Speaking Part 1 questions about your hometown",
    ],
    vocabulary: [
      { word: "famous", meaningEn: "known by many people", meaningBn: "বিখ্যাত", example: "Sylhet is famous for its tea." },
      { word: "neighbourhood", meaningEn: "the area around your home", meaningBn: "পাড়া / এলাকা", example: "My neighbourhood is very quiet." },
      { word: "crowded", meaningEn: "full of people", meaningBn: "ভিড়পূর্ণ", example: "The market is crowded on Fridays." },
      { word: "rush hour", meaningEn: "the busy time when people travel to or from work", meaningBn: "ব্যস্ত সময় (অফিস যাওয়া-আসার সময়)", example: "Avoid the roads during rush hour." },
      { word: "reliable", meaningEn: "something you can trust to work well", meaningBn: "নির্ভরযোগ্য", example: "The bus service is not very reliable." },
    ],
    expressions: [
      { phrase: "I come from ...", meaningBn: "আমি ... থেকে এসেছি" },
      { phrase: "It is famous for ...", meaningBn: "এটি ... এর জন্য বিখ্যাত" },
      { phrase: "One thing I really like about ... is ...", meaningBn: "... এর যে জিনিসটা আমার সবচেয়ে ভালো লাগে তা হলো ..." },
      { phrase: "However, ...", meaningEn: "to add a different or opposite idea", meaningBn: "তবে, ..." },
    ],
    grammarTips: [
      "Use \"However,\" at the start of a sentence, followed by a comma, to show a contrast.",
      "Use \"will\" for hopes about the future: I hope the city will have more parks.",
      "In British English it is \"neighbourhood\" and \"centre\". IELTS accepts British or American spelling, but use one style.",
    ],
    completions: [
      { sentence: "Sylhet is ___ for its tea gardens.", answer: "famous" },
      { sentence: "My ___ is quiet and green.", answer: "neighbourhood", alternatives: ["neighborhood"] },
      { sentence: "The roads can be ___ during rush hour.", answer: "crowded" },
      { sentence: "___, public transport is not always reliable.", answer: "However" },
      { sentence: "I hope the city ___ have more parks.", answer: "will" },
    ],
    writingTask: {
      prompt:
        "Describe your own hometown. Where is it? What is it famous for? What do you like about it, and what would you like to change?",
      minWords: 70,
      hints: ["Use \"It is famous for ...\"", "Give one good point and one problem with \"However\"", "Finish with a hope for the future using \"will\""],
    },
  },
  {
    slug: "my-hobbies",
    title: "My Hobbies",
    category: "IELTS Speaking",
    subcategory: "Part 2: Free time",
    level: "intermediate",
    order: 3,
    isDemo: true,
    status: "published",
    estimatedMinutes: 8,
    passage:
      "I have several hobbies, but photography is the one I am most passionate about. I started taking photos about three years ago, when my uncle gave me his old camera. At first, I only took pictures of my family, but gradually I became interested in street photography. On weekends, I usually wander around old Dhaka and capture everyday moments, such as rickshaw pullers resting or children playing cricket in narrow lanes. This hobby has taught me to be patient and to notice small details. It also helps me relax after a stressful week of classes.",
    instructions:
      "Read the passage and find the past simple verbs (started, gave, took). Type the passage without rushing. Your accuracy decides most of your XP.",
    objectives: [
      "Talk about a hobby: how it started, what you do and why you like it",
      "Use the past simple and present simple together",
      "Prepare for an IELTS Speaking Part 2 cue card about free time",
    ],
    vocabulary: [
      { word: "passionate", meaningEn: "having very strong feelings of liking something", meaningBn: "গভীর আগ্রহী / অনুরাগী", example: "She is passionate about music." },
      { word: "gradually", meaningEn: "slowly, over a period of time", meaningBn: "ধীরে ধীরে", example: "My English improved gradually." },
      { word: "wander", meaningEn: "to walk around slowly without a fixed plan", meaningBn: "ঘুরে বেড়ানো", example: "We wandered around the old town." },
      { word: "capture", meaningEn: "to record something in a photo or film", meaningBn: "ধারণ করা (ছবিতে)", example: "He captured the sunset on camera." },
      { word: "patient", meaningEn: "able to wait calmly", meaningBn: "ধৈর্যশীল", example: "Photography teaches you to be patient." },
    ],
    expressions: [
      { phrase: "... is the one I am most passionate about", meaningBn: "... নিয়েই আমি সবচেয়ে বেশি আগ্রহী" },
      { phrase: "At first, ... but gradually ...", meaningEn: "to show how something changed", meaningBn: "প্রথমে ... কিন্তু ধীরে ধীরে ..." },
      { phrase: "This hobby has taught me to ...", meaningBn: "এই শখ আমাকে ... শিখিয়েছে" },
      { phrase: "It helps me relax", meaningBn: "এটা আমাকে আরাম পেতে সাহায্য করে" },
    ],
    grammarTips: [
      "Past simple for finished actions: I started, my uncle gave, I took.",
      "Present simple for habits: On weekends, I usually wander ... ",
      "\"Has taught me\" is the present perfect: the learning started in the past and is still true now.",
    ],
    completions: [
      { sentence: "Photography is the hobby I am most ___ about.", answer: "passionate" },
      { sentence: "My uncle ___ me his old camera.", answer: "gave" },
      { sentence: "At first I took family photos, but ___ I became interested in street photography.", answer: "gradually" },
      { sentence: "On weekends, I usually ___ around old Dhaka.", answer: "wander" },
      { sentence: "This hobby has ___ me to be patient.", answer: "taught" },
    ],
    writingTask: {
      prompt:
        "Describe a hobby you enjoy. Say what it is, how and when you started it, what you usually do, and why it is important to you.",
      minWords: 90,
      hints: ["Use the past simple for how it started", "Use the present simple for what you usually do", "Try \"This hobby has taught me to ...\""],
    },
  },
];
