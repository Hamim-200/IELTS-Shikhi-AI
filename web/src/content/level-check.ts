import "server-only";

// The level check questions. Edit or add questions here.
// This file stays on the server, so the answers are never in the page.
//
// Every level has two sets (a and b) of six questions, so a second try isn't the same test.
// - "options": the FIRST one is the correct answer. The page shows them in a mixed order.
// - "why": a short reason in Bangla, shown after the test.
// - "script": what is said in a listening question. After changing one, make its sound file again:
//   public/level-check/<level>-<set>.mp3, for example a2-b.mp3.

export type CheckSkill = "grammar" | "vocabulary" | "reading" | "listening";
type Question = { skill: CheckSkill; ask: string; text?: string; script?: string; options: [string, string, string, string]; why: string };
type Sets = { a: Question[]; b: Question[] };

const GAP = "Choose the best word or words for the gap.";
const grammar = (text: string, options: Question["options"], why: string): Question => ({ skill: "grammar", ask: GAP, text, options, why });
const vocabulary = (text: string, options: Question["options"], why: string): Question => ({ skill: "vocabulary", ask: GAP, text, options, why });
const reading = (text: string, ask: string, options: Question["options"], why: string): Question => ({ skill: "reading", ask, text, options, why });
const listening = (script: string, ask: string, options: Question["options"], why: string): Question => ({ skill: "listening", ask, script, options, why });

export const checkQuestions: Record<"A1" | "A2" | "B1" | "B2" | "C1", Sets> = {
  A1: {
    a: [
      grammar("My sister ___ a doctor.", ["is", "are", "am", "be"], "My sister মানে she, তাই is বসে।"),
      grammar("___ you like tea?", ["Do", "Does", "Are", "Is"], "you এর সঙ্গে like থাকলে প্রশ্ন শুরু হয় Do দিয়ে।"),
      grammar("There ___ two books on the table.", ["are", "is", "be", "has"], "দুটি বই, মানে একের বেশি, তাই There are।"),
      vocabulary("I am thirsty. Can I have some ___?", ["water", "rice", "bread", "shoes"], "thirsty মানে তৃষ্ণার্ত, তাই water।"),
      reading("Hi Rafi, I'm at the library. Come at 4 o'clock. Bring your blue bag. Mitu", "Where is Mitu?", ["At the library", "At home", "At school", "At a shop"], "মিতু লিখেছে: I'm at the library।"),
      listening("Woman: Excuse me, how much is this pen?\nMan: It's fifteen taka.", "How much is the pen?", ["15 taka", "50 taka", "5 taka", "13 taka"], "fifteen মানে ১৫, আর fifty মানে ৫০।"),
    ],
    b: [
      grammar("He ___ football every Friday.", ["plays", "play", "playing", "is play"], "he এর সঙ্গে নিয়মিত কাজে verb এর শেষে s বসে।"),
      grammar("This is my brother. ___ name is Karim.", ["His", "He", "Her", "Him"], "ভাইয়ের নাম, মানে তার (ছেলে) নাম: His name।"),
      grammar("She can ___ very well.", ["swim", "swims", "swimming", "to swim"], "can এর পরে verb এর মূল রূপ বসে।"),
      vocabulary("The day after Monday is ___.", ["Tuesday", "Sunday", "Thursday", "Wednesday"], "Monday এর পরের দিন Tuesday।"),
      reading("SHOP HOURS\nSunday to Thursday: 9 am to 8 pm\nFriday: closed\nSaturday: 10 am to 6 pm", "When can you buy something here?", ["Saturday at 11 am", "Friday at 11 am", "Saturday at 7 pm", "Sunday at 8 am"], "শনিবার দোকান সকাল ১০টা থেকে সন্ধ্যা ৬টা পর্যন্ত খোলা।"),
      listening("Man: Excuse me, where's the bank?\nWoman: It's next to the post office, opposite the school.", "Where is the bank?", ["Next to the post office", "Next to the school", "Opposite the post office", "Inside the school"], "next to মানে পাশে, opposite মানে উল্টো দিকে।"),
    ],
  },
  A2: {
    a: [
      grammar("We ___ to Cox's Bazar last winter.", ["went", "go", "have gone", "were go"], "last winter শেষ হয়ে যাওয়া সময়, তাই went।"),
      grammar("This phone is ___ than my old one.", ["cheaper", "more cheap", "cheapest", "cheap"], "than দিয়ে তুলনা, আর cheap ছোট শব্দ, তাই cheaper।"),
      grammar("I'm tired, so I ___ go to bed early tonight.", ["am going to", "going to", "am go to", "will to"], "পরিকল্পনার কথা বলতে am/is/are + going to।"),
      vocabulary("It's raining. Don't forget your ___.", ["umbrella", "sunglasses", "pillow", "ticket"], "বৃষ্টিতে লাগে umbrella, মানে ছাতা।"),
      reading("Nusrat works in a small clinic. She used to go by bus, but the bus was late three times last week, so now she cycles. It takes the same time, and she feels healthier.", "Why did Nusrat change how she travels?", ["The bus was often late", "The clinic moved", "The bus was expensive", "Cycling is much faster"], "বাস সপ্তাহে তিনবার দেরি করেছে। সাইকেলে একই সময় লাগে, কম নয়।"),
      listening("Woman: Hello, can I change my appointment? It's on Tuesday at ten.\nMan: Let me see. Tuesday afternoon is full. How about Wednesday at half past nine?\nWoman: Yes, that's fine.", "When is the new appointment?", ["Wednesday at 9:30", "Tuesday at 10:00", "Tuesday afternoon", "Wednesday at 10:30"], "half past nine মানে সাড়ে নয়টা।"),
    ],
    b: [
      grammar("I was cooking when the phone ___.", ["rang", "was ringing", "rings", "has rung"], "চলমান কাজের মাঝে হঠাৎ কিছু ঘটলে past simple: rang।"),
      grammar("You ___ wear a helmet on a motorbike. It's the law.", ["must", "might", "could", "would"], "আইন, মানে করতেই হবে: must।"),
      grammar("How ___ milk do we need?", ["much", "many", "few", "lot"], "milk গোনা যায় না, তাই much।"),
      vocabulary("Could you ___ me your pen for a minute? I'll give it back.", ["lend", "borrow", "keep", "owe"], "lend মানে ধার দেওয়া, borrow মানে ধার নেওয়া।"),
      reading("To all students: the computer lab is closed this week for repairs. You can use the computers in the library from 2 pm to 5 pm. Please bring your student card.", "How can students use a computer this week?", ["Go to the library with their card", "Go to the lab after 2 pm", "Wait until the lab is repaired", "Bring their own computer"], "ল্যাব বন্ধ, তাই কার্ড নিয়ে লাইব্রেরিতে যেতে হবে।"),
      listening("Man: How was the film?\nWoman: The actors were good, but it was far too long. I nearly fell asleep.", "What was the problem with the film?", ["It was too long", "The actors were bad", "It was too loud", "It was too short"], "far too long মানে অনেক বেশি লম্বা।"),
    ],
  },
  B1: {
    a: [
      grammar("I ___ in this house since 2015.", ["have lived", "lived", "live", "am living"], "since দিয়ে অতীতে শুরু হয়ে এখনও চলছে, তাই have lived।"),
      grammar("If it rains tomorrow, we ___ at home.", ["will stay", "would stay", "stayed", "had stayed"], "সত্যিই ঘটতে পারে এমন ভবিষ্যৎ: If + present, will + verb।"),
      grammar("The bridge ___ in 1998.", ["was built", "built", "has built", "has been built"], "সেতু নিজে বানায় না, তাই passive। আর নির্দিষ্ট অতীত সময় বলে was built।"),
      vocabulary("The meeting was ___ off because the manager was ill.", ["called", "taken", "turned", "got"], "call off মানে বাতিল করা।"),
      reading("Cafés that were once empty on weekdays are now busy with people working on laptops. Not everyone is pleased, though. Some owners say these customers buy one coffee and stay all afternoon, so there is no room for others.", "What problem do some owners describe?", ["Some customers stay long but spend little", "Cafés are empty on weekdays", "Coffee has become too expensive", "Customers complain about the noise"], "একটা কফি কিনে সারা বিকেল বসে থাকে: বেশি সময়, কম খরচ।"),
      listening("Man: Did you get the job?\nWoman: They offered it to me, but I said no. The pay was good and I liked the team, but I'd have to travel two hours each way.", "Why did she say no?", ["The journey was too long", "The pay was too low", "She didn't like the team", "They chose someone else"], "প্রতিবার দুই ঘণ্টা যাতায়াত করতে হতো।"),
    ],
    b: [
      grammar("The woman ___ lives next door is a nurse.", ["who", "which", "whose", "she"], "মানুষের কথা জুড়তে who, জিনিসের বেলায় which।"),
      grammar("He asked me where I ___.", ["worked", "did work", "do work", "working"], "reported speech এ প্রশ্নের do/did থাকে না, আর tense এক ধাপ পেছায়।"),
      grammar("I'm not used to ___ up so early.", ["getting", "get", "got", "be getting"], "be used to এর পরে verb + ing বসে।"),
      vocabulary("I'm looking ___ to seeing you again.", ["forward", "after", "up", "through"], "look forward to মানে আগ্রহ নিয়ে অপেক্ষা করা।"),
      reading("When Tania began learning to cook, she followed every recipe exactly. After a few months she started changing small things: less salt here, more lemon there. Some meals were a disaster, but she says those taught her more than the successful ones.", "What does Tania say?", ["She learned most from meals that went wrong", "Recipes should always be followed", "She never made mistakes", "Cooking takes too much time"], "disaster হওয়া রান্নাগুলোই বেশি শিখিয়েছে।"),
      listening("Woman: This is a message for passengers on the six fifteen train to Sylhet. Because of a signal problem, this train will now leave from platform four, not platform two. It is expected to leave about twenty minutes late.", "What has changed?", ["The platform and the time", "Only the platform", "Only the time", "The place the train goes to"], "প্ল্যাটফর্ম দুই থেকে চার হয়েছে, আর ট্রেন ২০ মিনিট দেরিতে ছাড়বে।"),
    ],
  },
  B2: {
    a: [
      grammar("If I had known about the traffic, I ___ earlier.", ["would have left", "would leave", "had left", "will have left"], "অতীতে যা ঘটেনি: If + had + V3, would have + V3।"),
      grammar("By the time we arrived, the film ___.", ["had already started", "has already started", "already starts", "would already start"], "দুটি অতীত ঘটনার মধ্যে আগেরটিতে had + V3।"),
      grammar("She suggested ___ the meeting until Monday.", ["postponing", "to postpone", "postpone", "us to postpone"], "suggest এর পরে verb + ing বসে।"),
      vocabulary("The new law will have a major ___ on small businesses.", ["impact", "affect", "cause", "outcome"], "have an impact on একসঙ্গে বসে। affect সাধারণত verb।"),
      reading("Cities often respond to traffic by building wider roads. For a short while, journeys become quicker. But quicker journeys attract people who previously took the train or travelled at quieter times, and within a few years the new lanes are as full as the old ones.", "What is the writer's main point?", ["Wider roads don't solve traffic for long", "Trains are quicker than cars", "Cities should build roads faster", "Drivers prefer to travel at quiet times"], "কয়েক বছরের মধ্যেই নতুন লেনও ভরে যায়।"),
      listening("Man: So what did you make of the proposal?\nWoman: Well, the idea itself is sound. I'm just not convinced they've thought through the costs. If they came back with a proper budget, I'd probably support it.", "What is the woman's opinion?", ["She might support it with a clearer budget", "She thinks the idea is bad", "She already supports it fully", "She thinks it costs too little"], "ধারণাটা ভালো (sound), তবে খরচের হিসাব পরিষ্কার নয়।"),
    ],
    b: [
      grammar("He must ___ the message, because he never replied.", ["have missed", "miss", "be missing", "had missed"], "অতীত নিয়ে জোরালো অনুমান: must have + V3।"),
      grammar("I wish I ___ harder when I was at school.", ["had studied", "studied", "have studied", "would study"], "অতীত নিয়ে আফসোস: wish + had + V3।"),
      grammar("___ the heavy rain, the match went ahead.", ["Despite", "Although", "However", "Even"], "Despite এর পরে noun বসে, Although এর পরে পুরো বাক্য।"),
      vocabulary("We need to ___ the problem before it gets worse.", ["tackle", "overtake", "undergo", "commit"], "tackle a problem মানে সমস্যার সমাধানে নামা।"),
      reading("Most people believe they are good at judging whether someone is lying. Studies suggest otherwise: on average, people guess correctly only slightly more than half the time. Even police officers, who tend to be more confident in their judgement, rarely do much better.", "What does the text say about police officers?", ["They are more confident, but hardly more accurate", "They nearly always spot a lie", "They are less confident than other people", "They lie more often than other people"], "আত্মবিশ্বাস বেশি, কিন্তু ফল প্রায় একই (rarely do much better)।"),
      listening("Man: People assume that bees are disappearing because of a single cause, usually pesticides. In fact, researchers point to several pressures acting together: disease, the loss of wild flowers, and changes in the weather. Remove just one, and the problem doesn't go away.", "What is the speaker's main point?", ["Several causes work together", "Pesticides are the only cause", "The weather matters most", "Bees are no longer disappearing"], "several pressures acting together মানে কয়েকটি কারণ একসঙ্গে।"),
    ],
  },
  C1: {
    a: [
      grammar("Not until the results came out ___ how serious the problem was.", ["did we realise", "we realised", "we did realise", "had we realise"], "Not until দিয়ে শুরু হলে মূল অংশে প্রশ্নের মতো ক্রম: did we realise।"),
      grammar("It's high time the government ___ action.", ["took", "will take", "has taken", "taking"], "It's high time এর পরে past simple বসে, মানে এখনই করা উচিত।"),
      grammar("___ more time, we could have finished the survey.", ["Given", "Giving", "To give", "Having given"], "Given more time মানে If we had been given more time।"),
      vocabulary("The evidence is far from ___; more research is needed.", ["conclusive", "exclusive", "inclusive", "excessive"], "conclusive মানে চূড়ান্তভাবে প্রমাণ করে এমন।"),
      reading("The report is careful never to say that the scheme failed. It notes, instead, that outcomes were “mixed” and that “valuable lessons” had been learned, phrases that regular readers of official documents will have little difficulty translating.", "What does the writer suggest about the report?", ["It hides a failure behind polite language", "It proves that the scheme worked", "It was badly translated", "It teaches readers valuable lessons"], "translating এখানে ব্যঙ্গ: ভদ্র ভাষার আড়ালে আসল মানে ব্যর্থতা।"),
      listening("Man: I wouldn't say the lecture was a waste of time, exactly. He clearly knows his subject. It's just that anyone who'd read the book could have given most of it themselves.", "What does the speaker mean?", ["The lecture offered little that was new", "The lecturer didn't know his subject", "The book was too difficult", "Everyone should have read the book first"], "বই পড়া যে কেউ এই লেকচার দিতে পারত, মানে নতুন কিছু ছিল না।"),
    ],
    b: [
      grammar("Rarely ___ such a convincing performance.", ["have I seen", "I have seen", "I saw", "did I saw"], "Rarely দিয়ে শুরু হলে প্রশ্নের মতো ক্রম: have I seen।"),
      grammar("Had it not been for her advice, I ___ the contract.", ["would have signed", "signed", "had signed", "will have signed"], "Had it not been for মানে If it hadn't been for, তাই would have + V3।"),
      grammar("The minister is said ___ the letter before it was published.", ["to have seen", "having seen", "that he saw", "to seeing"], "is said এর পরে আগের ঘটনা বোঝাতে to have + V3।"),
      vocabulary("His argument sounds plausible, but it doesn't ___ up to close inspection.", ["stand", "put", "make", "bring"], "stand up to inspection মানে ভালো করে যাচাই করলেও টিকে থাকা।"),
      reading("Praise for “natural talent” is usually meant kindly. Yet it quietly dismisses the years of unseen work behind a polished performance, and it offers beginners a convenient reason to give up before they have properly begun.", "What is wrong with this kind of praise, according to the writer?", ["It ignores effort and can discourage beginners", "It is usually meant unkindly", "It makes talented people work less", "It is given to too many beginners"], "পেছনের পরিশ্রম অস্বীকার করে, আর নতুনদের হাল ছাড়ার অজুহাত দেয়।"),
      listening("Woman: The survey looks impressive at first glance. Ten thousand responses. But when you ask who responded, it turns out they were all people who'd already bought the product. So what it tells us about the wider public is, frankly, next to nothing.", "What is the problem with the survey?", ["It didn't ask a fair mix of people", "Too few people answered", "Nobody had bought the product", "The results were kept secret"], "শুধু ক্রেতাদের জিজ্ঞেস করা হয়েছে, তাই সাধারণ মানুষের কথা জানা যায় না।"),
    ],
  },
};
