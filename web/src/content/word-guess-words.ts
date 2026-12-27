import type { GuessWord, WordLevel } from "@/lib/games/word-guess/types";

// The built-in words of Word Guess. Bangla, meanings and examples were written for IELTS Shikhi AI.
// Levels follow the CEFR-J Vocabulary Profile (A1 to B2) and the Octanove Vocabulary Profile (C1).
// One word per line: word | Bangla | simple meaning | example | synonym | synonym in Bangla.
// Words without a close synonym leave the last two out. Teachers add more words in the dashboard.

const lists: Record<WordLevel, string> = {
  A1: `
about | সম্পর্কে | on the subject of | Tell me about your family.
again | আবার | one more time | Please say it again. | once more | আরেকবার
angry | রাগান্বিত | feeling upset with someone | My father was angry because I came home late. | mad | রেগে থাকা
apple | আপেল | a round red or green fruit | I eat an apple every morning.
beach | সমুদ্রসৈকত | the sandy land next to the sea | We walked on the beach in Cox's Bazar.
begin | শুরু করা | to start | Classes begin at nine o'clock. | start | শুরু করা
birth | জন্ম | the time when a baby is born | Write your date of birth here.
black | কালো | the darkest colour | She has long black hair.
bread | রুটি, পাউরুটি | a food made from flour and baked | We have bread and eggs for breakfast.
bring | নিয়ে আসা | to take something with you to a place | Bring your book to class tomorrow.
brown | বাদামি | the colour of wood or soil | He is wearing brown shoes.
build | তৈরি করা, নির্মাণ করা | to make something by putting parts together | They want to build a new school. | make | তৈরি করা
carry | বহন করা | to hold something and take it somewhere | Can you carry this bag for me? | take | নিয়ে যাওয়া
chair | চেয়ার | a seat for one person | Please sit on that chair. | seat | বসার জায়গা
child | শিশু | a young person | Every child should go to school. | kid | বাচ্চা
class | শ্রেণি, ক্লাস | a group of students who learn together | There are forty students in my class.
clean | পরিষ্কার | not dirty | Keep your room clean. | tidy | পরিপাটি, গোছানো
clock | ঘড়ি | a thing on the wall that shows the time | The clock says half past ten.
cloud | মেঘ | a white or grey shape in the sky | There isn't a cloud in the sky.
dance | নাচা | to move your body to music | The children dance at the school show.
dream | স্বপ্ন | pictures in your mind when you sleep | I had a strange dream last night.
dress | পোশাক | a piece of clothing for girls or women | She bought a red dress for Eid.
drink | পান করা | to take water or tea into your mouth | Drink more water in summer.
drive | গাড়ি চালানো | to control a car or bus | My uncle can drive a bus.
eight | আট | the number 8 | The shop opens at eight.
enjoy | উপভোগ করা | to like doing something | I enjoy reading stories. | like | পছন্দ করা
every | প্রত্যেক | each one | She runs every morning. | each | প্রতিটি
fever | জ্বর | a high body temperature when you are ill | He has a fever, so he is in bed.
first | প্রথম | before all the others | January is the first month. | earliest | সবচেয়ে আগের
floor | মেঝে | the part of a room you walk on | The cat is sleeping on the floor. | ground | মাটি, মেঝে
fruit | ফল | food such as mangoes and bananas | Mango is my favourite fruit.
glass | গ্লাস, কাচ | something you drink from | May I have a glass of water?
grass | ঘাস | the green plant that covers fields | The cows are eating grass.
green | সবুজ | the colour of leaves | The rice fields are green now.
habit | অভ্যাস | something you do often without thinking | Reading daily is a good habit. | routine | নিয়মিত কাজ, রুটিন
happy | সুখী, খুশি | feeling good | I am happy to see you. | glad | আনন্দিত, খুশি
heart | হৃদয়, হৃৎপিণ্ড | the part of the body that moves blood | Your heart beats faster when you run.
heavy | ভারী | not easy to lift | This box is too heavy for me. | weighty | ওজনদার
horse | ঘোড়া | a big animal that people ride | The horse ran across the field.
house | বাড়ি | a building where people live | Our house is near the river. | home | বাড়ি, ঘর
ideal | আদর্শ | perfect for a purpose | This room is ideal for studying. | perfect | একদম উপযুক্ত
juice | রস, জুস | a drink made from fruit | I would like some orange juice.
large | বড় | big | They live in a large flat. | big | বড়
learn | শেখা | to get new knowledge or skills | I want to learn English. | study | পড়াশোনা করা
light | আলো | what helps you see in the dark | Turn on the light, please. | lamp | বাতি
lunch | দুপুরের খাবার | the meal in the middle of the day | We eat lunch at one o'clock. | midday meal | দুপুরের খাবার
money | টাকা, অর্থ | what you use to buy things | I have no money in my pocket. | cash | নগদ টাকা
month | মাস | one of the twelve parts of a year | My exam is next month.
mouth | মুখ | the part of the face you eat and speak with | Open your mouth, please.
music | সঙ্গীত | sounds made by singing or instruments | She listens to music on the bus. | tune | সুর
night | রাত | the time when it is dark | I study at night.
paper | কাগজ | thin material you write on | Write your name on the paper. | sheet | কাগজের পাতা
party | পার্টি, আনন্দ অনুষ্ঠান | a time when people meet to have fun | Ten friends came to my birthday party. | celebration | উৎসব, উদ্‌যাপন
plane | বিমান, উড়োজাহাজ | a machine that flies | The plane to Dhaka is late. | aircraft | বিমান
price | দাম | how much money something costs | The price of rice went up. | cost | খরচ, দাম
quiet | শান্ত, নিরিবিলি | with little or no noise | The library is a quiet place. | silent | নীরব
river | নদী | a long line of water that runs to the sea | The Padma is a big river.
seven | সাত | the number 7 | There are seven days in a week.
skirt | স্কার্ট, ঘাগরা | a piece of clothing that hangs from the waist | She wore a long skirt.
small | ছোট | little in size | They have a small garden. | little | ছোট
smile | হাসি | a happy look on your face | She has a lovely smile. | grin | চওড়া হাসি
speak | কথা বলা | to say words | Do you speak English? | talk | কথা বলা
sugar | চিনি | the sweet white thing you put in tea | I don't take sugar in my tea.
table | টেবিল | a piece of furniture with a flat top | Dinner is on the table.
teach | শেখানো, পড়ানো | to help someone learn | My parents teach at a school. | instruct | শিক্ষা দেওয়া, নির্দেশনা দেওয়া
today | আজ | this day | Today is Sunday.
tooth | দাঁত | one of the hard white things in your mouth | The baby has one tooth.
train | ট্রেন, রেলগাড়ি | a line of carriages that runs on rails | We went to Sylhet by train.
water | পানি | the clear liquid you drink | Boil the water first.
white | সাদা | the colour of milk | He wore a white shirt.
world | পৃথিবী, বিশ্ব | the earth and everyone on it | English is used all over the world. | earth | পৃথিবী
write | লেখা | to put words on paper | Write three sentences about your day. | note down | লিখে রাখা
young | তরুণ, অল্পবয়সী | not old | Many young people use the internet. | youthful | তরুণ, তারুণ্যে ভরা
`,
  A2: `
admit | স্বীকার করা | to say that something bad is true | He had to admit that he was wrong. | confess | দোষ স্বীকার করা
adult | প্রাপ্তবয়স্ক | a person who is fully grown | One adult must travel with each child. | grown-up | বড় মানুষ
allow | অনুমতি দেওয়া | to let someone do something | They don't allow phones in the exam room. | let | করতে দেওয়া
apply | আবেদন করা | to ask for a job or a place, usually in writing | I want to apply for a visa. | request | অনুরোধ করা, চাওয়া
argue | তর্ক করা | to speak angrily because you disagree | My brothers argue about everything. | quarrel | ঝগড়া করা
avoid | এড়িয়ে চলা | to stay away from something | Avoid the main road in the morning. | stay away from | দূরে থাকা
award | পুরস্কার | a prize for doing well | She won an award for her story. | prize | পুরস্কার
basic | মৌলিক, প্রাথমিক | simple and most important | You need basic maths for this job. | simple | সহজ, সাধারণ
blood | রক্ত | the red liquid in your body | He gives blood twice a year.
bored | বিরক্ত, একঘেয়ে বোধ করা | feeling tired because nothing is interesting | I was bored during the long film. | fed up | বিরক্ত
brave | সাহসী | not afraid of danger | The brave girl saved her brother. | courageous | সাহসী
chart | তালিকা, চার্ট | a drawing that shows information | The chart shows rice sales in 2020. | diagram | নকশা, রেখাচিত্র
cheap | সস্তা | costing little money | Vegetables are cheap in winter. | low-priced | কম দামি
clear | স্পষ্ট | easy to see, hear or understand | Her answer was short and clear. | plain | স্পষ্ট, সহজবোধ্য
coast | উপকূল | the land beside the sea | The storm hit the coast at night. | seaside | সমুদ্রের ধার
crime | অপরাধ | something that is against the law | Stealing is a crime. | offence | অপরাধ
crowd | ভিড় | a large group of people in one place | A big crowd waited outside the stadium. | mass of people | জনসমাগম
death | মৃত্যু | the end of life | He was sad after the death of his dog.
delay | বিলম্ব, দেরি | a time when you must wait longer | Fog caused a long delay. | wait | অপেক্ষা
doubt | সন্দেহ | a feeling of not being sure | I have no doubt that she will pass. | uncertainty | অনিশ্চয়তা
early | আগে, তাড়াতাড়ি | before the usual time | I get up early on school days. | ahead of time | সময়ের আগে
earth | পৃথিবী, মাটি | the planet we live on | The earth moves around the sun. | world | পৃথিবী
empty | খালি | with nothing inside | The bottle is empty. | vacant | খালি, ফাঁকা
error | ভুল, ত্রুটি | a mistake | There is an error in this sentence. | mistake | ভুল
essay | প্রবন্ধ, রচনা | a short piece of writing on one subject | Write an essay of 250 words. | composition | রচনা
extra | অতিরিক্ত | more than usual | The teacher gave us extra time. | additional | বাড়তি
fence | বেড়া | a wall of wood or wire around land | The cow broke the fence. | barrier | প্রতিবন্ধক, বেড়া
final | চূড়ান্ত, শেষ | last | This is the final question. | last | শেষ
flood | বন্যা | a lot of water covering dry land | The flood destroyed their crops. | overflow | উপচে পড়া পানি
force | শক্তি, বল | power or strength | The force of the wind broke the window. | power | শক্তি
fresh | তাজা | new, not old or frozen | We buy fresh fish at the market. | new | নতুন, টাটকা
glove | দস্তানা | a cover for your hand | I lost one glove on the bus.
guard | পাহারাদার | a person who keeps a place safe | The guard checked our bags. | watchman | পাহারাদার
honey | মধু | the sweet food that bees make | Put some honey in your tea.
human | মানুষ, মানবিক | a person, or about people | The human body needs sleep. | person | মানুষ, ব্যক্তি
image | ছবি, প্রতিচ্ছবি | a picture | Save the image on your phone. | picture | ছবি
issue | সমস্যা, বিষয় | a problem or subject people talk about | Traffic is a serious issue in Dhaka. | problem | সমস্যা
knock | টোকা দেওয়া | to hit a door so someone opens it | Please knock before you come in. | tap | টোকা দেওয়া
local | স্থানীয় | from the area near you | We buy milk from a local farmer. | nearby | কাছাকাছি এলাকার
major | প্রধান, গুরুত্বপূর্ণ | big and important | Dhaka is a major city. | important | গুরুত্বপূর্ণ
marry | বিয়ে করা | to become someone's husband or wife | They will marry in December. | wed | বিয়ে করা
metal | ধাতু | hard material such as iron or gold | The door is made of metal.
noisy | কোলাহলপূর্ণ | making a lot of sound | Our street is noisy all day. | loud | উচ্চ শব্দের
north | উত্তর | the direction to the left when you face the morning sun | Rangpur is in the north of the country.
novel | উপন্যাস | a long book with a story | She is reading a novel.
offer | প্রস্তাব | something you say you will give or do | He got a job offer yesterday. | proposal | প্রস্তাব
plant | উদ্ভিদ, গাছ | a living thing with leaves and roots | This plant needs a lot of sun.
power | ক্ষমতা, শক্তি | strength or control | The storm cut the power for two days. | strength | শক্তি
quick | দ্রুত | fast | I had a quick lunch. | fast | দ্রুত
raise | উঠানো, বাড়ানো | to lift or increase | Raise your hand if you know the answer. | lift | ওপরে তোলা
range | পরিসর, সীমা | the different things or amounts within limits | The age range is 18 to 30. | variety | নানা ধরন, বৈচিত্র্য
refer | উল্লেখ করা | to talk about or look at something | Please refer to page ten. | mention | উল্লেখ করা
relax | বিশ্রাম নেওয়া, স্বস্তিতে থাকা | to rest and feel calm | I relax with a book on Fridays. | rest | বিশ্রাম নেওয়া
reply | উত্তর দেওয়া | to answer | She didn't reply to my message. | answer | উত্তর দেওয়া
scale | মাপ, পরিমাপক | the size or level of something | The scale of the damage was huge. | size | আকার
scene | দৃশ্য | one part of a film or play | The last scene made me cry. | part | অংশ
share | ভাগ করা | to use or give a part of something with others | We share one room. | divide | ভাগ করা
shore | তীর | the land at the edge of the sea or a lake | The boat came back to the shore. | coast | উপকূল
slice | ফালি, টুকরো | a thin flat piece of food | Would you like a slice of cake? | piece | টুকরো
south | দক্ষিণ | the direction opposite north | The sea is in the south.
speed | গতি | how fast something moves | The car was moving at high speed. | pace | গতি
staff | কর্মীবৃন্দ | the people who work in a place | The hotel staff were very kind. | employees | কর্মচারীরা
steal | চুরি করা | to take something that isn't yours | Someone tried to steal my phone. | rob | লুট করা, চুরি করা
storm | ঝড় | bad weather with strong wind and rain | The storm lasted all night. | tempest | প্রবল ঝড়
trade | বাণিজ্য | buying and selling | Trade between the two countries is growing. | business | ব্যবসা
truth | সত্য | what is really true | Always tell the truth. | fact | সত্য ঘটনা
usual | স্বাভাবিক, নিয়মিত | normal, as it happens most often | We met at the usual place. | normal | স্বাভাবিক
value | মূল্য | how useful or important something is | He knows the value of time. | worth | মূল্য
voice | কণ্ঠস্বর | the sound you make when you speak | She has a soft voice.
youth | যৌবন, তরুণ সমাজ | the time when a person is young, or young people | He played football in his youth. | early life | জীবনের শুরুর সময়
`,
  B1: `
adapt | মানিয়ে নেওয়া | to change so that you fit a new situation | It took her a month to adapt to the new school. | adjust | খাপ খাইয়ে নেওয়া
adopt | গ্রহণ করা, দত্তক নেওয়া | to start using something, or to take a child as your own | Many farmers adopt new methods slowly. | take up | গ্রহণ করা
aloud | সশব্দে, জোরে | so that others can hear | Read the paragraph aloud. | out loud | শব্দ করে
anger | রাগ | the feeling of being angry | He could not hide his anger. | rage | প্রচণ্ড রাগ
arise | উদ্ভূত হওয়া | to start to happen | Problems arise when people don't plan. | appear | দেখা দেওয়া
aware | সচেতন, অবগত | knowing about something | Are you aware of the new rules? | conscious | সচেতন
basis | ভিত্তি | the most important reason or idea | We are paid on a monthly basis. | foundation | ভিত্তি
blame | দোষ দেওয়া | to say someone caused something bad | Don't blame me for the delay. | accuse | অভিযোগ করা
bless | আশীর্বাদ করা | to ask for God's help for someone | My grandmother always says, "God bless you."
blind | অন্ধ | not able to see | The dog helps a blind man. | sightless | দৃষ্টিহীন
brief | সংক্ষিপ্ত | short | He gave a brief talk. | short | সংক্ষিপ্ত, ছোট
broad | প্রশস্ত, ব্যাপক | wide | The road is broad and straight. | wide | চওড়া
chase | তাড়া করা | to run after someone to catch them | The children chase each other in the park. | pursue | পিছু নেওয়া
chief | প্রধান | most important | Rice is the chief crop here. | main | প্রধান
civil | নাগরিক, বেসামরিক | about the people of a country | She studies civil engineering.
claim | দাবি করা | to say something is true without proof | They claim that the product is safe. | state | বলা, জানানো
count | গণনা করা | to find how many there are | Count the words in your essay. | add up | যোগ করে গোনা
craft | কারুশিল্প | a skill of making things by hand | Weaving is an old craft in Tangail. | skill | দক্ষতা
crash | সংঘর্ষ, দুর্ঘটনা | an accident when a vehicle hits something | Nobody was hurt in the crash. | collision | সংঘর্ষ
cruel | নিষ্ঠুর | very unkind | It is cruel to hit animals. | unkind | নির্দয়
cycle | চক্র | events that happen again in the same order | The diagram shows the water cycle. | series | ধারাবাহিক ঘটনা
depth | গভীরতা | how deep something is | The depth of the pond is three metres. | deepness | গভীরতা
dozen | এক ডজন, বারোটি | twelve | He bought a dozen eggs. | twelve | বারোটি
eager | আগ্রহী | wanting very much to do something | The students were eager to learn. | keen | আগ্রহী
enemy | শত্রু | someone who wants to harm you | They fought the enemy for nine months. | foe | শত্রু
entry | প্রবেশ | going into a place | Entry to the museum is free. | admission | প্রবেশের অনুমতি
equal | সমান | the same in number, size or rights | Men and women should get equal pay. | same | একই, সমান
exact | সঠিক, যথাযথ | completely correct | I don't remember the exact date. | precise | নির্ভুল
faint | ক্ষীণ, অস্পষ্ট | hard to see, hear or smell | We heard a faint sound. | weak | দুর্বল, ক্ষীণ
giant | বিশাল, দৈত্য | very large | A giant tree fell on the road. | huge | বিশাল
goods | পণ্য | things that are made to be sold | The truck carries goods to the port. | products | পণ্য
grant | অনুদান | money given for a purpose | She received a grant for her research. | funding | আর্থিক সহায়তা
graph | লেখচিত্র, গ্রাফ | a picture that shows how numbers change | The graph shows a sharp rise in sales. | chart | লেখচিত্র
guess | অনুমান করা | to give an answer without being sure | Can you guess my age? | estimate | আন্দাজ করা
guide | পথপ্রদর্শক | a person or book that shows the way | Our guide knew the forest well. | leader | যে পথ দেখায়
humid | আর্দ্র | with warm, wet air | Dhaka is hot and humid in June. | damp | স্যাঁতসেঁতে
judge | বিচারক, বিচার করা | a person who decides in court, or to form an opinion | Don't judge a book by its cover. | assess | মূল্যায়ন করা
layer | স্তর | one level of something that covers another | A layer of dust covered the table. | coating | প্রলেপ, স্তর
legal | আইনসম্মত, আইনি | allowed by law | Is it legal to park here? | lawful | আইনসম্মত
level | স্তর, মাত্রা | the height or amount of something | The water level is rising. | amount | পরিমাণ
limit | সীমা | the most that is allowed | The speed limit is 40 kilometres an hour. | maximum | সর্বোচ্চ সীমা
logic | যুক্তি | clear and sensible thinking | I don't follow your logic. | reasoning | যুক্তি
loyal | বিশ্বস্ত | always supporting your friends | He is a loyal friend. | faithful | বিশ্বস্ত
mayor | মেয়র, নগরপিতা | the head of a city | The mayor opened the new park.
minor | গৌণ, সামান্য | small and not serious | He had a minor injury. | slight | সামান্য
occur | ঘটা | to happen | Most accidents occur at night. | happen | ঘটা
ocean | মহাসাগর | a very large sea | Ships cross the ocean every day. | sea | সমুদ্র
organ | অঙ্গ | a part of the body with a special job | The heart is an important organ.
pause | বিরতি | a short stop | After a pause, she continued. | break | বিরতি
plain | সাধারণ, সমতল ভূমি | simple, without decoration | He wore a plain white shirt. | simple | সাদামাটা
pound | পাউন্ড | a unit of weight or British money | The baby gained one pound.
press | চাপ দেওয়া | to push something firmly | Press the green button. | push | ঠেলা, চাপ দেওয়া
proof | প্রমাণ | facts that show something is true | Do you have any proof? | evidence | প্রমাণ
proud | গর্বিত | pleased about something you did | My parents were proud of my result. | pleased | সন্তুষ্ট, খুশি
prove | প্রমাণ করা | to show that something is true | Can you prove that you were at home? | show | দেখানো
queue | সারি, লাইন | a line of people waiting | There was a long queue at the bank. | line | লাইন, সারি
rapid | দ্রুত | very fast | The city has seen rapid growth. | quick | দ্রুত
react | প্রতিক্রিয়া দেখানো | to act because of something that happened | How did he react to the news? | respond | সাড়া দেওয়া
renew | নবায়ন করা | to make something last for a new period | I must renew my passport. | extend | মেয়াদ বাড়ানো
rough | রুক্ষ, অমসৃণ | not smooth | The sea was rough that day. | uneven | অসমান
scope | সুযোগ, পরিধি | the area or range that something covers | This is beyond the scope of the book. | range | পরিসর
shame | লজ্জা | the bad feeling after doing wrong | He felt shame for telling a lie. | embarrassment | লজ্জা, অস্বস্তি
sharp | ধারালো, তীক্ষ্ণ | with an edge that cuts, or sudden | Be careful, the knife is sharp. | pointed | সুচালো
sleep | ঘুমানো | to rest with your eyes closed | I sleep for eight hours. | slumber | ঘুমানো
solid | কঠিন, শক্ত | hard, not liquid or gas | Ice is solid water. | firm | শক্ত
steep | খাড়া | rising or falling quickly | The path up the hill is steep. | sheer | প্রায় খাড়া
swear | শপথ করা | to promise seriously | I swear I am telling the truth. | vow | শপথ করা
theft | চুরি | the crime of stealing | He reported the theft to the police. | robbery | চুরি, ডাকাতি
total | মোট | the whole amount | The total cost was 500 taka. | whole | সম্পূর্ণ
treat | আচরণ করা, চিকিৎসা করা | to behave towards someone, or to give medical care | Treat everyone with respect. | deal with | আচরণ করা
trend | প্রবণতা | a general change over time | The trend shows that fewer people smoke. | tendency | ঝোঁক, প্রবণতা
upper | উপরের | higher in position | The upper floor is empty. | higher | আরও উঁচু
vague | অস্পষ্ট | not clear | His plans are still vague. | unclear | অস্পষ্ট
virus | ভাইরাস | a very small thing that causes disease | The virus spread quickly.
waste | অপচয় করা | to use something badly or too much | Don't waste water. | squander | অপচয় করা
wound | ক্ষত | an injury where the skin is cut | The nurse cleaned the wound. | injury | আঘাত
`,
  B2: `
abuse | অপব্যবহার, নির্যাতন | wrong or cruel use or treatment | The law protects children from abuse. | mistreatment | দুর্ব্যবহার
acute | তীব্র | very serious or strong | The city faces an acute water shortage. | severe | গুরুতর
alert | সতর্ক | watching and ready to act | Drivers must stay alert at night. | watchful | সজাগ
alter | পরিবর্তন করা | to change | We had to alter our plans. | change | পরিবর্তন করা
amaze | বিস্মিত করা | to surprise someone very much | Her memory will amaze you. | astonish | অবাক করা
ample | পর্যাপ্ত | more than enough | There is ample time to finish. | plenty of | প্রচুর
audit | নিরীক্ষা | an official check of accounts | The company has an audit every year. | inspection | পরিদর্শন
await | অপেক্ষা করা | to wait for | Thousands of students await their results. | wait for | অপেক্ষা করা
blend | মিশ্রণ, মেশানো | to mix together | Blend the milk and the sugar. | mix | মেশানো
boost | বৃদ্ধি করা, উৎসাহ দেওয়া | to increase or improve | Exercise can boost your mood. | increase | বাড়ানো
breed | প্রজনন করা | to produce young animals | Mosquitoes breed in still water. | reproduce | বংশবৃদ্ধি করা
cause | কারণ | the reason something happens | Smoking is a cause of cancer. | reason | কারণ
cease | বন্ধ হওয়া, থামা | to stop | The factory will cease production in May. | stop | থামা, বন্ধ করা
decay | ক্ষয়, পচন | slow damage over time | Sugar causes tooth decay. | rot | পচন
dense | ঘন | with many things close together | We walked through a dense forest. | thick | ঘন
elect | নির্বাচন করা | to choose by voting | The people elect a new parliament. | vote for | ভোট দিয়ে বেছে নেওয়া
elite | অভিজাত শ্রেণি | the richest or most powerful group | Only the elite could afford a car then. | upper class | উচ্চবিত্ত শ্রেণি
equip | সজ্জিত করা | to give the tools that are needed | The course will equip you for university. | prepare | প্রস্তুত করা
erupt | অগ্ন্যুৎপাত হওয়া, হঠাৎ শুরু হওয়া | to explode or start suddenly | The volcano may erupt again. | explode | বিস্ফোরিত হওয়া
exile | নির্বাসন | being forced to live away from your country | The poet died in exile. | banishment | নির্বাসন
faith | বিশ্বাস | strong trust or belief | I have faith in my team. | trust | আস্থা
fatal | মারাত্মক, প্রাণঘাতী | causing death | The mistake could be fatal. | deadly | প্রাণঘাতী
fluid | তরল | something that can flow | Drink plenty of fluid when you are ill. | liquid | তরল
focus | মনোযোগ দেওয়া | to give attention to one thing | Focus on one task at a time. | concentrate | মনোযোগ দেওয়া
fraud | প্রতারণা | the crime of cheating people for money | He was arrested for bank fraud. | cheating | প্রতারণা
genre | ধরন, শ্রেণি | a type of book, film or music | Comedy is my favourite genre. | type | ধরন
grain | শস্যদানা | the seeds of plants such as rice and wheat | The country imports grain. | cereal | খাদ্যশস্য
grasp | উপলব্ধি করা, আঁকড়ে ধরা | to understand fully, or to hold tightly | It took time to grasp the idea. | understand | বোঝা
grief | শোক | deep sadness, usually after a death | She could not speak because of her grief. | sorrow | দুঃখ
haste | তাড়াহুড়া | too much hurry | In his haste, he forgot his ticket. | hurry | তাড়া
imply | ইঙ্গিত করা | to suggest without saying directly | The figures imply that prices will fall. | suggest | ইঙ্গিত দেওয়া
infer | অনুমান করা, সিদ্ধান্তে আসা | to decide something is true from the facts | What can we infer from the text? | conclude | সিদ্ধান্তে আসা
input | প্রদত্ত তথ্য বা মতামত | ideas or information that you give | Thank you for your input at the meeting. | contribution | অবদান
label | লেবেল, নামপত্র | a piece of paper that gives information | Read the label before you take the medicine. | tag | ট্যাগ
lease | ইজারা | an agreement to rent for a period | We signed a two-year lease. | rental agreement | ভাড়ার চুক্তি
media | গণমাধ্যম | newspapers, television and the internet | The media reported the story widely. | press | সংবাদমাধ্যম
mercy | দয়া, ক্ষমা | kindness to someone you could punish | The prisoner asked for mercy. | forgiveness | ক্ষমা
merge | একীভূত হওয়া | to join together into one | The two banks will merge next year. | combine | একত্র হওয়া
moral | নৈতিক | about right and wrong | We have a moral duty to help. | ethical | নৈতিক
nerve | স্নায়ু | a part that carries messages in the body | The accident damaged a nerve in his arm.
noble | মহৎ | honest, brave and kind | Teaching is a noble profession. | honourable | সম্মানজনক
panel | বিশেষজ্ঞ দল, প্যানেল | a small group chosen to discuss or decide | A panel of experts will answer questions. | team | দল
phase | পর্যায় | one stage of a process | The first phase of the project is complete. | stage | ধাপ
prime | প্রধান, সর্বোত্তম | main or best | Safety is our prime concern. | main | প্রধান
prior | পূর্ববর্তী | coming before | No prior experience is needed. | previous | আগের
probe | তদন্ত করা | to examine carefully | Reporters continue to probe the case. | investigate | তদন্ত করা
quote | উদ্ধৃতি দেওয়া | to repeat someone's exact words | You can quote the writer in your essay. | cite | উদ্ধৃত করা
rally | সমাবেশ | a large public meeting | Thousands joined the rally. | gathering | সমাবেশ
relay | পৌঁছে দেওয়া | to pass on a message | I will relay your message to the manager. | pass on | পৌঁছে দেওয়া
rival | প্রতিদ্বন্দ্বী | a person or team you compete with | Our biggest rival opened a shop next door. | competitor | প্রতিযোগী
route | পথ, রুট | the way from one place to another | This is the shortest route to the airport. | way | পথ
rural | গ্রামীণ | about the countryside | Many rural areas have no hospital. | country | গ্রাম এলাকার
shift | স্থানান্তর, পালা | a change, or a period of work | There has been a shift in public opinion. | change | পরিবর্তন
solar | সৌর | about the sun | Solar panels cover the roof.
stack | স্তূপ | a neat pile | A stack of books stood on the desk. | pile | স্তূপ
stake | ঝুঁকি, অংশীদারিত্ব | something you may lose, or a share in a business | Many jobs are at stake.
stock | মজুদ | goods kept ready for use or sale | The shop has no more rice in stock. | supply | সরবরাহ, মজুদ
surge | আকস্মিক বৃদ্ধি | a sudden large increase | There was a surge in demand for masks. | sudden rise | হঠাৎ বৃদ্ধি
swift | দ্রুত | quick | The police took swift action. | fast | দ্রুত
theme | মূল বিষয় | the main subject | The theme of the poem is freedom. | subject | বিষয়
tough | কঠিন, শক্ত | difficult or strong | It was a tough decision. | difficult | কঠিন
toxic | বিষাক্ত | poisonous | The factory released toxic waste. | poisonous | বিষাক্ত
trait | বৈশিষ্ট্য | a quality in someone's character | Honesty is her best trait. | feature | বৈশিষ্ট্য
trial | বিচার, পরীক্ষা | a legal process, or a test | The trial lasted three weeks. | court case | আদালতের মামলা
urban | শহুরে, নগর | about cities | Urban areas are growing quickly. | city | শহরের
utter | সম্পূর্ণ | complete, used to make a word stronger | The room was in utter darkness. | total | পুরোপুরি
valid | বৈধ | legally or logically acceptable | Your ticket is valid for one day. | acceptable | গ্রহণযোগ্য
vital | অত্যাবশ্যক | extremely important | Clean water is vital for health. | essential | অপরিহার্য
yield | ফলন | the amount that is produced | The rice yield was high this year. | harvest | ফলন, ফসল
`,
  C1: `
align | সারিবদ্ধ করা, সামঞ্জস্যপূর্ণ করা | to put in a line or in agreement | Our goals align with theirs. | agree | মিলে যাওয়া
bribe | ঘুষ | money given to make someone act dishonestly | The officer refused the bribe. | illegal payment | অবৈধ টাকা
bulky | ভারী ও বড়সড় | large and difficult to carry | The parcel was too bulky for the shelf. | large | বড়
churn | মন্থন করা, আলোড়িত করা | to mix or move with force | Heavy boats churn the river water. | stir | নাড়া, আলোড়িত করা
cloak | আলখাল্লা, আবরণ | a loose coat, or something that hides | The thieves left under a cloak of darkness. | cover | আবরণ
crave | তীব্র আকাঙ্ক্ষা করা | to want something very strongly | Many people crave sweets when they are tired. | long for | আকুলভাবে চাওয়া
crude | অপরিশোধিত, স্থূল | natural and not treated, or simple and rough | The price of crude oil fell. | unrefined | অপরিশোধিত
daunt | ভয় দেখানো, নিরুৎসাহিত করা | to make someone feel afraid or less confident | The long climb did not daunt her. | discourage | নিরুৎসাহিত করা
debut | প্রথম আবির্ভাব, অভিষেক | the first time someone performs in public | He made his Test debut in 2015. | first appearance | প্রথম উপস্থিতি
elude | এড়িয়ে যাওয়া, ধরা না দেওয়া | to escape or be hard to reach | Success continued to elude him. | escape | এড়িয়ে যাওয়া
evoke | মনে জাগিয়ে তোলা | to bring a feeling or memory to mind | Old songs evoke memories of childhood. | bring back | মনে করিয়ে দেওয়া
exert | প্রয়োগ করা | to use power or effort | Parents exert a strong influence on children. | apply | প্রয়োগ করা
farce | প্রহসন | something so badly done that it is silly | The meeting turned into a farce. | mockery | তামাশা
flick | আলতো টোকা দেওয়া | to move with a quick light touch | Flick the switch to turn on the fan. | tap | আলতো টোকা দেওয়া
glean | অল্প অল্প করে সংগ্রহ করা | to collect information little by little | We can glean a lot from old letters. | gather | সংগ্রহ করা
graft | কলম করা, প্রতিস্থাপন | to join a piece of a plant or skin onto another | Farmers graft mango trees to get better fruit.
gusto | প্রবল উৎসাহ | great energy and enjoyment | They sang the song with gusto. | enthusiasm | উদ্দীপনা
hence | অতএব | for this reason | The road is closed, hence the delay. | therefore | অতএব, সুতরাং
irate | ক্ষুব্ধ, ক্রুদ্ধ | very angry | An irate customer shouted at the manager. | furious | প্রচণ্ড ক্ষুব্ধ
irony | পরিহাস, বিদ্রূপ | a situation that is the opposite of what you expect | The irony is that the fire station burned down.
lapse | সাময়িক ভুল, ত্রুটি | a short failure | A lapse in concentration cost him the match. | slip | ছোট ভুল
naive | সরল, অনভিজ্ঞ | trusting too easily because of little experience | It was naive to believe the advert. | innocent | সরলমনা
niche | বিশেষ ক্ষেত্র, উপযুক্ত স্থান | a small special area or market | The company found a niche in organic food. | special area | বিশেষ ক্ষেত্র
norms | রীতিনীতি, সামাজিক মানদণ্ড | the usual ways people behave | Social norms differ from country to country. | standards | মানদণ্ড
poise | আত্মসংযম, ধীরস্থিরতা | calm and confident behaviour | She answered every question with poise. | composure | ধীরস্থিরতা
prowl | শিকারের খোঁজে ঘোরা | to move around quietly, looking for something | Tigers prowl the forest at night. | sneak around | চুপিচুপি ঘোরা
quest | অনুসন্ধান | a long search | Scientists continue the quest for a cure. | search | অনুসন্ধান
quirk | অদ্ভুত অভ্যাস | a strange habit or detail | Talking to plants is his one quirk. | oddity | অদ্ভুত বৈশিষ্ট্য
repel | তাড়িয়ে দেওয়া, বিকর্ষণ করা | to push or keep away | This cream will repel mosquitoes. | drive away | তাড়িয়ে দেওয়া
resin | রজন | a sticky substance from trees | Resin from pine trees is used in varnish.
salve | উপশম করা, স্বস্তি দেওয়া | to make a bad feeling less strong | He gave to charity to salve his conscience. | ease | কমানো, স্বস্তি দেওয়া
scorn | অবজ্ঞা, তাচ্ছিল্য | a strong feeling of no respect | They treated his idea with scorn. | contempt | ঘৃণা, অবজ্ঞা
slack | ঢিলা, শিথিল | loose, or not busy | Business is slack in the rainy season. | slow | মন্থর, ধীর
snail | শামুক | a small slow animal with a shell | A snail crossed the garden path.
stoke | উসকে দেওয়া, ইন্ধন জোগানো | to add fuel or make a feeling stronger | False news can stoke fear. | fuel | ইন্ধন জোগানো
stray | পথভ্রষ্ট, বেওয়ারিশ | lost or without a home | They feed stray dogs every evening. | homeless | গৃহহীন
timid | ভীরু, লাজুক | shy and easily frightened | The timid boy hid behind his mother. | shy | লাজুক
tract | বিস্তীর্ণ এলাকা | a large area of land | A vast tract of forest was cleared. | area | এলাকা
verve | প্রাণশক্তি, উদ্দীপনা | energy and excitement | The dancers performed with verve. | energy | প্রাণশক্তি
wares | বিক্রির জিনিসপত্র | things that a person is selling | Traders spread their wares on the pavement. | goods | পণ্য
`,
};

export const builtInWords: GuessWord[] = (Object.entries(lists) as [WordLevel, string][]).flatMap(([level, text]) =>
  text
    .trim()
    .split("\n")
    .map((line) => {
      const [word, meaningBn, meaning, example, synonym = "", synonymBn = ""] = line.split("|").map((part) => part.trim());
      return { id: `built-in-${word}`, word, level, meaningBn, meaning, example, synonym, synonymBn };
    }),
);
