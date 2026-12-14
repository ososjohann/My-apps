// Themes and prompts for the gratitude journal.
// Each theme has a stable `id` (never rename it: entries and the cycle refer to it)
// and a list of prompts. Prompt ids are "<themeId>:<index>", so only ever ADD prompts
// to the end of a list; editing the wording of an existing one is fine.
(function (root) {
  const THEMES = [
    {
      id: 'person', name: 'A person', icon: '🤝',
      prompts: [
        'Who made your life a little easier recently, and how?',
        'Think of someone you were glad to see or hear from lately. What did they bring with them?',
        'Who is someone you can count on? Describe a moment when you felt that.',
        'Who made you laugh recently? Set the scene.',
        'Is there someone whose quiet work makes your days better, someone you rarely thank?',
        'Who believed in you when it mattered? What did they say or do?',
        'Pick one person in your life and write about a small habit of theirs you love.',
        'If you could thank one person tonight, who would it be, and what would you say?'
      ]
    },
    {
      id: 'kindness', name: 'A kindness', icon: '🫶',
      prompts: [
        'Describe a small kindness you saw, received, or gave recently.',
        'When did a stranger do something kind for you? It can be recent or long ago.',
        'What is a kindness someone showed you that you still think about?',
        'What did you do for someone else recently that felt good to give?',
        'Who was patient with you lately, even when they did not have to be?',
        'Describe a moment when someone noticed you needed help before you asked.',
        'What kind words have stuck with you? Who said them?'
      ]
    },
    {
      id: 'small', name: 'Small things', icon: '✨',
      prompts: [
        'What tiny thing went right today that you would normally overlook?',
        'What small comfort did you enjoy today?',
        'Which ordinary object made your day a little easier?',
        'What was a small, quiet moment today that felt good?',
        'What made you smile today, even for a second?',
        'What small thing are you looking forward to tomorrow?',
        'Which little routine of yours do you secretly love?'
      ]
    },
    {
      id: 'senses', name: 'Senses', icon: '🌸',
      prompts: [
        'What did you see, hear, taste, or smell today that you enjoyed?',
        'What sound do you find comforting? When did you last hear it?',
        'Describe a taste from recently that you savored.',
        'What did you notice about the light today?',
        'Which smell takes you somewhere good? Where does it take you?',
        'What felt good to touch today: a blanket, warm water, a hand, a mug?',
        'Describe something beautiful you looked at recently, in as much detail as you can.'
      ]
    },
    {
      id: 'home', name: 'Home', icon: '🏡',
      prompts: [
        'What about your home or bedroom are you glad to have?',
        'Which corner of your home feels most like yours? Describe it.',
        'What object in your home has a story you love?',
        'What do you enjoy about coming home at the end of the day?',
        'Which household comfort would you miss most if it were gone: hot water, a good bed, a quiet room?',
        'What does your home smell or sound like when it feels cozy?',
        'Who or what makes your home feel like home?'
      ]
    },
    {
      id: 'nature', name: 'Nature & outdoors', icon: '🌿',
      prompts: [
        'What did you notice outside today: weather, light, a tree, an animal?',
        'Describe the sky the last time you really looked at it.',
        'Which season are you in, and what do you love about it?',
        'What plant, tree, or garden do you enjoy seeing regularly?',
        'When did you last feel fresh air on your face? What was it like?',
        'What animal, wild or a pet, brought you joy recently?',
        'Describe an outdoor moment from the past that still makes you feel calm.'
      ]
    },
    {
      id: 'body', name: 'Body & health', icon: '💪',
      prompts: [
        'What did your body let you do today?',
        'Which part of your body worked hard for you this week? Say thank you to it.',
        'What helped you feel rested or restored recently?',
        'Describe a moment recently when you felt strong, steady, or energetic.',
        'What habit is quietly looking after your health?',
        'Which of your senses would you miss most? Why?',
        'Who or what helps you take care of yourself?'
      ]
    },
    {
      id: 'effort', name: 'Your own effort', icon: '🌱',
      prompts: [
        'What did you do recently that past you would be proud of?',
        'What is something you kept going with even when it was hard?',
        'What small step did you take toward something that matters to you?',
        'What did you handle better than you would have a year ago?',
        'What did you finish recently, big or small?',
        'Where did you show up for someone this week?',
        'What decision are you glad you made?'
      ]
    },
    {
      id: 'skills', name: 'Skills & abilities', icon: '🛠️',
      prompts: [
        'What do you know how to do now that you once could not?',
        'Which skill of yours do you use so often you forget it is a skill?',
        'Who taught you something you still use? What was it?',
        'What are you naturally good at? When did you last use it?',
        'What practical skill saved the day for you or someone else?',
        'Which ability are you grateful to have, like reading, cooking, driving, or listening?',
        'What are you getting better at right now?'
      ]
    },
    {
      id: 'challenge', name: 'A challenge', icon: '⛰️',
      prompts: [
        'What difficulty taught you something, or turned out better than expected?',
        'What hard time are you glad is behind you? What got you through it?',
        'What mistake taught you something valuable?',
        'Who helped you through a difficult stretch?',
        'What is a problem you are facing now that also has a hidden upside?',
        'Which "no" or closed door led somewhere better?',
        'What did a hard experience show you about your own strength?'
      ]
    },
    {
      id: 'wished', name: 'Once wished for', icon: '🌠',
      prompts: [
        'What do you have now that you once hoped for?',
        'Think back five years. What in your life today would that version of you be happy about?',
        'Which dream, big or small, quietly came true?',
        'What is something you worked or saved for that you now get to enjoy?',
        'Which relationship in your life is something you once wished for?',
        'What freedom do you have now that you did not have before?',
        'What would younger you think was the coolest thing about your life now?'
      ]
    },
    {
      id: 'gifts', name: 'Gifts', icon: '🎁',
      prompts: [
        'What good thing in your life did you not earn, but simply received?',
        'Which "gift" did today bring, even if it was not wrapped as one?',
        'What part of where or when you were born are you grateful for?',
        'What gift, meant or not, has someone given you that you still use or carry?',
        'Which lucky break in your life are you most thankful for?',
        'What lesson, trait, or tradition did your family pass down that you value?',
        'What everyday thing would feel like a treasure if you saw it for the first time?'
      ]
    },
    {
      id: 'art', name: 'Music, books & art', icon: '🎶',
      prompts: [
        'What creative work moved you, and why?',
        'Which song do you never get tired of? What does it make you feel?',
        'What book changed how you see something?',
        'What film, show, or story are you glad exists?',
        'Which piece of art or design do you enjoy seeing in daily life?',
        'Who is a creator, artist, or writer you are grateful for?',
        'What did you enjoy reading, watching, or listening to recently?'
      ]
    },
    {
      id: 'learning', name: 'Learning', icon: '💡',
      prompts: [
        'What is something interesting you learned or understood recently?',
        'Which teacher, mentor, or guide are you grateful for?',
        'What question are you curious about right now?',
        'What did you learn about yourself recently?',
        'Which idea changed your mind about something?',
        'What did someone explain to you that finally made something click?',
        'What would you love to learn next, and why does it excite you?'
      ]
    },
    {
      id: 'place', name: 'A place', icon: '📍',
      prompts: [
        'Describe a place you love, or one you are glad you have been to.',
        'Which place in your town or neighborhood do you enjoy most?',
        'Where do you go when you need to feel calm?',
        'What place from your childhood are you grateful for?',
        'Describe a trip, near or far, that you still think about.',
        'Which café, park, or shop feels like a small refuge?',
        'Where have you felt most at home besides your home?'
      ]
    }
  ];

  const api = { THEMES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.GJ_PROMPTS = api;
})(typeof self !== 'undefined' ? self : this);
