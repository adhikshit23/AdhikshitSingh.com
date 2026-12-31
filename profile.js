// Replace sample prompts with your details. Leave unavailable links and images empty.
// Use local paths like "resume.pdf" or full https:// URLs.
const profile = {
  name: "Adhikshit Singh",
  role: "Software Developer & CSE Undergraduate",
  availability: "Open to software development internships",
  summary:
    "I'm a Computer Science student at Chitkara University who enjoys turning everyday problems into practical software solutions. I build what I need, explore what interests me, and constantly challenge myself to become a better developer.",
  resume: "",
  photo: "adhikshit.png",
  photoPreview: "previews/adhikshit.webp",
  bio: [
    "Most of my ideas start with a problem I run into or a tool I wish I had.",
    "I’m Adhikshit, a Computer Science and Engineering undergraduate at Chitkara University. I learn by building things I can use. I like taking an idea from a rough concept to a working application, then refining how it looks, how fast it runs, and how easy it is to use.",
    "I’m currently learning full-stack development and strengthening my problem-solving skills. I’m also curious about computer hardware, system optimization, and artificial intelligence.",
    "Away from the keyboard, I enjoy chess and strength training. I’m also into gaming.",
  ],
  philosophy: {
    label: "My philosophy is simple",
    thought: "If I need something and it doesn't exist the way I want it to,",
    conclusion: "I build it.",
  },
  interlude: ["Learning by building", "Software developer"],
  goal: "To become a skilled software engineer who builds innovative, scalable solutions to real-world problems while continuously learning and exploring emerging technologies.",
  location: "Rajpura, Patiala",
  education: [
    {
      college: "Chitkara University",
      degree: "Computer Science and Engineering",
      years: "Undergraduate · In progress",
      grade: "9.02 CGPA",
      coursework:
        "Data Structures and Algorithms, Object-Oriented Programming, Database Management Systems, and Cybersecurity",
    },
    { degree: "Class XII", grade: "72.4%" },
    { degree: "Class X", grade: "92.8%" },
  ],
  skills: {
    "Programming languages": ["Java", "C", "Python", "JavaScript"],
    Frontend: ["HTML", "CSS", "React.js", "Bootstrap"],
    Databases: ["SQL", "MySQL"],
    "Tools & platforms": ["Git", "GitHub", "Linux"],
    "Personal strengths": [
      "Problem-solving",
      "Self-directed learning",
      "Curiosity",
    ],
  },
  // Copy a whole object inside the array for each new project.
  projects: [
    {
      title: "ConsoleVault",
      category: "Gaming marketplace",
      headline: "What would a game night cost?",
      intro:
        "Choose how long you’d like to rent a PS5. See the rental fee and how much you’d pay upfront, including the refundable deposit.",
      localNote:
        "This demo uses sample rates from ConsoleVault. It won’t book a console or take payment.",
      rental: { console: "PS5", hourly: 250, minimum: 2, deposit: 1000 },
      problem:
        "Buying a console is expensive if you only want to play for a few hours. Students who already own one may have gear sitting idle and no easy way to offer it to other players.",
      solution:
        "We built a marketplace where students can browse games and hardware, sell used gear, or rent a console by the hour. Owners set a rate, deposit, and pickup options. Players can compare listings and request a rental.",
      note: "This is a student demo. Checkout, delivery, and rental bookings are simulated.",
      tech: ["React", "Redux Toolkit", "Node.js", "MySQL", "Vite"],
      github: "https://github.com/adhikshit23/Console-Vault",
      demo: "https://consolevault.vercel.app/",
      screenshots: [
        {
          src: "consolevault/store.jpg",
          label: "Storefront",
          alt: "ConsoleVault storefront featuring a PlayStation 5 and a shelf of games priced in rupees",
        },
        {
          src: "consolevault/product.jpg",
          label: "Product details",
          alt: "PlayStation 5 specifications, stock status, price, and cart controls",
        },
        {
          src: "consolevault/sell.jpg",
          label: "Selling used gear",
          alt: "Resale form with condition, asking price, photo uploads, and a price guide",
        },
        {
          src: "consolevault/rentals.jpg",
          label: "Console rentals",
          alt: "Console listing form with hourly rate, minimum hours, deposit, and handover options",
        },
      ],
    },
    {
      title: "ForenX",
      category: "Digital evidence",
      headline: "What happens if you change one letter?",
      intro:
        "Edit the sample and compare its SHA-256 digest with the original. Restore the text to verify it again.",
      localNote:
        "This browser demo illustrates the integrity check in the Java application. All text stays on this device.",
      sample:
        "Case 501 · Evidence 2\nServer access log\nSent to the forensic lab for analysis.",
      terminal: true,
      problem:
        "When investigators track evidence by hand, it’s hard to tell who last handled a file or whether it changed after collection.",
      solution:
        "We built a Java console app that links each file to a case and records every custody transfer. ForenX saves a SHA-256 hash at registration and compares it with a fresh hash during verification. If the file has changed, the investigator sees a warning.",
      note: "Academic prototype with role-based access, audit logs, and case reports. MySQL stores the records, and evidence files stay on the local filesystem.",
      tech: ["Java", "JDBC", "MySQL", "SHA-256"],
      github: "https://github.com/adhikshit23/ForenX",
      screenshots: [
        {
          src: "forenx/1-dashboard.png",
          label: "Main menu",
          alt: "ForenX sign-in and menu for cases, evidence, users, audit logs, and investigation summaries",
        },
        {
          src: "forenx/2-register.png",
          label: "Evidence registration",
          alt: "A server access log is registered as evidence 2 with its SHA-256 hash",
        },
        {
          src: "forenx/3-custody.png",
          label: "Chain of custody",
          alt: "Custody history records the transfer from the administrator to the forensic lab for analysis",
        },
        {
          src: "forenx/4-verified.png",
          label: "Original file",
          alt: "The integrity check passes for the original evidence file",
        },
        {
          src: "forenx/5-tampered.png",
          label: "Modified file",
          alt: "ForenX warns that the integrity of the same evidence file is compromised after an edit",
        },
        {
          src: "forenx/6-summary.png",
          label: "Investigation summary",
          alt: "Investigation summary showing three cases, two evidence records, and one flagged item",
        },
      ],
    },
    {
      title: "OmenX",
      category: "In-game hardware controls",
      headline: "How fast should the fans spin?",
      intro: "Adjust the custom fan minimum. In this sample, cooling demand calls for 4,200 RPM on the CPU fan. See which setting takes priority.",
      localNote: "This browser simulation uses sample readings. It can’t read sensors or change fan speeds.",
      control: "cooling",
      problem: "Checking temperatures or switching power modes during a game can mean leaving the game window just when you need to stay focused.",
      solution: "I built a Windows dashboard with two overlays. A click-through view keeps temperatures, usage and fan speeds visible. A shortcut opens quick controls for changing the power mode or adjusting cooling without leaving the game.",
      note: "The current build supports one validated HP OMEN configuration. Both overlay previews use simulated readings.",
      tech: ["C#", ".NET Framework", "WMI", "NVML", "NVAPI"],
      github: "https://github.com/adhikshit23/OmenX",
      screenshots: [
        {
          src: "omenx/quick-controls.png",
          label: "Quick controls",
          alt: "OmenX overlay with Performance mode, custom fan settings and live hardware readings",
        },
        {
          src: "omenx/stats.png",
          label: "Stats overlay",
          alt: "Compact OmenX overlay showing CPU, GPU and memory usage, temperatures and fan speeds",
        },
      ],
    },
    {
      title: "VoltGuard",
      category: "Battery management",
      headline: "What happens at 79%?",
      intro: "Slide the battery level up to 80%, then back to 79%. Now try 78%. The gap between the thresholds keeps charging from switching on and off with every small fluctuation.",
      localNote: "This browser simulation assumes the laptop is plugged in. It doesn’t access your battery.",
      control: "charging",
      problem: "Leaving a laptop plugged in for work or gaming can keep the battery at full charge for hours. Manually unplugging it at 80% means watching the battery level throughout the day.",
      solution: "I built a Windows tray app in C that pauses charging at 80% and resumes it at 78%. It listens for power changes, checks that the pause took effect and lets me turn the limit off from the tray.",
      note: "VoltGuard checks for a supported HP hardware and BIOS configuration at startup. The gallery illustrates its charging logic.",
      tech: ["C", "Windows API", "WMI"],
      github: "https://github.com/adhikshit23/VoltGuard",
      screenshots: [
        {
          src: "voltguard/pause.svg",
          label: "Pause diagram",
          alt: "Charging from 78% through 79% to 80%, where VoltGuard requests a pause",
        },
        {
          src: "voltguard/resume.svg",
          label: "Resume diagram",
          alt: "Charging stays paused at 79% and resumes when the battery reaches 78%",
        },
      ],
    },
  ],
  certificates: [
    {
      title: "Cybersecurity for Everyone",
      issuer: "University of Maryland, College Park",
      date: "July 22, 2026",
      url: "https://www.coursera.org/account/accomplishments/verify/F042Y3O3RCG9",
      image: "certificates/cybersecurity.png",
      thumbnail: "previews/cybersecurity.webp",
    },
    {
      title: "AI and Disaster Management",
      issuer: "DeepLearning.AI",
      date: "November 21, 2025",
      url: "https://www.coursera.org/account/accomplishments/verify/YF24O09NCWPE",
      image: "certificates/ai-disaster-management.png",
      thumbnail: "previews/ai-disaster-management.webp",
    },
    {
      title: "Natural Disaster Risk in Infrastructure Projects",
      issuer: "Inter-American Development Bank (IDB)",
      date: "November 18, 2025",
      url: "https://www.coursera.org/account/accomplishments/verify/OZ6Y25VV2GYI",
      image: "certificates/infrastructure.png",
      thumbnail: "previews/infrastructure.webp",
    },
    {
      title: "Qualitative and Quantitative Analysis of Disaster Risk",
      issuer: "Inter-American Development Bank (IDB)",
      date: "November 18, 2025",
      url: "https://www.coursera.org/account/accomplishments/verify/4C4CTW4UQVYL",
      image: "certificates/risk-analysis.png",
      thumbnail: "previews/risk-analysis.webp",
    },
    {
      title: "Decision Making and Governance of Natural Disaster Risk",
      issuer: "Inter-American Development Bank (IDB)",
      date: "November 18, 2025",
      url: "https://www.coursera.org/account/accomplishments/verify/1JUNFEBNT1HN",
      image: "certificates/governance.png",
      thumbnail: "previews/governance.webp",
    },
  ],
  experience: [
    {
      role: "Independent software development",
      description:
        "I build tools for everyday problems. My hands-on experience includes programming in Java, C, Python, and JavaScript and building web interfaces with HTML, CSS, React.js, and Bootstrap.",
    },
  ],
  achievements: [
    "I published this portfolio on Vercel and connected it to GitHub so that changes to the main branch deploy automatically.",
    "My current CGPA in Computer Science and Engineering at Chitkara University is 9.02.",
  ],
  contact:
    "I’m looking for a software development internship where I can contribute to a team and grow as an engineer. If you have an opportunity in mind, message me on LinkedIn.",
  email: "",
  links: {
    LinkedIn: "https://www.linkedin.com/in/adhikshit-singh-22871237b/",
    GitHub: "https://github.com/adhikshit23",
  },
};
