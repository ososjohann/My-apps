// Themes and prompts for the gratitude journal.
//
// Each theme has a stable `id` (never rename it: entries and the cycle refer to it).
// Prompt ids are "<themeId>:<position>", so only ever ADD prompts to the END of a list;
// rewording an existing one is fine. Retiring is done in the app, not by deleting here.
//
// Labels in the comments:
//   S = specific: a concrete hook (a moment, a sense, an object, a scene)
//   B = broad: leaves the whole field open
// once(...) marks a prompt whose answer rarely changes ("Who saw something in you…").
// After you answer one, it rests for a year before it can come up again.
(function (root) {
  const once = (t) => ({ t, once: true });

  const THEMES = [
    {
      id: 'person', name: 'A person',
      prompts: [
        'Who made your life a little lighter this week?',                                                                  // B
        'Whose voice were you glad to hear lately? What did they bring into the room with them?',                          // S
        once('Who would you call at two in the morning, and what makes them that person?'),                                // S
        'Who made you laugh so hard you couldn’t stop?',                                                                   // S
        'Someone does quiet work that keeps your days running smoothly. Who are they, and what would you thank them for?', // S
        once('Who saw something in you before you saw it yourself?'),                                                      // B
        'Pick someone you love. Which of their little habits would you miss most?',                                        // S
        'If you could tuck a thank-you note under someone’s door tonight, whose door would it be?',                        // S
        'Which friendship has grown in a way you never expected?',                                                         // B
        'What do the people around you give you that money never could?'                                                   // B
      ]
    },
    {
      id: 'kindness', name: 'A kindness',
      prompts: [
        'What kindness passed through your day, given, received, or simply witnessed?',             // B
        'When did a stranger surprise you with kindness, last week or years ago?',                  // S
        once('Which old kindness still warms you every time you remember it?'),                     // B
        'What did you give someone lately that felt as good to give as to get?',                    // B
        'Who was patient with you when they had every reason not to be?',                           // B
        'Has anyone ever helped you before you even thought to ask? Tell the story.',               // S
        once('Which kind words have stayed with you the longest?'),                                 // B
        'Think of the last message that made you smile. Who sent it, and what did it say?',         // S
        'Who held a door, saved you a seat, or made room for you this week?',                       // S
        'What is the kindest thing you watched happen between two other people lately?'             // S
      ]
    },
    {
      id: 'small', name: 'Small things',
      prompts: [
        'What tiny thing went right today that you almost didn’t notice?',          // S
        'Which small comfort carried you through the day?',                         // B
        'Which ordinary object quietly earned its keep today?',                     // S
        'Find one still moment in today and sit in it again for a minute.',         // S
        'What made you smile, even for a second?',                                  // S
        'What little thing are you looking forward to tomorrow?',                   // B
        'Which of your small daily rituals do you secretly love?',                  // B
        'If you could keep only one simple pleasure, which would you choose?'       // B
      ]
    },
    {
      id: 'senses', name: 'Senses',
      prompts: [
        'What was the best thing you tasted, heard, or smelled today?',                                  // S
        'Which sound tells you that you’re safe and at home?',                                           // B
        'Which flavor would you happily taste again right now?',                                         // S
        'Where did the light fall beautifully today?',                                                   // S
        'Which smell can carry you back years in a single breath? Where does it take you?',              // B
        'What felt good against your skin today, something soft, something warm, something cool?',      // S
        'Paint something beautiful you saw this week, in words.',                                        // S
        'What does your favorite season smell, sound, and taste like?',                                  // B
        'Which everyday sensation do you never want to take for granted?'                                // B
      ]
    },
    {
      id: 'home', name: 'Home',
      prompts: [
        'What do you love about the room you’re in right now?',                                  // S
        'Which corner of your home feels most like yours?',                                      // S
        'Which object in your home has the best story behind it?',                               // S
        'What is the first good feeling when you walk through the door at night?',               // S
        'Which comfort of home would you miss first if it vanished?',                            // B
        'When your home is at its coziest, what does it smell and sound like?',                  // S
        'Who or what turns your house into a home?',                                             // B
        'What does home mean to you now, compared with when you were a child?',                  // B
        'Which of the places you’ve lived taught you the most about what you need?'              // B
      ]
    },
    {
      id: 'nature', name: 'Nature & outdoors',
      prompts: [
        'What did the outdoors offer you today, overhead or underfoot?',                         // S
        'When did you last really look at the sky? What was it doing?',                          // S
        'What does this season give you that no other season can?',                             // B
        'Is there a tree, a plant, or a patch of garden you greet like an old friend?',          // S
        'When did fresh air last hit your face? Take yourself back there.',                      // S
        'Which creature, wild or tame, brightened your week?',                                   // S
        'Which outdoor memory still slows your breathing when you think of it?',                 // B
        'What does being outdoors give you that being inside never can?',                        // B
        'Which kind of landscape feels most like you?'                                           // B
      ]
    },
    {
      id: 'body', name: 'Body & health',
      prompts: [
        'What did your body carry you through today?',                                           // S
        'Which part of you worked hardest this week? Give it some credit.',                      // S
        'What left you feeling rested or restored lately?',                                      // B
        'When did you last feel strong, steady, or full of spark?',                              // B
        'Which habit is quietly looking after you?',                                             // B
        once('Which of your senses would you miss the most?'),                                   // B
        'Who or what helps you take good care of yourself?',                                     // B
        'What did your hands do today that you’d miss if they couldn’t?',                        // S
        'Think of the best night’s sleep you’ve had lately. What made it so good?'               // S
      ]
    },
    {
      id: 'effort', name: 'Your own effort',
      prompts: [
        'What did you do lately that would make your past self proud?',                          // B
        'What did you keep at, even when it was hard?',                                          // B
        'What small step did you take toward something that matters to you?',                    // B
        'What did you handle better than you would have a year ago?',                            // B
        'What did you finish this week, big or small?',                                          // S
        'Where did you show up for someone, even when it was inconvenient?',                     // S
        'Which decision are you glad you made?',                                                 // B
        'What did you do today that took a little courage?',                                     // S
        'Which chore or errand did you finally tackle, and how did it feel to cross it off?'     // S
      ]
    },
    {
      id: 'skills', name: 'Skills & abilities',
      prompts: [
        'What can you do now that you once couldn’t?',                                           // B
        'Which of your skills do you use so often you forget it’s a skill at all?',              // B
        'Who taught you something you still use? Picture them showing you.',                     // S
        'What comes naturally to you, and when did it last come in handy?',                      // B
        'When did a practical skill save the day, for you or for someone else?',                 // S
        'Which everyday ability would you hate to lose?',                                        // B
        'What are you getting better at right now?',                                             // S
        'What did you figure out how to do this week, even something tiny?'                      // S
      ]
    },
    {
      id: 'challenge', name: 'A challenge',
      prompts: [
        'Which difficulty turned out better than you feared?',                                                 // B
        'Which hard stretch are you glad is behind you, and what got you through it?',                         // B
        'Which mistake left you with something worth keeping?',                                                // B
        'Who walked beside you through a rough patch?',                                                        // B
        'Is something you’re wrestling with right now hiding an upside?',                                      // S
        'Which closed door led you somewhere better?',                                                         // B
        'What did a hard time teach you about your own strength?',                                             // B
        'Think of the last time something went wrong this week. What small good thing came out of it?',        // S
        'What was the hardest part of today, and who or what helped you through it?',                          // S
        'Which worry from last month turned out to be smaller than you thought?'                               // S
      ]
    },
    {
      id: 'wished', name: 'Once wished for',
      prompts: [
        'What do you have now that you once only hoped for?',                                    // B
        'What in your life today would make the you of five years ago grin?',                    // S
        'Which dream, big or small, quietly came true?',                                         // B
        'What did you save or work for that you now get to enjoy?',                              // B
        once('Which relationship in your life was once just a wish?'),                           // B
        'What freedom do you have now that you didn’t have before?',                             // B
        'What would your younger self think is the coolest part of your life now?',              // B
        'Look around the room. What in it would younger you have begged for?',                   // S
        'Which part of an ordinary day now would have felt like a dream ten years ago?',         // S
        'Which small luxury do you enjoy now that you once couldn’t afford?'                     // S
      ]
    },
    {
      id: 'gifts', name: 'Gifts',
      prompts: [
        'What good thing landed in your life without you earning it?',                                     // B
        'What did today hand you for free?',                                                               // S
        once('What about where or when you were born are you grateful for?'),                              // B
        'What has someone given you, on purpose or by accident, that you still carry?',                    // B
        once('Which lucky break are you most thankful for?'),                                              // B
        'Which trait or tradition was handed down to you that you treasure?',                              // B
        'Which everyday thing would seem like treasure if you saw it for the very first time?',            // B
        'What did someone make for you, hand you, or do for you this week without being asked?',           // S
        'Which free pleasure did you enjoy today?',                                                        // S
        once('What is the oldest gift you still own, and who gave it to you?')                             // S
      ]
    },
    {
      id: 'art', name: 'Music, books & art',
      prompts: [
        'Which song, story, or picture moved you lately?',                                       // S
        once('Which song never wears out for you?'),                                             // B
        'Which book changed the way you see something?',                                         // B
        'Which film or story are you glad exists in the world?',                                 // B
        'Which piece of art or design do you get to enjoy every day?',                           // S
        'Which artist, writer, or musician would you thank in person if you could?',             // B
        'What have you been reading, watching, or listening to that you’ve loved?',              // S
        'Which line from a song, book, or film has been stuck in your head lately?',             // S
        'What made you laugh on a screen or a page this week?'                                   // S
      ]
    },
    {
      id: 'learning', name: 'Learning',
      prompts: [
        'What fascinating thing did you learn this week?',                                       // S
        'Which teacher or mentor are you grateful for?',                                         // B
        'Which question has your curiosity hooked right now?',                                   // S
        'What did you discover about yourself lately?',                                          // B
        'Which idea changed your mind about something?',                                         // B
        'When did something finally click, thanks to someone’s explanation?',                    // B
        'What would you love to learn next?',                                                    // B
        'What did someone teach you today, on purpose or without knowing it?',                   // S
        'Which surprising fact have you passed on to someone lately?'                            // S
      ]
    },
    {
      id: 'place', name: 'A place',
      prompts: [
        'Which place do you love, near or far?',                                                 // B
        'Which spot in your town or neighborhood is your favorite?',                             // S
        'Where do you go when you need to feel calm?',                                           // B
        once('Which place from your childhood are you grateful for?'),                           // B
        'Which trip, short or long, still comes back to you?',                                   // S
        'Which café, park, or shop feels like a small refuge?',                                  // S
        once('Where, besides home, have you felt most at home?'),                                // B
        'Where were you at your happiest this week?',                                            // S
        'Which window, bench, or doorway do you love to pause in?'                               // S
      ]
    }
  ];

  const api = { THEMES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.GJ_PROMPTS = api;
})(typeof self !== 'undefined' ? self : this);
