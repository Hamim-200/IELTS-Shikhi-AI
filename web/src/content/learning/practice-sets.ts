import { gap, mcq, questions, set, tfng } from "@/content/learning/build";

// Practice sets for every module. All texts, scripts and questions were written for IELTS Shikhi AI.
// Listening scripts use "Name: line". The browser reads them aloud, so no audio files are needed.

export const practiceSets = [
  // ---------- Listening ----------
  set({
    id: "p-listening-1", skill: "listening", order: 1, free: true, minutes: 10,
    title: "Joining a community library", focus: "Form completion",
    instructions: "Complete the form. Write NO MORE THAN TWO WORDS AND/OR A NUMBER for each answer.",
    tipBn: "শোনার আগে প্রতিটি ঘর দেখে ভাবুন: সংখ্যা, নাম, নাকি দিন? বক্তা উত্তর বদলালে শেষেরটি লিখুন।",
    text: `
Librarian: Good morning, Riverside Library. How can I help you?
Tariq: Hello. I'd like to become a member, please.
Librarian: Of course. I just need a few details. What's your full name?
Tariq: It's Tariq Mollick. That's M, O, double L, I, C, K.
Librarian: Thank you. And your address?
Tariq: It's forty-seven Garden Road.
Librarian: And a phone number?
Tariq: It's oh one seven, double five, three two nine.
Librarian: Lovely. Are you a student, or are you working?
Tariq: I was a student until June. Now I'm a nurse at the city hospital.
Librarian: Then you need the standard card. It costs twelve pounds a year. Oh, sorry, that was last year's price. It's fifteen pounds now.
Tariq: That's fine. How many books can I borrow?
Librarian: Up to eight at a time, and you can keep them for three weeks.
Tariq: Great. And when are you open late?
Librarian: We close at five on most days, but on Thursdays we stay open until eight.
Tariq: Perfect. Do I need to bring anything to collect the card?
Librarian: Just your passport, please, so we can check your identity.`,
    questions: questions(
      gap("Family name: ____", "Mollick", "He spells it: M, O, double L, I, C, K."),
      gap("Address: ____ Garden Road", "47|forty-seven|forty seven", "Forty-seven Garden Road."),
      gap("Phone number: ____", "01755329|017 55 329|017 55329", "oh one seven, double five, three two nine"),
      gap("Occupation: ____", "nurse|a nurse", "He was a student until June. Now he is a nurse."),
      gap("Cost of card per year: £____", "15|fifteen", "Twelve pounds was last year's price."),
      gap("Maximum number of books: ____", "8|eight", "Up to eight at a time."),
      gap("Open late on: ____", "Thursday|Thursdays", "On Thursdays until eight."),
      gap("Bring this to collect the card: ____", "passport|a passport|your passport", "Just your passport."),
    ),
  }),
  set({
    id: "p-listening-2", skill: "listening", order: 2, minutes: 10,
    title: "Planning a group project", focus: "Multiple choice",
    instructions: "Choose the correct answer for each question.",
    tipBn: "তিনটি অপশনের কথাই শুনতে পারেন। but, actually, in the end-এর পরের কথায় মন দিন।",
    text: `
Mina: Hi Oliver, have you thought about our geography project?
Oliver: Yes. I was going to suggest rivers, but three other groups have chosen that. What about street markets?
Mina: I like that. My first idea was tourism, but it's too wide for ten minutes.
Oliver: So markets it is. How should we collect information? A questionnaire would be quick.
Mina: It would, but people often don't finish them. I'd rather talk to the sellers face to face.
Oliver: Okay, interviews then. And we can take a few photos for the slides.
Mina: Professor Hale said photos need permission, so let's not depend on them. I could draw a map instead.
Oliver: Good idea. When shall we go? I'm free on Saturday.
Mina: The market's crowded on Saturdays and nobody will have time to talk. How about Tuesday morning?
Oliver: I have a lab until eleven, so let's meet at half past eleven.
Mina: Fine. What worries me most is the presentation. I get nervous when I speak.
Oliver: You'll be fine. For me it's the time. Last year we ran over and lost marks.
Mina: Then let's practise with a clock. Will you write the introduction?
Oliver: I'd prefer to do the conclusion. You explain the background so well.
Mina: All right, I'll start and you finish.`,
    questions: questions(
      mcq("What topic do they choose?", ["Rivers", "Tourism", "Street markets"], 2, "Oliver suggests markets and says \"So markets it is\"."),
      mcq("How will they collect information?", ["With a questionnaire", "By interviewing sellers", "From the internet"], 1, "Mina wants to talk face to face, and Oliver agrees."),
      mcq("What will Mina prepare?", ["Photos", "A map", "A video"], 1, "Photos need permission, so she offers to draw a map."),
      mcq("Why don't they go on Saturday?", ["Oliver has a lab", "The market is closed", "The market is too busy"], 2, "It is crowded and nobody will have time to talk."),
      mcq("What is Oliver worried about?", ["Speaking in public", "Going over the time limit", "The slides"], 1, "They ran over last year. Mina is the one who gets nervous."),
      mcq("Who will give the introduction?", ["Mina", "Oliver", "Professor Hale"], 0, "\"I'll start and you finish.\""),
    ),
  }),

  // ---------- Reading ----------
  set({
    id: "p-reading-1", skill: "reading", order: 1, free: true, minutes: 15,
    title: "The floating gardens", focus: "True / False / Not Given",
    instructions: "Do the statements agree with the information in the passage? Choose True, False or Not Given.",
    tipBn: "Passage উল্টো কথা বললে False, কিছুই না বললে Not Given। নিজের জানা তথ্য ব্যবহার করবেন না।",
    text: `
In parts of southern Bangladesh, fields can stay under water for several months of the year. Farmers in these low areas have an old answer to the problem: they grow vegetables on beds that float.

To make a bed, farmers collect water hyacinth, a plant that spreads quickly over ponds and canals and is usually seen as a nuisance. They pile it up in layers and leave it to rot. After some days, the heap becomes a thick, dark platform that is strong enough to hold young plants. Seedlings are often started in small balls of soil and plant material, then placed on the bed.

The method has several advantages. The beds rise and fall with the water, so a sudden flood doesn't drown the crop. The rotting plants feed the vegetables, which means farmers need little or no chemical fertiliser. When the dry season returns, the old beds are broken up and spread over the fields to improve the soil.

There are difficulties too. Building a bed is slow, heavy work, and it must be finished at the right moment. Strong waves can break the beds apart, so they are normally kept in calm water. Farmers also depend on a good supply of water hyacinth, and in some years there isn't enough.

Even so, interest in the method is growing. As floods become harder to predict, development workers have begun to teach it to families in other wet regions. For people with little land, a garden that floats can mean food and income in months when there would otherwise be neither.`,
    questions: questions(
      tfng("Some fields in southern Bangladesh are flooded for part of the year.", "True", "Fields can stay under water for several months."),
      tfng("Water hyacinth is generally considered a useful plant.", "False", "It is usually seen as a nuisance."),
      tfng("The beds move up and down with the level of the water.", "True", "The beds rise and fall with the water."),
      tfng("Vegetables grown on the beds taste better than others.", "Not Given", "The passage doesn't mention taste."),
      tfng("Farmers must buy a large amount of chemical fertiliser for the beds.", "False", "They need little or no chemical fertiliser."),
      tfng("Old beds are thrown away at the end of the season.", "False", "They are spread over the fields to improve the soil."),
      tfng("The beds are usually placed where the water is calm.", "True", "Strong waves can break them, so they stay in calm water."),
      tfng("Most floating gardens are owned by women.", "Not Given", "Nothing is said about who owns them."),
    ),
  }),
  set({
    id: "p-reading-2", skill: "reading", order: 2, minutes: 15,
    title: "Why we forget", focus: "Matching headings",
    instructions: "The passage has five paragraphs, A to E. Choose the best heading for each paragraph.",
    tipBn: "প্রতিটি অনুচ্ছেদের মূল কথা নিজের ভাষায় এক লাইনে বলুন, তারপর heading মেলান।",
    text: `
A. Most of us have walked into a room and wondered why we were there. We forget names a minute after hearing them and lose the thread of our own stories. These moments are annoying, and they can make us fear that something is wrong. In most cases, nothing is. Everyone forgets, at every age.

B. One reason is that many things never enter memory at all. If you put down your keys while talking on the phone, your attention is on the conversation. Later you can't recall where the keys are, because your mind never properly recorded it. This isn't really forgetting. It is not noticing.

C. Information that does enter memory fades if we never use it. A phone number you dial every week stays with you, while one you used twice last year has gone. The loss is fastest soon after learning, and then it slows down. Going back to the information after a day, and again after a week, makes it last much longer.

D. Forgetting also has a purpose. Imagine remembering every price you ever paid and every bus you ever took. Finding the one fact you need would be like searching for a letter in a house full of paper. By letting go of small details, the brain keeps what matters within easy reach.

E. All this suggests a better way to study. Short sessions spread over several days work better than one long evening. Closing the book and trying to answer from memory is more useful than reading the same page again. It feels harder, but the effort is exactly what makes the memory stronger.`,
    questions: questions(
      ...(() => {
        const headings = ["How to learn more effectively", "Why losing some memories helps us", "When we fail to pay attention", "A common and harmless experience", "What happens to unused information", "Diseases that affect memory", "The world's best memories"];
        return [
          mcq("Paragraph A", headings, 3, "Everyone forgets, and in most cases nothing is wrong."),
          mcq("Paragraph B", headings, 2, "The keys were never noticed, so nothing was recorded."),
          mcq("Paragraph C", headings, 4, "Memories fade when we never use them."),
          mcq("Paragraph D", headings, 1, "Forgetting has a purpose: it keeps important facts easy to find."),
          mcq("Paragraph E", headings, 0, "The paragraph gives study advice."),
        ];
      })(),
    ),
  }),
  set({
    id: "p-reading-3", skill: "reading", order: 3, minutes: 15,
    title: "From clay to cup", focus: "Sentence completion",
    instructions: "Complete the sentences. Choose ONE WORD ONLY from the passage for each answer.",
    tipBn: "শব্দটি passage থেকে হুবহু তুলুন। শূন্যস্থানের আগে-পরে দেখে শব্দের ধরন ঠিক করুন।",
    text: `
A village potter begins long before the wheel starts to turn. Clay is dug from a river bank, usually in the dry season, and carried home in baskets. It is full of stones and roots, so it must be cleaned. The potter mixes it with water, lets the heavy pieces sink and pours the smooth liquid through a cloth.

The wet clay is then left in the shade until it is firm. Sunlight would dry the outside too quickly and cause cracks. Next, the potter presses and folds it many times with the hands or feet. This removes air. A single bubble trapped inside can make a pot burst in the fire.

On the wheel, a lump of clay becomes a cup in less than a minute. The skill lies in the thumbs, which open the centre while the fingers raise the wall. When the shape is right, the cup is cut free with a thread.

Drying takes several days. After that, hundreds of pieces are stacked in a kiln and covered with straw and mud. The fire is lit slowly, because a sudden rise in heat would ruin everything. It burns through the night, and the kiln must cool completely before it is opened. Even an experienced potter expects to find some broken pieces.`,
    questions: questions(
      gap("Clay is normally collected during the dry ____.", "season", "Usually in the dry season."),
      gap("Smooth clay is separated by pouring it through a ____.", "cloth", "Pours the smooth liquid through a cloth."),
      gap("Clay that dries in the sun may develop ____.", "cracks", "Sunlight would cause cracks."),
      gap("Pressing and folding the clay takes out the ____.", "air", "This removes air."),
      gap("The potter opens the middle of the cup with the ____.", "thumbs", "The thumbs open the centre."),
      gap("The finished cup is removed from the wheel with a ____.", "thread", "Cut free with a thread."),
      gap("Before the kiln can be opened, it has to ____.", "cool", "The kiln must cool completely."),
    ),
  }),
  set({
    id: "p-reading-4", skill: "reading", order: 4, minutes: 10,
    title: "Staff notice: using the bicycle scheme", focus: "General Training: workplace text",
    instructions: "Read the notice and answer the questions.",
    tipBn: "General Training-এর Section 1 ও 2-এ ছোট তথ্য খুঁজতে হয়: সময়, দাম, শর্ত। Scan করুন।",
    text: `
BLUEGATE OFFICES: STAFF BICYCLE SCHEME

From 1 March, all permanent staff can borrow a bicycle to travel to work.

How to join
Fill in the form at reception and show your staff card. New members attend a 30-minute safety talk, held every Wednesday at 4 p.m. You may collect your bicycle straight after the talk.

Cost
There is no weekly charge. You pay a deposit of £40, which is returned when you leave the scheme, as long as the bicycle is in good condition.

Rules
Bicycles may be taken home and used at weekends. They must not be lent to friends or family. Always wear a helmet. Helmets are sold at reception for £12, or you may use your own.

Problems
Small repairs are done free of charge on Friday mornings in the car park. If a bicycle is stolen, tell the security office within 24 hours. If you don't, you may lose your deposit.`,
    questions: questions(
      mcq("Who can use the scheme?", ["All visitors", "Permanent staff", "Staff and their families", "Security staff only"], 1, "All permanent staff."),
      mcq("What must new members do before they get a bicycle?", ["Pay for a year", "Pass a cycling test", "Go to a safety talk", "Buy a helmet at reception"], 2, "They collect the bicycle after the talk."),
      gap("How much is the deposit? £____", "40|forty", "A deposit of £40."),
      tfng("Staff can use the bicycles on Saturdays.", "True", "They may be used at weekends."),
      tfng("Helmets are included in the deposit.", "False", "They are sold for £12, or you use your own."),
      gap("A stolen bicycle must be reported within ____ hours.", "24|twenty-four", "Within 24 hours."),
    ),
  }),

  // ---------- Grammar ----------
  set({
    id: "p-grammar-1", skill: "grammar", order: 1, free: true, minutes: 10,
    title: "Articles, agreement and prepositions", focus: "Common mistakes of Bangla speakers",
    instructions: "Choose or write the correct answer.",
    tipBn: "বাংলায় article ও third person -s নেই, তাই এ দুটিতেই ভুল বেশি হয়।",
    text: "",
    questions: questions(
      gap("She ____ (work) in a pharmacy.", "works", "he / she / it + -s"),
      gap("He is ____ honest man.", "an", "The h in honest is silent."),
      mcq("Which is correct?", ["The informations are useful.", "The information is useful.", "The information are useful.", "An information is useful."], 1, "Information is uncountable and takes a singular verb."),
      gap("We arrived ____ the airport at six.", "at", "arrive at a building, arrive in a city"),
      mcq("One of my friends ____ in Canada.", ["live", "lives", "are living", "have lived"], 1, "The subject is one."),
      gap("I'm interested ____ history.", "in", "interested in"),
      mcq("She is married ____ a doctor.", ["with", "to", "by", "of"], 1, "married to"),
      mcq("____ Padma is one of the longest rivers in the country.", ["A", "An", "The", "No article"], 2, "Rivers take the."),
      gap("Everybody ____ (know) the answer.", "knows", "Everybody takes a singular verb."),
      mcq("I prefer tea ____ coffee.", ["than", "to", "from", "over than"], 1, "prefer A to B"),
    ),
  }),
  set({
    id: "p-grammar-2", skill: "grammar", order: 2, minutes: 10,
    title: "Tenses, conditionals and passive", focus: "Accuracy for Writing",
    instructions: "Choose or write the correct answer.",
    tipBn: "সময় বোঝানো শব্দগুলো (since, yesterday, by the time) আগে খুঁজুন, tense সেখান থেকেই বোঝা যায়।",
    text: "",
    questions: questions(
      gap("They ____ (build) this school in 1995.", "built", "A finished past time."),
      mcq("I ____ my homework yet.", ["didn't finish", "haven't finished", "don't finish", "am not finishing"], 1, "Yet goes with the present perfect here."),
      gap("If I ____ (know) his number, I would call him.", "knew", "Unreal present: if + past simple."),
      gap("Rice ____ (grow) in many countries. (passive, two words)", "is grown", "is + past participle"),
      mcq("By the time we arrived, the film ____.", ["starts", "has started", "had started", "will start"], 2, "It started before another past event."),
      mcq("He asked me where ____.", ["did I live", "I lived", "do I live", "I am live"], 1, "Reported questions use normal word order."),
      gap("She has lived here ____ 2016.", "since", "since + starting point"),
      mcq("If you had left earlier, you ____ the bus.", ["will catch", "would catch", "would have caught", "caught"], 2, "Unreal past: would have + past participle."),
      mcq("The number of students ____ increased.", ["have", "has", "are", "were"], 1, "The number of… takes a singular verb."),
      gap("I'm used to ____ (get) up early.", "getting", "be used to + -ing"),
    ),
  }),

  // ---------- Writing ----------
  set({
    id: "p-writing-1", skill: "writing", order: 1, free: true, minutes: 40, minWords: 250,
    title: "Free public transport", focus: "Task 2: opinion",
    instructions: "You should spend about 40 minutes on this task. Write at least 250 words.",
    tipBn: "প্রথমে ঠিক করুন আপনি কতটা একমত। দুটি শক্ত যুক্তি নিন, প্রতিটির সঙ্গে উদাহরণ দিন।",
    text: "Some people believe that buses and trains in large cities should be free for everyone.\n\nTo what extent do you agree or disagree?\n\nGive reasons for your answer and include any relevant examples from your own knowledge or experience.",
    model: `Large cities spend enormous sums on roads, yet their streets are often blocked for hours. For this reason, some people argue that public transport should cost passengers nothing. I agree that fares should be free for certain groups, but I don't think a completely free system is the best choice for every city.

The strongest argument for free travel is that it helps people with low incomes. For a cleaner or a student in Dhaka, daily bus fares can take a noticeable part of the monthly budget. If these passengers travelled free, they could look for work or study further from home. This would benefit the whole economy, not only the people who receive the help.

However, price isn't the main reason why many car owners avoid buses. They stay in their cars because buses are crowded, slow and sometimes unsafe. If fares disappeared, operators would lose income just when more passengers were arriving, and the service could become worse. In that case, the people with cars would have even less reason to change. Money would do more good if it were spent on extra vehicles, separate bus lanes and reliable timetables.

A fairer plan would be to give free travel to students, older people and those on low incomes, while other passengers pay a small amount. This keeps some income in the system and directs help to those who need it.

In conclusion, free transport is a generous idea, but making it free for everyone could damage the quality that cities need most. I believe that better services, with free travel for selected groups, would achieve more.`,
  }),
  set({
    id: "p-writing-2", skill: "writing", order: 2, minutes: 40, minWords: 250,
    title: "Learning at home or in class", focus: "Task 2: discuss both views",
    instructions: "You should spend about 40 minutes on this task. Write at least 250 words.",
    tipBn: "দুই পক্ষের কথাই লিখতে হবে, সঙ্গে নিজের মত। যেকোনো একটি বাদ গেলে নম্বর কমবে।",
    text: "Some people think that students learn better from online lessons at home. Others believe that classrooms with a teacher are more effective.\n\nDiscuss both these views and give your own opinion.",
    model: `Online lessons have become a normal part of education, and opinions about them are divided. While studying at home offers freedom, I believe that most students, especially younger ones, learn more in a classroom.

Those who support online learning point to its flexibility. A student can pause a recorded lesson, watch a difficult part again and study at the time that suits them. This is valuable for people with jobs or families. It also opens doors for learners in small towns, who can follow a course that no local school offers. A motivated adult may therefore learn a great deal without ever entering a classroom.

On the other hand, a classroom provides things that a screen can't easily replace. A good teacher notices a confused face and explains the idea in another way. Students also learn from each other through questions and discussion. Perhaps most importantly, a fixed timetable creates discipline. Many teenagers who study alone at home are soon distracted by their phones, and small gaps in understanding grow into large ones.

In my view, the best results come from combining the two, with the classroom at the centre. Teachers can use recorded lessons for homework and keep class time for practice and questions. This gives students the benefit of repetition without losing personal support. It also means that a student who misses a lesson through illness can still catch up.

To sum up, online lessons are a powerful tool for independent learners, but the guidance and routine of a classroom make it the better choice for the majority.`,
  }),
  set({
    id: "p-writing-3", skill: "writing", order: 3, minutes: 20, minWords: 150,
    title: "How students travel to college", focus: "Academic Task 1: table",
    instructions: "You should spend about 20 minutes on this task. Write at least 150 words.",
    tipBn: "আগে overview লিখুন: কোনটি সবচেয়ে বেশি বেড়েছে, কোনটি কমেছে। কারণ লিখবেন না।",
    text: "The table shows how students at one college travelled to class in 2005, 2015 and 2025, in percentages.\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant.",
    table: [["Transport", "2005", "2015", "2025"], ["Bus", "48%", "41%", "30%"], ["Bicycle", "10%", "17%", "29%"], ["Walking", "30%", "26%", "22%"], ["Car", "12%", "16%", "19%"]],
    model: `The table compares four ways in which students at one college travelled to class in three different years between 2005 and 2025.

Overall, travelling by bus and on foot became less common over the period, while cycling and car use increased. The bus was the most popular choice throughout, but its lead had almost disappeared by the final year.

In 2005, nearly half of the students (48%) came by bus. This figure fell to 41% in 2015 and then to 30% in 2025. Walking followed a similar but gentler pattern, dropping from 30% to 22% over the twenty years.

By contrast, the proportion of cyclists almost tripled. Only one student in ten rode a bicycle to college in 2005, compared with 17% ten years later and 29% in 2025, just one point below the bus. Car use also rose, although more slowly, from 12% to 19%. It was the least common option in the last two years shown, while in 2005 the bicycle had been in last place.`,
  }),
  set({
    id: "p-writing-4", skill: "writing", order: 4, minutes: 20, minWords: 150,
    title: "A problem with a rented flat", focus: "General Training Task 1: formal letter",
    instructions: "You should spend about 20 minutes on this task. Write at least 150 words. You do NOT need to write any addresses.",
    tipBn: "তিনটি bullet point-এর জন্য তিনটি অনুচ্ছেদ। বাড়িওয়ালার নাম জানা আছে, তাই Yours sincerely।",
    text: "You rent a flat, and there is a problem with the water supply. Write a letter to the owner, Mr Harris. In your letter:\n\n- describe the problem\n- explain how it is affecting you\n- say what you would like him to do\n\nBegin your letter as follows: Dear Mr Harris,",
    model: `Dear Mr Harris,

I am writing about the water supply in the flat I rent from you at the top of the building. For the past nine days, there has been almost no water in the kitchen and bathroom between six and ten in the morning. In the evening the water returns, but it is brown for the first few minutes.

This is causing real difficulty for my family. My wife and I both leave for work before eight, so we now have to collect water in buckets the night before. We are also buying bottled water for cooking because we are worried about our young daughter's health. Last week alone this cost us over twenty pounds.

I would be grateful if you could send a plumber to check the pump and the tank before the weekend. I am at home every day after five, or I can leave a key with the neighbour. If the repair will take longer, could you please let me know what we should do in the meantime?

I look forward to hearing from you soon.

Yours sincerely,
Imran Kabir`,
  }),

  // ---------- Speaking ----------
  set({
    id: "p-speaking-1", skill: "speaking", order: 1, free: true, minutes: 5,
    title: "Home and daily life", focus: "Part 1",
    instructions: "Answer each question in two or three sentences. Record yourself, or type what you said.",
    tipBn: "উত্তর + কারণ + ছোট একটি তথ্য। শুধু yes/no বলে থামবেন না।",
    text: "1. Do you live in a house or a flat?\n2. What do you like most about your area?\n3. What do you usually do in the evening?\n4. Do you prefer mornings or evenings? Why?\n5. Has your daily routine changed in the last few years?",
    model: `1. I live in a small flat on the third floor. I share it with my parents and my younger brother.
2. The best thing is that everything's close. There's a market two minutes away, and my college is within walking distance.
3. I usually have tea with my family and then study for a couple of hours. If I'm tired, I watch something short before bed.
4. Mornings, definitely. The house is quiet then, so I can concentrate much better.
5. Yes, quite a lot. When I was at school I went to bed at ten, but now I often work on assignments until midnight.`,
  }),
  set({
    id: "p-speaking-2", skill: "speaking", order: 2, minutes: 4,
    title: "A skill you learned", focus: "Part 2: long turn",
    instructions: "Take one minute to make notes. Then speak for one to two minutes.",
    tipBn: "কখন, কে শিখিয়েছে, কী কঠিন ছিল, এখন কেমন লাগে: এই চারটি মূল শব্দ লিখে নিন।",
    text: "Describe a practical skill you learned.\n\nYou should say:\n- what the skill is\n- who taught you, or how you learned it\n- what was difficult about it\n\nand explain why this skill is useful to you.",
    model: `I'd like to talk about learning to ride a motorbike. My uncle taught me about three years ago, when I was staying with him in Rajshahi. He took me to an empty field every morning before the heat became too strong.

The hardest part was balancing at low speed. Going fast was surprisingly easy, but whenever I had to turn slowly, I put my foot down or the engine stopped. I remember falling into some mud on the second day, and all the children who were watching laughed. My uncle just told me to get up and try again, so I did.

After about two weeks I could ride on a quiet road. It's useful because there's no direct bus from my home to my university. The journey used to take over an hour with two changes, and now it takes twenty-five minutes. More than that, it taught me to be patient. Whenever I'm learning something new and it goes badly, I think about that muddy field and feel a bit better.`,
  }),
  set({
    id: "p-speaking-3", skill: "speaking", order: 3, minutes: 5,
    title: "Skills and learning in society", focus: "Part 3: discussion",
    instructions: "Give longer answers with reasons and examples. Record yourself, or type what you said.",
    tipBn: "এখানে নিজের কথা কম, সমাজের কথা বেশি। মত → কারণ → উদাহরণ → অন্য দিক।",
    text: "1. What practical skills should schools teach?\n2. Is it easier for young people to learn new skills than for older people?\n3. Will some traditional skills disappear in the future?\n4. Should people pay for their own training at work, or should companies pay?",
    model: `1. I think schools should teach basic money skills, such as saving and comparing prices. Many young adults start earning without knowing how to make a budget. Cooking would be useful too, although parents can also teach that at home.
2. In general, yes, because they have more time and are less afraid of mistakes. That said, older people often have more patience. My grandmother learned to make video calls at seventy, simply because she wanted to see her grandchildren.
3. Some of them probably will. Hand weaving, for example, takes years to learn and doesn't pay well. On the other hand, some buyers are willing to pay more for handmade products, so a few skills may survive.
4. It depends on who benefits. If the training is only useful for that company, the company should pay. If it leads to a qualification that helps the worker anywhere, sharing the cost seems fair.`,
  }),
];
