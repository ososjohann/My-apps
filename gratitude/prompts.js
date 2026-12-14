// Themes and prompts for the gratitude journal.
//
// Every prompt has a permanent id (e.g. 'home-03'). Your marks ("Good prompt" /
// "Don't show again"), the "already used" records and the once-only rests all point
// to that id, so you can reword, reorder or delete prompts freely. Two rules:
//   - never reuse an id for a different question
//   - a brand-new prompt gets a new id (next free number in its theme)
//
// S(...) = specific: a concrete hook (a moment, a sense, an object, a scene)
// B(...) = broad: leaves the whole field open
// ONCE   = the answer rarely changes; after you answer it, it rests for a year.
(function (root) {
  const ONCE = true;
  const S = (id, t, once) => ({ id, t, kind: 'S', once: !!once });
  const B = (id, t, once) => ({ id, t, kind: 'B', once: !!once });

  const THEMES = [
    {
      id: 'person', name: 'A person',
      prompts: [
        B('person-01', 'Who made your life a little lighter this week?'),
        S('person-02', 'Whose voice were you glad to hear? What did they bring into the room with them?'),
        S('person-03', 'Who would you call at two in the morning, and what makes them that person?', ONCE),
        S('person-04', 'Who made you laugh so hard you couldn’t stop?'),
        S('person-05', 'Someone does quiet work that keeps your days running smoothly. Who are they, and what would you thank them for?'),
        B('person-06', 'Who saw something in you before you saw it yourself?', ONCE),
        S('person-07', 'Pick someone you love. Name one of their little habits you would miss.'),
        S('person-08', 'If you could tuck a thank-you note under someone’s door tonight, whose door would it be?'),
        B('person-09', 'Think of a friendship that has grown in a way you never expected. How did it happen?'),
        B('person-10', 'What do the people around you give you that money never could?')
      ]
    },
    {
      id: 'kindness', name: 'A kindness',
      prompts: [
        B('kindness-01', 'What kindness passed through your day, given, received, or simply witnessed?'),
        S('kindness-02', 'When did a stranger surprise you with kindness, last week or years ago?'),
        B('kindness-03', 'Remember an old kindness that still warms you. What happened?', ONCE),
        B('kindness-04', 'What did you give someone that felt as good to give as to get?'),
        B('kindness-05', 'Who was patient with you when they had every reason not to be?'),
        S('kindness-06', 'Has anyone ever helped you before you even thought to ask? Tell the story.'),
        B('kindness-07', 'What kind words have stayed with you the longest?', ONCE),
        S('kindness-08', 'Think of the last message that made you smile. Who sent it, and what did it say?'),
        S('kindness-09', 'Who held a door, saved you a seat, or made room for you this week?'),
        S('kindness-10', 'What is the kindest thing you have seen pass between two other people?')
      ]
    },
    {
      id: 'small', name: 'Small things',
      prompts: [
        S('small-01', 'What tiny thing went right today that you almost didn’t notice?'),
        B('small-02', 'What small comfort carried you through the day?'),
        S('small-03', 'Name an ordinary object that quietly earned its keep today.'),
        S('small-04', 'Find one still moment in today and sit in it again for a minute.'),
        S('small-05', 'What made you smile today, even for a second?'),
        B('small-06', 'What little thing are you looking forward to tomorrow?'),
        B('small-07', 'Which of your small daily rituals do you secretly love?'),
        B('small-08', 'If you could keep only one simple pleasure, what would it be?')
      ]
    },
    {
      id: 'senses', name: 'Senses',
      prompts: [
        S('senses-01', 'What was the best thing you tasted, heard, or smelled today?'),
        B('senses-02', 'What sound tells you that you’re safe and at home?'),
        S('senses-03', 'Name a flavor you would happily taste again right now.'),
        S('senses-04', 'Where did the light fall beautifully today?'),
        B('senses-05', 'There’s a smell that can carry you back years in a single breath. Where does it take you?'),
        S('senses-06', 'What felt good against your skin today, something soft, something warm, something cool?'),
        S('senses-07', 'Paint something beautiful you saw this week, in words.'),
        B('senses-08', 'What does your favorite season smell, sound, and taste like?'),
        B('senses-09', 'Which everyday sensation do you never want to take for granted?')
      ]
    },
    {
      id: 'home', name: 'Home',
      prompts: [
        S('home-01', 'What do you love about the room you’re in right now?'),
        S('home-02', 'Which corner of your home feels most like yours?'),
        S('home-03', 'Pick an object in your home with a good story behind it. Tell the story.'),
        S('home-04', 'What is the first good feeling when you walk through the door at night?'),
        B('home-05', 'Which comfort of home would you miss first if it vanished?'),
        S('home-06', 'When your home is at its coziest, what does it smell and sound like?'),
        B('home-07', 'Who or what turns your house into a home?'),
        B('home-08', 'What does home mean to you now, compared with when you were a child?'),
        B('home-09', 'Of all the places you’ve lived, what did each one teach you about what you need?')
      ]
    },
    {
      id: 'nature', name: 'Nature & outdoors',
      prompts: [
        S('nature-01', 'What did the outdoors offer you today, overhead or underfoot?'),
        S('nature-02', 'When did you last really look at the sky? What was it doing?'),
        B('nature-03', 'What does this season give you that no other season can?'),
        S('nature-04', 'Is there a tree, a plant, or a patch of garden you greet like an old friend?'),
        S('nature-05', 'When did fresh air last hit your face? Take yourself back there.'),
        S('nature-06', 'What creature, wild or tame, brightened your week?'),
        B('nature-07', 'Recall an outdoor memory that still slows your breathing.'),
        B('nature-08', 'What does being outdoors give you that being inside never can?'),
        B('nature-09', 'What kind of landscape feels most like you, and why?')
      ]
    },
    {
      id: 'body', name: 'Body & health',
      prompts: [
        S('body-01', 'What did your body carry you through today?'),
        S('body-02', 'Which part of you worked hardest this week? Give it some credit.'),
        B('body-03', 'What leaves you feeling rested and restored?'),
        B('body-04', 'When did you last feel strong, steady, or full of spark?'),
        B('body-05', 'What habit is quietly looking after you?'),
        B('body-06', 'Which of your senses would you miss the most?', ONCE),
        B('body-07', 'Who or what helps you take good care of yourself?'),
        S('body-08', 'What did your hands do today that you’d miss if they couldn’t?'),
        S('body-09', 'Think back to your best night’s sleep this month. What made it so good?')
      ]
    },
    {
      id: 'effort', name: 'Your own effort',
      prompts: [
        B('effort-01', 'What have you done that would make your past self proud?'),
        B('effort-02', 'What did you keep at, even when it was hard?'),
        B('effort-03', 'What small step did you take toward something that matters to you?'),
        B('effort-04', 'What do you handle better now than you would have a year ago?'),
        S('effort-05', 'What did you finish this week, big or small?'),
        S('effort-06', 'Where did you show up for someone, even when it was inconvenient?'),
        B('effort-07', 'Name a decision you’re glad you made.'),
        S('effort-08', 'What did you do today that took a little courage?'),
        S('effort-09', 'Which chore or errand did you finally tackle, and how did it feel to cross it off?')
      ]
    },
    {
      id: 'skills', name: 'Skills & abilities',
      prompts: [
        B('skills-01', 'What can you do now that you once couldn’t?'),
        B('skills-02', 'What skill do you use so often you forget it’s a skill at all?'),
        S('skills-03', 'Who taught you something you still use? Picture them showing you.'),
        B('skills-04', 'What comes naturally to you, and when did it last come in handy?'),
        S('skills-05', 'When did a practical skill save the day, for you or for someone else?'),
        B('skills-06', 'What skill of yours would you love to pass on to someone?'),
        S('skills-07', 'What are you getting better at right now?'),
        S('skills-08', 'What did you figure out how to do this week, even something tiny?')
      ]
    },
    {
      id: 'challenge', name: 'A challenge',
      prompts: [
        B('challenge-01', 'What difficulty turned out better than you feared?'),
        B('challenge-02', 'Think of a hard stretch that’s behind you now. What got you through it?'),
        B('challenge-03', 'What mistake left you with something worth keeping?'),
        B('challenge-04', 'Who walked beside you through a rough patch?'),
        S('challenge-05', 'Is something you’re wrestling with right now hiding an upside?'),
        B('challenge-06', 'Remember a door that closed. Where did you end up instead?'),
        B('challenge-07', 'What did a hard time teach you about your own strength?'),
        S('challenge-08', 'Think of the last time something went wrong this week. What small good thing came out of it?'),
        S('challenge-09', 'What was the hardest part of today, and who or what helped you through it?'),
        S('challenge-10', 'What worry from last month turned out smaller than you thought?')
      ]
    },
    {
      id: 'wished', name: 'Once wished for',
      prompts: [
        B('wished-01', 'What do you have now that you once only hoped for?'),
        S('wished-02', 'What in your life today would make the you of five years ago grin?'),
        B('wished-03', 'Which dream, big or small, quietly came true?'),
        B('wished-04', 'What did you save or work for that you now get to enjoy?'),
        B('wished-05', 'Who is in your life now that you once could only wish for?', ONCE),
        B('wished-06', 'What freedom do you have now that you didn’t have before?'),
        B('wished-07', 'What hope are you still carrying that feels closer than it used to?'),
        S('wished-08', 'Look around the room. What in it would younger you have begged for?'),
        S('wished-09', 'What part of an ordinary day now would have felt like a dream ten years ago?'),
        S('wished-10', 'Name a small luxury you enjoy now that you once couldn’t afford.')
      ]
    },
    {
      id: 'gifts', name: 'Gifts',
      prompts: [
        B('gifts-01', 'What good thing landed in your life without you earning it?'),
        S('gifts-02', 'What did today hand you for free?'),
        B('gifts-03', 'What about where or when you were born are you grateful for?', ONCE),
        B('gifts-04', 'What has someone given you, on purpose or by accident, that you still carry?'),
        B('gifts-05', 'What lucky break are you most thankful for?', ONCE),
        B('gifts-06', 'What trait or tradition was handed down to you that you treasure?'),
        B('gifts-07', 'What everyday thing would seem like treasure if you saw it for the very first time?'),
        S('gifts-08', 'What have you been given this year that you’re still enjoying?'),
        S('gifts-09', 'What good surprise found you today?'),
        S('gifts-10', 'What is the oldest gift you still own, and who gave it to you?', ONCE)
      ]
    },
    {
      id: 'art', name: 'Music, books & art',
      prompts: [
        S('art-01', 'What song, story, or picture moved you this week?'),
        B('art-02', 'There’s a song that never wears out for you. What is it, and what does it hold?', ONCE),
        B('art-03', 'What book changed the way you see something?'),
        B('art-04', 'What film or story are you glad exists in the world?'),
        S('art-05', 'Which piece of art or design do you get to enjoy every day?'),
        B('art-06', 'If you could thank one artist, writer, or musician in person, who would it be?'),
        S('art-07', 'What have you been reading, watching, or listening to that you’ve loved?'),
        S('art-08', 'What line from a song, book, or film keeps playing in your head?'),
        S('art-09', 'Hum, quote, or describe the last thing that gave you goosebumps.')
      ]
    },
    {
      id: 'learning', name: 'Learning',
      prompts: [
        S('learning-01', 'What fascinating thing did you learn this week?'),
        B('learning-02', 'What class, book, or conversation opened a door in your mind?'),
        S('learning-03', 'What question has your curiosity hooked right now?'),
        B('learning-04', 'What did you discover about yourself recently?'),
        B('learning-05', 'What idea changed your mind about something?'),
        B('learning-06', 'When did something finally click, thanks to someone’s explanation?'),
        B('learning-07', 'What would you love to learn next?'),
        S('learning-08', 'What did someone teach you today, on purpose or without knowing it?'),
        S('learning-09', 'What surprising fact have you passed on to someone?')
      ]
    },
    {
      id: 'place', name: 'A place',
      prompts: [
        B('place-01', 'Name a place you love, near or far.'),
        S('place-02', 'What spot in your town or neighborhood is your favorite?'),
        B('place-03', 'Where do you go when you need to feel calm?'),
        B('place-04', 'What place from your childhood are you grateful for?', ONCE),
        S('place-05', 'What trip, short or long, still comes back to you?'),
        S('place-06', 'Name a café, park, or shop that feels like a small refuge.'),
        B('place-07', 'Where, besides home, have you felt most at home?', ONCE),
        S('place-08', 'Where were you at your happiest this week?'),
        S('place-09', 'Is there a window, bench, or doorway you love to pause in?')
      ]
    }
  ];

  const api = { THEMES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.GJ_PROMPTS = api;
})(typeof self !== 'undefined' ? self : this);
