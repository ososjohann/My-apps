// Themes and prompts for the gratitude journal.
// Each theme has a stable `id` (never rename it: entries and the cycle refer to it)
// and a list of prompts. Prompt ids are "<themeId>:<index>", so only ever ADD prompts
// to the end of a list; editing the wording of an existing one is fine.
(function (root) {
  const THEMES = [
    {
      id: 'person', name: 'A person',
      prompts: [
        'Who made your life a little lighter this week?',
        'Whose voice were you glad to hear lately? What did they bring into the room with them?',
        'Who would you call at two in the morning, and what makes them that person?',
        'Who made you laugh so hard you couldn’t stop?',
        'Someone does quiet work that keeps your days running smoothly. Who are they, and what would you thank them for?',
        'Who saw something in you before you saw it yourself?',
        'Pick someone you love. Which of their little habits would you miss most?',
        'If you could tuck a thank-you note under someone’s door tonight, whose door would it be?'
      ]
    },
    {
      id: 'kindness', name: 'A kindness',
      prompts: [
        'What kindness passed through your day, given, received, or simply witnessed?',
        'When did a stranger surprise you with kindness, last week or years ago?',
        'Which old kindness still warms you every time you remember it?',
        'What did you give someone lately that felt as good to give as to get?',
        'Who was patient with you when they had every reason not to be?',
        'Has anyone ever helped you before you even thought to ask? Tell the story.',
        'Which kind words have stayed with you the longest?'
      ]
    },
    {
      id: 'small', name: 'Small things',
      prompts: [
        'What tiny thing went right today that you almost didn’t notice?',
        'Which small comfort carried you through the day?',
        'Which ordinary object quietly earned its keep today?',
        'Find one still moment in today and sit in it again for a minute.',
        'What made you smile, even for a second?',
        'What little thing are you looking forward to tomorrow?',
        'Which of your small daily rituals do you secretly love?'
      ]
    },
    {
      id: 'senses', name: 'Senses',
      prompts: [
        'What was the best thing you tasted, heard, or smelled today?',
        'Which sound tells you that you’re safe and at home?',
        'Which flavor would you happily taste again right now?',
        'Where did the light fall beautifully today?',
        'Which smell can carry you back years in a single breath? Where does it take you?',
        'What felt good against your skin today, something soft, something warm, something cool?',
        'Paint something beautiful you saw this week, in words.'
      ]
    },
    {
      id: 'home', name: 'Home',
      prompts: [
        'What do you love about the room you’re in right now?',
        'Which corner of your home feels most like yours?',
        'Which object in your home has the best story behind it?',
        'What is the first good feeling when you walk through the door at night?',
        'Which comfort of home would you miss first if it vanished?',
        'When your home is at its coziest, what does it smell and sound like?',
        'Who or what turns your house into a home?'
      ]
    },
    {
      id: 'nature', name: 'Nature & outdoors',
      prompts: [
        'What did the outdoors offer you today, overhead or underfoot?',
        'When did you last really look at the sky? What was it doing?',
        'What does this season give you that no other season can?',
        'Is there a tree, a plant, or a patch of garden you greet like an old friend?',
        'When did fresh air last hit your face? Take yourself back there.',
        'Which creature, wild or tame, brightened your week?',
        'Which outdoor memory still slows your breathing when you think of it?'
      ]
    },
    {
      id: 'body', name: 'Body & health',
      prompts: [
        'What did your body carry you through today?',
        'Which part of you worked hardest this week? Give it some credit.',
        'What left you feeling rested or restored lately?',
        'When did you last feel strong, steady, or full of spark?',
        'Which habit is quietly looking after you?',
        'Which of your senses would you miss the most?',
        'Who or what helps you take good care of yourself?'
      ]
    },
    {
      id: 'effort', name: 'Your own effort',
      prompts: [
        'What did you do lately that would make your past self proud?',
        'What did you keep at, even when it was hard?',
        'What small step did you take toward something that matters to you?',
        'What did you handle better than you would have a year ago?',
        'What did you finish this week, big or small?',
        'Where did you show up for someone, even when it was inconvenient?',
        'Which decision are you glad you made?'
      ]
    },
    {
      id: 'skills', name: 'Skills & abilities',
      prompts: [
        'What can you do now that you once couldn’t?',
        'Which of your skills do you use so often you forget it’s a skill at all?',
        'Who taught you something you still use? Picture them showing you.',
        'What comes naturally to you, and when did it last come in handy?',
        'When did a practical skill save the day, for you or for someone else?',
        'Which everyday ability would you hate to lose?',
        'What are you getting better at right now?'
      ]
    },
    {
      id: 'challenge', name: 'A challenge',
      prompts: [
        'Which difficulty turned out better than you feared?',
        'Which hard stretch are you glad is behind you, and what got you through it?',
        'Which mistake left you with something worth keeping?',
        'Who walked beside you through a rough patch?',
        'Is something you’re wrestling with right now hiding an upside?',
        'Which closed door led you somewhere better?',
        'What did a hard time teach you about your own strength?'
      ]
    },
    {
      id: 'wished', name: 'Once wished for',
      prompts: [
        'What do you have now that you once only hoped for?',
        'What in your life today would make the you of five years ago grin?',
        'Which dream, big or small, quietly came true?',
        'What did you save or work for that you now get to enjoy?',
        'Which relationship in your life was once just a wish?',
        'What freedom do you have now that you didn’t have before?',
        'What would your younger self think is the coolest part of your life now?'
      ]
    },
    {
      id: 'gifts', name: 'Gifts',
      prompts: [
        'What good thing landed in your life without you earning it?',
        'What did today hand you for free?',
        'What about where or when you were born are you grateful for?',
        'What has someone given you, on purpose or by accident, that you still carry?',
        'Which lucky break are you most thankful for?',
        'Which trait or tradition was handed down to you that you treasure?',
        'Which everyday thing would seem like treasure if you saw it for the very first time?'
      ]
    },
    {
      id: 'art', name: 'Music, books & art',
      prompts: [
        'Which song, story, or picture moved you lately?',
        'Which song never wears out for you?',
        'Which book changed the way you see something?',
        'Which film or story are you glad exists in the world?',
        'Which piece of art or design do you get to enjoy every day?',
        'Which artist, writer, or musician would you thank in person if you could?',
        'What have you been reading, watching, or listening to that you’ve loved?'
      ]
    },
    {
      id: 'learning', name: 'Learning',
      prompts: [
        'What fascinating thing did you learn this week?',
        'Which teacher or mentor are you grateful for?',
        'Which question has your curiosity hooked right now?',
        'What did you discover about yourself lately?',
        'Which idea changed your mind about something?',
        'When did something finally click, thanks to someone’s explanation?',
        'What would you love to learn next?'
      ]
    },
    {
      id: 'place', name: 'A place',
      prompts: [
        'Which place do you love, near or far?',
        'Which spot in your town or neighborhood is your favorite?',
        'Where do you go when you need to feel calm?',
        'Which place from your childhood are you grateful for?',
        'Which trip, short or long, still comes back to you?',
        'Which café, park, or shop feels like a small refuge?',
        'Where, besides home, have you felt most at home?'
      ]
    }
  ];

  const api = { THEMES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.GJ_PROMPTS = api;
})(typeof self !== 'undefined' ? self : this);
