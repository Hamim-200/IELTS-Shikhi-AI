import type { Pattern } from "@/lib/games/sentence-builder/types";
import type { WordLevel } from "@/lib/games/word-guess/types";

// The sentences of Sentence Builder, with their Bangla. Written for IELTS Shikhi AI.
// Each pattern starts with "#": name | parts (English = Bangla, with ; between them) | tip.
// Then five sentences, one per line: sentence | Bangla | a brick that doesn't belong.
// A space separates two bricks. An underscore keeps words together on one brick.
// Only one order may be right, so check a new sentence by trying other orders. Never use the same name twice in a level.

const lists: Record<WordLevel, string> = {
  A1: `
# am, is, are | who = কে; am / is / are = হয়; what = কী | Use am with I, is with one person or thing, and are with we, you and they.
I am a student. | আমি একজন ছাত্র। | is
She is my sister. | সে আমার বোন। | are
We are good friends. | আমরা ভালো বন্ধু। | is
My father is a doctor. | আমার বাবা একজন ডাক্তার। | are
Dhaka is a big city. | ঢাকা একটি বড় শহর। | am
# have and has | who = কে; have / has = আছে; thing = কী | Use has with he, she, it or one name. Use have with all the others.
I have a brother. | আমার একজন ভাই আছে। | has
She has two cats. | তার দুটি বিড়াল আছে। | have
We have a small house. | আমাদের একটি ছোট বাড়ি আছে। | has
My friend has a new phone. | আমার বন্ধুর একটি নতুন ফোন আছে। | have
They have an exam today. | আজ তাদের একটি পরীক্ষা আছে। | has
# Everyday actions | who = কে; action = কাজ; what = কী; when / where = কখন / কোথায় | The action comes before the thing. Add s to the action with he, she, it or one person.
I drink tea every_morning. | আমি প্রতিদিন সকালে চা পান করি। | drinks
He plays football after school. | সে স্কুলের পরে ফুটবল খেলে। | play
My mother cooks rice every_day. | আমার মা প্রতিদিন ভাত রান্না করেন। | cook
We go to school by_bus. | আমরা বাসে করে স্কুলে যাই। | goes
She reads a book at_night. | সে রাতে একটি বই পড়ে। | read
# can | who = কে; can = পারা; action = কাজ | After can, use the simple action word. Never add s.
I can speak English. | আমি ইংরেজি বলতে পারি। | speaks
She can ride a bicycle. | সে সাইকেল চালাতে পারে। | rides
We can help you. | আমরা তোমাকে সাহায্য করতে পারি। | helps
My brother can drive a car. | আমার ভাই গাড়ি চালাতে পারে। | drives
You can sit here now. | তুমি এখন এখানে বসতে পারো। | sits
# do not and does not | who = কে; do not / does not = না; action = কাজ; what = কী | Use does not with he, she, it or one person. The action word stays simple.
I do_not like coffee. | আমি কফি পছন্দ করি না। | does_not
He does_not eat meat. | সে মাংস খায় না। | do_not
We do_not live in Dhaka. | আমরা ঢাকায় থাকি না। | does_not
She does_not watch TV. | সে টিভি দেখে না। | do_not
They do_not work on Friday. | তারা শুক্রবারে কাজ করে না। | does_not
# Do and Does questions | Do / Does = কি; who = কে; action = কাজ; what = কী | A question starts with Do or Does. Use Does with he, she, it or one person.
Do you like mangoes? | তুমি কি আম পছন্দ করো? | Does
Does she live here? | সে কি এখানে থাকে? | Do
Do they play cricket? | তারা কি ক্রিকেট খেলে? | Does
Does your father work at_night? | তোমার বাবা কি রাতে কাজ করেন? | Do
Do you have a pen? | তোমার কি একটি কলম আছে? | Does
`,
  A2: `
# Happening now | who = কে; am / is / are = হচ্ছে; action + ing = করছে | For something happening now, use am, is or are and add ing to the action.
I am reading a story. | আমি একটি গল্প পড়ছি। | read
She is cooking dinner now. | সে এখন রাতের খাবার রান্না করছে। | cooks
They are playing in the park. | তারা পার্কে খেলছে। | plays
The baby is sleeping in my room. | বাচ্চাটি আমার ঘরে ঘুমাচ্ছে। | sleep
We are waiting for the bus. | আমরা বাসের জন্য অপেক্ষা করছি। | wait
# Yesterday | who = কে; past action = করেছিল; what / where = কী / কোথায়; when = কখন | The action word changes for the past: visit, visited. Some change completely: go, went.
I visited my uncle yesterday. | আমি গতকাল আমার চাচার বাড়িতে বেড়াতে গিয়েছিলাম। | visit
We watched a film last_night. | আমরা গত রাতে একটি সিনেমা দেখেছিলাম। | watch
She bought a red dress. | সে একটি লাল জামা কিনেছিল। | buy
He went to Sylhet by_train. | সে ট্রেনে করে সিলেট গিয়েছিল। | go
They ate rice and fish. | তারা ভাত ও মাছ খেয়েছিল। | eat
# did not | who = কে; did not = করেনি; action = কাজ; what = কী | After did not, the action word is simple again: did not see, never did not saw.
I did_not see him yesterday. | আমি গতকাল তাকে দেখিনি। | saw
She did_not finish her homework. | সে তার বাড়ির কাজ শেষ করেনি। | finished
We did_not go to the market. | আমরা বাজারে যাইনি। | went
He did_not answer the phone. | সে ফোন ধরেনি। | answered
They did_not win the match. | তারা ম্যাচটি জেতেনি। | won
# Comparing two things | thing 1 = প্রথমটি; is = হয়; -er than = চেয়ে বেশি; thing 2 = দ্বিতীয়টি | To compare two things, add er to a short word and put than after it.
My bag is heavier than yours. | আমার ব্যাগ তোমারটার চেয়ে ভারী। | heavy
This road is longer than that_one. | এই রাস্তাটি ওটার চেয়ে লম্বা। | long
My sister is taller than me. | আমার বোন আমার চেয়ে লম্বা। | tall
Today is hotter than yesterday. | আজ গতকালের চেয়ে বেশি গরম। | hot
Trains are safer than buses. | ট্রেন বাসের চেয়ে নিরাপদ। | safe
# Plans with going to | who = কে; am / is / are = হয়; going to = যাচ্ছে; action = কাজ | For a plan, use going to and then the simple action word.
I am going_to buy a laptop. | আমি একটি ল্যাপটপ কিনতে যাচ্ছি। | buying
We are going_to visit Cox's_Bazar. | আমরা কক্সবাজার বেড়াতে যাচ্ছি। | visiting
She is going_to cook tonight. | সে আজ রাতে রান্না করবে। | cooking
They are going_to build a house. | তারা একটি বাড়ি বানাতে যাচ্ছে। | building
It is going_to rain soon. | শীঘ্রই বৃষ্টি হবে। | raining
# Did questions | Did = কি (অতীত); who = কে; action = কাজ; what = কী | Did already shows the past, so the action word stays simple.
Did you sleep well? | তোমার কি ভালো ঘুম হয়েছিল? | slept
Did she call her mother? | সে কি তার মাকে ফোন করেছিল? | called
Did they arrive on_time? | তারা কি সময়মতো পৌঁছেছিল? | arrived
Did your team win the game? | তোমার দল কি খেলাটি জিতেছিল? | won
Did he pay for the food? | সে কি খাবারের দাম দিয়েছিল? | paid
`,
  B1: `
# have done | who = কে; have / has = সাহায্যকারী শব্দ; done form = কাজটি হয়েছে | Use have or has with the third form (lost, eaten, been) when the past still matters now.
I have lost my keys. | আমি আমার চাবি হারিয়ে ফেলেছি। | lose
She has already eaten lunch. | সে ইতিমধ্যে দুপুরের খাবার খেয়েছে। | ate
We have never been to India. | আমরা কখনো ভারতে যাইনি। | went
He has just finished his work. | সে এইমাত্র তার কাজ শেষ করেছে। | finish
They have lived here for ten years. | তারা দশ বছর ধরে এখানে বাস করছে। | live
# If ... will | If + now form = যদি; who = কে; will / can = হবে / পারে; action = কাজ | After if, use the now form, not will. The result has will or can.
If it rains, we will stay home. | বৃষ্টি হলে আমরা বাড়িতে থাকব। | rain,
If you study every_day, you will pass. | তুমি প্রতিদিন পড়লে পাস করবে। | studied
If she comes, I will tell her. | সে এলে আমি তাকে বলব। | come,
If we leave now, we will catch the bus. | আমরা এখন বের হলে বাসটি ধরতে পারব। | left
If you are tired, you can rest here. | তুমি ক্লান্ত হলে এখানে বিশ্রাম নিতে পারো। | were
# should and must | who = কে; should / must = উচিত / অবশ্যই; action = কাজ | should is advice. must is a rule. Both take the simple action word.
You should drink more water. | তোমার আরও পানি পান করা উচিত। | drinks
We must wear a helmet. | আমাদের অবশ্যই হেলমেট পরতে হবে। | wears
You should_not use your phone in_class. | ক্লাসে তোমার ফোন ব্যবহার করা উচিত নয়। | using
He should see a doctor today. | তার আজ ডাক্তার দেখানো উচিত। | sees
Students must bring their own pens. | শিক্ষার্থীদের অবশ্যই নিজেদের কলম আনতে হবে। | brings
# who, which and that | person / thing = ব্যক্তি / জিনিস; who / which / that = যে / যা; more about it = বর্ণনা | Use who for people, which for things, and that for both.
The man who lives next_door is a teacher. | পাশের বাড়িতে যে লোকটি থাকেন তিনি একজন শিক্ষক। | which
This is the book that I told you about. | এটাই সেই বই যেটার কথা আমি তোমাকে বলেছিলাম। | who
The girl who won the prize is my cousin. | যে মেয়েটি পুরস্কার জিতেছে সে আমার চাচাতো বোন। | which
I like films which make me laugh. | আমি সেই সিনেমা পছন্দ করি যা আমাকে হাসায়। | who
The phone that I bought is very slow. | আমি যে ফোনটি কিনেছি সেটি খুব ধীর। | who
# Something is done | thing = জিনিস; is / are / was / were = হয় / হয়েছিল; done form = করা; where / when = কোথায় / কখন | Use this when the thing matters more than who did it. IELTS Writing uses it a lot.
Rice is grown in Bangladesh. | বাংলাদেশে ধান চাষ করা হয়। | grow
The bridge was opened in 2022. | সেতুটি ২০২২ সালে চালু করা হয়েছিল। | open
English is spoken all_over the world. | সারা বিশ্বে ইংরেজি বলা হয়। | speak
My bike was stolen last_week. | গত সপ্তাহে আমার সাইকেল চুরি হয়েছিল। | steal
The letters were sent yesterday. | চিঠিগুলো গতকাল পাঠানো হয়েছিল। | send
# used to | who = কে; used to = আগে করত; action = কাজ | used to is for something that was true before but isn't true now.
I used_to play cricket every_day. | আমি আগে প্রতিদিন ক্রিকেট খেলতাম। | playing
We used_to live in a village. | আমরা আগে একটি গ্রামে থাকতাম। | living
She used_to be very shy. | সে আগে খুব লাজুক ছিল। | being
He used_to walk to school. | সে আগে হেঁটে স্কুলে যেত। | walking
My grandfather used_to tell us stories. | আমার দাদা আমাদের গল্প শোনাতেন। | telling
`,
  B2: `
# If ... would | If + past form = যদি (কল্পনা); who = কে; would = হতো; action = কাজ | For something that isn't true now, use the past form after if, and would in the result.
If I had more time, I would learn French. | আমার আরও সময় থাকলে আমি ফরাসি শিখতাম। | will
If she lived nearer, we would meet more_often. | সে আরও কাছে থাকলে আমাদের আরও ঘন ঘন দেখা হতো। | will
If I were you, I would accept the offer. | আমি তুমি হলে প্রস্তাবটি গ্রহণ করতাম। | am
If they had a car, they would visit us. | তাদের গাড়ি থাকলে তারা আমাদের বাড়িতে বেড়াতে আসত। | will
If people drove less, the air would be cleaner. | মানুষ কম গাড়ি চালালে বাতাস আরও পরিষ্কার থাকত। | will
# although and despite | Although + sentence = যদিও ও পুরো বাক্য; Despite + thing = সত্ত্বেও ও একটি বিষয়; result = ফল | After although comes a full sentence. After despite comes only a thing or a name for it.
Although it was raining, they kept playing. | যদিও বৃষ্টি হচ্ছিল, তারা খেলা চালিয়ে গেল। | Despite
Despite the rain, they kept playing. | বৃষ্টি সত্ত্বেও তারা খেলা চালিয়ে গেল। | Although
Although he was tired, he finished the report. | যদিও সে ক্লান্ত ছিল, সে প্রতিবেদনটি শেষ করল। | Despite
Despite her age, she runs five_kilometres daily. | বয়স হওয়া সত্ত্বেও তিনি প্রতিদিন পাঁচ কিলোমিটার দৌড়ান। | Although
Although the test was hard, most students passed. | যদিও পরীক্ষাটি কঠিন ছিল, বেশিরভাগ শিক্ষার্থী পাস করেছে। | Despite
# should be done | thing = জিনিস; should / must / can = উচিত / অবশ্যই / পারে; be = হওয়া; done form = করা | Use be and the third form after should, must or can. Good for opinions in an essay.
Plastic bags should be banned in cities. | শহরে প্লাস্টিকের ব্যাগ নিষিদ্ধ করা উচিত। | ban
The problem can be solved easily. | সমস্যাটি সহজেই সমাধান করা যায়। | solve
More trees must be planted in cities. | শহরে অবশ্যই আরও গাছ লাগাতে হবে। | plant
The form should be sent by email. | ফর্মটি ইমেইলে পাঠানো উচিত। | send
Clean water must not be wasted. | পরিষ্কার পানি অপচয় করা যাবে না। | waste
# The earlier past | who = কে; had = আগেই; done form = করেছিল; before / when = আগে / যখন; past action = পরের কাজ | When two things happened in the past, use had for the one that came first.
The train had left before we arrived. | আমরা পৌঁছানোর আগেই ট্রেনটি ছেড়ে গিয়েছিল। | has
I had never seen snow before that_day. | সেই দিনের আগে আমি কখনো তুষার দেখিনি। | have
She was sad because she had lost her ring. | সে দুঃখিত ছিল কারণ সে তার আংটি হারিয়ে ফেলেছিল। | has
They had already eaten when I came_home. | আমি বাড়ি আসার আগেই তারা খেয়ে ফেলেছিল। | have
He had studied French before he moved to_Paris. | প্যারিসে যাওয়ার আগে সে ফরাসি শিখেছিল। | has
# Saying what someone said | who = কে; said / told + person = বলেছিল; that = যে; the words = কথাটি | Use told with a person after it, and said without one. The words move one step into the past.
She said that she was busy. | সে বলেছিল যে সে ব্যস্ত। | is
He told me that he liked the job. | সে আমাকে বলেছিল যে কাজটি তার ভালো লাগে। | said
They said that they would come later. | তারা বলেছিল যে তারা পরে আসবে। | will
My teacher told us that the exam was easy. | আমার শিক্ষক আমাদের বলেছিলেন যে পরীক্ষাটি সহজ। | said
Rina said that she had passed the test. | রিনা বলেছিল যে সে পরীক্ষায় পাস করেছে। | told
# so and such | so + word / such a + thing = এত / এমন একটি; that = যে; result = ফল | Use so before one describing word. Use such a before a describing word with a thing.
The soup was so hot that I could_not eat it. | স্যুপটা এত গরম ছিল যে আমি খেতে পারিনি। | such
It was such a good film that we watched it twice. | সিনেমাটি এত ভালো ছিল যে আমরা দুবার দেখেছি। | so
He spoke so quickly that nobody understood him. | সে এত দ্রুত কথা বলেছিল যে কেউ তাকে বুঝতে পারেনি। | such
It was such a cold night that the lake froze. | এত ঠান্ডা রাত ছিল যে হ্রদটি জমে গিয়েছিল। | so
The queue was so long that we went home. | লাইনটি এত লম্বা ছিল যে আমরা বাড়ি চলে গিয়েছিলাম। | such
`,
  C1: `
# If ... would have | If + had + done form = যদি (অতীতে); who = কে; would have + done form = হতো | Use this for a past that didn't happen. had goes after if, and would have goes in the result.
If I had known, I would_have helped you. | আমি জানলে তোমাকে সাহায্য করতাম। | would
If we had left earlier, we would_have caught the train. | আমরা আরও আগে বের হলে ট্রেনটি ধরতে পারতাম। | would
If Rina had asked, he would_have said yes. | রিনা জিজ্ঞাসা করলে সে হ্যাঁ বলত। | would
If they had saved money, they would_have bought the house. | তারা টাকা জমালে বাড়িটি কিনতে পারত। | would
If you had told me, I would_have waited. | তুমি আমাকে বললে আমি অপেক্ষা করতাম। | would
# Never have I | Never / Rarely / Only then = কখনো না / কদাচিৎ / তখনই; have / do / did = সাহায্যকারী শব্দ; who = কে; action = কাজ | When a sentence starts with a word like never or rarely, the order turns like in a question.
Never have I seen such a crowd. | এমন ভিড় আমি কখনো দেখিনি। | saw
Rarely do we see such honesty. | এমন সততা আমরা কদাচিৎ দেখি। | does
Only_then did I understand the problem. | কেবল তখনই আমি সমস্যাটি বুঝতে পারলাম। | understood
Hardly had we arrived when it started raining. | আমরা পৌঁছাতে না পৌঁছাতেই বৃষ্টি শুরু হলো। | have
Not_only does she sing, but she also_writes songs. | সে শুধু গানই গায় না, গান লেখেও। | do
# Cause and effect | cause = কারণ; leads to / results in = ঘটায়; effect = ফল | leads to and results in point to the effect. because of and caused by point to the cause.
Heavy traffic leads to serious air_pollution. | অতিরিক্ত যানবাহন মারাত্মক বায়ুদূষণ ঘটায়। | lead
Smoking results in many health_problems. | ধূমপানের ফলে অনেক স্বাস্থ্য সমস্যা হয়। | result
The flood was caused by heavy_rain. | ভারী বৃষ্টির কারণে বন্যাটি হয়েছিল। | causing
As_a_result_of the strike, many flights were cancelled. | ধর্মঘটের ফলে অনেক ফ্লাইট বাতিল হয়েছিল। | cancelling
Many people move to cities because_of better jobs. | ভালো চাকরির কারণে অনেক মানুষ শহরে চলে যায়। | because
# Having finished | Having + done form / action + ing = করার পর / করে; who = কে; action = কাজ | Join two sentences about the same person: start with Having done, or with an ing word.
Having finished her exams, she went home. | পরীক্ষা শেষ করে সে বাড়ি চলে গেল। | Have
Having lived abroad, he speaks three languages. | বিদেশে থাকায় সে তিনটি ভাষায় কথা বলে। | Have
Feeling tired, I went to bed early. | ক্লান্ত লাগায় আমি তাড়াতাড়ি ঘুমাতে গেলাম। | Feel
Not knowing the answer, he stayed silent. | উত্তর না জানায় সে চুপ করে রইল। | knew
Written in 1910, the book is still popular. | ১৯১০ সালে লেখা বইটি এখনো জনপ্রিয়। | Writing
# Opinions in an essay | It is / There is = এটি; argued / clear / doubt = যুক্তি / স্পষ্ট / সন্দেহ; that = যে; the idea = মতামত | These openings sound fair and academic, so they suit IELTS Writing Task 2.
It is often argued that homework is useless. | প্রায়ই যুক্তি দেওয়া হয় যে বাড়ির কাজ অর্থহীন। | argue
It is widely believed that exercise reduces stress. | ব্যাপকভাবে বিশ্বাস করা হয় যে ব্যায়াম মানসিক চাপ কমায়। | believe
There is little doubt that the climate is changing. | জলবায়ু যে বদলাচ্ছে তাতে সন্দেহ নেই বললেই চলে। | few
It is clear that more hospitals are needed. | এটা স্পষ্ট যে আরও হাসপাতাল দরকার। | need
It cannot be denied that phones save time. | ফোন যে সময় বাঁচায় তা অস্বীকার করা যায় না। | deny
# A question inside a sentence | opening = শুরু; why / what / where = কেন / কী / কোথায়; who / thing = কে / কী; action = কাজ | Inside a sentence, a question keeps the normal order: where it is, never where is it.
I wonder why the shop is closed. | দোকানটি কেন বন্ধ তা ভাবছি। | does
Nobody knows where the money went. | টাকাগুলো কোথায় গেল কেউ জানে না। | did
Could you tell me what time it is? | এখন কয়টা বাজে আমাকে বলতে পারবেন? | does
What he said surprised everyone in the room. | সে যা বলেছিল তা ঘরের সবাইকে অবাক করেছিল। | Which
Whether it will work remains unclear. | এটি কাজ করবে কি না তা এখনো পরিষ্কার নয়। | If
`,
};

const brick = (text: string) => text.replaceAll("_", " ");

export const patterns: Pattern[] = Object.entries(lists).flatMap(([level, text]) =>
  text
    .split(/^# /m)
    .slice(1)
    .map((block, i) => {
      const [head, ...lines] = block.trim().split("\n");
      const [name, parts, tip] = head.split(" | ");
      return {
        id: `${level}-${i + 1}`,
        level: level as WordLevel,
        name,
        parts: parts.split("; ").map((part) => {
          const [en, bn] = part.split(" = ");
          return { en, bn };
        }),
        tip,
        sentences: lines.map((line) => {
          const [sentence, bangla, spare] = line.split(" | ");
          return { bricks: sentence.split(" ").map(brick), bangla, spare: brick(spare) };
        }),
      };
    }),
);
