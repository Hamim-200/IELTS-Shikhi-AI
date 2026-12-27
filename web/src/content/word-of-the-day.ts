import type { DayWord } from "@/lib/word-of-day/progress";

// The words of the "Word of the day" button. They come from the Word Builder phone widget.
// One word per line: word | kind | English meaning | Bangla meaning | example.
// Add new words at the end, in the same way. A learner's progress is kept by the word itself.

const list = `
meticulous | adjective | very careful about small details | খুব সতর্ক ও নিখুঁত | She kept meticulous notes in every class.
abundant | adjective | more than enough | প্রচুর | Fish are abundant in this river.
hinder | verb | to make progress difficult | বাধা দেওয়া | Heavy rain hindered the rescue work.
reluctant | adjective | not willing to do something | অনিচ্ছুক | He was reluctant to ask for help.
allocate | verb | to give a share for a purpose | বরাদ্দ করা | The city allocated more money to schools.
scarce | adjective | not enough, hard to find | দুষ্প্রাপ্য | Clean water is scarce in the dry season.
prevalent | adjective | common in a place or time | ব্যাপকভাবে প্রচলিত | Colds are prevalent in winter.
mitigate | verb | to make something less harmful | প্রশমিত করা | Trees help mitigate the heat in cities.
plausible | adjective | likely to be true | বিশ্বাসযোগ্য | Her excuse sounded plausible to everyone.
deteriorate | verb | to become worse | অবনতি হওয়া | His health began to deteriorate last year.
diligent | adjective | working with steady care | পরিশ্রমী | A diligent student reviews every day.
obsolete | adjective | no longer used | অপ্রচলিত | Phones have made pagers obsolete.
enhance | verb | to improve the quality of | উন্নত করা | Good lighting enhances a photo.
ambiguous | adjective | having more than one meaning | দ্ব্যর্থক | The question was ambiguous and confusing.
advocate | verb | to support an idea in public | পক্ষে কথা বলা | Doctors advocate regular exercise.
feasible | adjective | possible to do | সম্ভবপর | Is it feasible to finish by Friday?
detrimental | adjective | causing harm | ক্ষতিকর | Too little sleep is detrimental to memory.
inevitable | adjective | certain to happen | অনিবার্য | Some mistakes are inevitable at first.
coherent | adjective | clear and easy to follow | সুসংগত | Write a coherent answer with clear points.
alleviate | verb | to make pain or trouble less | উপশম করা | This cream may alleviate the itching.
candid | adjective | honest and direct | অকপট | Thank you for your candid opinion.
emerge | verb | to appear or become known | উদ্ভূত হওয়া | New problems emerged after the launch.
resilient | adjective | able to recover quickly | সহজে ঘুরে দাঁড়াতে সক্ষম | Children are often very resilient.
comprise | verb | to be made up of | নিয়ে গঠিত হওয়া | The team comprises six engineers.
trivial | adjective | not important | তুচ্ছ | They argued over a trivial matter.
profound | adjective | very deep or great | গভীর | The book had a profound effect on me.
undermine | verb | to make weaker over time | দুর্বল করে দেওয়া | Constant criticism undermines confidence.
versatile | adjective | able to do many things | বহুমুখী | Eggs are a versatile ingredient.
constraint | noun | something that limits you | সীমাবদ্ধতা | Time is our main constraint.
foster | verb | to help something grow | লালন করা | Good teachers foster curiosity.
adverse | adjective | bad or harmful | প্রতিকূল | The match stopped in adverse weather.
compelling | adjective | very convincing or interesting | জোরালো, আকর্ষণীয় | She made a compelling argument.
consensus | noun | agreement among a group | ঐকমত্য | The group reached a consensus quickly.
curb | verb | to limit something harmful | নিয়ন্ত্রণ করা | New rules aim to curb pollution.
deliberate | adjective | done on purpose | ইচ্ছাকৃত | It was a deliberate choice, not luck.
disparity | noun | an unfair or large difference | বৈষম্য | There is a wide disparity in pay.
eloquent | adjective | speaking well and clearly | বাগ্মী | He gave an eloquent speech.
exacerbate | verb | to make a problem worse | আরও খারাপ করা | Smoke can exacerbate asthma.
frugal | adjective | careful with money | মিতব্যয়ী | They lived a frugal life and saved a lot.
gradual | adjective | happening slowly | ধীরে ধীরে ঘটে এমন | We saw a gradual rise in sales.
hypothesis | noun | an idea to be tested | অনুমান, প্রকল্প | The data supports our hypothesis.
implement | verb | to put a plan into action | বাস্তবায়ন করা | The school implemented a new policy.
incentive | noun | a reason to do something | প্রণোদনা | A bonus is a strong incentive.
indigenous | adjective | native to a place | আদিবাসী, স্থানীয় | The plant is indigenous to Australia.
inherent | adjective | a natural part of something | সহজাত | Every sport has inherent risks.
innovative | adjective | new and original | উদ্ভাবনী | They found an innovative solution.
integrity | noun | being honest and fair | সততা | She is respected for her integrity.
justify | verb | to give a good reason for | যৌক্তিকতা দেখানো | Can you justify this expense?
lucrative | adjective | earning a lot of money | লাভজনক | He left a lucrative job to teach.
mundane | adjective | ordinary and not exciting | গতানুগতিক | Cooking makes a mundane day better.
negligible | adjective | too small to matter | নগণ্য | The difference in price is negligible.
notion | noun | an idea or belief | ধারণা | I reject the notion that age limits us.
novel | adjective | new and unusual | অভিনব | That is a novel way to teach maths.
objective | adjective | based on facts, not feelings | বস্তুনিষ্ঠ | A judge must stay objective.
paramount | adjective | more important than all else | সর্বাধিক গুরুত্বপূর্ণ | Safety is paramount on this site.
perceive | verb | to notice or see in a certain way | উপলব্ধি করা | Many perceive him as shy.
persistent | adjective | continuing without giving up | নাছোড়বান্দা, অবিরাম | Her persistent effort paid off.
pragmatic | adjective | practical, not idealistic | বাস্তববাদী | We need a pragmatic plan.
precede | verb | to come before | আগে ঘটা | A short film preceded the main show.
prominent | adjective | important or easy to see | বিশিষ্ট, লক্ষণীয় | She is a prominent scientist.
prone | adjective | likely to suffer from | প্রবণ | This area is prone to floods.
redundant | adjective | not needed, extra | অপ্রয়োজনীয়, বাড়তি | Remove redundant words from your essay.
refute | verb | to prove something wrong | খণ্ডন করা | The study refutes that claim.
rigorous | adjective | very strict and thorough | কঠোর ও পুঙ্খানুপুঙ্খ | New drugs go through rigorous tests.
robust | adjective | strong and healthy | মজবুত | The bridge has a robust design.
sceptical | adjective | having doubts | সন্দিহান | I am sceptical about quick fixes.
spontaneous | adjective | done without planning | স্বতঃস্ফূর্ত | We took a spontaneous trip to the sea.
stagnant | adjective | not moving or growing | স্থবির | Wages have been stagnant for years.
subsequent | adjective | coming after something | পরবর্তী | Subsequent tests gave the same result.
substantial | adjective | large in amount or value | যথেষ্ট, উল্লেখযোগ্য | He made a substantial donation.
subtle | adjective | small and hard to notice | সূক্ষ্ম | There is a subtle difference in taste.
sufficient | adjective | enough | পর্যাপ্ত | We have sufficient time to prepare.
surpass | verb | to be better or more than | ছাড়িয়ে যাওয়া | Sales surpassed all expectations.
susceptible | adjective | easily affected by | সহজে আক্রান্ত হয় এমন | Babies are susceptible to infection.
tangible | adjective | real, able to be touched | বাস্তব, স্পর্শযোগ্য | The project brought tangible benefits.
tedious | adjective | long, slow and boring | ক্লান্তিকর | Data entry can be tedious work.
tentative | adjective | not certain or final | অনিশ্চিত, প্রাথমিক | We set a tentative date for the meeting.
thrive | verb | to grow or do very well | সমৃদ্ধ হওয়া | Some plants thrive in the shade.
transient | adjective | lasting a short time | ক্ষণস্থায়ী | Fame is often transient.
ubiquitous | adjective | found everywhere | সর্বব্যাপী | Smartphones are now ubiquitous.
unanimous | adjective | agreed by everyone | সর্বসম্মত | The vote was unanimous.
viable | adjective | able to work or succeed | কার্যকর হওয়ার মতো | Solar power is a viable option here.
vigilant | adjective | watching for danger | সজাগ | Stay vigilant when you shop online.
vivid | adjective | very clear and bright | প্রাণবন্ত | I have vivid memories of that day.
volatile | adjective | changing suddenly | অস্থির | Oil prices are highly volatile.
vulnerable | adjective | easily hurt or attacked | অরক্ষিত, নাজুক | Older people are more vulnerable to heat.
yield | verb | to produce a result or crop | ফলন বা ফল দেওয়া | The search yielded no results.
zealous | adjective | full of strong enthusiasm | অতি উৎসাহী | He is a zealous supporter of the club.
acquire | verb | to get or learn something | অর্জন করা | Children acquire language quickly.
adjacent | adjective | next to something | সংলগ্ন | The library is adjacent to the park.
aggravate | verb | to make worse | আরও খারাপ করা | Running may aggravate the injury.
arbitrary | adjective | not based on reason | খেয়ালখুশিমতো | The rule seems completely arbitrary.
articulate | verb | to express clearly in words | স্পষ্টভাবে প্রকাশ করা | She articulated her ideas well.
assert | verb | to say something firmly | দৃঢ়ভাবে বলা | He asserted that he was innocent.
benevolent | adjective | kind and generous | দয়ালু | A benevolent donor paid the fees.
bolster | verb | to support or strengthen | শক্তি জোগানো | Good results bolstered her confidence.
catalyst | noun | something that causes change | পরিবর্তনের অনুঘটক | The speech was a catalyst for reform.
cease | verb | to stop | থেমে যাওয়া | The factory ceased production in May.
cohesion | noun | the state of holding together | সংহতি | Linking words give an essay cohesion.
commence | verb | to begin | শুরু করা | The exam will commence at nine.
complacent | adjective | too satisfied to try harder | আত্মতুষ্ট | Do not get complacent after one win.
concede | verb | to admit something is true | মেনে নেওয়া | He conceded that he had been wrong.
concise | adjective | short and clear | সংক্ষিপ্ত | Keep your summary concise.
conspicuous | adjective | very easy to notice | সহজেই চোখে পড়ে এমন | He looked conspicuous in a red suit.
contemplate | verb | to think about deeply | গভীরভাবে ভাবা | She is contemplating a career change.
contradict | verb | to say or show the opposite | বিরোধিতা করা | The two reports contradict each other.
conventional | adjective | usual or traditional | প্রচলিত | They chose a conventional wedding.
culminate | verb | to end at the highest point | চূড়ান্ত পরিণতিতে পৌঁছানো | The festival culminates in fireworks.
daunting | adjective | making you feel less sure | ভয় ধরিয়ে দেয় এমন | Moving abroad can be daunting.
depict | verb | to show in a picture or words | চিত্রিত করা | The film depicts life in a village.
deter | verb | to discourage from acting | নিরুৎসাহিত করা | High prices deter many buyers.
discrepancy | noun | a difference that should not exist | গরমিল | I found a discrepancy in the bill.
disseminate | verb | to spread information widely | ছড়িয়ে দেওয়া | Radio helped disseminate the news.
drastic | adjective | sudden and extreme | আমূল, কঠোর | The company took drastic action.
elicit | verb | to draw out an answer | বের করে আনা | Her question elicited no response.
empirical | adjective | based on tests or experience | পর্যবেক্ষণভিত্তিক | There is no empirical evidence for it.
endeavour | noun | a serious attempt | প্রচেষ্টা | Learning a language is a long endeavour.
endorse | verb | to say you support something | সমর্থন করা | The mayor endorsed the plan.
ephemeral | adjective | lasting a very short time | ক্ষণস্থায়ী | Online trends are ephemeral.
equitable | adjective | fair to everyone | ন্যায়সঙ্গত | We want equitable access to education.
eradicate | verb | to remove completely | নির্মূল করা | Vaccines eradicated smallpox.
evoke | verb | to bring a feeling to mind | জাগিয়ে তোলা | The song evokes happy memories.
explicit | adjective | clear and exact | সুস্পষ্ট | She gave explicit instructions.
facilitate | verb | to make something easier | সহজতর করা | Maps facilitate travel in a new city.
fluctuate | verb | to go up and down | ওঠানামা করা | Temperatures fluctuate in spring.
formidable | adjective | strong and hard to beat | দুর্জয় | They face a formidable opponent.
futile | adjective | having no chance of success | নিষ্ফল | It is futile to argue with him.
imminent | adjective | about to happen | আসন্ন | Dark clouds mean rain is imminent.
impartial | adjective | not favouring either side | নিরপেক্ষ | A referee must be impartial.
impede | verb | to slow or block progress | ব্যাহত করা | Road works impeded the traffic.
imply | verb | to suggest without saying | ইঙ্গিত করা | His smile implied that he agreed.
indifferent | adjective | not interested or caring | উদাসীন | Voters seem indifferent to the issue.
infer | verb | to conclude from evidence | অনুমান করা | We can infer the answer from the text.
intricate | adjective | having many small parts | জটিল ও সূক্ষ্ম | The carpet has an intricate pattern.
lenient | adjective | not strict | নমনীয় | The teacher was lenient about lateness.
nurture | verb | to care for and develop | যত্নে গড়ে তোলা | Parents nurture their child's talents.
obscure | adjective | not well known or clear | অখ্যাত, অস্পষ্ট | He quoted an obscure poet.
outweigh | verb | to be greater than | বেশি গুরুত্বপূর্ণ হওয়া | The benefits outweigh the drawbacks.
pertinent | adjective | directly related | প্রাসঙ্গিক | Please ask only pertinent questions.
pervasive | adjective | spread through every part | সর্বত্র ছড়ানো | Advertising is pervasive in cities.
prudent | adjective | careful and sensible | বিচক্ষণ | It is prudent to save some money.
reconcile | verb | to make two things agree | মিলিয়ে নেওয়া | It is hard to reconcile the two views.
relinquish | verb | to give up something | ছেড়ে দেওয়া | He refused to relinquish control.
scrutinise | verb | to examine very carefully | খুঁটিয়ে দেখা | Lawyers scrutinised the contract.
sporadic | adjective | happening now and then | অনিয়মিত | Expect sporadic rain all weekend.
stringent | adjective | very strict | কঠোর | The lab has stringent safety rules.
tenacious | adjective | not giving up easily | নাছোড়বান্দা | She is a tenacious player.
`;

export const dayWords: DayWord[] = list
  .trim()
  .split("\n")
  .map((line) => {
    const [word, kind, meaning, meaningBn, example] = line.split("|").map((part) => part.trim());
    return { word, kind, meaning, meaningBn, example };
  });
