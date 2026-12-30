// Replace sample prompts with your details. Leave unavailable links and images empty.
// Use local paths like "resume.pdf" or full https:// URLs.
const profile = {
  name: "Adhikshit Singh",
  role: "Software Developer & CSE Undergraduate",
  summary:
    "I'm a Computer Science student at Chitkara University who enjoys turning everyday problems into practical software solutions. I build what I need, explore what interests me, and constantly challenge myself to become a better developer.",
  resume: "",
  photo: "adhikshit.png",
  bio: [
    "Most of my ideas start with a problem I run into or a tool I wish I had.",
    "I’m Adhikshit, a Computer Science and Engineering undergraduate at Chitkara University. I learn by building things I can use. I like taking an idea from a rough concept to a working application, then refining how it looks, how fast it runs, and how easy it is to use.",
    "I’m currently learning full-stack development and strengthening my problem-solving skills. I’m also curious about computer hardware, system optimization, and artificial intelligence.",
    "Away from the keyboard, I enjoy chess and strength training. I’m also into gaming.",
    "My philosophy is simple — if I need something and it doesn't exist the way I want it to, I build it.",
  ],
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
  ],
  certificates: [
    {
      title: "Cybersecurity for Everyone",
      issuer: "University of Maryland, College Park",
      date: "July 22, 2026",
      url: "https://www.coursera.org/account/accomplishments/verify/F042Y3O3RCG9",
      image: "certificates/cybersecurity.png",
    },
    {
      title: "AI and Disaster Management",
      issuer: "DeepLearning.AI",
      date: "November 21, 2025",
      url: "https://www.coursera.org/account/accomplishments/verify/YF24O09NCWPE",
      image: "certificates/ai-disaster-management.png",
    },
    {
      title: "Natural Disaster Risk in Infrastructure Projects",
      issuer: "Inter-American Development Bank (IDB)",
      date: "November 18, 2025",
      url: "https://www.coursera.org/account/accomplishments/verify/OZ6Y25VV2GYI",
      image: "certificates/infrastructure.png",
    },
    {
      title: "Qualitative and Quantitative Analysis of Disaster Risk",
      issuer: "Inter-American Development Bank (IDB)",
      date: "November 18, 2025",
      url: "https://www.coursera.org/account/accomplishments/verify/4C4CTW4UQVYL",
      image: "certificates/risk-analysis.png",
    },
    {
      title: "Decision Making and Governance of Natural Disaster Risk",
      issuer: "Inter-American Development Bank (IDB)",
      date: "November 18, 2025",
      url: "https://www.coursera.org/account/accomplishments/verify/1JUNFEBNT1HN",
      image: "certificates/governance.png",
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
