/* Speak Easy: content for all 30 days.
   day(title, skill, goal, words, fixes, builds, talk, speak)
   words : "word|simple meaning|example" (the example must contain the word exactly)
   fixes : "correct|wrong 1|wrong 2|why"
   builds: two sentences the student puts in order
   talk  : "role|scene|opening line|4 follow-up lines"
   After changing any English line, run: npm run voice */
export const DAYS = [];
const day = (title, skill, goal, words, fixes, builds, talk, speak) => {
  const [role, scene, ...lines] = talk.split("|");
  DAYS.push({
    n: DAYS.length + 1, title, skill, goal, speak, builds,
    words: words.map(x => { const [w, m, e] = x.split("|"); return { w, m, e }; }),
    fixes: fixes.map(x => { const [ok, a, b, why] = x.split("|"); return { ok, bad: [a, b], why }; }),
    talk: { role, scene, lines }
  });
};
export const WEEKS = [
  { name: "Start speaking", from: 1, to: 7 },
  { name: "English in daily life", from: 8, to: 14 },
  { name: "Personality and presence", from: 15, to: 21 },
  { name: "Interviews and the AI era", from: 22, to: 30 }
];

/* ---------- Week 1 ---------- */
day("Introduce yourself", "Personality", "Your name, place and studies in 30 seconds, without getting stuck.",
["introduce|to tell people who someone is|Let me introduce myself to the class.",
 "currently|now, at this time|I am currently learning Tally.",
 "background|your past studies or family|I come from a commerce background.",
 "passionate|having a strong love for something|She is passionate about design.",
 "goal|something you want to achieve|My goal is to work in an office."],
["I am from Jaipur.|I am belong from Jaipur.|I belongs to from Jaipur.|Say 'I am from' or 'I belong to'. Do not mix the two.",
 "My name is Riya.|Myself Riya.|I am name Riya.|'Myself Riya' is wrong. Say 'I am Riya' or 'My name is Riya'.",
 "I am pursuing a computer course.|I am pursue a computer course.|I pursuing a computer course.|For an action happening now, use am/is/are + -ing."],
["I am learning computer skills in Jaipur", "My goal is to speak with confidence"],
"Neha, a friendly new classmate|It is the first day of a new batch. Neha wants to be your friend.|Hi! I am Neha. I just joined this batch. What is your name?|Nice to meet you! Where are you from?|What are you learning here these days?|Why did you choose this course?|That sounds great. What do you do in your free time?",
"Introduce yourself: your name, where you are from, what you are learning, and your goal.");

day("My daily routine", "Personality", "Describe your day from morning to night in simple English.",
["usually|most of the time|I usually wake up at six.",
 "commute|the daily trip to work or class|My commute takes twenty minutes.",
 "routine|things you do every day in the same order|Exercise is part of my routine.",
 "productive|getting a lot of good work done|Mornings are my most productive hours.",
 "schedule|a plan with times|My schedule is full on Mondays."],
["He goes to work at nine.|He go to work at nine.|He going to work at nine.|With he/she/it, the verb takes s or es.",
 "I don't eat breakfast late.|I doesn't eat breakfast late.|I not eat breakfast late.|With I/you/we/they, use don't.",
 "I have a class at five.|I am having class on five.|I has a class at five.|Use 'at' with clock time, and 'have' with I."],
["I usually reach the institute at ten", "She does not watch television at night"],
"Rohan, a curious flatmate|Your new flatmate wants to know your daily timings.|Hey! So we are flatmates now. What time do you usually wake up?|Okay! And what do you do after that?|How do you travel to your class?|Which part of the day do you like most, and why?|What do you do before going to sleep?",
"Describe your whole day, from morning to night. Use 'first', 'then' and 'after that'.");

day("My family and my city", "Personality", "Describe people and places.",
["famous|known by many people|Jaipur is famous for its forts.",
 "crowded|full of people|The market is crowded in the evening.",
 "supportive|giving help and encouragement|My parents are very supportive.",
 "heritage|old buildings and traditions of a place|Our city has a rich heritage.",
 "peaceful|calm and quiet|The garden is peaceful in the morning."],
["There are five people in my family.|There is five people in my family.|My family have five peoples.|Use 'there are' for more than one. 'People' is already plural.",
 "My brother is older than me.|My brother is more older than me.|My brother is elder from me.|'Older' already includes 'more', and we compare with 'than'.",
 "Jaipur is the largest city in Rajasthan.|Jaipur is largest city in Rajasthan.|Jaipur is the most large city in Rajasthan.|For the top one of all, use the + largest."],
["My city is famous for its food", "My parents are the most supportive people"],
"Emma, a tourist visiting Jaipur|Emma is visiting Jaipur for the first time and is asking you about the city.|Hello! This is my first day in Jaipur. What is this city famous for?|Lovely! Which place should I visit first, and why?|What food should I try here?|What do you like most about living here?|Thank you! Tell me a little about your family too.",
"Talk about your city or neighbourhood. What should a new visitor see there?");

day("Asking good questions", "Personality", "Ask the right questions without feeling shy.",
["curious|wanting to know more|I am curious about this software.",
 "clarify|to make something easier to understand|Could you clarify the last step?",
 "prefer|to like one thing more than another|Do you prefer tea or coffee?",
 "available|free or ready to be used|Are you available tomorrow?",
 "suggest|to give an idea or advice|Can you suggest a good book?"],
["Where do you live?|Where you live?|Where you do live?|In questions, do/does comes before the subject.",
 "What does this word mean?|What means this word?|What this word means?|What + does + subject + verb.",
 "Can you help me?|Can you helps me?|You can help me to?|After 'can', use the plain verb, without s."],
["Could you please repeat the last point", "What time does the class start"],
"Mr. Mehta, a software trainer|You are here to ask about a new course. This time, YOU ask the questions.|Good morning! I heard you want to know about our course. What would you like to ask me?|Good question. It takes three months. What else would you like to know?|We have morning and evening batches. Anything about the fees or the practice?|Yes, every student gets a computer. Do you have a question about jobs?|Those were good questions. Is there anything you want me to repeat?",
"If you could meet a famous person, which 4 questions would you ask, and why?");

day("Likes, dislikes and reasons", "Personality", "Say what you like and give reasons with 'because'.",
["enjoy|to get happiness from doing something|I enjoy editing videos.",
 "boring|not interesting|I find long meetings boring.",
 "because|for the reason that|I like maths because it is logical.",
 "favourite|liked more than all others|My favourite subject is design.",
 "opinion|what you think about something|In my opinion, practice matters most."],
["I like watching cricket.|I like to watching cricket.|I am liking watch cricket.|After 'like', use 'watching' or 'to watch', not both together.",
 "I prefer tea to coffee.|I prefer tea than coffee.|I am prefer tea from coffee.|'Prefer' goes with 'to', not 'than'.",
 "I agree with you.|I am agree with you.|I agreed to with you.|'Agree' is already a verb. Do not add 'am'."],
["I enjoy cooking because it relaxes me", "In my opinion this phone is better"],
"Karan, a friend planning the weekend|Karan is planning the weekend. Tell him what you like and why.|Hey! The weekend is here. Do you want to watch a movie or play cricket?|Oh nice, why do you like that?|What kind of movies or games do you not enjoy?|Morning or evening plans, which do you prefer and why?|Perfect. What should we eat after that?",
"Talk about one thing you really like and one thing you do not like at all. Give reasons for both.");

day("Talking about yesterday", "Personality", "Tell a short story in the past tense.",
["finally|after a long time or wait|We finally found the shop.",
 "suddenly|quickly and without warning|Suddenly, the lights went out.",
 "mistake|something done wrong|I learned from my mistake.",
 "realise|to notice or understand something|I did not realise the time.",
 "experience|something that has happened to you|It was a great experience."],
["I went to the market yesterday.|I go to the market yesterday.|I was went to the market yesterday.|Yesterday means past. The past of 'go' is 'went'.",
 "I didn't see him.|I didn't saw him.|I not saw him.|After 'didn't', use the first form of the verb.",
 "We were late.|We was late.|We are late yesterday.|With we/you/they, use 'were'."],
["We finally reached home before the rain", "I did not finish my work yesterday"],
"Anita, a friendly neighbour|Anita did not see you yesterday and is asking what happened.|Hello! I did not see you yesterday. Where were you?|Oh, what did you do there?|Who was with you?|Did anything funny or surprising happen?|And how did you feel at the end of the day?",
"Talk about one thing that happened last week. What happened, when, and what did you learn?");

day("Week 1 challenge: my story", "Personality", "Join everything from week one into your own story.",
["journey|a long trip or process of change|My journey started in school.",
 "challenge|something difficult that tests you|English was a challenge for me.",
 "overcome|to win against a problem|I want to overcome my fear.",
 "proud|pleased about what you or others did|My family is proud of me.",
 "improve|to become better|I improve a little every day."],
["I have been learning English for one week.|I am learning English since one week.|I learn English from one week.|For how long: have been + -ing + for.",
 "She taught me a lot.|She teached me a lot.|She learned me a lot.|The past of 'teach' is 'taught'.",
 "I want to become an accountant.|I want become an accountant.|I want to becoming accountant.|After 'want', use 'to' + verb."],
["I want to overcome my fear of speaking", "My journey has taught me many things"],
"Kabir, a podcast host|You are a guest on a student podcast.|Welcome to the show! Please tell our listeners who you are.|What was school life like for you?|What is one challenge you have faced?|How did you deal with it?|What is your message for other students?",
"Tell your story in 45 seconds: where you started, what was difficult, and where you want to go now.");

/* ---------- Week 2 ---------- */
day("On the phone", "Personality", "Speak clearly and politely on the phone.",
["regarding|about, on the subject of|I am calling regarding the job.",
 "hold|to wait on the phone line|Please hold for a minute.",
 "message|a short note for someone|May I leave a message?",
 "confirm|to say that something is definite|I want to confirm my appointment.",
 "disconnect|to lose the phone connection|The call may disconnect here."],
["May I speak to Mr. Sharma?|I want to talk Mr. Sharma.|Give me Mr. Sharma.|'May I speak to...' is the polite way to ask.",
 "I will call you back.|I will call back to you.|I will calling you back.|Say 'call you back'. 'To' is not needed.",
 "Who is calling, please?|Who are you?|Who is speaking you?|On the phone, 'Who are you?' sounds rude."],
["May I know who is calling please", "I am calling regarding the office job"],
"Pooja, a receptionist at an office|You have called an office to ask about a job.|Good morning, Sunrise Services. This is Pooja. How may I help you?|Sure. May I have your full name, please?|Thank you. Which position are you calling about?|The manager is in a meeting. Would you like to leave a message?|Noted. When is a good time to call you back?",
"Leave a phone message: who you are, why you called, and when you would like a call back.");

day("At the bank and the counter", "Personality", "Get your work done in English at any counter.",
["deposit|to put money into a bank|I want to deposit some cash.",
 "document|an official paper|Which document do you need?",
 "signature|your name written by hand|Your signature is missing here.",
 "receipt|a paper that proves you paid|Please give me a receipt.",
 "process|a set of steps to do something|The process takes two days."],
["I would like to open an account.|I am wanting to open account.|I would like open an account.|'I would like to' + verb. Use 'an' before 'account'.",
 "How long will it take?|How much time it will take?|How long it will takes?|In questions, 'will' comes before the subject.",
 "Please fill in this form.|Please fill up in this form.|Please full this form.|For a form, say 'fill in' or 'fill out'."],
["Could you tell me which documents are needed", "I would like to open a savings account"],
"Mr. Verma, a bank officer|You have gone to the bank to open a savings account.|Good morning. Please have a seat. How can I help you today?|Certainly. Have you brought your identity proof?|What will you mainly use this account for?|Would you like internet banking as well?|Alright. Do you have any questions about the process?",
"Describe some work you did at a bank, post office or any other counter. Go step by step.");

day("Giving directions", "Personality", "Explain a route and its steps clearly.",
["straight|in a line without turning|Go straight for two minutes.",
 "opposite|on the other side, facing|The bank is opposite the park.",
 "corner|the place where two roads meet|Turn left at the corner.",
 "landmark|a place that is easy to recognise|The temple is a good landmark.",
 "nearby|not far away|Is there a medical store nearby?"],
["Turn left at the signal.|Turn to left on the signal.|Take left side from signal.|Say 'turn left', and use 'at' for the place.",
 "It is next to the bank.|It is next the bank.|It is besides of the bank.|Use 'next to' or 'beside'. 'Besides' means 'in addition to'.",
 "The shop is on the first floor.|The shop is in first floor.|The shop is at first floor.|With a floor, use 'on the'."],
["Go straight and turn left at the signal", "The institute is opposite the main bank"],
"Arjun, a delivery person who is lost|Arjun has your parcel but has lost the way.|Hello, I have your parcel but I am lost. Can you tell me the way?|Okay, I am near a big temple now. Where should I go next?|Should I turn left or right after that?|Is there any landmark near your building?|Great, which floor should I come to?",
"Explain the way from your home to your institute or market, as if to a new person.");

day("Complaining politely", "Personality", "Explain a problem without getting angry.",
["refund|money given back to a buyer|I would like a refund, please.",
 "damaged|broken or spoiled|The box was damaged.",
 "replace|to give a new one in place of the old|Can you replace this charger?",
 "inconvenience|trouble or difficulty caused to someone|Sorry for the inconvenience.",
 "resolve|to find an answer to a problem|Please resolve this soon."],
["I am afraid there is a problem with my order.|Your order is having problem.|There is problem in my order I am afraid of.|'I am afraid...' makes a complaint sound polite.",
 "It has stopped working.|It has stop working.|It is stopped to work.|Has + third form: stopped.",
 "Could you please check it?|You check it please fast.|Could you please to check it?|Could you please + plain verb."],
["I am afraid the product is damaged", "Could you please replace it this week"],
"Simran, a customer support agent|Your new headphones are not working. Ask for a refund or a replacement.|Thank you for contacting support. I am Simran. What seems to be the problem?|I am sorry to hear that. When did you receive the product?|Can you describe the issue in a little more detail?|Would you prefer a refund or a replacement?|Understood. Is there anything else you would like us to improve?",
"Make a calm and clear complaint about a bad product or service.");

day("Small talk that works", "Personality", "Start a light, friendly chat with people you do not know.",
["weather|rain, sun, heat or cold outside|The weather is lovely today.",
 "recently|not long ago|Have you watched anything good recently?",
 "actually|in fact, really|I actually live nearby.",
 "awkward|uncomfortable and a little embarrassing|The silence felt awkward.",
 "pleasure|a feeling of being happy|It was a pleasure meeting you."],
["How was your weekend?|How your weekend was?|How is your weekend was?|How + was + subject.",
 "I have lived here for ten years.|I am living here since ten years.|I live here from ten years.|For something that is still true now: have lived + for.",
 "It was nice talking to you.|It was nice talk to you.|It is nice talked you.|After 'nice', use 'talking to'."],
["It was a pleasure talking to you", "Have you tried any new places recently"],
"Vikram, a stranger at a family wedding|You are sitting next to Vikram at a wedding. Keep the conversation going.|Hi! The food smells amazing. Are you from the bride's side or the groom's side?|Oh nice! Did you have to travel far for the wedding?|So what do you do these days?|Interesting! What got you into that?|Have you watched or read anything good recently?",
"Talk about a good film, meal or place from the last few days, as if you are telling a friend.");

day("Explaining technology simply", "Interview", "Explain computer tasks in easy English.",
["install|to put software on a computer|First, install the application.",
 "update|to get the newest version|Please update your browser.",
 "folder|a place to keep files together|Save it in a new folder.",
 "backup|an extra copy kept for safety|Always keep a backup of your files.",
 "feature|a useful part of a product|This feature saves a lot of time."],
["Click on the icon to open it.|Click the icon for open it.|Click on icon to opening it.|To show purpose, use 'to' + verb.",
 "The file has been deleted.|The file has deleted.|The file is been delete.|The action was done to the file: has been + third form.",
 "You need to restart the computer.|You need restart to the computer.|You needs to restart computer.|Need to + verb."],
["Save the file before you close it", "This feature helps you work much faster"],
"Mrs. Gupta, a shop owner new to computers|Mrs. Gupta does not know computers. Explain things to her in simple words.|I bought a computer for my shop but I am confused. What can it do for me?|Oh! And how do I save my bills in it?|What if the computer stops working? Will I lose everything?|Which software should I learn first?|You explain well. How many days will it take me to learn?",
"Explain one software or app (Excel, Tally, Canva or what you are learning) to a beginner.");

day("Week 2 challenge: handle a customer", "Interview", "A real counter situation, from start to finish.",
["patient|able to wait without getting angry|Be patient with every customer.",
 "assist|to help someone|How may I assist you?",
 "discount|a lower price than usual|We cannot offer a discount today.",
 "requirement|something that is needed|Please tell me your requirement.",
 "satisfied|happy with what you got|The customer was satisfied."],
["Let me check that for you.|Let me to check that for you.|Let me checking that for you.|Let me + plain verb.",
 "We don't have it in stock right now.|We don't have it on the stock right now.|We hasn't it in stock now.|'In stock' is the correct phrase.",
 "I will get back to you by evening.|I will get back you till evening.|I will revert back you in evening.|'By evening' means at some time before evening ends."],
["Let me check the price for you", "Thank you for your patience and time"],
"Mr. Khanna, a customer in a hurry|You are a salesperson at a computer shop. Mr. Khanna is in a hurry and wants a laptop.|Hello, I need a laptop quickly. Can you help me?|It is for my daughter's studies. What do you suggest?|That sounds expensive. Can you give me a discount?|Hmm, another shop is cheaper. Why should I buy from you?|Okay, and what if there is a problem after I buy it?",
"You are a shopkeeper. Give 3 benefits of one product and tell the customer why to buy it.");

/* ---------- Week 3 ---------- */
day("First impressions", "Personality", "Make a good impact with your greeting, eye contact and voice.",
["confident|sure of yourself|She looks confident on stage.",
 "posture|the way you sit or stand|Good posture improves your voice.",
 "gesture|a movement of the hand to show meaning|A small gesture makes your point clear.",
 "sincere|honest and real, from the heart|He gave a sincere smile.",
 "impression|the feeling people get about you|You made a good impression."],
["Good evening, sir. Nice to meet you.|Good night, sir. Nice to meet you.|Good evening, sir. Nice to meeting you.|Say 'Good evening' when you meet someone in the evening. 'Good night' is for saying goodbye.",
 "I am looking forward to meeting you.|I am looking forward to meet you.|I look forward for meet you.|Looking forward to + -ing.",
 "He speaks clearly.|He speaks clear.|He speak clearly.|To describe how someone does something, use -ly."],
["A sincere smile creates a good impression", "I am looking forward to meeting you"],
"Ms. Rao, an HR manager at a job fair|You have only one minute at a job fair. Make a good first impression.|Hello! Welcome to our stall. And you are?|Nice to meet you. What brings you here today?|What is one thing I should remember about you?|How would your friends describe you?|Lovely. What would you like to know about us?",
"Imagine you are meeting your team for the first time in a new office. Present yourself.");

day("Listening and responding", "Personality", "Listen carefully and give the right response.",
["exactly|in a fully correct way|Yes, that is exactly my point.",
 "understand|to know the meaning of something|I understand how you feel.",
 "interrupt|to speak while another person is speaking|Please do not interrupt the speaker.",
 "attention|careful listening or watching|Thank you for your attention.",
 "empathy|feeling what another person feels|A good leader shows empathy."],
["So you mean the class is on Monday?|So you are meaning class is Monday?|So you means the class on Monday?|'Mean' is not used in the -ing form.",
 "I see what you mean.|I am seeing what you mean.|I see what do you mean.|In a question inside a sentence, do not use do/does.",
 "That must have been difficult.|That must be been difficult.|That must had been difficult.|Must have + third form."],
["That must have been difficult for you", "Please do not interrupt while others are speaking"],
"Aisha, a friend who had a hard day|Aisha is upset. Listen to her, ask questions and encourage her.|Hey, I had such a bad day. I forgot everything in my presentation.|I felt so embarrassed. Everyone was looking at me.|I do not think I can do it again. What would you do?|Hmm, maybe you are right. Has this ever happened to you?|Thank you for listening. I feel better now. What should I practise first?",
"Talk about a time when someone listened to you carefully. How did it feel?");

day("Disagreeing politely", "Personality", "Disagree without hurting the relationship.",
["respect|to treat someone as important|I respect your view.",
 "however|but, on the other hand|However, there is another side.",
 "perspective|a way of looking at things|Try to see it from my perspective.",
 "compromise|an agreement where both sides give a little|We reached a compromise.",
 "valid|based on good reasons|That is a valid point."],
["I see your point, but I disagree.|You are wrong, I am disagree.|I see your point but I am not agree.|'Disagree' is already a verb. Accept their point first.",
 "I am not sure about that.|I am not sure for that.|I not sure about that.|With 'sure', use 'about'.",
 "Neither option is perfect.|Neither options are perfect.|Neither option are perfect.|After 'neither', use the singular."],
["I respect your view but I disagree", "Let us find a compromise that works"],
"Dev, a teammate with a strong opinion|Dev says there is no need to learn English because of AI. Disagree politely.|I think nobody needs to learn English now. AI can write everything for us. Don't you agree?|But AI can translate in one second. Why waste time?|Okay, but what about an interview? Can't AI help there too?|Hmm. Is there any part of my point that you agree with?|Fair enough. So what is a good middle way?",
"'Online classes are better than offline classes.' Do you agree or not? Give 2 reasons.");

day("Group discussion", "Interview", "Speak at the right time and add to what others say.",
["initiate|to start something|I would like to initiate the discussion.",
 "moreover|also, in addition|Moreover, it saves money.",
 "summarise|to give the main points in short|Let me summarise our points.",
 "contribute|to add your part to something|Everyone should contribute ideas.",
 "conclusion|the final decision or end|We came to a conclusion."],
["I would like to add something.|I would like add something.|I am like to add something.|Would like to + verb.",
 "Let us hear from everyone.|Let us to hear everyone.|Let us hearing from everyone.|Let us + plain verb.",
 "Social media has both benefits and risks.|Social media have both benefit and risk.|Social media has both benefits or risks.|'Both' goes with 'and'."],
["I would like to add one more point", "Let me summarise what we have discussed"],
"Tara, a group discussion moderator|Topic: 'Should mobile phones be allowed in classrooms?' Tara is leading the group discussion.|Welcome everyone. The topic is mobile phones in classrooms. Would you like to begin?|One member says phones only distract students. How do you respond?|Can you support that with an example?|Another member has not spoken yet. How will you include them?|We are out of time. Please summarise the discussion.",
"Topic: 'Are skills more important than a college degree?' Open the discussion, give 2 points and a conclusion.");

day("Tell a story", "Personality", "Tell a story with a beginning, a turn and an ending.",
["meanwhile|at the same time|Meanwhile, my friend was waiting.",
 "unexpected|surprising, not planned|Then something unexpected happened.",
 "nervous|worried and a little afraid|I was nervous before the exam.",
 "eventually|in the end, after some time|Eventually, we solved the problem.",
 "lesson|something you learn from life|It taught me a lesson."],
["While I was walking, it started to rain.|While I walking, it was started rain.|While I was walk, it started raining to.|Action in progress: was + -ing. What happened in the middle: past.",
 "I had never seen snow before.|I have never saw snow before.|I had never saw snow before.|Had + third form: seen.",
 "He told me the truth.|He said me the truth.|He told to me the truth.|Told + person. After 'said', do not put the person directly."],
["Suddenly something unexpected happened on the road", "Eventually we learned an important lesson"],
"Maya, a radio show host|Maya wants a short, true story for her show.|Welcome to Story Hour! Tell us about a day you will never forget. How did it begin?|Oh! And what happened next?|How were you feeling at that moment?|What was the most unexpected part?|What a story! What lesson did you take from it?",
"Tell a story in which something unexpected happened. Include the beginning, the problem, the ending and the lesson.");

day("Emails and professional messages", "Interview", "Write and speak in a clear, short and professional way.",
["attached|joined or added to an email|Please find the attached file.",
 "deadline|the last date to finish something|The deadline is Friday.",
 "request|to ask for something politely|I request you to approve my leave.",
 "convenient|easy and suitable for you|Is Monday convenient for you?",
 "sincerely|a polite word to end a letter|Yours sincerely, Riya Sharma."],
["Please find the attached file.|Please find attached with file.|Please find the attach file.|Say 'the attached file' or 'attached is the file'.",
 "I will send it by Friday.|I will send it till Friday.|I will sent it by Friday.|For a deadline, use 'by'. After 'will', use the first form.",
 "Please let me know if you have any questions.|Please let me know if any question you have.|Please tell to me if you have any question.|This is the standard line to close an email."],
["Please let me know if Monday works", "I have attached the report for you"],
"Ms. Fernandes, your office manager|You need a day off, but a report is also pending. Speak professionally with your manager.|Hi, you wanted to speak with me. What is it about?|I see. Which dates do you need?|What about the report that is due this week?|Who will handle your work while you are away?|Alright. Please send me an email. What will you write in it?",
"Speak an email aloud: ask your manager for one day off, with the reason and a plan for your work.");

day("Week 3 challenge: mini presentation", "Personality", "One topic, three points and one strong ending.",
["audience|the people who watch or listen to you|Look at your audience.",
 "highlight|to make an important point stand out|I want to highlight three points.",
 "furthermore|also, and one more thing|Furthermore, it is easy to learn.",
 "essential|very important, needed|Practice is essential for fluency.",
 "inspire|to make someone want to do great things|Good stories inspire people."],
["Today I am going to talk about teamwork.|Today I am going to talking about teamwork.|Today I going to talk on about teamwork.|Going to + first form.",
 "Let us move on to the next point.|Let us move on the next point.|Let us moving to next point.|'Move on to' is the full phrase.",
 "Thank you for listening.|Thanks for listen.|Thank you to listening me.|Thank you for + -ing."],
["Today I am going to share three ideas", "Regular practice is essential for real progress"],
"Dr. Iyer, a judge in a presentation contest|You have just given a presentation. The judge is asking you questions.|Thank you for your presentation. In one line, what was your topic about?|Why should young people care about it?|Can you give one example from real life?|What was the hardest part of preparing it?|If you had one more minute, what would you add?",
"Mini presentation: 'One skill every student should learn'. Give an opening, 3 points and a strong ending.");

/* ---------- Week 4+ ---------- */
day("Tell me about yourself", "Interview", "A 60-second answer to the most common interview question.",
["qualification|an exam or course you have passed|My highest qualification is B.Com.",
 "relevant|connected to the topic or job|I have relevant skills for this role.",
 "strength|something you are good at|My strength is accuracy.",
 "position|a job in a company|I am applying for this position.",
 "opportunity|a chance to do something good|Thank you for this opportunity."],
["I completed my graduation in 2025.|I have completed my graduation in 2025.|I did completed my graduation in 2025.|When the time is fixed (2025), use the simple past.",
 "I am good at Excel.|I am good in the Excel.|I am well at Excel.|Good at + skill.",
 "I have one year of experience.|I am having one year experience.|I has one year of experience.|To show what you have, use 'have', not 'am having'."],
["I have relevant skills for this position", "Thank you for giving me this opportunity"],
"Mr. Kapoor, an interviewer|This is an interview for an office assistant job. Real interviews start here.|Good morning. Please have a seat. Tell me about yourself.|Thank you. Which computer skills are you most comfortable with?|How have you used those skills so far?|What do you know about this role?|Good. Why did you choose this field?",
"Answer 'Tell me about yourself': what you do now, what you can do, and why you want this role.");

day("Strengths and weaknesses", "Interview", "Give honest answers that also make you look strong.",
["reliable|someone people can trust|My team says I am reliable.",
 "organised|well planned and in order|I keep my files organised.",
 "hesitate|to stop because you are not sure|I used to hesitate while speaking.",
 "adapt|to change to fit a new situation|I adapt quickly to new software.",
 "progress|movement towards being better|I track my progress every week."],
["I used to be shy, but I am improving.|I was use to shy but improving.|I used to being shy, but I improve.|True before but not now: used to + be.",
 "One of my strengths is patience.|One of my strength is patience.|One of my strengths are patience.|One of my + plural + is.",
 "I am working on my speaking skills.|I am work on my speaking skill.|I working on my speaking skills.|Am + -ing."],
["One of my strengths is time management", "I am working hard to improve my English"],
"Ms. Nair, an HR interviewer|This is the HR round. When you talk about a weakness, also say how you are improving.|Let us talk about you. What is your biggest strength?|Can you give me an example of that?|And what is one weakness you are working on?|What exactly are you doing to improve it?|How do you handle feedback from others?",
"Talk about one strength with an example, and one weakness you are working on.");

day("Why should we hire you?", "Interview", "Explain your value clearly, without showing off.",
["suitable|right for a job or purpose|I believe I am suitable for this role.",
 "dedicated|working hard because you care|I am a dedicated learner.",
 "value|how useful or important something is|I can add value to your team.",
 "responsibility|a duty you must take care of|I enjoy taking responsibility.",
 "achieve|to reach a goal by hard work|We can achieve this target together."],
["I am willing to learn new things.|I am will to learn new things.|I am willing for learn new things.|Willing to + verb.",
 "If you hire me, I will do my best.|If you will hire me, I will do my best.|If you hired me, I will do my best.|Use the present in the 'if' part and 'will' in the other part.",
 "I can work well under pressure.|I can works well under pressure.|I can work good in pressure.|Can + first form. With 'work', use 'well'."],
["I believe I can add value here", "If you hire me I will do my best"],
"Mr. Bansal, a business owner hiring staff|The owner has many candidates. Why should they choose you?|I have met ten candidates today. Why should I hire you?|Others have more experience than you. What do you say to that?|What will you do in your first week here?|How do you make sure your work has no mistakes?|One last thing. What makes you different?",
"Answer 'Why should we hire you?' with 3 points: a skill, your attitude and one example.");

day("Talk about your project", "Interview", "Explain your work as problem, action and result.",
["manage|to control or look after work|I manage the accounts of a shop.",
 "accurate|with no mistakes|My entries were accurate.",
 "result|what happens at the end|The result was better than expected.",
 "design|to plan and draw how something looks|I design posters in CorelDRAW.",
 "solution|a way to fix a problem|We found a simple solution."],
["I was responsible for the billing.|I was responsible of the billing.|I had responsible for billing.|Use 'responsible for'.",
 "The project was completed on time.|The project was complete on the time.|The project completed on time by was.|Was + third form. There is no 'the' in 'on time'.",
 "I learned how to manage data.|I learned how managing data.|I learn how to managed data.|How to + first form."],
["I was responsible for the monthly report", "The project was completed before the deadline"],
"Ritu, a technical interviewer|Ritu will ask you about your course project in detail.|I see you have done some practical work. Tell me about one project.|What problem were you trying to solve?|Which software or tools did you use, and why?|What was difficult, and how did you handle it?|What was the final result?",
"Talk about one project or practical: what the problem was, what you did, and what the result was.");

day("English in the AI era", "Interview", "Get work done with AI. Clear instructions are the real skill.",
["prompt|an instruction you give to AI|A clear prompt gives a better answer.",
 "accuracy|how correct something is|Always check the accuracy of AI answers.",
 "automate|to make a machine do it by itself|We can automate this task.",
 "generate|to produce or create|AI can generate ideas quickly.",
 "verify|to check that something is true|Please verify the numbers yourself."],
["Write a short email to a client about a delay.|Write short email client delay about.|Writing a short email for client of delay.|A prompt should clearly say the task, the person and the topic.",
 "AI helps me work faster.|AI help me to working faster.|AI helps me working fast.|Help + person + first form.",
 "I checked the answer before sending it.|I checked the answer before send it.|I check the answer before to send it.|Before + -ing."],
["Always verify the answer before you share it", "A clear prompt gives a much better result"],
"Sam, a team leader who uses AI daily|Sam wants to know if you use AI wisely.|We use AI tools in our office every day. How have you used AI so far?|What makes a prompt good, in your opinion?|AI sometimes gives wrong answers. How would you check them?|Is there any work you would not give to AI? Why?|So why does good English still matter when AI can write?",
"Why is English important in the age of AI? Share your view with 2 examples.");

day("Tough interview questions", "Interview", "Stay calm and answer difficult questions.",
["pressure|stress from too much work or worry|I stay calm under pressure.",
 "honest|telling the truth|To be honest, I am still learning.",
 "situation|what is happening at a certain time|It was a difficult situation.",
 "handle|to deal with something|I can handle angry customers.",
 "prioritise|to do the most important thing first|I prioritise urgent tasks."],
["Could you give me a moment to think?|Give me one minute I think.|Could you give me a moment for think?|It is perfectly fine to ask for time to think.",
 "I don't know, but I will find out.|I don't know but I will founded out.|I am not know, but I will find.|An honest answer: will + find out.",
 "I would talk to them calmly first.|I would talked to them calm first.|I will would talk calmly them.|Would + first form."],
["I would stay calm and listen first", "Could you give me a moment to think"],
"Mrs. D'Souza, a strict interviewer|This is a stress round. Do not panic. Think and then speak.|You have a gap in your studies or work. How do you explain it?|What will you do if your manager is wrong?|Tell me about a time you failed.|You have three urgent tasks and one hour. What do you do?|I am not fully convinced. Any final words?",
"Describe a situation when you were under pressure. What did you do, and what did you learn?");

day("Salary and joining talk", "Interview", "Talk about pay and your joining date politely.",
["expect|to think something will happen|What salary do you expect?",
 "negotiate|to discuss until both sides agree|You can negotiate politely.",
 "flexible|able to change easily|My timings are flexible.",
 "benefit|an extra good thing you get|Is travel a benefit of this job?",
 "immediately|right now, without waiting|I can join immediately."],
["May I ask about the working hours?|What is timing tell me?|May I asking about working hours?|May I + first form.",
 "I am looking for a fair salary.|I am looking a fair salary.|I looking for the fair salary.|'Look for' means to try to find.",
 "I can join from the first of next month.|I can joining from first next month.|I can join since next month first.|Can + first form. For future time, use 'from'."],
["I am flexible about the working hours", "I can join from the first of February"],
"Mr. Sethi, an HR manager making an offer|You are selected! Now talk about salary and joining.|Congratulations, we would like to offer you the job. How do you feel?|What salary are you expecting?|That is a little high for a fresher. Can you explain why?|When can you join us?|Do you have any questions about the job before we finish?",
"Tell HR what salary you expect and why, and when you can join.");

day("Full mock interview", "Interview", "A complete interview from start to finish, without stopping.",
["professional|right for work and business|Your email looks professional.",
 "achievement|something great you have done|It was my biggest achievement.",
 "career|the jobs you do over your life|I want to grow in my career.",
 "commitment|a promise to give time and effort|This job needs commitment.",
 "ambition|a strong wish to be successful|My ambition is to lead a team."],
["In five years, I see myself leading a team.|In five years, I am seeing me leading a team.|After five years I see myself to lead team.|See myself + -ing.",
 "I have learned a lot in this course.|I have learn a lot in this course.|I have learning lot in this course.|Have + third form.",
 "Do you have any feedback for me?|Do you have any feedbacks for me?|Have you any feedbacks on me?|'Feedback' has no plural form."],
["In five years I see myself leading a team", "This course has helped me grow in my career"],
"Mr. Kapoor, the final round interviewer|This is the final round. The same interviewer now takes the full interview.|Welcome back. Please introduce yourself briefly.|What is your biggest achievement so far?|Describe a problem you solved recently.|Where do you see yourself in five years?|Do you have any questions for me?",
"Give a full closing statement: who you are, what you bring, and why you want this job.");

day("Final showcase", "Personality", "The day 1 question again, with your answer after 30 days.",
["transform|to change completely|Practice can transform your voice.",
 "grateful|feeling thankful|I am grateful to my teachers.",
 "milestone|an important point on a journey|Day thirty is a big milestone.",
 "continue|to keep doing something|I will continue to practise.",
 "future|the time that is still to come|I am excited about my future."],
["I have become more confident.|I have became more confident.|I am become more confident.|Have + third form: become.",
 "I am no longer afraid of speaking.|I am no longer afraid to speaking.|I am not more afraid of speak.|Afraid of + -ing.",
 "I will keep practising every day.|I will keep practise every day.|I will keeping practising every day.|Keep + -ing."],
["I am no longer afraid of speaking English", "I will keep practising because it changed me"],
"Neha, your classmate from day 1|Do you remember Neha? Today is the last day of the course.|Hey! Can you believe it is day thirty? How do you feel?|What has changed the most in you?|Which day was the hardest for you?|What will you do to keep practising?|I am so proud of us. Any last words for the new batch?",
"Final speech: introduce yourself again and say what has changed in these 30 days.");

/* ---------- Games and free practice ---------- */
export const FILLERS = [
 ["So um my name is Rahul and I like basically want to become uh an accountant", ["um", "like", "basically", "uh"]],
 ["Actually I you-know completed my course and um I am like ready for work", ["Actually", "you-know", "um", "like"]],
 ["Basically the software was uh very slow so I like restarted it um twice", ["Basically", "uh", "like", "um"]],
 ["I um worked in a shop and uh you-know learned to handle basically every customer", ["um", "uh", "you-know", "basically"]],
 ["Well um our team like finished the project and uh actually we enjoyed it", ["Well", "um", "like", "uh", "actually"]],
 ["My strength is uh patience and I basically um stay calm you-know always", ["uh", "basically", "um", "you-know"]]
];
export const TOPICS = [
 "My favourite teacher", "One app I cannot live without", "The best food in Jaipur", "If I had one lakh rupees",
 "A skill I learned from YouTube", "Morning person or night person", "My dream office", "A festival I love",
 "Cricket or football", "One rule I would change in school", "A person who inspires me", "Is AI a friend or a danger",
 "The last time I felt proud", "City life or village life", "My first day with a computer", "A shop I would like to open",
 "Why people are scared of English", "Phones at the dinner table", "The best advice I ever got", "If I were invisible for a day"
];
if (typeof module !== "undefined") module.exports = {};
