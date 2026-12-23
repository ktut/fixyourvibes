// Copy for the service pages. `chapter` picks the view of the 3D scene behind
// the heading (see scene/chapters.js); `form` presets the contact sentence;
// `figure` is a small drawing from ServiceFigure.vue, only where one helps.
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
    intro: 'We set up the rules, skills and hard stops around tools like Claude Code and Cursor, then train your staff to run them.',
    figure: 'gates',
    outcomes: ['AI tools that work to your standards', 'Critical mistakes blocked before they ship', 'A trained team that runs it without us']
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
    intro: 'The developer left, and the app still has to work on Monday. We pick up code we didn’t write and fix it.',
    outcomes: ['A working app, in accounts you control', 'The riskiest problems fixed first', 'Code your next developer can follow']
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
    intro: 'It started as one person’s shortcut. Now it holds real data and the business runs on it.',
    outcomes: ['The tool your team already likes', 'Proper logins, permissions and backups', 'Hosting your company owns']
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
    intro: 'An app can look finished and still show one customer’s records to another. We find what’s exposed and fix it.',
    outcomes: ['The risks, in plain language', 'The repairs, not only a report', 'Checks that fail the build if a hole reopens']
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
    intro: 'Every prompt made a page that looks fine alone. Together they look like seven different products.',
    figure: 'buttons',
    outcomes: ['One set of components across the app', 'An app that keeps working while we do it', 'A design system your AI tools stick to']
  }
]
