import { gap, lesson, mcq, mistake, questions } from "@/content/learning/build";

// The Basic English Journey: one lesson for each of the 12 stages. Written for IELTS Shikhi AI.

export const basicLessons = [
  lesson({
    id: "basic-01", stepId: "basic-stage-01", free: true, minutes: 15,
    title: "The alphabet and its sounds", titleBn: "বর্ণমালা ও উচ্চারণ",
    body: `
English has 26 letters: 5 vowels (**A, E, I, O, U**) and 21 consonants.

## Letter names and letter sounds
A letter has a name and a sound. The name of B is "bee", but in **bat** it only makes a short "b" sound.
- **C** can sound like K (**cat**) or S (**city**).
- **G** can be hard (**go**) or soft (**giant**).

## Short and long vowels
- Short: c**a**t, p**e**n, s**i**t, h**o**t, c**u**p
- Long: c**a**ke, th**e**se, b**i**ke, h**o**me, c**u**te

A silent **e** at the end often makes the vowel before it long: **hop** → **hope**, **bit** → **bite**.

## Sounds to practise
- **V** and **B**: van / ban. For V, your top teeth touch your bottom lip.
- **F** and **P**: fan / pan. For F, air keeps flowing. For P, it stops and pops.
- **Z** and **J**: zoo / June. For Z, your tongue doesn't touch the top of your mouth.
- **S** and **SH**: sip / ship.`,
    bodyBn: `
ইংরেজিতে ২৬টি বর্ণ আছে: ৫টি vowel (স্বরবর্ণ) আর ২১টি consonant (ব্যঞ্জনবর্ণ)।

প্রতিটি বর্ণের একটি **নাম** ও একটি **ধ্বনি** থাকে। যেমন B-এর নাম "বি", কিন্তু bat শব্দে এর ধ্বনি শুধু "ব"।

শব্দের শেষে **e** থাকলে অনেক সময় সেটি উচ্চারণ হয় না, কিন্তু আগের vowel-কে লম্বা করে: hop (হপ) → hope (হোপ)।

বাংলাভাষীদের জন্য কঠিন চারটি ধ্বনি হলো **V, F, Z** ও **SH**। V বলার সময় ওপরের দাঁত নিচের ঠোঁটে হালকা লাগান। আয়নার সামনে van–ban, fan–pan, zoo–June জোরে জোরে পড়ুন।`,
    mistakes: [mistake("I have a ban. (meaning: van)", "I have a van.", "V-কে 'ভ' বা 'ব' বললে শব্দের অর্থ বদলে যেতে পারে। V বলতে দাঁত ও ঠোঁট ব্যবহার করুন।"), mistake("iskool", "school", "S দিয়ে শুরু হওয়া শব্দের আগে বাড়তি 'ই' যোগ করবেন না।")],
    quiz: questions(
      mcq("Which letters are all vowels?", ["A, E, I", "B, C, D", "A, B, E", "U, V, W"], 0, "A, E, I, O and U are the five vowels."),
      mcq("In which word does C sound like S?", ["cat", "city", "cup", "cold"], 1, "C usually sounds like S before e, i or y."),
      mcq("Which word has a long vowel sound?", ["hop", "bit", "hope", "cup"], 2, "The silent e makes the o long."),
      gap("Add one letter to make the vowel long: bit → bit__", "e|bite", "bit + e = bite."),
    ),
  }),
  lesson({
    id: "basic-02", stepId: "basic-stage-02", minutes: 20,
    title: "Numbers, time and dates", titleBn: "সংখ্যা, সময় ও তারিখ",
    body: `
## Numbers that sound alike
**Thirteen** has a strong second part: thir-**TEEN**. **Thirty** has a strong first part: **THIR**-ty. The same is true for 14/40, 15/50 and so on.

## Big numbers
- 1,000 = one thousand
- 100,000 = one hundred thousand (one lakh)
- 1,000,000 = one million (ten lakh)
- 10,000,000 = ten million (one crore)

## Telling the time
- 7:00 seven o'clock
- 7:15 quarter past seven
- 7:30 half past seven
- 7:45 quarter to eight

## Days, dates and prepositions
- **at** + clock time: at 6 p.m.
- **on** + day or date: on Monday, on 21 February
- **in** + month, year or part of the day: in March, in 2026, in the morning (but **at** night)`,
    bodyBn: `
**Thirteen** ও **thirty** শুনতে কাছাকাছি। -teen-এ শেষের অংশে জোর পড়ে, -ty-তে প্রথম অংশে। IELTS Listening-এ এটি খুব কাজে লাগে।

বড় সংখ্যায় আমরা লাখ-কোটি বলি, কিন্তু আন্তর্জাতিক ইংরেজিতে thousand–million ব্যবহার হয়: **১ লাখ = one hundred thousand**, **১০ লাখ = one million**, **১ কোটি = ten million**।

সময়ের preposition মনে রাখুন: ঘড়ির সময়ে **at**, দিন ও তারিখে **on**, মাস ও সালে **in**।`,
    mistakes: [mistake("The class is in Monday.", "The class is on Monday.", "দিনের নামের আগে on বসে।"), mistake("ten lakhs people", "one million people", "আন্তর্জাতিক পাঠক 'lakh' নাও বুঝতে পারেন, তাই million লিখুন।")],
    quiz: questions(
      mcq("What time is \"quarter to nine\"?", ["9:15", "8:45", "9:45", "8:15"], 1, "It is 15 minutes before nine."),
      gap("My exam is ____ 12 June.", "on", "Use on with dates."),
      gap("We have lunch ____ 1:30.", "at", "Use at with clock times."),
      mcq("One lakh is…", ["ten thousand", "one hundred thousand", "one million", "one thousand"], 1, "1 lakh = 100,000."),
    ),
  }),
  lesson({
    id: "basic-03", stepId: "basic-stage-03", minutes: 15,
    title: "Greetings and introductions", titleBn: "শুভেচ্ছা ও পরিচয়",
    body: `
## Greetings
- Any time: Hello. / Hi. (friendly)
- By time of day: Good morning. / Good afternoon. / Good evening.
- When leaving at night: Good night.

## Introducing yourself
"Hello, I'm Sadia. I'm from Sylhet. I'm a second-year student, and I'm learning English because I want to study abroad."

## Introducing someone
"This is my friend Imran. He works at a bank."

## Keeping a conversation going
- And you? / How about you?
- Really? That's interesting.
- Sorry, could you say that again, please?`,
    bodyBn: `
**Good night** দিয়ে কথা শুরু করা যায় না, এটি বিদায়ের সময় বলা হয়। সন্ধ্যায় দেখা হলে বলুন **Good evening**।

নিজের পরিচয়ে চারটি তথ্য দিন: নাম, কোথা থেকে, কী করেন, কেন ইংরেজি শিখছেন। IELTS Speaking Part 1-এও এই তথ্যগুলো লাগে।

না বুঝলে চুপ করে থাকবেন না। বলুন: **Sorry, could you say that again, please?**`,
    mistakes: [mistake("Myself Rafiq.", "I'm Rafiq. / My name is Rafiq.", "'Myself' দিয়ে পরিচয় দেওয়া ভুল। এটি ইংরেজিতে শুনতে অস্বাভাবিক লাগে।"), mistake("What is your good name?", "What's your name?", "'ভালো নাম' কথাটির সরাসরি অনুবাদ ইংরেজিতে চলে না।")],
    quiz: questions(
      mcq("You meet your teacher at 7 p.m. What do you say?", ["Good night", "Good evening", "Good morning", "Goodbye"], 1, "Good evening is a greeting. Good night is for leaving."),
      mcq("Which introduction is correct?", ["Myself Tania.", "I'm Tania.", "Me Tania.", "I Tania."], 1, "Use I'm or My name is."),
      gap("____ is my brother, Hasan. (introducing someone next to you)", "this", "Use This is… to introduce someone."),
      mcq("You didn't hear. What is the politest reply?", ["What?", "Repeat.", "Sorry, could you say that again, please?", "I don't know."], 2, "Could you… please? is a polite request."),
    ),
  }),
  lesson({
    id: "basic-04", stepId: "basic-stage-04", minutes: 20,
    title: "Your first full sentences", titleBn: "প্রথম পূর্ণ বাক্য",
    body: `
## Word order
English puts the verb in the middle: **subject + verb + object**.
- I **eat** rice.
- Rina **reads** a book.

## The verb "be"
Every English sentence needs a verb. Use **am / is / are** when there is no other action.
- I **am** a student. She **is** tired. They **are** at home.

## Negatives
- With be: She is **not** tired.
- With other verbs: I **do not** eat meat. He **does not** eat meat.

## Questions
- With be: **Is** she tired?
- With other verbs: **Do** you eat meat? **Does** he eat meat?

After **does**, the main verb has no -s.`,
    bodyBn: `
বাংলায় ক্রিয়া বাক্যের শেষে বসে: "আমি ভাত **খাই**"। ইংরেজিতে ক্রিয়া মাঝখানে: "I **eat** rice"।

বাংলায় "সে ক্লান্ত" বললে কোনো ক্রিয়া লাগে না। কিন্তু ইংরেজিতে ক্রিয়া ছাড়া বাক্য হয় না, তাই **is** লাগবে: "She **is** tired"।

**Does** বা **does not**-এর পরে মূল ক্রিয়ায় -s বসে না, কারণ -s চলে গেছে does-এ।`,
    mistakes: [mistake("She very happy.", "She is very happy.", "বাংলায় 'হয়' উহ্য থাকে, ইংরেজিতে is/am/are লিখতেই হবে।"), mistake("He does not likes tea.", "He does not like tea.", "does-এর পরে ক্রিয়ার মূল রূপ বসে।")],
    quiz: questions(
      mcq("Which word order is right?", ["I tea drink.", "I drink tea.", "Drink I tea.", "Tea I drink."], 1, "Subject + verb + object."),
      gap("They ____ at school now.", "are", "They takes are."),
      gap("____ your father work in Dhaka?", "does", "Use Does with he, she, it or one person."),
      mcq("Which sentence is correct?", ["She does not cooks.", "She do not cook.", "She does not cook.", "She not cook."], 2, "does not + base verb."),
    ),
  }),
  lesson({
    id: "basic-05", stepId: "basic-stage-05", minutes: 25,
    title: "Articles, plurals and prepositions", titleBn: "Article, বহুবচন ও preposition",
    body: `
## a, an, the
- **a / an**: one thing, not known yet. *I saw a dog.*
- **the**: we both know which one. *The dog was barking.*
- No article: things in general. *Dogs are friendly. Water is important.*

Choose **a** or **an** by sound: **an** hour (silent h), **a** university (starts with a "you" sound).

## Countable and uncountable
You can't add -s to these: **information, advice, furniture, equipment, homework, knowledge**.
- some information, a piece of advice

## Prepositions of place
- **in** a room, a city, a country
- **on** a table, a wall, a floor
- **at** a point: at the bus stop, at school`,
    bodyBn: `
প্রথমবার কোনো কিছুর কথা বললে **a/an**, দ্বিতীয়বার বা দুজনেই চিনলে **the**। সাধারণভাবে সব কুকুর বোঝালে article লাগে না: Dogs are friendly.

**a না an**, তা ঠিক হয় বানানে নয়, উচ্চারণে। hour-এর h উচ্চারণ হয় না, তাই **an hour**। university শুরু হয় "ইউ" দিয়ে, তাই **a university**।

**information, advice, furniture**-এর শেষে কখনো -s বসে না। IELTS Writing-এ এটি খুব সাধারণ ভুল।`,
    mistakes: [mistake("He gave me many informations.", "He gave me a lot of information.", "information গণনা করা যায় না, তাই -s বা many বসে না।"), mistake("She is an university student.", "She is a university student.", "university-র প্রথম ধ্বনি 'ইউ', তাই a বসে।")],
    quiz: questions(
      gap("I waited for ____ hour.", "an", "The h in hour is silent."),
      mcq("Which is correct?", ["some advices", "an advice", "a piece of advice", "many advice"], 2, "Advice is uncountable."),
      gap("Your keys are ____ the table.", "on", "On a surface."),
      mcq("____ is good for your health. (in general)", ["The exercise", "An exercise", "Exercise", "Exercises the"], 2, "No article for an idea in general."),
    ),
  }),
  lesson({
    id: "basic-06", stepId: "basic-stage-06", minutes: 30,
    title: "The tenses you need most", titleBn: "সবচেয়ে দরকারি tense",
    body: `
## Present
- Simple, for habits and facts: *I **work** in Khulna.*
- Continuous, for now: *I **am working** from home today.*
- Perfect, for a past action that matters now: *I **have lived** here for ten years.*

## Past
- Simple, for a finished time: *I **visited** Cox's Bazar last year.*
- Continuous, for an action in progress: *I **was sleeping** when you called.*

## Future
- **will** for a prediction or a quick decision: *It **will** rain.*
- **going to** for a plan: *I'm **going to** apply next month.*

## The big difference
Finished time (yesterday, in 2020, last week) → **past simple**.
Up to now (since, for, already, yet, ever) → **present perfect**.

## Joining ideas
- **and** adds, **but** contrasts, **because** gives a reason, **so** gives a result.`,
    bodyBn: `
**Present perfect আর past simple-এর পার্থক্য:** বাক্যে শেষ হয়ে যাওয়া সময় (yesterday, last year, in 2020) থাকলে past simple। কাজটি এখন পর্যন্ত চলছে বা এখনো গুরুত্বপূর্ণ হলে present perfect।

**since** বসে সময়ের শুরুতে: since 2019। **for** বসে সময়ের দৈর্ঘ্যে: for six years।

"আমি দশ বছর ধরে এখানে থাকি" → I **have lived** here for ten years। এখানে "I live here for ten years" ভুল।`,
    mistakes: [mistake("I have seen him yesterday.", "I saw him yesterday.", "yesterday শেষ হয়ে যাওয়া সময়, তাই past simple।"), mistake("I live here since 2018.", "I have lived here since 2018.", "since থাকলে সাধারণত present perfect লাগে।"), mistake("Although it was late, but we stayed.", "Although it was late, we stayed.", "Although আর but একসঙ্গে বসে না।")],
    quiz: questions(
      gap("We ____ (go) to Sylhet last winter.", "went", "Last winter is finished, so past simple."),
      mcq("She ____ in this school since 2020.", ["works", "is working", "has worked", "worked"], 2, "Since + up to now = present perfect."),
      gap("I was cooking when the phone ____ (ring).", "rang", "The short action is in the past simple."),
      mcq("I have known him ____ five years.", ["since", "for", "from", "during"], 1, "For + a length of time."),
    ),
  }),
  lesson({
    id: "basic-07", stepId: "basic-stage-07", minutes: 20,
    title: "Reading for meaning", titleBn: "অর্থ বুঝে পড়া",
    body: `
## Three ways to read
- **Skim**: read fast for the main idea. Look at the title and the first sentence of each paragraph.
- **Scan**: look for one detail, such as a name, a number or a date.
- **Read closely**: go slowly only where the answer is.

## Guess a new word
Look at the words around it. *"The path was so **slippery** after the rain that two people fell."* You don't need a dictionary: rain + fell tells you it is easy to fall there.

## Try it
"Moushumi opened a small tea stall near the station in 2021. At first she had only a few customers. Then she began to sell home-made pitha, and soon people were queuing before sunrise. This year she hired two helpers."

Main idea: her business grew. Detail: what changed it was the pitha.`,
    bodyBn: `
সব শব্দ বাংলায় অনুবাদ করে পড়বেন না। এতে সময় নষ্ট হয় আর মূল কথা হারিয়ে যায়।

- **Skimming:** দ্রুত চোখ বুলিয়ে মূল বক্তব্য বোঝা।
- **Scanning:** নির্দিষ্ট নাম, সংখ্যা বা তারিখ খোঁজা।

অচেনা শব্দ পেলে আগে আশপাশের শব্দ দেখুন। slippery শব্দটির পাশে rain আর fell আছে, তাই অর্থ "পিচ্ছিল"। এই দক্ষতাটি IELTS Reading-এ সবচেয়ে বেশি সময় বাঁচায়।`,
    mistakes: [mistake("Reading every word slowly from the start", "Skim first, then read closely where the answer is", "পরীক্ষায় সময় কম, তাই আগে পুরো লেখার ধারণা নিন।")],
    quiz: questions(
      mcq("You need the date of a meeting from a long email. What do you do?", ["Skim", "Scan", "Translate it", "Read it twice"], 1, "Scan for one detail."),
      mcq("What made Moushumi's stall popular?", ["Its location", "Home-made pitha", "Low prices", "Two helpers"], 1, "People were queuing after she began to sell pitha."),
      gap("In which year did she open the stall?", "2021", "Near the station in 2021."),
      mcq("\"The room was so stuffy that we opened every window.\" Stuffy means…", ["without fresh air", "very cold", "very large", "noisy"], 0, "They opened the windows to get air."),
    ),
  }),
  lesson({
    id: "basic-08", stepId: "basic-stage-08", minutes: 20,
    title: "Listening to real English", titleBn: "আসল ইংরেজি শোনা ও বোঝা",
    body: `
## Why spoken English sounds fast
Speakers join words together.
- "What do you" → *whaddaya*
- "Turn it off" → *tur-ni-toff*
- "Going to" → *gonna*

## Listen for the strong words
Names, numbers, verbs and nouns are said strongly. Small words (a, of, to, was) are weak. In *"I was **born** in a **small** **town**"*, the strong words carry the meaning.

## Before you listen
1. Read the question.
2. Guess the type of answer: a name, a number, a place?
3. Think of other words the speaker could use.

## Listen for a change of mind
"Let's meet on Tuesday. Oh no, I'm busy then. **Wednesday**?" The first answer you hear isn't always the right one.`,
    bodyBn: `
ইংরেজি শুনতে দ্রুত লাগে, কারণ শব্দগুলো একটির সঙ্গে আরেকটি জুড়ে যায়। সব শব্দ ধরতে হবে না, **জোর দিয়ে বলা শব্দগুলো** ধরুন।

শোনার আগে প্রশ্ন পড়ে ভাবুন উত্তরটি কেমন হবে: নাম, সংখ্যা, না জায়গা?

বক্তা মাঝপথে মত বদলাতে পারেন। **"Oh no", "actually", "sorry, I mean"** শুনলে সতর্ক হোন, কারণ আসল উত্তর সাধারণত এর পরেই আসে।`,
    mistakes: [mistake("Writing the first answer you hear", "Wait until the speaker confirms it", "বক্তা পরে উত্তর বদলাতে পারেন।")],
    quiz: questions(
      mcq("\"It costs fifty, sorry, sixty taka.\" How much is it?", ["50", "56", "60", "15"], 2, "The speaker corrects the number after sorry."),
      mcq("Which words are usually strong?", ["a, of, to", "names and numbers", "was, were", "and, but"], 1, "Names and numbers carry the meaning."),
      mcq("The question says \"Phone: ____\". What do you listen for?", ["A place", "A number", "A colour", "A person"], 1, "Guess the type of answer first."),
      gap("\"Gonna\" is a fast way to say ____.", "going to", "I'm gonna = I'm going to."),
    ),
  }),
  lesson({
    id: "basic-09", stepId: "basic-stage-09", minutes: 25,
    title: "From sentences to paragraphs", titleBn: "বাক্য থেকে অনুচ্ছেদ",
    body: `
## One paragraph, one idea
1. **Topic sentence**: the main idea.
2. **Support**: a reason, a detail or an example.
3. **Closing sentence**: a result or a feeling.

## Example
"**My grandmother's village is my favourite place.** It has a wide river, and in winter the fields turn yellow with mustard flowers. We usually go there in December, when the whole family is free. **I always come home feeling calm.**"

## Punctuation
- Start with a capital letter. Use capitals for names, days, months, languages and **I**.
- End with a full stop. Don't join two sentences with only a comma.

## A short email
Subject line → greeting → reason → details → closing.
"Dear Ms Akter, I'm writing to ask about the evening class. …Kind regards, Nabil"`,
    bodyBn: `
একটি অনুচ্ছেদে **একটিই মূল কথা** থাকবে। প্রথম বাক্যে মূল কথা, মাঝে কারণ বা উদাহরণ, শেষে ফলাফল বা অনুভূতি।

দুটি পূর্ণ বাক্য শুধু কমা দিয়ে জোড়া যায় না। হয় full stop দিন, নয়তো and, but, because দিয়ে জুড়ুন।

**I, Monday, March, Bangla, English** সব সময় বড় হাতের অক্ষরে শুরু হয়, বাক্যের মাঝখানেও।`,
    mistakes: [mistake("It was raining, we stayed home.", "It was raining, so we stayed home.", "শুধু কমা দিয়ে দুটি বাক্য জোড়া যায় না।"), mistake("i speak bangla", "I speak Bangla", "I এবং ভাষার নাম বড় হাতের অক্ষরে লিখতে হয়।")],
    quiz: questions(
      mcq("What does a topic sentence do?", ["Gives an example", "Gives the main idea", "Says goodbye", "Asks a question"], 1, "It tells the reader what the paragraph is about."),
      mcq("Which sentence has correct punctuation?", ["I was tired, I slept.", "I was tired, so I slept.", "i was tired so I slept", "I was tired I slept."], 1, "Use a comma with a joining word."),
      mcq("Which is a good closing for a formal email?", ["Bye!", "Kind regards,", "See ya,", "Love,"], 1, "Kind regards is polite and safe."),
      mcq("Which word always needs a capital letter?", ["river", "winter", "december", "family"], 2, "Months take a capital: December."),
    ),
  }),
  lesson({
    id: "basic-10", stepId: "basic-stage-10", minutes: 30,
    title: "Conditionals, passive and reported speech", titleBn: "If বাক্য, passive ও reported speech",
    body: `
## If sentences
- Always true: If you **heat** ice, it **melts**.
- Possible future: If it **rains**, we **will stay** home.
- Not real now: If I **had** more time, I **would learn** French.
- Not real in the past: If she **had studied**, she **would have passed**.

## Passive: be + past participle
Use it when the action matters more than the person.
- Farmers grow tea in Sylhet. → Tea **is grown** in Sylhet.
- They built the bridge in 2022. → The bridge **was built** in 2022.

## Reported speech
Move the tense one step back.
- "I **am** busy." → He said he **was** busy.
- "I **will** call." → She said she **would** call.

## Useful phrasal verbs
**give up** (stop trying), **look after** (take care of), **put off** (delay), **find out** (discover)`,
    bodyBn: `
**If-এর অংশে will বসে না।** "যদি বৃষ্টি হয়" → If it **rains**, কখনো "If it will rain" নয়।

**Passive** গঠন: be + V3। কে করেছে তা জরুরি না হলে passive ব্যবহার করুন। IELTS Writing Task 1-এ কোনো process বর্ণনায় এটি খুব দরকার।

**Reported speech**-এ tense এক ধাপ পেছনে যায়: am → was, will → would, can → could।`,
    mistakes: [mistake("If it will rain, I will stay home.", "If it rains, I will stay home.", "if-এর অংশে ভবিষ্যৎ বোঝাতেও present simple বসে।"), mistake("The road is repair every year.", "The road is repaired every year.", "passive-এ ক্রিয়ার V3 রূপ লাগে।")],
    quiz: questions(
      gap("If she ____ (come) early, we will start on time.", "comes", "Present simple in the if part."),
      mcq("If I ____ you, I would accept the offer.", ["am", "were", "will be", "have been"], 1, "Unreal present: were."),
      gap("The letters were ____ (send) yesterday.", "sent", "were + past participle."),
      mcq("\"Put off\" means…", ["delay", "wear", "cancel forever", "begin"], 0, "To put off a meeting is to move it to a later time."),
    ),
  }),
  lesson({
    id: "basic-11", stepId: "basic-stage-11", minutes: 25,
    title: "Opinions and natural vocabulary", titleBn: "মতামত ও স্বাভাবিক শব্দচয়ন",
    body: `
## Give an opinion, then support it
**Opinion + reason + example.**
"I think cities need more parks **because** people have nowhere to relax. **For example**, in my area children play on the road."

Useful openers: In my view, … / I'm not convinced that … / It depends on …

## Word partners
Some words go together. Learn them as one piece.
- **make** a decision, a mistake, progress
- **do** homework, research, your best
- **heavy** traffic, **heavy** rain
- **strong** coffee, a **strong** accent

## Formal and informal
- get → **receive**, a lot of → **many / much**, kids → **children**, but → **however**`,
    bodyBn: `
শুধু মত দিলে হয় না, কারণ ও উদাহরণও দিতে হয়: **Opinion + reason + example**। এই কাঠামোটি Speaking Part 3 ও Writing Task 2-এ সরাসরি কাজে লাগে।

শব্দ একা একা মুখস্থ না করে **জোড়ায়** শিখুন: "strong rain" নয়, **heavy rain**; "do a mistake" নয়, **make a mistake**।

Essay-তে informal শব্দ (kids, a lot of, gonna) এড়িয়ে চলুন।`,
    mistakes: [mistake("I did a mistake.", "I made a mistake.", "mistake-এর সঙ্গে make বসে।"), mistake("I am agree with you.", "I agree with you.", "agree নিজেই ক্রিয়া, তাই am লাগে না।"), mistake("We discussed about the plan.", "We discussed the plan.", "discuss-এর পরে about বসে না।")],
    quiz: questions(
      gap("We need to ____ a decision today.", "make", "make a decision"),
      mcq("Which is natural?", ["strong rain", "heavy rain", "big rain", "hard raining"], 1, "Heavy rain is the usual word partner."),
      mcq("Which sentence is correct?", ["I am agree.", "I agreeing.", "I agree.", "I am agreed with."], 2, "Agree is a verb, so no am."),
      mcq("Which word suits an essay best?", ["kids", "guys", "children", "folks"], 2, "Children is neutral and formal."),
    ),
  }),
  lesson({
    id: "basic-12", stepId: "basic-stage-12", minutes: 25,
    title: "English for work and study", titleBn: "কাজ ও পড়াশোনার ইংরেজি",
    body: `
## Interviews: "Tell me about yourself"
Use **present → past → future**.
"I'm a final-year business student. Last summer I worked at a garment company, where I handled orders. I'd now like to build a career in supply chain."

## Meetings
- Agreeing: That's a good point.
- Disagreeing politely: I see what you mean, but …
- Checking: So, are you saying that …?

## Presentations
Say what you will say, say it, then sum it up.
"Today I'll cover three points. First, …"

## Polite emails
- I want → **I would like**
- Send me → **Could you please send me**
- Tell me soon → **I look forward to hearing from you**`,
    bodyBn: `
"Tell me about yourself"-এর উত্তরে জীবনবৃত্তান্ত মুখস্থ বলবেন না। তিন ধাপে বলুন: **এখন কী করছেন → আগে কী করেছেন → সামনে কী চান**।

সরাসরি "You are wrong" না বলে বলুন **"I see what you mean, but…"**।

অনুরোধে **Could you please…** ব্যবহার করুন। **I look forward to**-এর পরে ক্রিয়ায় -ing বসে: I look forward to **hearing** from you।`,
    mistakes: [mistake("I look forward to hear from you.", "I look forward to hearing from you.", "এখানে to একটি preposition, তাই পরে -ing বসে।"), mistake("Please do the needful.", "Could you please help me with this?", "'do the needful' পুরোনো ও অস্পষ্ট, আসলে কী দরকার তা লিখুন।")],
    quiz: questions(
      gap("I look forward to ____ (meet) you.", "meeting", "look forward to + -ing"),
      mcq("Which is the politest request?", ["Send the file.", "I want the file.", "Could you please send the file?", "File please."], 2, "Could you please…?"),
      mcq("What order works well for \"Tell me about yourself\"?", ["Future, past, present", "Present, past, future", "Only the past", "Your family first"], 1, "Now, before, next."),
      mcq("How do you disagree politely?", ["You're wrong.", "No.", "I see what you mean, but…", "That's silly."], 2, "Show you understood first."),
    ),
  }),
];
