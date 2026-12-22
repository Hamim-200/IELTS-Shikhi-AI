import { gap, lesson, mcq, mistake, questions, tfng } from "@/content/learning/build";

// Path to IELTS: lessons for the 10 steps. Written for IELTS Shikhi AI.
// Test facts (parts, timing, word counts) follow the public test format. Check them again before launch.

export const ieltsLessons = [
  lesson({
    id: "ielts-01", stepId: "ielts-step-01", free: true, minutes: 15,
    title: "How the test works", titleBn: "IELTS পরীক্ষা কীভাবে হয়",
    body: `
## Academic or General Training?
- **Academic**: usually for university study and some professional registration.
- **General Training**: usually for work, training or migration.
Always check which one your university or authority asks for. Listening and Speaking are the same in both.

## The four modules
- **Listening**: 4 parts, 40 questions, about 30 minutes. You hear it once.
- **Reading**: 40 questions, 60 minutes. No extra time to copy answers.
- **Writing**: 2 tasks, 60 minutes. Task 2 counts for twice as much as Task 1.
- **Speaking**: 3 parts, 11 to 14 minutes, with an examiner.

## Band scores
Each module gets a band from 0 to 9, in half bands. The overall score is the average of the four, rounded to the nearest half band.
Example: 6.5 + 6.0 + 5.5 + 6.0 = 24. 24 ÷ 4 = **6.0**.

There is no pass or fail, and wrong answers don't lose marks. **Never leave a blank.**`,
    bodyBn: `
**Academic** সাধারণত বিশ্ববিদ্যালয়ে পড়ার জন্য, **General Training** সাধারণত কাজ বা অভিবাসনের জন্য। কোনটি লাগবে, আবেদনের আগে প্রতিষ্ঠানের ওয়েবসাইটে দেখে নিন।

চারটি অংশের গড়ই আপনার overall band। IELTS-এ পাস-ফেল নেই, আর **ভুল উত্তরে নম্বর কাটা যায় না**। তাই কোনো ঘর খালি রাখবেন না।

Reading-এ উত্তর তোলার জন্য আলাদা সময় দেওয়া হয় না। ৬০ মিনিটের মধ্যেই সব লিখতে হবে।`,
    mistakes: [mistake("Leaving a hard question empty", "Always write your best guess", "ভুলের জন্য নম্বর কাটা যায় না, তাই অনুমান করেও লিখুন।")],
    quiz: questions(
      mcq("How long is the Reading test?", ["40 minutes", "50 minutes", "60 minutes", "70 minutes"], 2, "60 minutes, including writing your answers."),
      tfng("You lose marks for wrong answers.", "False", "Wrong answers simply get no mark."),
      mcq("Which writing task counts for more?", ["Task 1", "Task 2", "They are equal", "It depends on the examiner"], 1, "Task 2 has twice the weight."),
      gap("Scores of 6, 6, 7 and 5 give an overall band of ____.", "6|6.0|six", "24 ÷ 4 = 6."),
    ),
  }),
  lesson({
    id: "ielts-02", stepId: "ielts-step-02", minutes: 15,
    title: "Build a study plan you can keep", titleBn: "নিজের পড়ার পরিকল্পনা",
    body: `
## Step 1: Find your starting point
Do one timed Reading and one Listening set. Write down your marks **and** the question types you got wrong.

## Step 2: Work back from your date
Count the weeks you have. Give more time to your weakest module, but touch all four every week.

## Step 3: A simple week
- Sat: Listening + check mistakes
- Sun: Reading + 10 new words
- Mon: Writing Task 2
- Tue: Speaking, record yourself
- Wed: Reading + Listening
- Thu: Writing Task 1
- Fri: review your mistakes, rest

## Step 4: Keep a mistake notebook
Three columns: **my answer, the right answer, why**. Ten minutes with this notebook is often worth more than another practice test.`,
    bodyBn: `
শুধু একের পর এক মক টেস্ট দিলে স্কোর বাড়ে না। **ভুল থেকে শেখাই আসল কাজ।**

একটি খাতায় তিনটি কলাম রাখুন: আমার উত্তর, সঠিক উত্তর, কেন ভুল হলো। ভুলের ধরন বোঝার চেষ্টা করুন: বানান, সময়ের অভাব, নাকি প্রশ্ন না বোঝা?

দুর্বল অংশে বেশি সময় দিন, তবে প্রতি সপ্তাহে চারটি module-ই একবার করে ধরুন।`,
    mistakes: [mistake("One full mock test every day", "One test, then time to study the mistakes", "ভুল বিশ্লেষণ না করলে একই ভুল বারবার হয়।")],
    quiz: questions(
      mcq("What should you record after a practice set?", ["Only your marks", "Marks and the question types you missed", "The time of day", "Nothing"], 1, "The question types tell you what to practise."),
      mcq("What is the third column of the mistake notebook?", ["The date", "Why it was wrong", "Your band", "The page number"], 1, "Knowing why stops you repeating it."),
      tfng("You should practise only your weakest module.", "False", "Give it more time, but keep all four active."),
    ),
  }),
  lesson({
    id: "ielts-03a", stepId: "ielts-step-03", order: 1, minutes: 25,
    title: "Form, note and table completion", titleBn: "ফর্ম ও নোট পূরণ",
    body: `
## Read the instruction first
"**NO MORE THAN TWO WORDS AND/OR A NUMBER**" means three words get no mark, even if the meaning is right.

## Predict before you listen
Look at each gap and decide: noun, number, name, date or place? Singular or plural? *"two ____"* needs a plural noun.

## Spelling and numbers
- Names are often spelled aloud. Practise **A / E / I**, **G / J** and **M / N**.
- "Double L" means LL. In phone numbers, "oh" means 0.
- Postcodes mix letters and numbers.

## The usual trap
Speakers correct themselves: "It's the fourteenth, no, wait, the **fifteenth**." Keep listening until the topic moves on.`,
    bodyBn: `
নির্দেশনায় **NO MORE THAN TWO WORDS** থাকলে তিনটি শব্দ লিখলে নম্বর পাবেন না, অর্থ ঠিক হলেও।

শোনার আগে প্রতিটি ফাঁকা ঘর দেখে ভাবুন: সংখ্যা, নাম, নাকি noun? **two ____** থাকলে বহুবচন লাগবে।

ইংরেজি বর্ণের নামে বাংলাভাষীরা **A–E–I** এবং **G–J** গুলিয়ে ফেলেন। G বলা হয় "জি", J বলা হয় "জেই"। প্রতিদিন পাঁচ মিনিট নাম বানান শুনে লেখার অভ্যাস করুন।`,
    mistakes: [mistake("the city library (limit: two words)", "city library", "শব্দসীমা মানতে অপ্রয়োজনীয় the বাদ দিন।"), mistake("three ticket", "three tickets", "একটি -s বাদ গেলেও উত্তর ভুল ধরা হয়।")],
    quiz: questions(
      mcq("The limit is ONE WORD ONLY. Which answer is safe?", ["a museum", "museum", "the museum", "old museum"], 1, "The article counts as a word."),
      gap("The speaker says \"double seven, oh, four\". Write the number.", "7704", "Double seven = 77, oh = 0, four = 4."),
      mcq("\"Bring two ____.\" What type of word do you need?", ["A verb", "A plural noun", "A date", "An adjective"], 1, "Two needs a plural noun."),
      gap("\"The bus leaves at 8.20. Sorry, 8.40.\" What time does it leave?", "8.40|8:40", "Use the corrected time."),
    ),
  }),
  lesson({
    id: "ielts-03b", stepId: "ielts-step-03", order: 2, minutes: 25,
    title: "Multiple choice and matching", titleBn: "Multiple choice ও matching",
    body: `
## You will hear all the options
In a good multiple choice question, the speaker mentions **every** option. Only one answers the question.

*Question: Why did Karim choose the course?*
A. the price  B. the teacher  C. the location
*"It wasn't cheap, and it's an hour from my house. But I'd read two of Dr Sen's books, so I couldn't miss the chance."* → **B**

## Listen for ideas, not the same words
The recording uses paraphrase:
- "reasonably priced" → affordable
- "I couldn't make it" → was unable to attend
- "packed" → crowded

## Matching
Keep your eyes on two questions at once. If you miss one, **let it go** and catch the next.

## Words that turn the meaning
**but, however, actually, in the end, although, except**`,
    bodyBn: `
অপশনের কোনো শব্দ শুনলেই সেটি বেছে নেবেন না। বক্তা সাধারণত **সব অপশনের কথাই** বলেন, কিন্তু উত্তর হয় একটি।

**but, actually, in the end** শব্দগুলোর পরের অংশে মনোযোগ দিন।

একটি প্রশ্ন মিস হলে সেটি নিয়ে ভাবতে থাকবেন না। ভাবতে ভাবতে আরও দুটি প্রশ্ন চলে যায়। অনুমান করে লিখে পরেরটিতে যান।`,
    mistakes: [mistake("Choosing the option whose word you heard", "Choosing the option with the same meaning", "সঠিক উত্তর সাধারণত অন্য শব্দে বলা হয়।")],
    quiz: questions(
      mcq("\"The hall was packed.\" Which option matches?", ["The hall was empty", "The hall was crowded", "The hall was closed", "Bags were in the hall"], 1, "Packed = very crowded."),
      mcq("\"I was going to take the train, but in the end my cousin drove me.\" How did she travel?", ["By train", "By bus", "By car", "On foot"], 2, "In the end shows the real result."),
      mcq("You missed question 23. What now?", ["Think about it until you remember", "Guess and move to 24", "Leave all the rest", "Ask for a replay"], 1, "The recording plays once."),
    ),
  }),
  lesson({
    id: "ielts-03c", stepId: "ielts-step-03", order: 3, minutes: 20,
    title: "Maps, plans and lectures", titleBn: "ম্যাপ, প্ল্যান ও লেকচার",
    body: `
## Map language
- opposite, next to, between, in the corner
- on your left / right, straight ahead
- go past, turn into, at the far end
- north / south / east / west of

Find **"You are here"** first and follow the route with your pencil.

## Part 4: one long talk
Part 4 has no break in the middle, so use the time before it well.
- Read the headings. They show the order of the talk.
- Listen for signposts: "**Let's turn to** …", "**The second reason is** …", "**To sum up** …"

## Check your answers
Look at spelling, singular/plural and the word limit. Then make sure no line is empty.`,
    bodyBn: `
ম্যাপের প্রশ্নে আগে **You are here** খুঁজে নিন, তারপর পেনসিল দিয়ে পথ ধরে এগোন। বক্তার দৃষ্টিকোণ থেকে left–right ভাবুন।

**opposite** মানে "বিপরীত দিকে, মুখোমুখি", **next to** মানে "ঠিক পাশে"।

Part 4-এ মাঝখানে কোনো বিরতি থাকে না। **"Let's turn to", "The second reason"** শুনলে বুঝবেন নতুন প্রশ্ন শুরু হচ্ছে।`,
    mistakes: [mistake("opposite of the bank", "opposite the bank", "জায়গা বোঝাতে opposite-এর পরে of বসে না।")],
    quiz: questions(
      mcq("\"The café is opposite the library.\" Where is the café?", ["Behind the library", "Facing the library", "Inside the library", "Far from it"], 1, "Opposite = facing, on the other side."),
      mcq("What does \"Let's turn to costs\" tell you?", ["The talk is over", "A new topic starts", "Turn the page", "The speaker made a mistake"], 1, "It is a signpost for a new topic."),
      mcq("What should you find first on a map?", ["The biggest building", "The starting point", "The exit", "The north sign only"], 1, "Everything is described from there."),
    ),
  }),
  lesson({
    id: "ielts-04a", stepId: "ielts-step-04", order: 1, minutes: 25,
    title: "Reading fast and managing 60 minutes", titleBn: "দ্রুত পড়া ও সময় ভাগ",
    body: `
## Split your time
- Passage 1: about 17 minutes
- Passage 2: about 20 minutes
- Passage 3: about 23 minutes

Every question is worth one mark. Don't spend four minutes on one.

## A method that works
1. **Skim** the passage in 2 minutes: title, first sentence of each paragraph, last paragraph.
2. **Read the questions** and underline names, dates and key ideas.
3. **Scan** for the place in the text.
4. **Read closely** there, two or three sentences.

## Words change, names don't
Scan for things that can't be paraphrased: names, dates, numbers and technical words. Other words will appear as synonyms: *children* → "young learners", *rose* → "climbed".

Many question types follow the order of the passage. If question 5 is in paragraph C, question 6 is usually in C or later.`,
    bodyBn: `
প্রতিটি প্রশ্নে এক নম্বর। একটি কঠিন প্রশ্নে চার মিনিট দেওয়ার চেয়ে তিনটি সহজ প্রশ্ন করা ভালো।

পুরো passage খুঁটিয়ে পড়তে যাবেন না। আগে ২ মিনিটে চোখ বুলিয়ে জেনে নিন কোন অনুচ্ছেদে কী আছে। তারপর প্রশ্ন পড়ে সেই জায়গায় ফিরে যান।

**নাম, সাল ও সংখ্যা** বদলায় না, তাই এগুলো ধরে খুঁজুন। অন্য শব্দ সাধারণত সমার্থক শব্দে লেখা থাকে।`,
    mistakes: [mistake("Reading the whole passage slowly, then the questions", "Skim, read the questions, then go back", "এতে একই লেখা দুবার খুঁটিয়ে পড়তে হয় না।")],
    quiz: questions(
      mcq("Which is easiest to scan for?", ["a feeling", "a date", "an opinion", "a reason"], 1, "Dates look the same in the question and the text."),
      mcq("After 4 minutes you still can't find an answer. You should…", ["keep looking", "guess, mark it and move on", "read the passage again", "leave the passage"], 1, "All questions have equal marks."),
      tfng("The words in the question are usually the same as the words in the passage.", "False", "Expect paraphrase."),
    ),
  }),
  lesson({
    id: "ielts-04b", stepId: "ielts-step-04", order: 2, minutes: 30,
    title: "True, False or Not Given", titleBn: "True / False / Not Given",
    body: `
## What each answer means
- **True**: the passage says the same thing.
- **False**: the passage says the opposite, or something that can't be true at the same time.
- **Not Given**: the passage doesn't tell you.

## Example
Text: "*The ferry service began in 1998 and carries mostly local farmers.*"
- The ferry service started in the 1990s. → **True**
- Most passengers are tourists. → **False** (they are farmers)
- The ferry is cheaper than the bus. → **Not Given** (no price comparison)

## Two questions to ask yourself
1. Is this topic in the text at all?
2. If yes, does the text **disagree**, or does it just not say?

## Watch small words
**all, only, always, most, some, first**. "Some farmers use it" doesn't mean "All farmers use it".

Yes / No / Not Given works the same way, but it asks about the **writer's opinion**.`,
    bodyBn: `
**False আর Not Given-এর পার্থক্য:**
- Text যদি উল্টো কথা বলে → **False**
- Text যদি বিষয়টি নিয়ে কিছুই না বলে → **Not Given**

নিজের সাধারণ জ্ঞান ব্যবহার করবেন না। বাস্তবে কথাটি সত্য হলেও passage-এ না থাকলে উত্তর **Not Given**।

**all, only, always, most** শব্দগুলোর নিচে দাগ দিন। বেশির ভাগ সময় ফাঁদটি এখানেই থাকে।`,
    mistakes: [mistake("Not in the text, so I write False", "Not in the text = Not Given", "False লিখতে হলে passage-এ বিপরীত তথ্য থাকতে হবে।")],
    quiz: questions(
      tfng("Text: \"The museum opens every day except Monday.\" Statement: You can visit the museum on Mondays.", "False", "Except Monday means it is closed then."),
      tfng("Text: \"The museum opens every day except Monday.\" Statement: The museum is free for students.", "Not Given", "The text says nothing about prices."),
      tfng("Text: \"Rents have doubled since 2015.\" Statement: Rents are higher now than in 2015.", "True", "Doubled means they are higher."),
      tfng("Text: \"Some villagers opposed the dam.\" Statement: All villagers opposed the dam.", "False", "In this text only some of them opposed it."),
    ),
  }),
  lesson({
    id: "ielts-04c", stepId: "ielts-step-04", order: 3, minutes: 25,
    title: "Matching headings", titleBn: "অনুচ্ছেদের শিরোনাম মেলানো",
    body: `
## The heading is the main idea
A heading covers the **whole** paragraph, not one detail in it.

## Method
1. Read the headings and underline the key idea in each.
2. Read the first two sentences and the last sentence of the paragraph.
3. Say the main idea in five words of your own.
4. Match it to a heading. Do the easy ones first.

## Example
"*Early bicycles were heavy and had no brakes. Riders often fell, and some towns even banned them. It took three decades before a safer design appeared.*"
- A. The first bicycle races ✗
- B. Why towns banned bicycles ✗ (one detail)
- C. **The dangers of early bicycles** ✓

There are always extra headings, so don't force a match.`,
    bodyBn: `
Heading মানে পুরো অনুচ্ছেদের **মূল কথা**, কোনো একটি তথ্য নয়। অনুচ্ছেদে থাকা একটি শব্দ heading-এ দেখেই বেছে নেবেন না।

অনুচ্ছেদ পড়ে নিজেকে জিজ্ঞেস করুন: "**এক কথায় এটি কী নিয়ে?**" বাংলায় ভাবলেও চলবে। তারপর heading মেলান।

সহজগুলো আগে করুন। এতে কঠিনগুলোর জন্য বিকল্প কমে আসে।`,
    mistakes: [mistake("Choosing a heading because one word matches", "Choosing the heading that covers every sentence", "একটি শব্দের মিল প্রায়ই ফাঁদ।")],
    quiz: questions(
      mcq("\"Bees visit thousands of flowers a day. Without them, many fruit crops would fail. Farmers in some regions now rent hives.\" Best heading?", ["How bees make honey", "Why farming depends on bees", "The price of hives", "Types of flowers"], 1, "All three sentences are about farming's need for bees."),
      mcq("What should you read first in a paragraph?", ["Every word", "The first two sentences and the last", "Only the middle", "The names"], 1, "The main idea is often there."),
      tfng("The number of headings is always the same as the number of paragraphs.", "False", "There are extra headings."),
    ),
  }),
  lesson({
    id: "ielts-04d", stepId: "ielts-step-04", order: 4, minutes: 20,
    title: "Completing sentences and summaries", titleBn: "বাক্য ও সারাংশ পূরণ",
    body: `
## Copy exactly
"Choose **ONE WORD ONLY** from the passage" means you copy the word as it is. Don't change *grow* to *growth*.

## Use grammar
The words around the gap tell you what fits.
- "The birds feed on ____." → noun
- "The process is ____ than before." → comparative adjective

## Find the place
The summary paraphrases a part of the text. Look for a name or number near the gap, then read that sentence closely.

## Example
Text: "*The clay is left in the sun for two days, which removes most of its moisture.*"
Summary: "Drying takes away the ____ in the clay." → **moisture**

## General Training
Sections 1 and 2 use notices, adverts and workplace texts. The same skills apply, but answers are often short facts: times, prices and rules.`,
    bodyBn: `
**"from the passage"** লেখা থাকলে শব্দটি হুবহু তুলতে হবে। নিজে থেকে রূপ বদলাবেন না।

শূন্যস্থানের আগে-পরে দেখে শব্দের ধরন ঠিক করুন: **the ____ of** থাকলে noun লাগবে।

উত্তর বসিয়ে পুরো বাক্যটি একবার পড়ুন। ব্যাকরণ না মিললে উত্তরটি ভুল হওয়ার সম্ভাবনাই বেশি।`,
    mistakes: [mistake("moist (text: moisture)", "moisture", "passage-এর শব্দ বদলানো যাবে না।")],
    quiz: questions(
      gap("Text: \"Visitors must leave large bags in the cloakroom.\" Large bags are not allowed inside. They stay in the ____. (ONE WORD)", "cloakroom", "Copy the word from the text."),
      mcq("\"The ____ of the river was measured.\" What type of word fits?", ["verb", "noun", "adverb", "adjective"], 1, "the ____ of needs a noun."),
      gap("Text: \"The fibres are soaked overnight, then twisted into rope.\" The fibres are ____ before they are twisted. (ONE WORD)", "soaked", "Soaked happens first."),
    ),
  }),
  lesson({
    id: "ielts-05a", stepId: "ielts-step-05", order: 1, minutes: 30,
    title: "Academic Task 1: charts and tables", titleBn: "চার্ট ও টেবিল বর্ণনা",
    body: `
## The structure (about 20 minutes, at least 150 words)
1. **Introduction**: say what the chart shows, in your own words.
2. **Overview**: the two biggest patterns, without numbers.
3. **Body 1 and 2**: grouped details with numbers.

No opinion, no reasons and no conclusion about why.

## The overview matters most
"**Overall, mobile internet grew sharply over the period, while fixed-line use changed very little.**"

## Language of change
- rose, climbed, grew / fell, dropped, declined
- sharply, steadily, slightly
- a sharp rise in … / a slight fall in …
- peaked at 60%, remained stable at 20%

## Compare, don't list
✗ In 2010 it was 20. In 2015 it was 35. In 2020 it was 50.
✓ The figure **more than doubled**, from 20 in 2010 to 50 in 2020.`,
    bodyBn: `
Task 1-এ নিজের মতামত বা কারণ লিখবেন না। শুধু **যা দেখা যাচ্ছে** তা-ই লিখুন।

**Overview** ছাড়া ভালো স্কোর পাওয়া কঠিন। এখানে সবচেয়ে বড় দুটি পরিবর্তন লিখুন, কোনো সংখ্যা ছাড়া।

সব সংখ্যা একে একে লিখবেন না। **তুলনা করুন** এবং মিল থাকা তথ্যগুলো একসঙ্গে রাখুন।`,
    mistakes: [mistake("The number of population increased.", "The population increased.", "population নিজেই সংখ্যা বোঝায়।"), mistake("It was increased from 20 to 50.", "It increased from 20 to 50.", "increase এখানে active, তাই was লাগে না।"), mistake("It increased to 30%. (from 20% up by 30 points)", "It increased by 30 points.", "by মানে কতটা বেড়েছে, to মানে কোথায় পৌঁছেছে।")],
    quiz: questions(
      mcq("What belongs in the overview?", ["Exact numbers", "The main patterns", "Your opinion", "Reasons"], 1, "Main patterns, no detailed numbers."),
      gap("Sales rose ____ 40 to 90 units.", "from", "from … to …"),
      mcq("Which sentence is correct?", ["The price was risen.", "The price rose sharply.", "The price sharp rose.", "The price raised."], 1, "rose + adverb"),
      mcq("The figure went from 25 to 50. It…", ["halved", "doubled", "tripled", "remained stable"], 1, "50 is twice 25."),
    ),
  }),
  lesson({
    id: "ielts-05b", stepId: "ielts-step-05", order: 2, minutes: 25,
    title: "Academic Task 1: processes and maps", titleBn: "প্রক্রিয়া ও ম্যাপ বর্ণনা",
    body: `
## Processes
Use the **present simple passive** and order words.
"**First**, the leaves **are picked** by hand. **They are then dried** for several hours. **After that**, they **are rolled** …"

Overview: how many stages, how it starts and how it ends.
"**Overall, there are six stages, beginning with picking the leaves and ending with packaging.**"

## Maps
Compare then and now.
- was replaced by, was converted into, was extended
- was built to the north of, was removed to make way for

"**Overall, the village became more modern, and most of the farmland was replaced by housing.**"

## Choosing the tense
- A process: present simple
- A map from 1990 to 2020: past simple
- A map from 1990 to now: present perfect
- A future plan: will be built / is going to be built`,
    bodyBn: `
Process-এ **কে করছে** তা জরুরি নয়, তাই passive ব্যবহার হয়: The leaves **are dried**।

ধাপগুলো জুড়তে **First, then, after that, once, finally** ব্যবহার করুন, তবে প্রতি বাক্যে একই শব্দ নয়।

Map-এ সময় দেখে tense ঠিক করুন। দুটি সালই অতীতে হলে past simple: The factory **was replaced** by a school।`,
    mistakes: [mistake("The bricks dried in the sun by workers.", "The bricks are dried in the sun.", "passive-এ is/are + V3 লাগে।"), mistake("The farm was replaced to a park.", "The farm was replaced by a park.", "replaced-এর পরে by বসে।")],
    quiz: questions(
      gap("First, the milk ____ heated to 85 degrees.", "is", "Present simple passive: is heated."),
      gap("The old market was converted ____ a car park.", "into", "converted into"),
      mcq("What should the overview of a process mention?", ["Every stage in detail", "The number of stages, the start and the end", "Your opinion", "The history"], 1, "Keep it short and general."),
    ),
  }),
  lesson({
    id: "ielts-05c", stepId: "ielts-step-05", order: 3, minutes: 25,
    title: "General Training Task 1: letters", titleBn: "General Training-এর চিঠি",
    body: `
## Three bullet points, three paragraphs
The task gives you a situation and three points. Cover **all three**, with a detail for each. Write at least 150 words.

## Get the tone right
- **Formal** (someone you don't know): Dear Sir or Madam, → Yours faithfully,
- **Semi-formal** (you know the name): Dear Mr Khan, → Yours sincerely,
- **Informal** (a friend): Dear Rafi, → Best wishes,

## Good openings
- Formal: "I am writing to complain about …"
- Informal: "Thanks for your last message. I'm sorry I took so long to reply!"

## Useful language
- Complaint: I was disappointed to find that …
- Request: I would be grateful if you could …
- Apology: I am sorry for any trouble this caused.
- Suggestion: Why don't we …? (friend) / May I suggest …? (formal)`,
    bodyBn: `
তিনটি bullet point-এর একটি বাদ গেলেও নম্বর কমবে। প্রতিটির জন্য আলাদা অনুচ্ছেদ লিখুন।

চিঠির ভাষা শুরু থেকে শেষ পর্যন্ত একই রকম রাখুন। Formal চিঠিতে **I'm, can't, kids** লিখবেন না।

নাম না জানলে **Dear Sir or Madam → Yours faithfully**। নাম জানলে **Dear Mr Khan → Yours sincerely**।`,
    mistakes: [mistake("Dear Mr Kamal Hossain Khan,", "Dear Mr Khan,", "Mr/Ms-এর পরে শুধু পদবি বসে।"), mistake("I want that you send me the money.", "I would be grateful if you could send me a refund.", "'want that' ভুল গঠন, আর formal চিঠিতে নরমভাবে অনুরোধ করতে হয়।")],
    quiz: questions(
      mcq("You begin with \"Dear Sir or Madam\". How do you end?", ["Best wishes", "Yours faithfully", "Love", "See you"], 1, "Unknown name: Yours faithfully."),
      mcq("Which line fits a formal letter?", ["Gimme a refund.", "I would be grateful for a refund.", "Refund me ASAP!", "Can't you refund?"], 1, "Polite and complete."),
      tfng("You can leave out one bullet point if the letter is long.", "False", "All three points must be covered."),
    ),
  }),
  lesson({
    id: "ielts-06a", stepId: "ielts-step-06", order: 1, minutes: 30,
    title: "Task 2: understand the question and plan", titleBn: "প্রশ্ন বোঝা ও পরিকল্পনা",
    body: `
## Find the question type
- **Opinion**: To what extent do you agree or disagree?
- **Discussion**: Discuss both views and give your own opinion.
- **Problem and solution**: What are the causes? What can be done?
- **Advantages and disadvantages**: Do the advantages outweigh the disadvantages?
- **Two-part**: Why is this? Is it a positive change?

## Five minutes of planning
1. Underline the topic and **the exact question**.
2. Decide your position.
3. Write two main ideas, each with a reason and an example.

## Four-paragraph structure
1. Introduction: paraphrase the topic + your answer
2. Body 1: main idea 1
3. Body 2: main idea 2
4. Conclusion: your answer again, in new words

Suggested time: 5 minutes to plan, 30 to write, 5 to check.`,
    bodyBn: `
অনেকে বিষয় দেখেই লেখা শুরু করেন, **আসল প্রশ্নের উত্তর দেন না**। প্রশ্নের শেষ লাইনটির নিচে দাগ দিন, উত্তর দিতে হবে ঠিক সেটিরই।

৫ মিনিট পরিকল্পনায় দিলে লেখা দ্রুত হয়। শুধু দুটি শক্ত যুক্তি নিন, পাঁচটি দুর্বল যুক্তি নয়।

মুখস্থ essay লিখবেন না। পরীক্ষক তা ধরতে পারেন, আর প্রশ্নের সঙ্গে মেলেও না।`,
    mistakes: [mistake("Writing everything you know about the topic", "Answering the exact question", "Task Response-এ নম্বর নির্ভর করে প্রশ্নের উত্তর দেওয়ার ওপর।")],
    quiz: questions(
      mcq("\"Some think homework is useful. Others disagree. Discuss both views and give your opinion.\" What must you write?", ["Only your view", "Both views and yours", "Only the benefits", "Solutions"], 1, "Three things: view A, view B and your opinion."),
      mcq("How many main ideas are usually enough?", ["One", "Two well-explained ones", "Five short ones", "Seven"], 1, "Depth is better than a long list."),
      mcq("What goes in the introduction?", ["Your examples", "The topic in your own words and your answer", "A quotation", "Statistics"], 1, "Paraphrase + position."),
    ),
  }),
  lesson({
    id: "ielts-06b", stepId: "ielts-step-06", order: 2, minutes: 30,
    title: "Task 2: strong body paragraphs", titleBn: "শক্তিশালী অনুচ্ছেদ লেখা",
    body: `
## One idea, fully explained
**Point → Explain → Example → Link**

"**Free public transport would reduce traffic in large cities.** When travelling by bus costs nothing, many people who now drive short distances would leave their cars at home. In Dhaka, for instance, a commuter who pays for fuel every day would have a clear reason to change. As a result, roads would carry fewer vehicles at busy times."

## Linking without overusing it
- Add: also, in addition
- Contrast: however, while, although
- Result: as a result, therefore
- Example: for instance, such as

One linking word per sentence is plenty. Good order and words like **this** and **these** connect ideas too.

## Careful claims
✗ Everyone uses social media all day.
✓ **Many** young people **tend to** spend several hours a day on social media.`,
    bodyBn: `
প্রতিটি অনুচ্ছেদে একটি বক্তব্য নিন: **বক্তব্য → ব্যাখ্যা → উদাহরণ → ফলাফল**। উদাহরণ বাংলাদেশ থেকে দিলে কোনো অসুবিধা নেই, বরং লেখা স্বাভাবিক হয়।

প্রতি বাক্যে Moreover, Furthermore, Nevertheless বসালে নম্বর বাড়ে না। দরকার হলে তবেই ব্যবহার করুন।

"সবাই", "সব সময়" না লিখে **many people, often, tend to** লিখুন।`,
    mistakes: [mistake("Nowadays, in this modern era of globalization…", "Many cities now face heavy traffic.", "মুখস্থ শুরুর বাক্যে কোনো তথ্য থাকে না, সরাসরি বিষয়ে যান।"), mistake("Peoples are facing many problem.", "People are facing many problems.", "people নিজেই বহুবচন; many-র পরে বহুবচন বসে।")],
    quiz: questions(
      mcq("What comes after the main point?", ["A new point", "An explanation", "The conclusion", "A question"], 1, "Explain why the point is true."),
      mcq("Which claim is the most careful?", ["All teenagers are lazy.", "Teenagers never read.", "Some teenagers read less than before.", "Nobody reads now."], 2, "Some and less than before are easy to defend."),
      gap("Fares went up. ____ a result, fewer people took the train.", "as", "As a result"),
    ),
  }),
  lesson({
    id: "ielts-06c", stepId: "ielts-step-06", order: 3, minutes: 20,
    title: "The four marking criteria", titleBn: "নম্বর দেওয়ার চারটি দিক",
    body: `
Each criterion is a quarter of your Writing score.

## 1. Task Response (Task Achievement in Task 1)
Did you answer every part of the question, with a clear position and developed ideas?

## 2. Coherence and Cohesion
Is it easy to follow? Clear paragraphs, logical order and natural linking.

## 3. Lexical Resource
Is your vocabulary wide enough and used correctly? A simple word used well beats a rare word used wrongly.

## 4. Grammatical Range and Accuracy
A mix of short and long sentences, with few mistakes.

## A five-minute check
- Is every verb in the right tense? Does **he / she / it** have -s?
- a, an, the and plurals
- Is every part of the question answered?
- At least 250 words?`,
    bodyBn: `
চারটি দিকেই সমান নম্বর। শুধু কঠিন শব্দ দিয়ে স্কোর বাড়ে না, ভুল জায়গায় কঠিন শব্দ বসালে বরং নম্বর কমে।

শেষের ৫ মিনিট রাখুন শুধু **ভুল খোঁজার জন্য**। বাংলাভাষীদের সবচেয়ে বেশি ভুল হয় তিন জায়গায়: **article, third person -s, বহুবচন**। আগে এই তিনটি দেখুন।`,
    mistakes: [mistake("The government have to took steps.", "The government has to take steps.", "to-এর পরে ক্রিয়ার মূল রূপ বসে।")],
    quiz: questions(
      mcq("How much does each criterion count?", ["10%", "25%", "40%", "It varies"], 1, "Four equal parts."),
      mcq("Clear paragraphs help which criterion most?", ["Task Response", "Coherence and Cohesion", "Lexical Resource", "Grammar"], 1, "It is about organisation."),
      tfng("Using rare words always gives a higher score.", "False", "Words must be used correctly."),
    ),
  }),
  lesson({
    id: "ielts-07a", stepId: "ielts-step-07", order: 1, minutes: 20,
    title: "Speaking Part 1: short answers with detail", titleBn: "Speaking Part 1",
    body: `
Part 1 lasts 4 to 5 minutes. You answer questions about yourself: home, work or study, and everyday topics.

## Two or three sentences
**Answer + reason + detail**

*Do you like cooking?*
✗ "Yes."
✓ "Yes, I do, mostly at weekends. My mother taught me to make khichuri, so that's my speciality."

## If you don't have an answer ready
- "I've never really thought about that, but I suppose …"
- "Not really, to be honest. …"

There are no right opinions. The examiner listens to your English, not your life.

## Sound natural
Use contractions (**I'm, it's, don't**) and vary your voice. Don't recite a memorised answer.`,
    bodyBn: `
"Yes" বা "No" বলে থেমে যাবেন না। **উত্তর + কারণ + একটি ছোট তথ্য**, মোট দুই-তিন বাক্য।

আবার খুব লম্বা উত্তরও দরকার নেই। Part 1-এ দ্রুত প্রশ্ন বদলায়।

মুখস্থ উত্তর শুনলেই বোঝা যায়। তার বদলে বিষয় ধরে কথা বলার অভ্যাস করুন: ফোনে রেকর্ড করুন, শুনুন, আবার বলুন।`,
    mistakes: [mistake("I am live in Dhaka.", "I live in Dhaka.", "live নিজেই ক্রিয়া, তাই am লাগে না।"), mistake("My hobby is to reading books.", "I enjoy reading. / My hobby is reading.", "এখানে to-এর পরে -ing বসে না।")],
    quiz: questions(
      mcq("Which answer is best? \"Do you use public transport?\"", ["Yes.", "Yes, most days. I take the bus to campus because it's cheaper than a rickshaw.", "Transport is a means of moving people.", "No idea."], 1, "Answer, reason and detail."),
      mcq("How long is Part 1?", ["1–2 minutes", "4–5 minutes", "10 minutes", "14 minutes"], 1, "4 to 5 minutes."),
      tfng("The examiner marks whether your opinions are correct.", "False", "Only your English is marked."),
    ),
  }),
  lesson({
    id: "ielts-07b", stepId: "ielts-step-07", order: 2, minutes: 25,
    title: "Speaking Part 2: the two-minute talk", titleBn: "Part 2: দুই মিনিট কথা বলা",
    body: `
You get a card, **one minute** to prepare and a pencil and paper. Then you speak for **one to two minutes**.

## Use your minute well
Don't write sentences. Write one word for each point on the card, and two details for the last point, usually "explain why".

## Keep going
Tell it like a story: **when → where → who → what happened → how you felt**.
Out of ideas? Compare it with the past, or say what you would do differently.

## Useful lines
- I'd like to talk about …
- What I remember most is …
- Looking back, …
- That's why it means so much to me.

## Practise
Set a timer for two minutes and choose any object in your room. Speak until the timer stops, even if it's hard.`,
    bodyBn: `
এক মিনিটে পুরো বাক্য লিখবেন না, শুধু **মূল শব্দ** লিখুন।

কথা ফুরিয়ে গেলে পাঁচটি প্রশ্ন মনে করুন: **কখন, কোথায়, কে, কী হলো, কেমন লাগল**। প্রতিটির জন্য দুই বাক্য বললেই দুই মিনিট হয়ে যায়।

পরীক্ষক মাঝপথে থামালে ভয় পাবেন না। সময় শেষ হলে সবাইকেই থামানো হয়।`,
    mistakes: [mistake("The card says to describe a person who is my father.", "I'd like to talk about my father.", "কার্ডের ভাষা পড়ে শোনাবেন না, নিজের ভাষায় শুরু করুন।")],
    quiz: questions(
      mcq("How long do you have to prepare?", ["30 seconds", "1 minute", "2 minutes", "No time"], 1, "One minute."),
      mcq("What should you write in your notes?", ["Full sentences", "Key words", "The question again", "Nothing"], 1, "Key words are quicker to use."),
      tfng("If the examiner stops you after two minutes, you have failed.", "False", "It only means the time is up."),
    ),
  }),
  lesson({
    id: "ielts-07c", stepId: "ielts-step-07", order: 3, minutes: 25,
    title: "Speaking Part 3: discussing ideas", titleBn: "Part 3: আলোচনা",
    body: `
Part 3 lasts 4 to 5 minutes. The questions are about **society**, not you.

## Build a longer answer
**Opinion → reason → example → other side**

*Why do fewer people read newspapers?*
"I think it's mainly because news on a phone is free and instant. My parents still buy a paper on Fridays, but most of my friends only read headlines online. That said, I'm not sure they understand the news as well."

## Phrases for different questions
- Comparing: compared with my parents' generation, …
- Predicting: it's likely that … / I doubt that …
- Causes: one reason might be …
- Buying time: that's a difficult question, let me think …

## Didn't understand?
"Sorry, do you mean …?" is fine. Asking once is much better than answering the wrong question.`,
    bodyBn: `
Part 3-এ নিজের কথা নয়, **সমাজের কথা** বলতে হয়। "I" কমিয়ে "people, many families, young people" ব্যবহার করুন।

উত্তরে **মত → কারণ → উদাহরণ → অন্য দিক**, এই চারটি থাকলে উত্তর নিজে থেকেই লম্বা হয়।

প্রশ্ন না বুঝলে জিজ্ঞেস করুন। এতে নম্বর কাটে না, কিন্তু ভুল প্রশ্নের উত্তর দিলে সমস্যা হয়।`,
    mistakes: [mistake("In my opinion, I think that…", "I think… / In my opinion, …", "দুটির অর্থ একই, তাই একটিই যথেষ্ট।")],
    quiz: questions(
      mcq("What are Part 3 questions about?", ["Your family only", "Wider ideas and society", "Grammar rules", "Your exam plans"], 1, "They move from you to general ideas."),
      mcq("Which phrase makes a prediction?", ["Compared with…", "It's likely that…", "One reason is…", "Let me think…"], 1, "It's likely that + future."),
      mcq("You don't understand a question. You should…", ["stay silent", "talk about something else", "ask politely", "say yes"], 2, "Asking is normal in conversation."),
    ),
  }),
  lesson({
    id: "ielts-08", stepId: "ielts-step-08", minutes: 15,
    title: "How to use a mock test", titleBn: "মক টেস্ট কীভাবে কাজে লাগাবেন",
    body: `
## Before
Choose a quiet place, put your phone away and take all the sections in order.

## During
- Never stop the clock.
- Mark questions you guessed. They matter later.

## After: the most useful part
1. Check your answers the same day.
2. Put each mistake in a group: **vocabulary, time, spelling, careless, didn't understand the question**.
3. Study the biggest group for a week.
4. Then take the next test.

A band from a practice test is an **estimate**. The real test can be easier or harder on the day.`,
    bodyBn: `
মক টেস্টের উদ্দেশ্য শুধু স্কোর জানা নয়, **কোথায় নম্বর হারাচ্ছেন** তা খুঁজে বের করা।

ভুলগুলো পাঁচ ভাগে ভাগ করুন: শব্দ না জানা, সময়ের অভাব, বানান, অসাবধানতা, প্রশ্ন না বোঝা। যে ভাগে ভুল সবচেয়ে বেশি, পরের সপ্তাহে সেটির ওপর কাজ করুন।

যেগুলো অনুমানে সঠিক হয়েছে, সেগুলোও দেখুন। পরের বার ভাগ্য সহায় না-ও হতে পারে।`,
    mistakes: [mistake("Pausing the test to look up a word", "Finishing first, then checking the word", "বিরতি দিলে আসল পরীক্ষার চাপ বোঝা যায় না।")],
    quiz: questions(
      mcq("What is the most useful part of a mock test?", ["The score", "Studying your mistakes", "Finishing early", "The certificate"], 1, "Mistakes show what to practise."),
      tfng("A practice band is an official score.", "False", "It is only an estimate."),
    ),
  }),
  lesson({
    id: "ielts-09", stepId: "ielts-step-09", minutes: 15,
    title: "Learn from feedback", titleBn: "ফিডব্যাক থেকে শেখা",
    body: `
## Read it twice
First for the message, then for the details. Pick **one or two** things to change, not ten.

## Rewrite
Take the same task and write it again with those changes. A second version teaches you more than a new topic.

## Teacher and AI feedback
- **AI** is quick and good at finding grammar mistakes. It can also be wrong.
- **A teacher** understands your ideas and your goal.
Use both. If they disagree, ask your teacher.

## Your top five
Keep a list of your five most common mistakes and read it before every task.`,
    bodyBn: `
ফিডব্যাক পড়েই রেখে দেবেন না। একই প্রশ্নের উত্তর **আবার লিখুন**। দ্বিতীয়বার লেখাতেই আসল উন্নতি হয়।

একসঙ্গে দশটি ভুল ঠিক করতে যাবেন না, এক-দুটি বেছে নিন।

AI দ্রুত ব্যাকরণের ভুল ধরতে পারে, কিন্তু সব সময় ঠিক বলে না। সন্দেহ হলে শিক্ষককে জিজ্ঞেস করুন।`,
    mistakes: [mistake("Reading feedback and starting a new topic", "Rewriting the same answer first", "একই লেখা আবার লিখলে ভুলটি মনে গেঁথে যায়।")],
    quiz: questions(
      mcq("After feedback, what should you do first?", ["Start a new topic", "Rewrite the same task", "Learn 100 words", "Take a mock test"], 1, "Use the feedback straight away."),
      tfng("AI feedback is always right.", "False", "Check with your teacher if you are unsure."),
    ),
  }),
  lesson({
    id: "ielts-10", stepId: "ielts-step-10", minutes: 15,
    title: "Your exam-day plan", titleBn: "পরীক্ষার দিনের প্রস্তুতি",
    body: `
## The last week
- Don't learn new things. Review your mistake notebook.
- Take your last mock test three or four days before.
- Sleep at your normal time.

## The day before
Check your test time, the address and how long the journey takes. Put the ID you registered with in your bag.

## On the day
- Leave early. Traffic is not an excuse the centre can accept.
- Eat something light and go to the toilet before the test starts.
- Listening: use every second to read ahead.
- Reading: watch the clock at 17, 37 and 60 minutes.
- Writing: leave five minutes to check.
- Speaking: greet the examiner, smile and talk as you would to a teacher you like.

One bad section doesn't decide the test. Breathe, and start the next one fresh.`,
    bodyBn: `
শেষ সপ্তাহে নতুন কিছু শিখতে যাবেন না, নিজের ভুলের খাতাটি পড়ুন।

যে পরিচয়পত্র দিয়ে নিবন্ধন করেছেন, **সেটিই** সঙ্গে নিন। কেন্দ্রের ঠিকানা ও যানজটের সময় আগের দিন হিসাব করে রাখুন।

একটি অংশ খারাপ হলেও পরের অংশে তার প্রভাব পড়তে দেবেন না। প্রতিটি অংশের নম্বর আলাদা।`,
    mistakes: [mistake("Studying all night before the test", "Sleeping well and reviewing lightly", "ক্লান্ত থাকলে Listening-এ মনোযোগ ধরে রাখা কঠিন।")],
    quiz: questions(
      mcq("What should you review in the last week?", ["New grammar", "Your mistake notebook", "A new book", "Nothing at all"], 1, "Strengthen what you already know."),
      mcq("Which ID should you bring?", ["Any card with a photo", "The one you registered with", "A photocopy", "Your student card only"], 1, "It must match your registration."),
    ),
  }),
];
