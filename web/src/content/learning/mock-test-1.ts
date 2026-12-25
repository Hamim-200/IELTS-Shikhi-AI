import { gap, mcq, questions, set, tfng } from "@/content/learning/build";
import type { MockExam } from "@/lib/learning/types";

// Mock test 1: a full Academic-style practice test. 40 Listening and 40 Reading questions, 2 Writing tasks, 3 Speaking parts.
// Everything here was written for IELTS Shikhi AI. It is not from any real or published test.

export const mockSets = [
  // ---------- Listening: 4 parts, 10 questions each ----------
  set({
    id: "m1-l1", skill: "listening", order: 101, minutes: 7, mockOnly: true,
    title: "Part 1: Booking a cooking course", focus: "Note completion",
    instructions: "Complete the notes. Write NO MORE THAN TWO WORDS AND/OR A NUMBER for each answer.",
    tipBn: "",
    text: `
Receptionist: Hello, Greenfield Cooking School. This is Helen.
Farah: Hi, I'd like some information about your weekend courses.
Receptionist: Certainly. We have three. There's baking, there's Italian food, and there's one on soups, which starts in autumn.
Farah: The baking one sounds good. When is it?
Receptionist: It runs on Saturdays, from ten in the morning until one.
Farah: And how many weeks is it?
Receptionist: It used to be eight, but we've made it shorter. It's six weeks now.
Farah: Great. How much does it cost?
Receptionist: It's a hundred and forty pounds. That includes all the ingredients.
Farah: Is there anything I need to bring?
Receptionist: Just an apron. We provide the knives and everything else.
Farah: Okay. And how big are the classes?
Receptionist: There are never more than twelve people.
Farah: That's nice. I'd like to book, please.
Receptionist: Wonderful. Can I take your surname?
Farah: It's Rahmani. R, A, H, M, A, N, I.
Receptionist: Thank you. And an email address?
Farah: Could you phone me instead? My number is oh seven seven, four one six, eight two.
Receptionist: Oh seven seven, four one six, eight two. Got it. Do you have any food allergies?
Farah: Yes, I can't eat nuts.
Receptionist: I'll tell the teacher. Now, the school is on Mill Street, just behind the post office.
Farah: Is there parking?
Receptionist: Not at the school, I'm afraid. Most people come by tram. The stop is right outside.
Farah: Perfect. Thanks for your help.`,
    questions: questions(
      gap("Course chosen: ____", "baking", "The baking one sounds good."),
      gap("Day: ____", "Saturday|Saturdays", "It runs on Saturdays."),
      gap("Length: ____ weeks", "6|six", "It used to be eight. It is six now."),
      gap("Price: £____", "140|a hundred and forty|one hundred and forty", "A hundred and forty pounds."),
      gap("Bring: an ____", "apron", "Just an apron."),
      gap("Maximum class size: ____ people", "12|twelve", "Never more than twelve."),
      gap("Student's surname: ____", "Rahmani", "R, A, H, M, A, N, I."),
      gap("Phone number: ____", "07741682|077 416 82|077 41682", "oh seven seven, four one six, eight two"),
      gap("Student can't eat: ____", "nuts", "I can't eat nuts."),
      gap("Best way to travel to the school: by ____", "tram", "Most people come by tram."),
    ),
  }),
  set({
    id: "m1-l2", skill: "listening", order: 102, minutes: 7, mockOnly: true,
    title: "Part 2: Welcome to Harrow Park", focus: "Multiple choice and sentence completion",
    instructions: "Questions 1–5: choose the correct answer. Questions 6–10: write NO MORE THAN TWO WORDS AND/OR A NUMBER.",
    tipBn: "",
    text: `
Guide: Good morning, everyone, and welcome to Harrow Park. My name's Daniel, and I'll tell you a little about the park before you explore it. People often think this land was a royal garden, and there's even a pub called the King's Garden next door. In fact, it was a stone quarry until 1932. When the quarry closed, the hole filled with rain, and that's the lake you can see behind me.
Guide: The park belongs to the city council, but the daily work is done by volunteers. We have about sixty of them, and we couldn't manage without them. The money for new trees comes mostly from the café, not from entrance fees, because entry has always been free.
Guide: This year's big change is the bird house. We rebuilt it because the old one was too dark, and visitors could hardly see anything. The number of birds is the same as before. If you have children with you, they'll probably want to go to the adventure playground. It's lovely, but it's being repaired until next week, so please take them to the small farm instead, where they can feed the goats.
Guide: Now, some practical information. The boats on the lake are open from eleven o'clock. You need to buy a ticket from the wooden hut beside the water. Please wear a life jacket at all times, even if you're a strong swimmer.
Guide: At two o'clock there's a guided walk about mushrooms. It takes ninety minutes, and it leaves from the main gate. Please don't pick anything yourselves, because some mushrooms are poisonous.
Guide: Finally, the park closes at half past six in summer. We ring a bell fifteen minutes before that, so when you hear it, please start walking to the exit. Enjoy your day.`,
    questions: questions(
      mcq("What was the land used for before it became a park?", ["A royal garden", "A stone quarry", "A farm"], 1, "It was a stone quarry until 1932."),
      mcq("Who does most of the daily work?", ["Council staff", "Café staff", "Volunteers"], 2, "The daily work is done by volunteers."),
      mcq("Where does most of the money for new trees come from?", ["The café", "Entrance fees", "The council"], 0, "It comes mostly from the café. Entry is free."),
      mcq("Why was the bird house rebuilt?", ["To hold more birds", "It was too dark", "It was damaged"], 1, "Visitors could hardly see anything."),
      mcq("Where should families with children go today?", ["The adventure playground", "The bird house", "The small farm"], 2, "The playground is being repaired."),
      gap("Boats are available from ____ o'clock.", "11|eleven", "From eleven o'clock."),
      gap("On the lake, visitors must wear a ____.", "life jacket|lifejacket", "Please wear a life jacket at all times."),
      gap("The guided walk is about ____.", "mushrooms", "A guided walk about mushrooms."),
      gap("The walk starts at the ____.", "main gate", "It leaves from the main gate."),
      gap("Before closing time, staff ring a ____.", "bell", "We ring a bell fifteen minutes before."),
    ),
  }),
  set({
    id: "m1-l3", skill: "listening", order: 103, minutes: 8, mockOnly: true,
    title: "Part 3: Discussing a sleep study", focus: "Multiple choice and completion",
    instructions: "Questions 1–6: choose the correct answer. Questions 7–10: write NO MORE THAN TWO WORDS.",
    tipBn: "",
    text: `
Tutor: Come in, Priya. Come in, Leo. How's the research on student sleep going?
Priya: Quite well, thanks. We've finished collecting the data.
Tutor: Good. Why did you choose this subject? Was it from my list?
Leo: No. We noticed that half the class was yawning in the morning lectures, and we wanted to know why.
Tutor: I see. And how many students took part?
Priya: We invited a hundred. Seventy said yes, but only fifty-two filled in the diary every day, so we used those.
Tutor: That's sensible. What did you find most surprising?
Leo: I expected coffee to be the main problem, but it hardly mattered. The real difference was the time of the last meal. Students who ate late slept badly.
Priya: For me, the surprise was the weekend. I thought people would sleep more, and they didn't. They just slept at different times.
Tutor: Interesting. Were there any problems with your method?
Priya: The diary was too long. If we did it again, we'd ask fewer questions.
Leo: I'd also measure light in the bedrooms, but we didn't have the equipment.
Tutor: Now, your draft. The introduction is clear. The part I'd work on is the discussion. You repeat the results there instead of explaining them.
Priya: Yes, we weren't sure how much to say.
Tutor: Try to compare your findings with two or three earlier studies. That will give you something to discuss. And your charts are fine, but each one needs a title.
Leo: Okay. Should we give advice at the end?
Tutor: Yes, but keep it practical. For example, you could suggest that the university opens the canteen earlier in the evening.
Priya: Oh, that's a good idea. We were going to recommend later lectures.
Tutor: That's difficult to arrange, because of the timetable. When can you send me the next version?
Leo: Would Friday be all right?
Tutor: I'm at a conference then. Send it on Monday, by email. And don't forget the reference list. It was missing last time.`,
    questions: questions(
      mcq("Why did the students choose this topic?", ["It was on the tutor's list", "They noticed tired classmates", "They had sleep problems"], 1, "Half the class was yawning."),
      mcq("How many students' diaries were used?", ["100", "70", "52"], 2, "Only fifty-two completed it every day."),
      mcq("According to Leo, what affected sleep most?", ["Coffee", "Eating late", "Noise"], 1, "The time of the last meal made the difference."),
      mcq("What surprised Priya about weekends?", ["Students slept longer", "Students slept less", "Students didn't sleep more"], 2, "They slept at different times, not more."),
      mcq("What would they change about the diary?", ["Make it shorter", "Put it online", "Use it for longer"], 0, "It was too long, so they would ask fewer questions."),
      mcq("Which part of the draft needs the most work?", ["The introduction", "The discussion", "The charts"], 1, "They repeat results instead of explaining them."),
      gap("The findings should be compared with earlier ____.", "studies", "Compare your findings with two or three earlier studies."),
      gap("Every chart needs a ____.", "title", "Each one needs a title."),
      gap("The tutor suggests that the ____ could open earlier in the evening.", "canteen", "The university opens the canteen earlier."),
      gap("The last draft had no ____.", "reference list|references", "Don't forget the reference list. It was missing."),
    ),
  }),
  set({
    id: "m1-l4", skill: "listening", order: 104, minutes: 8, mockOnly: true,
    title: "Part 4: A lecture on street trees", focus: "Note completion",
    instructions: "Complete the notes. Write ONE WORD ONLY for each answer.",
    tipBn: "",
    text: `
Lecturer: Today I'd like to talk about trees in city streets. We usually think of them as decoration, but they do a great deal of work.
Lecturer: Let's begin with temperature. On a hot afternoon, a street with large trees can feel much cooler than one without. Part of this is simply shade. The rest comes from the leaves, which release water into the air, and this takes away heat.
Lecturer: Trees also help with rain. In many cities, the ground is covered with concrete, so heavy rain runs straight into the drains and causes floods. A tree slows this down. Its leaves catch some of the rain, and its roots open up the soil, so that more water can sink in.
Lecturer: The third benefit is less obvious. It concerns behaviour. In several places, drivers have been observed to reduce their speed on streets with trees, perhaps because the road looks narrower. Shop owners like trees too, since customers tend to stay longer in a pleasant street.
Lecturer: So why don't cities plant more of them? The first problem is space. Under the pavement there are pipes and cables, and these leave little room for growth. The second problem is care. A young tree needs regular watering, especially in its first three summers, and many die because nobody is responsible for them.
Lecturer: The choice of tree matters as well. In the past, a city often planted just one type along every road. It looked beautiful, but it was risky, because a single disease could kill them all. The advice now is to have variety. Planners should also think about the fruit. If it falls on the pavement, it can make the surface slippery.
Lecturer: To finish, I'd like to mention a scheme that I find encouraging. In this scheme, each new tree is given to a nearby school. The pupils give it a name, measure it every year and keep a record. Far fewer of these trees are damaged. When people feel that a tree is theirs, they protect it. The lesson for planners is simple: involve the community from the start.`,
    questions: questions(
      gap("Trees cool streets by giving ____ and releasing water.", "shade", "Part of this is simply shade."),
      gap("Heavy rain causes floods because cities are covered in ____.", "concrete", "The ground is covered with concrete."),
      gap("Tree ____ open the soil so that water can enter.", "roots", "Its roots open up the soil."),
      gap("On streets with trees, drivers may lower their ____.", "speed", "Drivers reduce their speed."),
      gap("Below the pavement, space is limited by pipes and ____.", "cables", "There are pipes and cables."),
      gap("Young trees need regular ____ for the first three summers.", "watering", "A young tree needs regular watering."),
      gap("Planting only one type is risky because of ____.", "disease", "A single disease could kill them all."),
      gap("Fallen ____ can make the pavement slippery.", "fruit", "Planners should think about the fruit."),
      gap("In one scheme, every tree is looked after by a ____.", "school", "Each new tree is given to a nearby school."),
      gap("Planners should involve the ____ from the beginning.", "community", "Involve the community from the start."),
    ),
  }),

  // ---------- Reading: 3 passages, 13 + 13 + 14 questions ----------
  set({
    id: "m1-r1", skill: "reading", order: 101, minutes: 18, mockOnly: true,
    title: "Passage 1: The bicycle rickshaw", focus: "True / False / Not Given and completion",
    instructions: "Questions 1–7: choose True, False or Not Given. Questions 8–13: complete the sentences with ONE WORD ONLY from the passage.",
    tipBn: "",
    text: `
The bicycle rickshaw is such a familiar part of South Asian cities that visitors may imagine it is ancient. It isn't. The idea of a small carriage pulled by a person on foot appeared in Japan in the second half of the nineteenth century, and it spread quickly to other parts of Asia. Only later did somebody join the carriage to a bicycle. In most cities, the pedalled version replaced the pulled one during the first half of the twentieth century.

The new machine was an improvement for everyone. A passenger travelled faster, and the driver sat instead of running. It was also cheap to build. A rickshaw needs no fuel and few special parts, and almost any repair can be done at the roadside with simple tools. For a poor man arriving from a village, it offered work on the first day, because no certificate was required and the owner of the vehicle rented it out for a daily fee.

The design varies from place to place. In some countries the driver sits behind the passengers, and in others beside them. In Bangladesh he sits in front, under the open sky, while the passengers have a folding hood to protect them from sun and rain. The seat is narrow. Two adults fit comfortably only if they know each other well.

What makes the Bangladeshi rickshaw famous, however, is its decoration. From the middle of the twentieth century, owners began to pay artists to paint the metal plate at the back. Birds, rivers, film stars and imaginary cities appeared in the brightest colours available. The artists were rarely trained in schools. They learned as boys in a master's workshop, first by cleaning brushes, then by filling in backgrounds, and finally by painting faces, which were considered the hardest part. A well-painted rickshaw was good for business, since it caught the eye of customers.

Today the painters have fewer orders. Digital prints are cheaper than hand painting and can be made in minutes. Some artists have given up, but others have found new customers: they paint on trays, lamps and shoes, which are sold in shops and online. Exhibitions have shown rickshaw art in galleries, and people who once ignored it now call it a national treasure.

The vehicle itself faces an uncertain future. City planners often argue that rickshaws slow down the traffic, and they have been banned from a number of main roads. Supporters reply that they make no smoke, create very little noise and take up less space than a car. Meanwhile, many owners have fitted electric motors. These save the driver's strength, but they also allow speeds for which the light frame was never designed, and accidents have become a concern.

It is hard to say what the rickshaw will look like in thirty years. It may survive as a clean, modern vehicle for short journeys, or only as a painting on somebody's wall. What seems certain is that it can't stay exactly as it is.`,
    questions: questions(
      tfng("The first rickshaws were pulled by people on foot.", "True", "A small carriage pulled by a person on foot."),
      tfng("Drivers needed a certificate before they could work.", "False", "No certificate was required."),
      tfng("In every country, the driver sits in front of the passengers.", "False", "In some countries he sits behind or beside them."),
      tfng("Bangladeshi rickshaws are larger than those in other countries.", "Not Given", "No comparison of size is given."),
      tfng("Most rickshaw artists studied painting at school.", "False", "They learned in a master's workshop."),
      tfng("Painting faces was regarded as the most difficult task.", "True", "Faces were considered the hardest part."),
      tfng("Hand-painted trays cost more than hand-painted rickshaws.", "Not Given", "Prices are not compared."),
      gap("Drivers paid the owner a daily ____ to use the vehicle.", "fee", "Rented it out for a daily fee."),
      gap("Passengers are protected from the weather by a folding ____.", "hood", "A folding hood."),
      gap("Paintings were made on a ____ plate at the back.", "metal", "The metal plate at the back."),
      gap("Hand painting has partly been replaced by digital ____.", "prints", "Digital prints are cheaper."),
      gap("Planners say that rickshaws make the ____ slower.", "traffic", "Rickshaws slow down the traffic."),
      gap("Motors allow speeds that are unsafe for the light ____.", "frame", "Speeds for which the light frame was never designed."),
    ),
  }),
  set({
    id: "m1-r2", skill: "reading", order: 102, minutes: 20, mockOnly: true,
    title: "Passage 2: The value of being bored", focus: "Matching headings, multiple choice and completion",
    instructions: "Questions 1–6: choose the best heading for each paragraph, A to F. Questions 7–9: choose the correct answer. Questions 10–13: complete the summary with ONE WORD ONLY from the passage.",
    tipBn: "",
    text: `
A. Few people have a good word to say about boredom. Parents apologise for it, teachers try to prevent it, and phone companies earn money by removing it. We treat an empty quarter of an hour as a small emergency. Yet a growing number of psychologists suggest that we may be curing something that isn't an illness.

B. Part of the confusion comes from the word itself. Boredom isn't the same as rest. A person lying happily in the sun with nothing to do isn't bored. Nor is it the same as sadness, although the two may appear together. Boredom is the uncomfortable feeling of wanting to be busy with something satisfying and not being able to find it. It is, in other words, a kind of restless wish.

C. Seen in this way, the feeling has an obvious use. Hunger pushes us to look for food, and boredom pushes us to look for meaning. It tells us that what we are doing is no longer worth our attention. Without it, we might repeat the same easy task for ever. A child who is tired of a toy invents a new game, and an adult who is tired of a job starts to read the advertisements for others.

D. Researchers have tried to test whether boredom can also make us more inventive. In a typical experiment, one group of volunteers is given a very dull task, such as copying numbers from a list, while a second group does something more interesting. Afterwards, both groups are asked to think of as many uses as possible for an ordinary object, for example a paper cup. In some of these studies, the bored group has produced more ideas. The usual explanation is that a dull task leaves the mind free to wander, and a wandering mind makes unusual connections.

E. The results shouldn't be exaggerated. Other studies have found little effect, and coming up with uses for a cup isn't the same as writing a novel. Boredom also has a darker side. People who feel it often are more likely to take risks, to eat when they aren't hungry and to make mistakes at work. For a driver on a long, straight road, it can be dangerous. The feeling is a signal, not a solution, and everything depends on how we answer it.

F. This is where the telephone in our pocket matters. It answers the signal at once, before we have had time to hear it. A few minutes of short videos remove the discomfort but give us nothing in return, so the feeling soon comes back. Some specialists therefore recommend leaving small gaps in the day: a walk without headphones, or a bus journey spent looking out of the window. For the first few minutes this may feel unpleasant. After that, with luck, a thought arrives that wouldn't have come in any other way.`,
    questions: questions(
      ...(() => {
        const headings = ["Defining the feeling", "A feeling with a function", "Reasons to be careful", "Leaving room for boredom", "An unpopular state", "Testing a link with creativity", "Boredom in the classroom", "The history of a word"];
        return [
          mcq("Paragraph A", headings, 4, "Few people like boredom, and everyone tries to remove it."),
          mcq("Paragraph B", headings, 0, "It explains what boredom is and isn't."),
          mcq("Paragraph C", headings, 1, "Like hunger, it pushes us to act."),
          mcq("Paragraph D", headings, 5, "It describes experiments on inventiveness."),
          mcq("Paragraph E", headings, 2, "Results shouldn't be exaggerated, and boredom has risks."),
          mcq("Paragraph F", headings, 3, "It recommends leaving small gaps in the day."),
        ];
      })(),
      mcq("The writer mentions a person lying in the sun to show that", ["boredom is healthy", "having nothing to do isn't always boring", "rest is a waste of time", "sadness causes boredom"], 1, "That person has nothing to do but isn't bored."),
      mcq("In the experiments, why might bored volunteers have had more ideas?", ["They had more time", "They were more intelligent", "Their minds could wander", "They enjoyed the task"], 2, "A dull task leaves the mind free to wander."),
      mcq("What does the writer say about short videos?", ["They cure boredom for good", "They help us to think", "They end the feeling only for a short time", "They are more useful than reading"], 2, "The feeling soon comes back."),
      gap("Boredom is a ____, and our reaction to it is what matters.", "signal", "The feeling is a signal, not a solution."),
      gap("People who are often bored may take ____.", "risks", "More likely to take risks."),
      gap("Specialists suggest keeping small ____ in the day.", "gaps", "Leaving small gaps in the day."),
      gap("For example, we could go for a walk without ____.", "headphones", "A walk without headphones."),
    ),
  }),
  set({
    id: "m1-r3", skill: "reading", order: 103, minutes: 22, mockOnly: true,
    title: "Passage 3: Who should own the past?", focus: "Multiple choice, True / False / Not Given and completion",
    instructions: "Questions 1–5: choose the correct answer. Questions 6–10: choose True, False or Not Given. Questions 11–14: complete the sentences with ONE WORD ONLY from the passage.",
    tipBn: "",
    text: `
In the storerooms of large museums lie many thousands of objects that few visitors will ever see. Some were bought and some were given as presents. Others were taken during wars, or collected at times when the people who made them had no power to refuse. In recent decades, communities and governments have asked with increasing confidence for such objects to come home. The question of how museums should reply has become one of the most difficult in the cultural world.

Those who defend the present arrangement usually begin with access. A great museum in a capital city, they say, allows millions of people to compare the art of many civilisations under one roof. If every object went back to its place of origin, this overview would be lost. They also point to care. Old textiles and wooden figures are easily damaged by light, insects and changes in humidity, and a rich institution can afford to protect them.

Both arguments are weaker than they look. The claim about access depends on who is travelling. For a student in the country where a statue was carved, a museum on another continent isn't a place of access at all. The price of a flight and the difficulty of getting a visa put it out of reach. The claim about care is sometimes simply out of date. Many countries that were once told they couldn't look after their own treasures now have modern museums with trained staff, and objects have also been lost, damaged or stolen in famous institutions.

There is, besides, a question that neither argument touches: what the object is for. A museum tends to treat a mask as a work of art, to be admired behind glass. To the community that made it, the same mask may be part of a ceremony, and it may be complete only when somebody wears it and dances. Keeping it perfectly still, at a perfect temperature, preserves the wood and loses the meaning.

It would be wrong, however, to imagine that return is always simple. Records are often poor, and it may be impossible to say exactly where an object came from. Borders have moved. A kingdom that no longer exists may lie in three modern states, each with a reasonable claim. Within a single country, a national museum and a village may both want the same piece. In such cases, sending an object back can begin a dispute instead of ending one.

For this reason, some of the most promising ideas avoid the choice between keeping and returning. Long loans allow an object to go home without a change of legal ownership, though critics object that it is strange to lend people what was taken from them. Shared ownership, in which two institutions decide together about display and research, goes further. Digital copies are useful for study, and a good three-dimensional print can be handled in a way the original never could. Nobody should pretend that a copy settles the moral question, but it can keep both sides connected to the object while they talk.

What the best examples have in common isn't a legal formula but a change of attitude. The museum stops asking what it might lose and begins to ask what the object could do elsewhere. When curators and communities work together, they regularly discover facts that had been missing from the label for a hundred years: the name of a maker, the words of a song, the reason for a colour. Knowledge, unlike a statue, can be given away and kept at the same time.

My own view is that the burden of proof should be reversed. At present, those who ask for an object must show why it should leave. It would be fairer if the museum had to show why it should stay. In many cases it could do so without difficulty. In others, the silence would be an answer.`,
    questions: questions(
      mcq("What does the first paragraph say about museum objects?", ["Most of them were stolen", "Many are rarely seen by the public", "Most were presents", "They are all very old"], 1, "Few visitors will ever see them."),
      mcq("Why does the writer mention a student?", ["To show that museums are popular", "To show that access isn't equal for everyone", "To suggest cheaper flights", "To praise foreign universities"], 1, "For that student, a distant museum isn't a place of access."),
      mcq("What is the point of the example of the mask?", ["Wood is hard to preserve", "Masks are better than statues", "An object's use may matter more than its appearance", "Dancing damages old objects"], 2, "Keeping it still preserves the wood and loses the meaning."),
      mcq("According to the writer, returning objects can be difficult because", ["museums refuse to talk", "several groups may have a fair claim", "transport is too expensive", "nobody wants them"], 1, "Three modern states, or a museum and a village, may all have a claim."),
      mcq("What does the writer suggest in the last paragraph?", ["All objects should be returned", "Museums should explain why they keep an object", "Communities should pay for returns", "Courts should decide every case"], 1, "The museum should have to show why it should stay."),
      tfng("Requests for the return of objects have become more confident in recent decades.", "True", "They have asked with increasing confidence."),
      tfng("Objects are always safe in famous museums.", "False", "Objects have been lost, damaged or stolen there."),
      tfng("Most museums now have complete records of where objects came from.", "False", "Records are often poor."),
      tfng("Long loans are the cheapest solution for museums.", "Not Given", "Cost is not mentioned."),
      tfng("Everyone is satisfied with the idea of long loans.", "False", "Critics object to it."),
      gap("Light, insects and changes in ____ can harm old textiles.", "humidity", "Changes in humidity."),
      gap("Under shared ____, two institutions make decisions together.", "ownership", "Shared ownership."),
      gap("Good copies can be ____ in a way that originals can't.", "handled", "A good print can be handled."),
      gap("Successful projects depend on a change of ____ more than on a legal formula.", "attitude", "Not a legal formula but a change of attitude."),
    ),
  }),

  // ---------- Writing ----------
  set({
    id: "m1-w1", skill: "writing", order: 101, minutes: 20, minWords: 150, mockOnly: true,
    title: "Writing Task 1", focus: "Academic Task 1: table",
    instructions: "You should spend about 20 minutes on this task. Write at least 150 words.",
    tipBn: "",
    text: "The table shows the average number of hours per week that people of three age groups in one city spent on four free-time activities.\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant.",
    table: [["Activity (hours per week)", "15–24", "25–49", "50 and over"], ["Watching TV", "6", "9", "17"], ["Using the internet for fun", "19", "11", "5"], ["Sport and exercise", "5", "3", "4"], ["Meeting friends and family", "8", "5", "9"]],
    model: `The table compares how much time three age groups in one city spent on four leisure activities in an average week.

Overall, screens took up more time than any other activity in every age group, but the type of screen was very different. Young people preferred the internet, while the oldest group spent far longer in front of the television. The middle group had the least free time in total.

People aged 15 to 24 went online for 19 hours a week, almost four times as long as those aged 50 and over (5 hours). The pattern for television was the opposite. The oldest group watched 17 hours, compared with 9 hours for the 25 to 49 group and only 6 for the youngest.

Far less time was given to the other two activities. Meeting friends and family took 9 hours among the over-50s and 8 among the young, but only 5 in the middle group. Sport was the least popular activity in all three groups, at between 3 and 5 hours, and people aged 25 to 49 again reported the lowest figure.`,
  }),
  set({
    id: "m1-w2", skill: "writing", order: 102, minutes: 40, minWords: 250, mockOnly: true,
    title: "Writing Task 2", focus: "Problem and solution",
    instructions: "You should spend about 40 minutes on this task. Write at least 250 words.",
    tipBn: "",
    text: "In many countries, young people are leaving villages to live and work in cities.\n\nWhat problems does this cause? What can be done to solve them?\n\nGive reasons for your answer and include any relevant examples from your own knowledge or experience.",
    model: `Every year, large numbers of young adults leave the countryside for the city. Although this movement is understandable, it creates difficulties in both places. The most practical answer is to make village life offer more, so that moving becomes a choice and not a necessity.

The first set of problems appears in the villages. When the young and energetic leave, farms are run by older people who find heavy work increasingly hard. Local shops lose customers, and schools close because there are too few children. Parents may also be left without daily support when they are ill.

The cities suffer in a different way. Housing can't be built as fast as people arrive, so rents rise and many newcomers settle in crowded areas without clean water or proper drains. In Dhaka, for example, workers may share one small room between five or six people. Roads, hospitals and schools are put under similar pressure.

Several measures could help. Governments should support jobs outside the large cities, for instance by giving tax reductions to factories and technology firms that open in district towns. Reliable internet would let some people work for city companies without leaving home. Better colleges and hospitals in smaller towns matter just as much, because many families move for education and health, not only for wages. In the cities themselves, low-cost housing near workplaces would improve conditions for those who still decide to come.

In conclusion, the loss of young people weakens villages while cities become overcrowded. Investment in jobs and services outside the capital would ease both problems at the same time.`,
  }),

  // ---------- Speaking ----------
  set({
    id: "m1-s1", skill: "speaking", order: 101, minutes: 14, mockOnly: true,
    title: "Speaking Parts 1, 2 and 3", focus: "Full speaking test",
    instructions: "Say your answers aloud, as in the real test. Then type short notes of what you said, so your teacher can comment.",
    tipBn: "",
    text: `PART 1 (4–5 minutes)
- Do you work, or are you a student?
- What do you enjoy most about it?
- How often do you cook?
- What food from your country would you recommend to a visitor?

PART 2 (1 minute to prepare, 1–2 minutes to speak)
Describe a place near your home that you like to visit.
You should say: where it is, how often you go there, what you do there, and explain why you like it.

PART 3 (4–5 minutes)
- Why are public places such as parks important in a city?
- Do young people and older people use public places differently?
- Who should pay for looking after them?
- How might public places change in the future?`,
    model: `Part 2 sample: I'd like to tell you about a small lake about ten minutes from my home. I go there two or three times a week, usually just before sunset, when it's cooler. Sometimes I walk with my sister, but often I go alone. There's a path all the way round, and a man near the gate sells roasted peanuts, so I always buy a packet and eat them on the same bench. What I like most is the quiet. My road is full of traffic, and it's hard to think there. At the lake I can hear birds, and I don't look at my phone. Before my exams I went every single day, and I'm sure it helped me to stay calm.`,
  }),
];

export const mockExams: MockExam[] = [
  {
    id: "mock-1",
    title: "Mock Test 1 (Academic style)",
    description: "A full practice test: 40 Listening questions, 40 Reading questions, 2 Writing tasks and a Speaking test.",
    setIds: mockSets.map((item) => item.id),
    order: 1,
    free: true,
    published: true,
    opensAt: null,
    createdBy: null,
  },
];
