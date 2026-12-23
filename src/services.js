// Copy for the service pages. `chapter` picks the view of the 3D scene behind
// the heading (see scene/chapters.js); `form` presets the contact sentence.
export const services = [
  {
    path: '/ai-coding-harness/',
    nav: 'Set up your AI tools',
    title: 'AI Coding Harness Setup & Team Training | Fix Your Vibes',
    description:
      'We set up the rules, skills, ESLint checks and CI gates around your AI coding tools, and train your team to run them, so new work follows your standards.',
    name: 'AI coding harness setup and team training',
    chapter: 6,
    form: { problem: 'Our AI tools ignore our rules', area: 'everywhere' },
    heading: 'Make your AI coding tools follow your rules',
    intro:
      'Your team is building with Claude Code, Cursor or something like them. The model matters less than the harness around it: what it’s told, what it can look up, and what stops it. We build that harness for your codebase and train your staff to run it.',
    sections: [
      {
        title: 'Guidance or a hard stop',
        text: 'Rules and skills guide the work that takes judgment. ESLint errors and failing CI builds stop what must never ship. Put something critical on the wrong side of that line and it gets missed, or it gets in everyone’s way. Drawing the line well takes experience with both enterprise software and AI tools, and we have both.'
      },
      {
        title: 'Signs you need one',
        list: [
          'You correct the same AI mistake every week.',
          'Everyone’s AI tool writes code a different way.',
          'Dangerous mistakes are caught by eye, or not at all.',
          'Your rules file keeps growing, and the tool still ignores it.'
        ]
      },
      {
        title: 'What you end up with',
        list: [
          'AI tools that work to your standards, in your codebase.',
          'Critical mistakes blocked before they reach a customer.',
          'Staff trained to run the setup and extend it without us.'
        ]
      }
    ],
    questions: [
      ['Does our app need fixing first?', 'Not always. If the code is sound, we can start with the harness. If it isn’t, the AI will copy the bad patterns it finds, so we fix those first.'],
      ['Our staff aren’t engineers. Is this for them?', 'Yes. People building tools without an engineering background get the most from hard stops, because the checks catch what they wouldn’t know to look for.']
    ]
  },
  {
    path: '/take-over-an-app/',
    nav: 'Take over an app',
    title: 'Take Over an App Someone Else Built | Fix Your Vibes',
    description:
      'Your developer or contractor left and the app still has to work. We take over existing web apps, find out what is there, and fix what is broken.',
    name: 'Application takeover and repair',
    chapter: 2,
    form: { tool: 'a contractor’s help', problem: 'Nobody can maintain it' },
    heading: 'Take over an app someone else built',
    intro:
      'The developer left, the contractor stopped replying, or the person who prompted it into existence changed jobs. The app still has to work on Monday. We pick up code we didn’t write, work out how it runs, and fix it.',
    sections: [
      {
        title: 'When to call us',
        list: [
          'Nobody can say with confidence where the app is hosted or who pays for it.',
          'A small change takes weeks, or everyone is afraid to make one.',
          'The app was built quickly with AI tools and there are no tests or notes.'
        ]
      },
      {
        title: 'What you end up with',
        list: [
          'A working app, in accounts your company controls.',
          'A plain-language account of what’s risky and what can wait.',
          'Repairs in order of what could hurt you most.'
        ]
      },
      {
        title: 'Secure these today',
        list: [
          'The code repository, with an owner account your company controls.',
          'The domain name and its DNS settings.',
          'Hosting and cloud accounts, including the billing contact.',
          'The database, plus a recent backup you have actually tried to restore.',
          'Keys for payments, email and other services. Change them once the previous developer’s access has ended.'
        ]
      }
    ],
    questions: [
      ['Do we have to rebuild it?', 'Often not. Rebuilding makes sense when the foundations can’t carry what the business needs. If the problems are contained, repair is usually quicker and less risky. Reading the code first is how you find out which one you have.']
    ]
  },
  {
    path: '/ai-built-internal-tools/',
    nav: 'Fix an internal tool',
    title: 'Fix Internal Tools Your Staff Built With AI | Fix Your Vibes',
    description:
      'Someone on your team built a useful tool with Claude, Replit or Lovable, and now the business runs on it. We make it safe and solid.',
    name: 'Repair of AI-built internal tools',
    chapter: 3,
    form: { app: 'internal tool', problem: 'Nobody can maintain it' },
    heading: 'Your team built it with AI. We make it safe to rely on.',
    intro:
      'Someone in operations built a tool with Claude, Replit or Lovable, and it was good enough that everybody started using it. Now it holds real data and the business leans on it. That’s a success. Now it needs engineers to read the code.',
    sections: [
      {
        title: 'What tends to go wrong',
        list: [
          'Anyone with the link can open it, or every user can see every record.',
          'It runs on one employee’s personal account.',
          'Two people edit the same record and one set of changes disappears.',
          'The same rule is written in five places and only four of them were updated.'
        ]
      },
      {
        title: 'What you end up with',
        list: [
          'The tool your team already likes, without the security gaps.',
          'Proper logins, permissions and backups.',
          'Hosting your company owns, and a safe way to release changes.'
        ]
      },
      {
        title: 'Four questions to ask this week',
        list: [
          'Whose account does it run on, and what happens if they leave?',
          'Can someone who isn’t logged in open any page or file?',
          'When was the last backup, and has anyone restored it?',
          'If it stopped tomorrow, what would your team do instead?'
        ]
      }
    ],
    questions: [
      ['Should we stop staff building with AI?', 'No. They know the problem better than any outside developer. Give their AI tools your rules, and add checks that block the dangerous mistakes.']
    ]
  },
  {
    path: '/security-review/',
    nav: 'Review its security',
    title: 'Security Review for AI-Built Apps | Fix Your Vibes',
    description:
      'Is your AI-built app exposing customer data? What a security review should check in a Lovable, Supabase, Bolt, Replit or Cursor app, and how we fix it.',
    name: 'Security review for AI-built apps',
    chapter: 5,
    form: { problem: 'It may not be secure', area: 'with logins and access' },
    heading: 'Security review for AI-built apps',
    intro:
      'An app can look finished and still hand one customer’s records to another. AI tools are good at making the screen work and less careful about who is allowed to ask for the data. We read the code, tell you what is exposed, and fix it.',
    sections: [
      {
        title: 'What we look at',
        list: [
          'Who can see and change which data.',
          'Logins, sessions and admin access.',
          'Exposed keys, private files and payments.',
          'Outside packages your app depends on.'
        ]
      },
      {
        title: 'Why AI-built apps need it',
        text: 'Hiding a button is not security. If the server or the database doesn’t check permission itself, anyone can skip the screen and ask for the data directly. In Supabase, for example, a table in the public schema without row-level security can be read using the public key that ships with your app.'
      },
      {
        title: 'What you end up with',
        list: [
          'The risks in plain language, in order of what they could cost you.',
          'The repairs themselves, not only a report.',
          'Checks that fail the build if a fixed hole reopens.'
        ]
      }
    ],
    questions: [
      ['Can we check anything ourselves?', 'Yes. Sign in as an ordinary user, open a record, and change the number in the address bar. Then open the same address signed out. If you see something you shouldn’t, treat it as urgent.'],
      ['Is this a penetration test or a certificate?', 'No. It’s a code review and repair. If a customer or regulator asks for a formal penetration test or a certification, you’ll need an accredited firm. Fixing the known problems first makes that go better.']
    ]
  },
  {
    path: '/interface-cleanup/',
    nav: 'Clean up the interface',
    title: 'Clean Up an AI-Generated Interface | Fix Your Vibes',
    description:
      'Seven button styles, forms that behave differently, pages that don’t match. We turn an AI-generated interface into one consistent, usable product.',
    name: 'Interface cleanup and design systems',
    chapter: 4,
    form: { problem: 'The interface is a mess', area: 'in the front end' },
    heading: 'Clean up an AI-generated interface',
    intro:
      'Every prompt made a page that looks fine alone. Together they look like seven different products. We bring the interface back to one set of parts, so people can use it and your team can add to it without starting the drift again.',
    sections: [
      {
        title: 'Signs the interface has drifted',
        list: [
          'Buttons, spacing and colors change from page to page.',
          'The same task works differently in two places.',
          'Forms lose what people typed, or fail without saying why.',
          'It breaks on a phone, or can’t be used with a keyboard.',
          'New features take longer because nobody knows which version to copy.'
        ]
      },
      {
        title: 'What you end up with',
        list: [
          'One set of components, colors and type across the whole app.',
          'An app that keeps working while the old pieces come out.',
          'Guardrails that keep AI tools on the design system.'
        ]
      }
    ],
    questions: [
      ['Do we need a full redesign?', 'Usually not. If the app does the right job, consistent parts and clearer forms get you most of the way without retraining everyone.']
    ]
  }
]
