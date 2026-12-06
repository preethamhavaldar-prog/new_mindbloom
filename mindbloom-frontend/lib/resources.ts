import type { Mood, Resource } from "./types";

export const RESOURCES: Resource[] = [
  {
    id: "breathe",
    icon: "🌬️",
    title: "A minute to breathe",
    summary: "A short, comfortable breathing pause with an on-screen guide.",
    tag: "2 min",
    category: "Breathing",
    intro: "Slow breathing with a longer out-breath can help your body settle. Follow the circle: breathe in as it grows, breathe out as it shrinks.",
    breathing: { inhale: 4, exhale: 6, rounds: 6 },
    tips: [
      "Breathe through your nose if that is comfortable, and keep your shoulders loose.",
      "Do not force a deep breath. A natural, quiet breath is enough.",
      "If you feel dizzy or uncomfortable, stop and breathe normally."
    ]
  },
  {
    id: "grounding",
    icon: "🌿",
    title: "Ground yourself: 5-4-3-2-1",
    summary: "Use your senses to come back to the present when your mind is racing.",
    tag: "3 min",
    category: "Calming",
    intro: "When worry pulls you into the future, your senses can pull you back to right now. Go slowly and name each thing quietly or out loud.",
    steps: [
      { title: "5 things you can see", text: "Look around and name five things. Notice small details such as a colour, a shadow or a texture." },
      { title: "4 things you can feel", text: "Notice your feet on the floor, your back against the chair, the fabric of your clothes, the air on your skin." },
      { title: "3 things you can hear", text: "Listen for sounds near and far: a fan, voices, traffic, your own breathing." },
      { title: "2 things you can smell", text: "Notice any scents around you. If you cannot smell anything, name two smells you like." },
      { title: "1 thing you can taste", text: "Take a sip of water or notice the taste in your mouth. Then take one slow breath." }
    ],
    tips: ["There is no right or wrong answer. The aim is simply to notice."]
  },
  {
    id: "journal-prompts",
    icon: "📝",
    title: "Journal prompts",
    summary: "Gentle questions to help you name what feels heavy and what might help.",
    tag: "5 min",
    category: "Reflection",
    intro: "Pick one prompt that feels easy to start with. You do not need to write a lot, and nobody else will read it. Use a prompt to open a new note in My journal.",
    prompts: [
      "What feels heavy right now, and what is one small thing that might make it 5% lighter?",
      "What do I wish someone understood about today?",
      "What is one thing that went okay today, even if it was small?",
      "What would I say to a friend who felt the way I feel right now?",
      "What do I need more of this week, and what do I need less of?",
      "What am I proud of myself for, even though nobody noticed?"
    ],
    moodPrompts: {
      Happy: ["What exactly made today feel good?", "Who or what am I grateful for right now?", "What did I do recently that I am proud of?", "What would I like more of next week?", "How can I remind myself of this feeling on a harder day?"],
      Calm: ["What helped me feel calm today?", "What am I not rushing right now?", "What do I want to protect about this feeling?", "What does my body feel like at this moment?", "What is one thing I can let go of tonight?"],
      Okay: ["What would make tomorrow 5% better?", "What have I been putting off, and what is the smallest first step?", "What do I need more of this week, and what do I need less of?", "What is going okay that I have not given myself credit for?", "What am I curious about lately?"],
      Sad: ["What do I wish someone understood about today?", "What would I say to a friend who felt the way I feel right now?", "What is one small thing that would feel kind to me today?", "What went okay today, even if it was tiny?", "Who is one person I could send a short message to?"],
      Anxious: ["What is the worry, in one sentence? Is it about now, or about something that might happen?", "What is in my control here, and what is not?", "What is the most likely outcome, not only the scariest one?", "What has helped me get through worry before?", "What is one small step I can take in the next ten minutes?"],
      Stressed: ["What is actually on my plate, and what could wait?", "What is the one thing that matters most this week?", "What can I say no to, delay, or ask for help with?", "What is draining me most, and is it in my control?", "What would a proper break look like today?"]
    }
  },
  {
    id: "mindful-walk",
    icon: "🚶",
    title: "Mindful walk",
    summary: "A slow walk where you notice your surroundings at your own pace.",
    tag: "10 min",
    category: "Movement",
    intro: "You can do this indoors, in a corridor or outside. Leave your phone in your pocket if you can.",
    steps: [
      { title: "Start slowly", text: "Stand still for a few breaths. Then begin walking a little slower than usual." },
      { title: "Feel your steps", text: "Notice your heels, the balls of your feet and your toes as each foot meets the ground." },
      { title: "Open your senses", text: "Notice what you can see, hear and smell without judging it as good or bad." },
      { title: "Return when your mind wanders", text: "Your mind will drift. That is normal. Gently bring your attention back to your steps." },
      { title: "Finish with a pause", text: "Stop, take one slow breath and notice how your body feels compared with when you started." }
    ]
  },
  {
    id: "understanding-stress",
    icon: "🧠",
    title: "Understanding stress",
    summary: "Learn what stress is, how it shows up and what can help.",
    tag: "6 min",
    category: "Learn",
    intro: "Stress is the body's response to pressure. A little can help you focus, but a lot for a long time can wear you down.",
    sections: [
      { heading: "What stress can feel like", body: "Racing thoughts, tense shoulders or jaw, headaches, trouble sleeping, irritability, difficulty concentrating or feeling overwhelmed. Everyone shows stress differently." },
      { heading: "Why it happens", body: "When you sense a demand or threat, your body releases hormones that raise your heart rate and prepare you to act. This is useful in short bursts, but it can feel exhausting when pressure does not let up." },
      { heading: "What often helps", body: "Moving your body, sleeping regularly, taking short breaks, breaking big tasks into smaller steps, limiting constant scrolling, and talking with someone you trust." },
      { heading: "When to reach out", body: "If stress lasts for weeks, affects your sleep, studies or relationships, or you have thoughts of harming yourself, please talk to a doctor, counsellor or someone you trust. You do not have to wait until it gets worse." }
    ]
  },
  {
    id: "muscle-relaxation",
    icon: "💆",
    title: "Muscle relaxation",
    summary: "Tense and release muscle groups to let go of physical tension.",
    tag: "10 min",
    category: "Calming",
    intro: "Sit or lie down comfortably. Tense each muscle group gently for about five seconds, then release for about ten. Skip any area that is injured or painful.",
    steps: [
      { title: "Hands and arms", text: "Make fists and tense your forearms. Hold, then let go and notice the difference." },
      { title: "Shoulders and neck", text: "Lift your shoulders towards your ears. Hold, then let them drop." },
      { title: "Face", text: "Scrunch your face, then release and let your jaw soften." },
      { title: "Chest and stomach", text: "Take a breath in and tighten your stomach gently. Release as you breathe out." },
      { title: "Legs and feet", text: "Press your heels down and tense your legs. Hold, then release." },
      { title: "Whole body", text: "Notice your body now. Take three slow breaths before you get up." }
    ]
  },
  {
    id: "sleep-wind-down",
    icon: "🌙",
    title: "Evening wind-down",
    summary: "A simple routine to help your mind slow down before sleep.",
    tag: "8 min",
    category: "Sleep",
    intro: "A short, repeated routine tells your body it is time to rest. Choose the steps that suit you.",
    steps: [
      { title: "Dim the lights", text: "Lower the brightness in your room and on your screens about an hour before bed if you can." },
      { title: "Park tomorrow's worries", text: "Write down anything on your mind and one small first step for tomorrow. Then close the notebook." },
      { title: "Move gently", text: "Stretch your neck, shoulders and back for a few minutes." },
      { title: "Breathe slowly", text: "Breathe in for 4 and out for 6 a few times." },
      { title: "Keep it boring", text: "Read something calm or listen to quiet sounds. If you cannot sleep after a while, get up and do something calm until you feel sleepy." }
    ],
    tips: ["If sleep problems last for weeks, speak to a doctor."]
  },
  {
    id: "thought-check",
    icon: "💭",
    title: "Check a worrying thought",
    summary: "A short exercise to look at a stressful thought from a kinder angle.",
    tag: "5 min",
    category: "Reflection",
    intro: "Thoughts feel like facts when we are stressed. This exercise, inspired by cognitive behavioural approaches, helps you look at a thought more closely. It is not a replacement for therapy.",
    steps: [
      { title: "Write the thought", text: "For example: I am going to fail this exam." },
      { title: "Rate how strongly you believe it", text: "Give it a number from 0 to 100." },
      { title: "Look at the evidence", text: "What supports the thought? What does not? Include times you managed things before." },
      { title: "Find a kinder version", text: "What would you say to a friend? For example: I am worried, and I can prepare one topic at a time." },
      { title: "Re-rate the original thought", text: "Notice if the number changed, even slightly." }
    ]
  },
  {
    id: "study-reset",
    icon: "🎓",
    title: "Study stress reset",
    summary: "Break a heavy workload into a first step you can start now.",
    tag: "5 min",
    category: "Study",
    intro: "When everything feels due at once, the hardest part is starting. Make the first step so small that it feels almost silly.",
    steps: [
      { title: "Brain dump", text: "Write everything you need to do on one page without ordering it." },
      { title: "Pick one", text: "Choose the one task that matters most or is due first." },
      { title: "Shrink it", text: "Turn it into a 10-minute piece, such as reading one page or solving one problem." },
      { title: "Set a timer", text: "Work for 10 minutes. You are allowed to stop when it ends." },
      { title: "Take a real break", text: "Stand up, drink water, look out of a window. Then decide on the next piece." }
    ],
    tips: ["Sleep, food and short breaks improve focus more than extra hours of stressed studying."]
  },
  {
    id: "savour",
    icon: "🌼",
    title: "Savour this moment",
    summary: "Slow down and let a good feeling sink in before it passes.",
    tag: "3 min",
    category: "Reflection",
    intro: "Good moments tend to slip by unnoticed. Staying with one on purpose is a simple way to make it count.",
    steps: [
      { title: "Pause", text: "Stop what you are doing for a moment. Put your phone down if you can." },
      { title: "Name what is good", text: "Say it to yourself in a sentence: what exactly feels good right now?" },
      { title: "Stay with it for 30 seconds", text: "Notice where you feel it in your body: your chest, your shoulders, your face. Let it be as big as it is." },
      { title: "Capture it", text: "Write one line about it or take a photo, so you can come back to it on a harder day." },
      { title: "Share it", text: "If you like, tell one person. Good news often feels better when it is shared." }
    ]
  },
  {
    id: "three-good-things",
    icon: "🌟",
    title: "Three good things",
    summary: "A short evening habit: notice what went well, and your part in it.",
    tag: "4 min",
    category: "Reflection",
    intro: "This is a simple gratitude-style exercise. The goal is not to ignore what is hard, only to also notice what is working.",
    steps: [
      { title: "Think of three things", text: "They can be tiny: a good coffee, a kind message, a task you finished." },
      { title: "Write each in one line", text: "Writing them down, even in a few words, makes them easier to remember." },
      { title: "Note your part", text: "For each one, ask: what did I do, or what made this possible?" },
      { title: "Notice how you feel", text: "Take one slow breath and check in with yourself before you move on." }
    ],
    tips: ["Many people find it easier the more often they do it. Try it for a few evenings in a row."]
  },
  {
    id: "lock-in-habit",
    icon: "🌱",
    title: "Turn it into a habit",
    summary: "Use a steady, good-enough day to start one tiny habit that sticks.",
    tag: "5 min",
    category: "Habits",
    intro: "Steady days are the best time to build routines. Keep the habit so small that it is hard to skip.",
    steps: [
      { title: "Pick one habit", text: "Choose one thing, such as a 10-minute walk, a glass of water in the morning, or reading a page." },
      { title: "Make it tiny", text: "Shrink it to something that takes two minutes or less. You can always do more." },
      { title: "Attach it to something you already do", text: "For example: after I brush my teeth, I will write one line in my journal." },
      { title: "Make it easy to see", text: "Leave the book on your pillow or your shoes by the door." },
      { title: "Tick it off", text: "Mark each day on a calendar. A visible streak is motivating, and one missed day is fine." }
    ]
  },
  {
    id: "body-scan",
    icon: "🧘",
    title: "Body scan",
    summary: "A slow head-to-toe check-in that deepens a calm state.",
    tag: "8 min",
    category: "Calming",
    intro: "Lie down or sit comfortably. Move your attention slowly through your body. You are only noticing, not trying to change anything.",
    steps: [
      { title: "Settle", text: "Close your eyes if that is comfortable. Take three slow breaths." },
      { title: "Feet and legs", text: "Notice your toes, feet, calves and thighs. Notice any warmth, weight or tingling." },
      { title: "Hips, belly and chest", text: "Notice your breath moving in your belly and chest without changing it." },
      { title: "Hands, arms and shoulders", text: "Notice your fingers, forearms and shoulders. Let them feel heavy." },
      { title: "Neck, jaw and face", text: "Soften your jaw, the space between your eyebrows and your forehead." },
      { title: "The whole body", text: "Feel your whole body resting. Stay for a few breaths, then open your eyes slowly." }
    ],
    tips: ["If your mind wanders, that is normal. Gently come back to the part of the body you were on."]
  },
  {
    id: "needs-check",
    icon: "🧭",
    title: "What do I need right now?",
    summary: "A two-minute check that turns a flat, so-so feeling into one small action.",
    tag: "2 min",
    category: "Reflection",
    intro: "\"Okay\" often hides a small unmet need. Run through this quick list and pick one thing to do.",
    steps: [
      { title: "Body", text: "Am I hungry, thirsty, tired or sitting still for too long?" },
      { title: "Mind", text: "Am I bored, stuck, or avoiding something I keep putting off?" },
      { title: "Heart", text: "Am I lonely, irritated or in need of a bit of company?" },
      { title: "Choose one small action", text: "A snack, a stretch, a ten-minute task or a message to a friend. Do it now, then check how you feel." }
    ]
  },
  {
    id: "self-compassion-break",
    icon: "🤍",
    title: "A kinder voice",
    summary: "A three-step pause for when you are being hard on yourself.",
    tag: "4 min",
    category: "Reflection",
    intro: "Inspired by self-compassion research. It helps you treat yourself the way you would treat a friend who is having a hard time. It is not a replacement for professional support.",
    steps: [
      { title: "Name it", text: "Say quietly: this is a hard moment. Or: this really hurts right now. Just acknowledge it, without arguing with it." },
      { title: "You are not alone", text: "Remind yourself: many people feel this way at times. Struggling is part of being human." },
      { title: "Offer yourself kindness", text: "Rest a hand on your chest if it feels comfortable. Ask: what would I say to a friend feeling this? Then say it to yourself." }
    ],
    tips: [
      "Go slowly. There is no right way to feel at the end of it.",
      "If sad feelings last for weeks, or thoughts of harming yourself appear, please open 'When you need more support' and reach out to someone today."
    ]
  },
  {
    id: "reach-out",
    icon: "💌",
    title: "Send one small message",
    summary: "A tiny step towards connection when you feel low or alone.",
    tag: "3 min",
    category: "Connect",
    intro: "You do not have to explain everything. A short message is enough to open a door.",
    steps: [
      { title: "Pick one person", text: "Someone safe: a friend, a cousin, a classmate, someone you have not spoken to in a while." },
      { title: "Keep it tiny", text: "You do not need a big speech. One line is fine." },
      { title: "Say what you need", text: "Company, a call, or just someone to listen. You can say that you do not need advice." },
      { title: "Send it, then put the phone down", text: "Go for a short walk or have some water. Replies can take time, and a slow reply is rarely about you." }
    ],
    sections: [
      { heading: "Message starters", body: "\"Hey, I have been feeling a bit low. Free to talk later?\"  ·  \"Thinking of you. How are you doing?\"  ·  \"Can I call you for ten minutes tonight? I could use some company.\"" }
    ]
  },
  {
    id: "get-help",
    icon: "💚",
    title: "When you need more support",
    summary: "People and services you can contact if things feel too heavy.",
    tag: "Read",
    category: "Get help",
    intro: "Reaching out is a sign of strength, not weakness. If you feel unsafe or might harm yourself, contact emergency services or someone you trust now.",
    contacts: [
      { name: "Emergency services (India)", detail: "112" },
      { name: "Tele-MANAS (India, free, 24/7)", detail: "14416 or 1800-891-4416" },
      { name: "KIRAN mental health helpline (India, free)", detail: "1800-599-0019" }
    ],
    sections: [
      { heading: "If you are outside India", body: "Search for your country's crisis line or emergency number, or contact local emergency services." },
      { heading: "Talking to someone you know", body: "You can say: I have not been feeling okay and I would like some company or help finding support. A friend, family member, teacher or doctor is a good place to start." },
      { heading: "Professional help", body: "A doctor, counsellor, psychologist or psychiatrist can assess what you are going through and discuss options. Many colleges also have a counselling service." }
    ],
    safetyNote: "MindBloom is not a therapist or an emergency service. Helpline numbers can change, so please check them on an official source."
  }
];

// Only these resources are shown for a mood, in this order (the first is the "start here" pick).
export const MOOD_RESOURCES: Record<Mood, string[]> = {
  Happy:    ["savour", "three-good-things", "journal-prompts", "mindful-walk"],
  Calm:     ["body-scan", "mindful-walk", "sleep-wind-down", "journal-prompts"],
  Okay:     ["needs-check", "lock-in-habit", "mindful-walk", "journal-prompts"],
  Sad:      ["self-compassion-break", "journal-prompts", "reach-out", "mindful-walk", "get-help"],
  Anxious:  ["grounding", "breathe", "thought-check", "muscle-relaxation", "get-help"],
  Stressed: ["breathe", "study-reset", "understanding-stress", "muscle-relaxation", "get-help"]
};

export function resourcesForMood(mood: Mood): Resource[] {
  return MOOD_RESOURCES[mood].map(id => RESOURCES.find(resource => resource.id === id)).filter((resource): resource is Resource => Boolean(resource));
}

export function getResource(id: string): Resource | undefined {
  return RESOURCES.find(resource => resource.id === id);
}

export function searchResources(query: string, category: string | null): Resource[] {
  const q = query.trim().toLowerCase();
  return RESOURCES.filter(resource => {
    if (category && resource.category !== category) return false;
    if (!q) return true;
    return `${resource.title} ${resource.summary} ${resource.category}`.toLowerCase().includes(q);
  });
}
