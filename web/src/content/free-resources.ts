// Everything on the Free resources page (/free-resources).
// To add something, copy a line in the right list below and change the words and the link.

export type Resource = {
  title: string;
  href: string;
  /** A book's writer, a movie's year, or one line about a channel or website. */
  detail?: string;
};

export type ResourceGroup = { title: string; items: Resource[] };

export type ResourceSection = {
  /** Also the link to this part of the page, like /free-resources#books */
  id: string;
  title: string;
  /** "names" is a short list in two columns. "notes" has one line about each entry. */
  look: "names" | "notes";
  groups: ResourceGroup[];
};

export const resourcesPage = {
  title: "Free resources",
  description: "Books, movies, YouTube channels and websites for learning English on your own.",
};

const gutenberg = (id: number) => `https://www.gutenberg.org/ebooks/${id}`;
const goodreads = (id: number) => `https://www.goodreads.com/book/show/${id}`;
const imdb = (id: string) => `https://www.imdb.com/title/${id}/`;
const youtube = (name: string) => `https://www.youtube.com/@${name}`;

export const resourceSections: ResourceSection[] = [
  {
    id: "books",
    title: "Books",
    look: "names",
    groups: [
      {
        title: "Free to read online",
        items: [
          { title: "Aesop's Fables", detail: "Aesop", href: gutenberg(11339) },
          { title: "The Happy Prince", detail: "Oscar Wilde", href: gutenberg(902) },
          { title: "The Wonderful Wizard of Oz", detail: "L. Frank Baum", href: gutenberg(55) },
          { title: "Peter Pan", detail: "J. M. Barrie", href: gutenberg(16) },
          { title: "Alice's Adventures in Wonderland", detail: "Lewis Carroll", href: gutenberg(11) },
          { title: "The Jungle Book", detail: "Rudyard Kipling", href: gutenberg(236) },
          { title: "Black Beauty", detail: "Anna Sewell", href: gutenberg(271) },
          { title: "A Little Princess", detail: "Frances Hodgson Burnett", href: gutenberg(146) },
          { title: "The Secret Garden", detail: "Frances Hodgson Burnett", href: gutenberg(113) },
          { title: "Anne of Green Gables", detail: "L. M. Montgomery", href: gutenberg(45) },
          { title: "A Christmas Carol", detail: "Charles Dickens", href: gutenberg(46) },
          { title: "Treasure Island", detail: "Robert Louis Stevenson", href: gutenberg(120) },
          { title: "Around the World in Eighty Days", detail: "Jules Verne", href: gutenberg(103) },
          { title: "The Time Machine", detail: "H. G. Wells", href: gutenberg(35) },
          { title: "The Adventures of Sherlock Holmes", detail: "Arthur Conan Doyle", href: gutenberg(1661) },
          { title: "Pride and Prejudice", detail: "Jane Austen", href: gutenberg(1342) },
        ],
      },
      {
        title: "Story books",
        items: [
          { title: "Charlotte's Web", detail: "E. B. White", href: goodreads(24178) },
          { title: "Diary of a Wimpy Kid", detail: "Jeff Kinney", href: goodreads(389627) },
          { title: "Matilda", detail: "Roald Dahl", href: goodreads(39988) },
          { title: "Charlie and the Chocolate Factory", detail: "Roald Dahl", href: goodreads(6310) },
          { title: "The BFG", detail: "Roald Dahl", href: goodreads(6319) },
          { title: "The Little Prince", detail: "Antoine de Saint-Exupéry", href: goodreads(157993) },
          { title: "Wonder", detail: "R. J. Palacio", href: goodreads(11387515) },
          { title: "Holes", detail: "Louis Sachar", href: goodreads(38709) },
          { title: "The Giver", detail: "Lois Lowry", href: goodreads(3636) },
          { title: "The Lightning Thief", detail: "Rick Riordan", href: goodreads(28187) },
          { title: "Harry Potter and the Philosopher's Stone", detail: "J. K. Rowling", href: goodreads(42844155) },
          { title: "The Alchemist", detail: "Paulo Coelho", href: goodreads(865) },
          { title: "The Old Man and the Sea", detail: "Ernest Hemingway", href: goodreads(2165) },
          { title: "Animal Farm", detail: "George Orwell", href: goodreads(7613) },
          { title: "And Then There Were None", detail: "Agatha Christie", href: goodreads(16299) },
          { title: "Life of Pi", detail: "Yann Martel", href: goodreads(4214) },
        ],
      },
      {
        title: "True stories and ideas",
        items: [
          { title: "I Am Malala", detail: "Malala Yousafzai", href: goodreads(17851885) },
          { title: "The Diary of a Young Girl", detail: "Anne Frank", href: goodreads(48855) },
          { title: "The Boy Who Harnessed the Wind", detail: "William Kamkwamba", href: goodreads(6419887) },
          { title: "Tuesdays with Morrie", detail: "Mitch Albom", href: goodreads(6900) },
          { title: "Who Moved My Cheese?", detail: "Spencer Johnson", href: goodreads(4894) },
          { title: "Sapiens", detail: "Yuval Noah Harari", href: goodreads(23692271) },
        ],
      },
      {
        title: "Grammar and IELTS",
        items: [
          {
            title: "Essential Grammar in Use",
            detail: "Raymond Murphy",
            href: "https://www.cambridge.org/us/cambridgeenglish/catalog/grammar-vocabulary-and-pronunciation/essential-grammar-use-4th-edition",
          },
          {
            title: "English Grammar in Use",
            detail: "Raymond Murphy",
            href: "https://www.cambridge.org/us/cambridgeenglish/catalog/grammar-vocabulary-and-pronunciation/english-grammar-use-5th-edition",
          },
          {
            title: "The Official Cambridge Guide to IELTS",
            detail: "Cambridge",
            href: "https://shop.cambridge.org/english/family/2100019847",
          },
          {
            title: "IELTS 21 Academic",
            detail: "Cambridge",
            href: "https://shop.cambridge.org/english/product/2700255600",
          },
        ],
      },
    ],
  },
  {
    id: "movies",
    title: "Movies and series",
    look: "names",
    groups: [
      {
        title: "Animated movies",
        items: [
          { title: "Finding Nemo", detail: "2003", href: imdb("tt0266543") },
          { title: "Toy Story", detail: "1995", href: imdb("tt0114709") },
          { title: "The Lion King", detail: "1994", href: imdb("tt0110357") },
          { title: "Monsters, Inc.", detail: "2001", href: imdb("tt0198781") },
          { title: "Shrek", detail: "2001", href: imdb("tt0126029") },
          { title: "The Incredibles", detail: "2004", href: imdb("tt0317705") },
          { title: "Ratatouille", detail: "2007", href: imdb("tt0382932") },
          { title: "Kung Fu Panda", detail: "2008", href: imdb("tt0441773") },
          { title: "Up", detail: "2009", href: imdb("tt1049413") },
          { title: "How to Train Your Dragon", detail: "2010", href: imdb("tt0892769") },
          { title: "Frozen", detail: "2013", href: imdb("tt2294629") },
          { title: "Inside Out", detail: "2015", href: imdb("tt2096673") },
          { title: "Zootopia", detail: "2016", href: imdb("tt2948356") },
          { title: "Moana", detail: "2016", href: imdb("tt3521164") },
          { title: "Coco", detail: "2017", href: imdb("tt2380307") },
        ],
      },
      {
        title: "Family movies",
        items: [
          { title: "Paddington", detail: "2014", href: imdb("tt1109624") },
          { title: "Paddington 2", detail: "2017", href: imdb("tt4468740") },
          { title: "Home Alone", detail: "1990", href: imdb("tt0099785") },
          { title: "Matilda", detail: "1996", href: imdb("tt0117008") },
          { title: "Harry Potter and the Philosopher's Stone", detail: "2001", href: imdb("tt0241527") },
          { title: "Charlie and the Chocolate Factory", detail: "2005", href: imdb("tt0367594") },
          { title: "The Chronicles of Narnia", detail: "2005", href: imdb("tt0363771") },
          { title: "Night at the Museum", detail: "2006", href: imdb("tt0477347") },
          { title: "The Karate Kid", detail: "2010", href: imdb("tt1155076") },
          { title: "Wonder", detail: "2017", href: imdb("tt2543472") },
        ],
      },
      {
        title: "Dramas and true stories",
        items: [
          { title: "The Pursuit of Happyness", detail: "2006", href: imdb("tt0454921") },
          { title: "Forrest Gump", detail: "1994", href: imdb("tt0109830") },
          { title: "The Truman Show", detail: "1998", href: imdb("tt0120382") },
          { title: "Cast Away", detail: "2000", href: imdb("tt0162222") },
          { title: "A Beautiful Mind", detail: "2001", href: imdb("tt0268978") },
          { title: "The Terminal", detail: "2004", href: imdb("tt0362227") },
          { title: "Akeelah and the Bee", detail: "2006", href: imdb("tt0437800") },
          { title: "Hachi: A Dog's Tale", detail: "2009", href: imdb("tt1028532") },
          { title: "Life of Pi", detail: "2012", href: imdb("tt0454876") },
          { title: "Interstellar", detail: "2014", href: imdb("tt0816692") },
          { title: "Hidden Figures", detail: "2016", href: imdb("tt4846340") },
          { title: "Lion", detail: "2016", href: imdb("tt3741834") },
        ],
      },
      {
        title: "Series",
        items: [
          { title: "Friends", href: imdb("tt0108778") },
          { title: "Young Sheldon", href: imdb("tt6226232") },
          { title: "Modern Family", href: imdb("tt1442437") },
          { title: "The Big Bang Theory", href: imdb("tt0898266") },
          { title: "Sherlock", href: imdb("tt1475582") },
          { title: "Planet Earth II", href: imdb("tt5491994") },
          { title: "Our Planet", href: imdb("tt9253866") },
        ],
      },
    ],
  },
  {
    id: "youtube",
    title: "YouTube channels",
    look: "notes",
    groups: [
      {
        title: "Explained in Bangla",
        items: [
          { title: "Munzereen Shahid", detail: "Spoken English, useful sentences and IELTS speaking.", href: youtube("MunzereenShahid") },
          { title: "10 Minute School", detail: "Spoken English and grammar classes, and other school subjects.", href: youtube("10msmain") },
          { title: "English Moja", detail: "English lessons in easy Bangla.", href: youtube("EnglishMoja") },
          { title: "Bangla to English Speaking Course", detail: "Short everyday sentences, day by day.", href: youtube("BanglatoEnglishSpeakingCourse") },
          { title: "Easy Spoken English Course", detail: "Word meanings and small sentences for beginners.", href: youtube("EasySpokenEnglishCourse") },
          { title: "Banglay IELTS", detail: "IELTS and basic grammar classes.", href: youtube("banglayielts") },
          { title: "Project IELTS", detail: "IELTS Listening, Reading and Speaking classes.", href: youtube("projectieltsbd") },
        ],
      },
      {
        title: "Everyday English",
        items: [
          { title: "BBC Learning English", detail: "Short lessons on news words, grammar and pronunciation.", href: youtube("bbclearningenglish") },
          { title: "British Council English", detail: "Video series and podcasts for adult learners.", href: youtube("BritishCouncilEnglish") },
          { title: "English with Lucy", detail: "British vocabulary, grammar and common mistakes.", href: youtube("EnglishwithLucy") },
          { title: "mmmEnglish", detail: "Speaking and pronunciation practice with Emma.", href: youtube("mmmEnglish_Emma") },
          { title: "Speak English With Vanessa", detail: "Friendly American English at a comfortable speed.", href: youtube("SpeakEnglishWithVanessa") },
          { title: "Rachel's English", detail: "American pronunciation, sound by sound.", href: youtube("rachelsenglish") },
          { title: "Learn English with Bob the Canadian", detail: "Clear, slow lessons about everyday things.", href: youtube("LearnEnglishwithBobtheCanadian") },
          { title: "English with James (engVid)", detail: "Grammar and vocabulary on a whiteboard.", href: youtube("engvidJames") },
          { title: "Adam's English Lessons (engVid)", detail: "Vocabulary, idioms and writing.", href: youtube("engVidAdam") },
          { title: "English with Ronnie (engVid)", detail: "Funny lessons on real spoken English.", href: youtube("engvidRonnie") },
          { title: "EnglishClass101", detail: "Lessons from beginner to advanced.", href: youtube("EnglishClass101") },
          { title: "Papa Teach Me", detail: "Fun lessons on British English and accents.", href: youtube("papateachme") },
          { title: "JForrest English", detail: "Vocabulary and conversation practice.", href: youtube("JForrestEnglish") },
          { title: "English Easy Practice", detail: "Easy conversations to listen to and repeat.", href: youtube("EnglishEasyPractice") },
          { title: "Easy English", detail: "Street interviews with subtitles.", href: youtube("EasyEnglishVideos") },
        ],
      },
      {
        title: "Learn while you watch",
        items: [
          { title: "Learn English With TV Series", detail: "Scenes from films and shows, explained line by line.", href: youtube("learnenglishwithtvseries") },
          { title: "WooEnglish", detail: "Stories and audiobooks marked by level.", href: youtube("WooEnglish") },
          { title: "Little Fox", detail: "Animated stories for children.", href: youtube("LittleFoxKids") },
          { title: "TED-Ed", detail: "Animated answers to big questions in about five minutes.", href: youtube("TEDEd") },
          { title: "TED", detail: "Talks on science, work and life.", href: youtube("TED") },
          { title: "Kurzgesagt", detail: "Beautiful animated science videos.", href: youtube("kurzgesagt") },
          { title: "CrashCourse", detail: "Fast lessons on history, science and more.", href: youtube("CrashCourse") },
          { title: "BBC Earth", detail: "Animals and nature in clear British English.", href: youtube("BBCEarth") },
          { title: "National Geographic", detail: "Documentaries about the world.", href: youtube("NatGeo") },
        ],
      },
      {
        title: "IELTS lessons",
        items: [
          { title: "IELTS Liz", detail: "Clear lessons for every part of the test.", href: youtube("IELTSLiz") },
          { title: "E2 IELTS", detail: "Step-by-step methods for each question type.", href: youtube("E2IELTS") },
          { title: "IELTS Advantage", detail: "Writing and speaking advice.", href: youtube("IELTSAdvantage") },
          { title: "Fastrack IELTS", detail: "Listening, writing and speaking lessons.", href: youtube("FastrackIELTS") },
          { title: "English Speaking Success", detail: "How to answer Speaking Part 1, 2 and 3.", href: youtube("EnglishSpeakingSuccess") },
          { title: "IELTS Official", detail: "From the makers of the test.", href: youtube("ieltsofficial") },
          { title: "IELTS by IDP", detail: "Test rules and test day questions.", href: youtube("ieltsbyidp") },
        ],
      },
    ],
  },
  {
    id: "websites",
    title: "Websites",
    look: "notes",
    groups: [
      {
        title: "Learn English",
        items: [
          { title: "LearnEnglish by the British Council", detail: "Reading, listening, grammar and vocabulary, sorted by level.", href: "https://learnenglish.britishcouncil.org/free-resources" },
          { title: "News in Levels", detail: "The same news story in easy, medium and harder English.", href: "https://www.newsinlevels.com/" },
          { title: "Breaking News English", detail: "News lessons with audio and quizzes.", href: "https://breakingnewsenglish.com/" },
          { title: "YouGlish", detail: "Type a word and hear real people say it.", href: "https://youglish.com/" },
        ],
      },
      {
        title: "IELTS practice",
        items: [
          { title: "Official IELTS sample questions", detail: "Free sample papers from the makers of the test.", href: "https://ielts.org/take-a-test/preparation-resources/sample-test-questions" },
          { title: "British Council practice tests", detail: "Free practice for all four parts.", href: "https://takeielts.britishcouncil.org/en-gb/prepare/ielts-free-practice-mock-tests/academic" },
          { title: "IELTS Liz", detail: "Lessons, model answers and essay questions.", href: "https://ieltsliz.com/" },
          { title: "Write & Improve by Cambridge", detail: "Write a short text and a computer marks it.", href: "https://writeandimprove.com/" },
        ],
      },
    ],
  },
];
