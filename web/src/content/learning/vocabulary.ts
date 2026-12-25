// Word lists by IELTS topic: [word, type, simple meaning, Bangla, example]. Written for IELTS Shikhi AI.

type Row = [word: string, type: string, meaning: string, bn: string, example: string];
export type Word = { id: string; word: string; type: string; meaning: string; bn: string; example: string };
export type Topic = { id: string; title: string; titleBn: string; words: Word[] };

const topic = (id: string, title: string, titleBn: string, rows: Row[]): Topic => ({
  id,
  title,
  titleBn,
  words: rows.map(([word, type, meaning, bn, example]) => ({ id: `${id}-${word.replace(/[^a-z]+/gi, "-").toLowerCase()}`, word, type, meaning, bn, example })),
});

export const topics: Topic[] = [
  topic("education", "Education", "শিক্ষা", [
    ["curriculum", "noun", "all the subjects taught in a school", "পাঠ্যক্রম", "The new curriculum includes coding."],
    ["compulsory", "adjective", "something you must do", "বাধ্যতামূলক", "Maths is compulsory until grade ten."],
    ["tuition fees", "noun", "money paid for teaching", "শিক্ষার খরচ, টিউশন ফি", "Tuition fees rose again this year."],
    ["scholarship", "noun", "money given to a good student", "বৃত্তি", "She won a scholarship to study in Japan."],
    ["literacy", "noun", "the ability to read and write", "সাক্ষরতা", "Literacy has improved in rural areas."],
    ["drop out", "phrasal verb", "to leave school before finishing", "পড়া ছেড়ে দেওয়া", "Some students drop out to support their families."],
    ["assessment", "noun", "a way of judging someone's work", "মূল্যায়ন", "The course has no final assessment."],
    ["acquire", "verb", "to get or learn", "অর্জন করা", "Children acquire language quickly."],
  ]),
  topic("environment", "Environment", "পরিবেশ", [
    ["pollution", "noun", "harm to air, water or land", "দূষণ", "Air pollution is worst in winter."],
    ["emissions", "noun", "gases sent into the air", "নির্গত গ্যাস", "Electric buses cut emissions."],
    ["renewable", "adjective", "never running out, like sunlight", "নবায়নযোগ্য", "Solar power is a renewable source."],
    ["conserve", "verb", "to protect or save", "সংরক্ষণ করা", "We must conserve water."],
    ["deforestation", "noun", "cutting down large areas of forest", "বন উজাড়", "Deforestation leaves animals without homes."],
    ["sustainable", "adjective", "able to continue without harm", "টেকসই", "The village uses sustainable farming."],
    ["habitat", "noun", "the natural home of an animal or plant", "আবাসস্থল", "The mangrove forest is a habitat for tigers."],
    ["scarce", "adjective", "hard to find, not enough", "দুষ্প্রাপ্য", "Clean water is scarce after a flood."],
  ]),
  topic("health", "Health", "স্বাস্থ্য", [
    ["balanced diet", "noun", "food with everything the body needs", "সুষম খাদ্য", "A balanced diet includes vegetables."],
    ["prevent", "verb", "to stop something before it happens", "প্রতিরোধ করা", "Clean hands prevent many illnesses."],
    ["treatment", "noun", "medical care for an illness", "চিকিৎসা", "The treatment lasted six weeks."],
    ["sedentary", "adjective", "sitting a lot, with little movement", "অলস, বসে থাকা (জীবনযাপন)", "Office work can be sedentary."],
    ["life expectancy", "noun", "how long people usually live", "গড় আয়ু", "Life expectancy has risen."],
    ["epidemic", "noun", "an illness spreading quickly", "মহামারি", "The epidemic closed schools for a month."],
    ["mental health", "noun", "the health of your mind and feelings", "মানসিক স্বাস্থ্য", "Sport is good for mental health."],
    ["recover", "verb", "to get well again", "সেরে ওঠা", "He recovered in a few days."],
  ]),
  topic("technology", "Technology", "প্রযুক্তি", [
    ["device", "noun", "a machine made for one purpose", "যন্ত্র", "Turn off your devices at night."],
    ["innovation", "noun", "a new idea or method", "উদ্ভাবন", "Mobile banking was a major innovation."],
    ["automated", "adjective", "done by machines", "স্বয়ংক্রিয়", "The factory is almost fully automated."],
    ["privacy", "noun", "keeping personal information safe", "গোপনীয়তা", "Users worry about their privacy."],
    ["access", "noun", "the chance to use something", "ব্যবহারের সুযোগ", "Not every village has internet access."],
    ["obsolete", "adjective", "no longer used", "অচল, সেকেলে", "Fax machines are almost obsolete."],
    ["rely on", "phrasal verb", "to need or trust", "নির্ভর করা", "Many shops rely on online orders."],
    ["cutting-edge", "adjective", "very modern", "অত্যাধুনিক", "The lab has cutting-edge equipment."],
  ]),
  topic("work", "Work", "কর্মজীবন", [
    ["employer", "noun", "a person or company that gives jobs", "নিয়োগকর্তা", "My employer offers free training."],
    ["unemployment", "noun", "the state of having no job", "বেকারত্ব", "Youth unemployment is a serious problem."],
    ["flexible", "adjective", "easy to change", "নমনীয়", "Flexible hours help parents."],
    ["promotion", "noun", "a move to a higher job", "পদোন্নতি", "She got a promotion after two years."],
    ["workload", "noun", "how much work you have", "কাজের চাপ", "His workload doubled in June."],
    ["qualification", "noun", "an exam or course you have passed", "যোগ্যতা", "The job needs a teaching qualification."],
    ["colleague", "noun", "a person you work with", "সহকর্মী", "My colleagues are friendly."],
    ["commute", "verb", "to travel to work every day", "নিয়মিত যাতায়াত করা", "He commutes for two hours a day."],
  ]),
  topic("city", "Cities and transport", "শহর ও যাতায়াত", [
    ["congestion", "noun", "too many vehicles on the road", "যানজট", "The new bridge reduced congestion."],
    ["infrastructure", "noun", "roads, power, water and so on", "অবকাঠামো", "Good infrastructure attracts business."],
    ["pedestrian", "noun", "a person walking", "পথচারী", "The street is for pedestrians only."],
    ["overcrowded", "adjective", "with too many people", "অতিরিক্ত ভিড়", "Trains are overcrowded before Eid."],
    ["suburb", "noun", "an area at the edge of a city", "শহরতলি", "They moved to a quiet suburb."],
    ["resident", "noun", "a person who lives in a place", "বাসিন্দা", "Residents asked for a park."],
    ["affordable", "adjective", "not too expensive", "সাধ্যের মধ্যে", "The city needs affordable housing."],
    ["migrate", "verb", "to move to another place to live", "স্থানান্তরিত হওয়া", "Many workers migrate to the capital."],
  ]),
  topic("society", "Society and culture", "সমাজ ও সংস্কৃতি", [
    ["tradition", "noun", "something people have done for a long time", "ঐতিহ্য", "Making pitha in winter is a tradition."],
    ["diversity", "noun", "a mix of different people or things", "বৈচিত্র্য", "The city is known for its diversity."],
    ["generation", "noun", "people of a similar age", "প্রজন্ম", "The older generation prefers letters."],
    ["inequality", "noun", "an unfair difference", "বৈষম্য", "Education can reduce inequality."],
    ["volunteer", "verb", "to work without pay", "স্বেচ্ছাসেবা দেওয়া", "She volunteers at a school."],
    ["heritage", "noun", "important things from the past", "উত্তরাধিকার, ঐতিহ্য", "The old mosque is part of our heritage."],
    ["influence", "verb", "to change how someone thinks", "প্রভাবিত করা", "Friends influence our choices."],
    ["norm", "noun", "what is usual in a group", "রীতি", "Large families were once the norm."],
  ]),
  topic("linking", "Words for Writing Task 1", "Task 1-এর শব্দ", [
    ["fluctuate", "verb", "to go up and down", "ওঠানামা করা", "Prices fluctuated during the year."],
    ["steadily", "adverb", "at an even speed", "ধীরে ধীরে সমান হারে", "Sales grew steadily."],
    ["proportion", "noun", "a part of the whole", "অনুপাত", "A large proportion of users were young."],
    ["peak", "verb", "to reach the highest point", "সর্বোচ্চে পৌঁছানো", "Visitor numbers peaked in July."],
    ["decline", "verb", "to become less", "হ্রাস পাওয়া", "Radio use declined after 2010."],
    ["account for", "phrasal verb", "to make up a part", "অংশজুড়ে থাকা", "Rice accounts for most of the crop."],
    ["respectively", "adverb", "in the same order", "যথাক্রমে", "Boys and girls scored 60 and 65 respectively."],
    ["roughly", "adverb", "about, not exactly", "আনুমানিক", "Roughly half the class walks to school."],
  ]),
];

export const allWords = topics.flatMap((item) => item.words);
