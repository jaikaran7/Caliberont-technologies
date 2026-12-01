import type { Normalized } from "./normalize";

/** Small talk: greetings, thanks, farewells, identity questions, acknowledgements and rude messages. */
export interface SmallTalk {
  id: string;
  /** matched against the normalised sentence after greeting words are stripped */
  re: RegExp;
  variants: string[];
  /** intent ids offered as chips afterwards */
  followUps?: string[];
}

const DOING_WELL = "I'm doing well, thanks for asking.";
const ASK = "What would you like to know about Caliberont?";

export const SMALL_TALK: SmallTalk[] = [
  { id: "gm", re: /^(good )?morning$/, variants: ["Good morning! What can I help you with today?", "Good morning! Ask me anything about Caliberont's services, products or projects.", "Morning! How can I help?"] },
  { id: "ga", re: /^(good )?afternoon$/, variants: ["Good afternoon! What can I help you with?", "Good afternoon! Ask me anything about Caliberont.", "Afternoon! How can I help?"] },
  { id: "ge", re: /^(good )?evening$/, variants: ["Good evening! What can I help you with?", "Good evening! Ask me anything about Caliberont.", "Evening! How can I help?"] },
  { id: "gn", re: /^(good night|night|sweet dreams|nighty night)( see you|take care)?$/, variants: ["Good night! Come back any time if you have more questions.", "Good night, and thanks for stopping by.", "Sleep well! I'll be here whenever you need me."] },
  { id: "howareyou", re: /^(how are you( doing| today)?|how do you do|how is it going|how is everything|how have you been|how are things|you good|how is your day|how is your day going|whats up|what is going on|how are you feeling|hope you are (doing )?well|how you doing)$/,
    variants: [`${DOING_WELL} ${ASK}`, "All good here, thanks! What can I help you with?", "Doing great, thanks! Are you exploring a project or just curious about what we do?", "I'm well, thank you. How can I help you today?"] },
  { id: "thanks", re: /^(thanks|thank you)( so much| a lot| very much| again| for (the )?(help|info|information|answer|answers|reply|quick reply|your help|that|this))*$|^(many thanks|much appreciated|appreciate it|cheers|thanks a ton|thanks a lot)$/,
    variants: ["You're welcome! Let me know if there's anything else.", "Happy to help! Anything else you'd like to know?", "My pleasure. I'm here if you have more questions.", "Glad I could help!"] },
  { id: "bye", re: /^(ok |thanks |okay )?(bye|goodbye|good bye|see you|see you later|see you soon|take care|later|talk to you later|catch you later|bye bye|that is all|that will be all|i am done|im done|see ya|farewell|have a good day|have a nice day|good day)( then| for now| now)?$/,
    variants: ["Goodbye, and thanks for stopping by!", "Take care! Come back any time.", "See you soon! I'm here whenever you have more questions.", "Bye for now, and have a great day!"] },
  { id: "name", re: /^(what is your name|your name|may i know your name|what should i call you|what do they call you|what are you called|who are you called|do you have a name|name please|can i know your name|tell me your name|whats your name)$/,
    variants: ["I'm Cali, Caliberont's virtual assistant. The name comes from the company itself and its founding team.", "My name is Cali, short for Caliberont. I'm a virtual assistant that answers questions about our company.", "Call me Cali! I'm the Caliberont virtual assistant."] },
  { id: "whoareyou", re: /^(who are you|who is this|what are you|who am i (talking|speaking|chatting) (to|with)|introduce yourself|tell me about yourself|describe yourself|what is cali|who is cali|who are you exactly|what exactly are you|so who are you|what do you do here)$/,
    variants: ["I'm Cali, Caliberont's virtual assistant. I answer questions about our services, products and projects using information the company has published.", "I'm Cali, a virtual assistant for Caliberont. Ask me about what we build, how projects work, or how to reach the team.", "Cali here, your Caliberont assistant. I can tell you about our services, SchoolKit, how we work and how to get in touch."], followUps: ["services", "about"] },
  { id: "isai", re: /^(are you (an? )?(ai|artificial intelligence|chatgpt|gpt|llm|language model|gemini|claude|openai|machine learning)|is this (an? )?(ai|chatgpt|gpt)|are you powered by (ai|chatgpt|gpt|openai)|do you use (ai|chatgpt|gpt)|are you smart|are you intelligent)( bot)?$/,
    variants: ["I'm a virtual assistant that answers from information Caliberont has prepared in advance, so I'm not a person. If you need something beyond that, our team can help.", "I'm a virtual assistant, not a human. I answer using predefined Caliberont information, and I'll point you to the team when I can't.", "Not a person, no. I'm Caliberont's virtual assistant, and my answers come from information the company has prepared."] },
  { id: "isbot", re: /^(are you (a )?(bot|robot|chatbot|machine|computer|program|automated|virtual assistant|virtual|software|script)|is this (a )?(bot|robot|chatbot|automated)|am i (talking|speaking|chatting) (to|with) (a )?(bot|robot|machine|computer)|you are a bot|you are a robot|you are not real)( or a (human|person|real person))?$/,
    variants: ["Yes, I'm a virtual assistant. I answer using information Caliberont has prepared, and I'll point you to the team for anything beyond that.", "I am, yes. I'm Cali, Caliberont's virtual assistant, working from predefined company information.", "That's right, I'm a virtual assistant rather than a person. I can answer a lot about Caliberont, and the team can help with the rest."] },
  { id: "ishuman", re: /^(are you (a )?(real|human|person|actual|live|real person|human being|man|woman|girl|boy|real human|live person|living|alive|someone real)|am i (talking|speaking|chatting) (to|with) (a )?(real|human|person|someone real|real person|real human)|is this (a )?(real|human|person|live|real person|real human)|is (a )?(real|human|person) (there|here)|is there (a )?(real|human|person) (there|here)|are you real|you are real|are you human or (a )?(bot|robot|ai))$/,
    variants: ["No, I'm a virtual assistant, not a person. I answer using predefined Caliberont information. If you'd like to speak to someone, the team is happy to help.", "I'm not human. I'm Cali, a virtual assistant working from information Caliberont has prepared. For a person, you can reach the team directly.", "No, I'm a virtual assistant. I can answer most questions about Caliberont, and I'll point you to the team when you need a real person."], followUps: ["contact_human"] },
  { id: "canhelp", re: /^(can you help( me)?|could you help( me)?|will you help( me)?|help|help me|i need help|need help|can i ask (you )?(something|a question|anything)|i have a question|may i ask something|can you assist( me)?|are you there|anyone there|is anyone there|hello are you there|can you hear me|got a minute|do you have a minute)$/,
    variants: ["Of course! Ask me about our services, SchoolKit, our projects or how to start working with us.", "Happy to. What would you like to know about Caliberont?", "Yes, go ahead. I can help with our services, products, projects and how to get in touch."], followUps: ["services", "start"] },
  { id: "capabilities", re: /^(what can you do|what can you help (me )?with|how can you help( me)?|what do you help with|what can i ask( you)?|what can i ask you about|how does this work|what can i do here|what questions can you answer|what do you know|what do you know about)$/,
    variants: ["I can tell you about Caliberont's services, products like SchoolKit, our completed projects, how we work, and how to get in touch with the team.", "Ask me about what we build, our projects, our process, or how to start a project. For things I can't confirm, I'll point you to the team."], followUps: ["services", "projects", "process"] },
  { id: "compliment", re: /^(you are|youre)( so| very| really)? (great|awesome|amazing|helpful|good|smart|clever|nice|wonderful|brilliant|the best|cool)( bot| assistant)?$|^(good|great|nice) (bot|job|work)$|^(well done|excellent work|thats helpful|that is helpful|very helpful|so helpful)$/,
    variants: ["Thank you, that's kind of you! Is there anything else you'd like to know?", "Thanks, glad it's helping! Anything else I can answer?", "I appreciate that! Let me know if there's more I can help with."] },
  { id: "sorry", re: /^(sorry|my bad|oops|apologies|pardon|excuse me|sorry about that|no worries|never mind|nevermind|forget it)$/,
    variants: ["No problem at all. What can I help you with?", "That's fine! Ask me anything about Caliberont."] },
  { id: "yes", re: /^(yes|yes please|sure|please do|go ahead|yes sure|of course|absolutely|definitely|yes i would|yes i do|alright sure|ok sure)$/,
    variants: ["Great! What would you like to know about Caliberont?", "Sure thing. Tell me what you'd like to explore: our services, SchoolKit, our projects or how to start.", "Happy to. What should we look at first?"], followUps: ["services", "projects", "start"] },
  { id: "no", re: /^(no|no thanks|no thank you|not really|nope|not now|not yet|nothing|nothing else|no that is all|no that is it)$/,
    variants: ["No problem. I'm here if you think of anything else.", "That's fine. Ask me whenever you have a question.", "All good! Feel free to come back any time."] },
  { id: "ack", re: /^(nice|cool|ok|great|awesome|good|fine|alright|got it|i see|understood|sounds good|perfect|wow|interesting|makes sense|noted|oh ok|oh|ah|hmm|hm|okay then|ok then|nice one|that is great|that is nice|that is good|good to know|oh nice|cool thanks|great thanks|ok thanks|ok great|ok cool|ok nice|fine thanks|haha|lol|thats great|thats nice|thats good|alright thanks|all right|right|i understand|ok got it|ok understood|ok i see|ok fine|very good|very nice|super|sweet|brilliant|fantastic|excellent|good one|that makes sense|that helps|that helps a lot)( thanks| thank you)?$/,
    variants: ["Glad that helps! Anything else you'd like to know?", "Great. Let me know if you have another question.", "Sounds good. I'm here if you need anything else.", "Nice! Ask away whenever you're ready."] },
];

export const RUDE_RE = /\b(f+\W*u+\W*c+\W*k\w*|fck|fuk|shit\w*|bullshit|bitch\w*|bastard\w*|asshole|dick\w*|cunt|motherf\w+|stupid|idiot\w*|moron\w*|dumb\w*|useless|worthless|pathetic|trash|garbage|crap|piss\w*|screw you|shut up|stfu|wtf|hate you|damn you|suck\w*|loser|jerk|scum|retard\w*|nonsense bot|go to hell|get lost)\b|\bf\W?\*\W?c\W?k|\bfuck|\bshit/i;

export const RUDE_REPLIES = [
  "I'd like to keep our conversation respectful. If there's something about Caliberont's services or projects I can help with, just ask.",
  "I'm sorry this isn't going well. I'm happy to help with any question about Caliberont whenever you're ready.",
  "Let's keep things friendly. If you have a question about what Caliberont does, I'm here for it.",
];

const FILLER = new Set(["cali", "please", "bro", "buddy", "mate", "sir", "madam", "dear", "man", "friend", "again"]);
const GREETING_RE = /^(hi|hello|hey|yo|hola|greetings|sup|whats up|hey there|hi there|hello there)( there| everyone| team| guys| all)?\s*/;

export interface SmallTalkMatch { id: string; variants: string[]; followUps: string[]; }

/** Strip greeting and filler words; returns the remainder (empty when only a greeting was said). */
export function stripGreeting(n: Normalized): { rest: string; greeted: boolean } {
  let t = n.tokens.filter((w) => !FILLER.has(w)).join(" ");
  let greeted = false;
  const m = GREETING_RE.exec(t);
  if (m && m[0].trim() !== "whats up") { t = t.slice(m[0].length).trim(); greeted = true; }
  return { rest: t, greeted };
}

const GREET_VARIANTS = [
  "Hi there! I'm Cali, your Caliberont assistant. What can I help you with?",
  "Hello! Ask me anything about Caliberont's services, products or projects.",
  "Hey! Good to see you. What would you like to know about Caliberont?",
  "Hi! How can I help you today?",
];

export function matchSmallTalk(n: Normalized): SmallTalkMatch | null {
  const { rest, greeted } = stripGreeting(n);
  if (!rest) return greeted ? { id: "greeting", variants: GREET_VARIANTS, followUps: ["services", "projects", "start"] } : null;
  for (const s of SMALL_TALK) if (s.re.test(rest)) return { id: s.id, variants: s.variants, followUps: s.followUps ?? [] };
  return null;
}
