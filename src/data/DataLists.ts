//ProjectList Images
import * as proj1 from '../imgs/project-1';
import * as proj2 from '../imgs/project-2';
import proj3 from '../imgs/sortingVisualizer_Proj.png';
import personalSite from '../imgs/personalSite_Proj.png';
import proj5 from '../imgs/game_Proj.png';
import rocketBlast from '../imgs/rocketBlast.png';
import leapingBall from '../imgs/leapingBall.png';
import proj6 from '../imgs/flood_Proj.png';

//ExperienceList Icons
import exp1 from '../imgs/img1-logo.png';

//SkillList Icons
import logo from '../imgs/img2-logo.png';
import logo2 from '../imgs/reactLogo.png';
import logo3 from '../imgs/camera.png';

export type LeafBlock =
  | { type: 'text'; value: string }
  | { type: 'image'; src: string; alt?: string };

export type ContentBlock =
  | LeafBlock
  | { type: 'subheading'; value: string; children?: LeafBlock[] };

export interface Project {
  id: number;
  title: string;
  description: string;
  content: ContentBlock[];
  pic: string;
  images: string[];
  gitHub: string;
  demo: string;
}

export const ProjectList: Project[] = [
  {
    id: 1,
    title: "Squabble - Leaderboard Tracking App",
    description:"Production-grade platform for visualizing and comparing scores across multiple videos games, deployed on Azure.",
    content:[
      { type: 'text', value: "Starting out as a leaderboard tracking app for my group of friends to compete with each other online. The idea expanded into a production-grade full-stack social media application with multiple variations of challenges/tournaments and scoring systems for a broad range of games." },
      { type: 'image', src: proj1.screenshot4.src, alt: 'App screenshot' },
      { type: 'subheading', value: "Technology Stack", children: [
        { type: 'text', value: "PostgreSQL + Prisma - The relational design provided an ideal way to work with tables of users, challenges, leaderboards and participants. PostgreSQL's native support of JSONB data types also allowed for more custom scoring metrics (e.g 'Boss Defeated: boolean, Potions Brewed: integer') while keeping core relationships normalized and enforced at the database level. Prisma sits on top as the ORM, allowing for complex relational queries that are type-safe without the use of raw SQL."},
        { type: 'text', value: "Redis - To improve the potential for scalability in the future, Redis was used as a 'Hot Data' cache layer for high-traffic read areas like the home feed, notifications and search to reduce the load on the PostgreSQL database on the most frequently hit endpoints. Additionally, Redis also serves as a Pub/Sub layer for real-time scoring and dispute tracking. GraphQL - to act as the API providing the data needed to the front-end. NextJS + React - App router for server-side rendering and route-level auth protection."},
      ]},
      { type: 'image', src: proj1.architecture.src, alt: 'App screenshot' },
      { type: 'subheading', value: "Deployement and Infrastructure", children: [
        { type: 'text', value: "The app is deployed to Azure across 3 separate containers - the NextJS front-end, the GraphQL/Express Server and an Nginx gateway to act as a single point of entry. The gateway handles routing, SSL termination, and proxies requests to the appropriate internal container. Each container is built from its own dockerfile, published to GitHub Container Registry. With the intention being that at most 15 users would concurrently use this app (the group of friends), minimum replicas was also kept to 0 on Azure as a cost-effective measure, meaning the app must 'cold-start' when not in use by anyone for more than a few minutes." },
      ]},
      { type: 'image', src: proj1.screenshot2.src, alt: 'App screenshot' },
      { type: 'subheading', value: "CI/CD Pipeline", children: [
        { type: 'text', value: "GitHub Actions workflow is used to mantain a consistent pipeline that runs four sequential jobs prior to publishing the app:" },
        { type: 'text', value: "Server tests run first — Vitest unit and integration tests run against real PostgreSQL and Redis service containers spun up by the runner, with Prisma migrations applied fresh every run so tests always reflect the current schema. Once the server tests pass, a Playwright end-to-end suite builds both the server and client, starts them locally, and runs a headless Chromium browser against the live stack — test reports are uploaded as artifacts on every run. On manual dispatch, Docker images for all three containers are built and pushed to GitHub Container Registry with layer caching. Each Azure Container App is then updated with the new image via OIDC federated identity — no stored credentials anywhere in the pipeline. PR merges run only the test jobs; production deployments are intentional, manual events." },
      ]},
       { type: 'image', src: proj1.screenshot6.src, alt: 'App screenshot' },
      { type: 'subheading', value: "Authentication & Security", children: [
        { type: 'text', value: "JWT access and refresh token rotation, TOTP-based two-factor authentication with authenticator app support, OAuth via Discord and Twitch, email verification and password reset flows, and a full audit log service tracking all security-relevant events." },
      ]},
    { type: 'image', src: proj1.thumbnail.src, alt: 'Authentication screenshot' },
      { type: 'subheading', value: "Third-Party Integrations", children: [
        { type: 'text', value: "Twitch Helix API and EventSub webhooks pull live stream data and respond to real-time Twitch events. Google AdSense handles ad placement across multiple page locations and Google Analytics tracks engagement and events throughout the platform." },
      ]},
      { type: 'subheading', value: "Platform Features", children: [
        { type: 'text', value: "Tournament bracket generation with automatic round advancement, an XP system with unlockable rewards, and a predictions feature where users can stake claims on match outcomes before they complete to increase engagement. Score self-reporting with optional neutral scorekeeper verification, challenge templates for spinning up common competition formats, and head-to-head stat comparison between any two users." },
        { type: 'text', value: "Additional features include a follow system and social activity feed, push notifications and an in-app notification centre, user blocking and granular profile privacy controls, fuzzy search with Levenshtein distance matching, AI-powered screenshot analysis for score verification and leaderboard creation, automated AI content generation via a scheduled service, and media uploads to object storage." },
      ]},
      { type: 'image', src: proj1.screenshot3.src, alt: 'Platform features screenshot1' },
      { type: 'image', src: proj1.screenshot5.src, alt: 'Platform features screenshot2' },
    ],
    pic: proj1.screenshot4.src,
    images: [proj1.thumbnail.src],
    gitHub:"https://github.com/rohan-dhir/gaming-score-tracker",
    demo:"https://squabble-gateway-prod.proudbay-dfd5c1da.canadaeast.azurecontainerapps.io"
  },

  {
    id: 2,
    title: "Hobbyist - A Collaborative Office Game ",
    description: "Wordle-style game with real-time multiplayer and AI-generated hints.",
    content: [
      { type: 'text', value: "Hobbyist is a collaborative office game that I have actually battle-tested with a group of 20 colleagues on a call. Players submit their own secret words (ideally something relating to them), others have to guess the word using an AI-generated hint, then after each round vote on who they think submitted the word based on how well everyone knows each other. A surprising word can reveal a coworker's hidden interest; an obvious one can give away the person who picked it." },
      { type: 'image', src: proj2.thumbnail.src, alt: 'Hobbyist screenshot' },
      { type: 'subheading', value: "How to Play", children: [
        { type: 'text', value: "A host creates a room and shares the link. Each player joins and privately submits up to three secret words — stored server-side and never exposed to the browser. Once everyone has submitted, the host starts the game." },
        { type: 'text', value: "Each round draws one word from the pool. Every player except the submitter receives an AI-generated hint — deliberately vague, hinting at mood, scene, or loose association rather than a definition — and has seven attempts to guess the word, evaluated letter-by-letter in the style of Wordle. A per-guess timer keeps rounds moving." },
        { type: 'text', value: "Once all players have guessed or exhausted their attempts, the answer is revealed. Players then vote on who they think submitted the word — someone who submits 'hobbyist' is probably telling you something about themselves. Correct guesses and correct votes both award points, rewarding vocabulary and social awareness equally. The host advances rounds until every word has been played, ending on a final leaderboard." },
      ]},
        { type: 'image', src: proj2.screenshot1.src, alt: 'Hobbyist gameplay screenshot' },
      { type: 'subheading', value: "Technology Stack", children: [
        { type: 'text', value: "Next.js + TypeScript — App Router keeps the client and server in a single codebase. All game actions (joining, guessing, voting, advancing phases) are handled through serverless API routes rather than direct database writes, meaning the server acts as the only trusted authority over game state. TypeScript is used throughout both client and server to catch mismatches between Firestore data shapes and the UI early." },
        { type: 'text', value: "Firebase Firestore + Anonymous Auth — Firestore's onSnapshot listener drives the entire UI from a single document per room, so every player's screen updates in real-time without any polling. Anonymous Auth was chosen specifically for zero-friction access — players join instantly without an account, and their identity persists across page reloads for reconnection." },
      ]},
      { type: 'subheading', value: "AI Integration", children: [
        { type: 'text', value: "Using Anthropic's Claude API generates a subtle contextual hint for each secret word using a generate-then-validate pipeline: one API call produces the hint, a second independently evaluates whether it is too obvious, and if so a more abstract hint is requested. This quality gate runs up to three attempts before falling back to a generic message." },
        { type: 'text', value: "Hints are pre-generated in batches two rounds ahead of the current round using Vercel's waitUntil for non-blocking background execution, meaning players never wait on AI during live gameplay." },
      ]},

      { type: 'image', src: proj2.screenshot2.src, alt: 'Hobbyist gameplay screenshot' },
      { type: 'subheading', value: "Security Architecture", children: [
        { type: 'text', value: "The game state is split across two Firestore collections: rooms (client-readable) and rooms_private (server-only), with security rules that deny all client access to the private collection. This ensures secret word pools and answers are never exposed to the browser regardless of how the client is queried." },
        { type: 'text', value: "All API routes use the Firebase Admin SDK rather than the client SDK, bypassing security rules intentionally on the server side. Every route also verifies the caller's Firebase ID token before processing, preventing any player from spoofing another player's uid in the request body." },
      ]},
     
           { type: 'image', src: proj2.screenshot3.src, alt: 'AI hint generation screenshot' },
      { type: 'subheading', value: "Deployment", children: [
        { type: 'text', value: "Vercel was chosen for its native Next.js support and serverless function model. waitUntil from @vercel/functions keeps functions alive after a response is sent, this allowed for background hint pre-generation without a separate worker or cron job." },
      ]},
    ],
    pic: proj2.thumbnail.src,
    images: [proj2.thumbnail.src],
    gitHub: "https://github.com/rohan-dhir/hobbyist-game",
    demo: "https://hobbyist-game.vercel.app/"
  },

  {
    id: 3,
    title: "Sorting Visualizer",
    description: "An interactive visualizer for comparing sorting algorithms.",
    content: [
      { type: 'text', value: "An interactive visualizer for comparing sorting algorithms and their time complexities." },
      { type: 'subheading', value: "Algorithms Implemented", children: [
        { type: 'text', value: "Five algorithms implemented in TypeScript, grouped by time complexity: Merge Sort (O(n log n), recursive divide-and-conquer) and Quick Sort (O(n log n) average / O(n²) worst, with randomized pivot selection) along with Bubble Sort (O(n²), with early-exit optimization via a swapped flag), Insertion Sort (O(n²)), and Selection Sort (O(n²))." },
      ]},
      { type: 'subheading', value: "Animation-as-Data Architecture", children: [
        { type: 'text', value: "Each algorithm runs to completion synchronously on a copy of the array, but instead of mutating the DOM it pushes a sequence of animation tuples — ['comparison1', i, j], ['swap', index, newHeight], ['overwrite', index, value]. The Visualizer component then replays this script with staggered setTimeout calls, fully decoupling algorithm logic from rendering. Adding a new algorithm requires zero UI changes." },
        { type: 'text', value: "Rather than re-rendering React state hundreds of times per second, the visualizer queries arr-bar elements and mutates style.height and style.backgroundColor directly. A deliberate trade-off that keeps animation at ~60fps with 310 bars on screen." },
      ]},
      { type: 'subheading', value: "Tech Stack & Controls", children: [
        { type: 'text', value: "React 17 with functional components and hooks (useState, useEffect), TypeScript 4.4 with strict typing across components, props, and algorithm modules, and React-Bootstrap for the Navbar/Dropdown/Button UI shell. Custom hooks (useArray, useSelection) encapsulate array generation and algorithm selection." },
        { type: 'text', value: "User controls include a live array-size slider (10–310) that auto-scales bar width, an animation-speed slider, an algorithm dropdown, and a Generate New Array button — letting you compare the same algorithm at different scales or different algorithms on identical input." },
      ]},
    ],
    pic: proj3.src,
    images: [proj3.src],
    gitHub: "https://github.com/rohan-dhir/Sorting-Visualizer",
    demo: "https://sorting-visualizer-rohan.netlify.app"
  },

  {
    id: 4,
    title: "Personal Website",
    description: "This website! A NextJS portfolio with a dual-axis scroll layout, WebGL particle background, and an OCI-backed (Oracle Cloud) contact API.",
    content: [
      { type: 'text', value: "This site. Uses a custom dual-axis scroll system, a WebGL particle background, a project overlay section, and a serverless contact API utilizing Oracle Cloud SMTP relay. The entire codebase is written inTypeScript." },
      { type: 'subheading', value: "Technology Stack", children: [
        { type: 'text', value: "NextJS 16 + React 19 + TypeScript — App Router provides the foundation. A catch-all [[...slug]] page pattern shells the entire SPA, with React Router DOM handling client-side routing inside it. React 19's concurrent features are available throughout. TypeScript is enforced across every component, hook, and data model." },
        { type: 'text', value: "OGL (WebGL micro-library) for the particle background. React Bootstrap for the NavBar shell, Nodemailer for email delivery, react-ga4 for Google Analytics 4 event tracking, and react-icons for iconography throughout." },
      ]},
      { type: 'subheading', value: "Responsive Layout System", children: [
        { type: 'text', value: "The site has two distinct scroll axes — horizontal snapping in landscape and standard vertical scroll in portrait — a custom useIsPortrait() hook reads the orientation: portrait media query. The entire layout, NavBar orientation, and overlay entry direction all change dynamically." },
        { type: 'text', value: "Section navigation uses a custom scroll accumulator rather than native scroll-snap: wheel delta is accumulated against a threshold before triggering a section change, preventing accidental skips on trackpads. Scrolling is animated via a hand-rolled ease-in-out cubic function over requestAnimationFrame. Arrow key navigation is also supported." },
      ]},
      { type: 'subheading', value: "WebGL Particle Background", children: [
        { type: 'text', value: "The home section background is 800 particles rendered via a custom OGL WebGL context with GLSL vertex and fragment shaders. Each particle carries a random attribute that seeds a unique phase offset, so no two particles animate identically." },
        { type: 'text', value: "The component is React Strict Mode safe — on double-mount it re-attaches the existing WebGL canvas and restarts the animation loop rather than re-initializing GPU resources. On unmount, geometry and program objects are explicitly removed to prevent GPU memory leaks across navigations." },
      ]},
      { type: 'subheading', value: "Project Overlay & UX", children: [
        { type: 'text', value: "Clicking a project opens a slide-in overlay (landscape: from the right; portrait: bottom sheet) that renders outside the scroll container so fixed positioning works correctly. It implements a full accessibility stack: focus trap cycling through interactive elements, Escape key to dismiss, focus restoration to the trigger element on close, and proper ARIA roles (role='dialog', aria-modal, aria-labelledby)." },
        { type: 'text', value: "In portrait mode a swipe-down gesture dismisses the sheet: touch events track deltaY against the content scroll position and apply a live translateY transform, then dismiss or snap back based on a 100px threshold. A custom wheel event interceptor routes all scroll wheel input to the overlay's content container while the overlay is open, preventing the page behind from scrolling." },
      ]},
      { type: 'subheading', value: "Contact API & Email Delivery", children: [
        { type: 'text', value: "The contact form submits to a Next.js API Route (/api/contact) that uses Nodemailer to relay mail through Oracle Cloud's SMTP service. On success it sends two emails: a notification to the site owner with the visitor's message, and a confirmation copy to the visitor. Input validation runs server-side before any transport is created." },
      ]},
    ],
    pic: personalSite.src,
    images: [personalSite.src],
    gitHub: "https://github.com/rohan-dhir/personal-website",
    demo: ""
  },

  {
    id: 5,
    title: "iOS & Android Games",
    description: "Multiple mobile games developed and published over the years.",
    content: [
      { type: 'text', value: "A series of indie game projects built and published during studies as side projects starting in 2014." },
      { type: 'subheading', value: "Drop of Faith (2014)", children: [
        { type: 'text', value: "Inspired by Flappy Bird, Drop of Faith was a twist on the endless runner concept where the iPhone's gyroscope replaced tap input to move the player on screen and dodge obstacles. Built with  Objective-C and published to the iOS App Store, the game eventually accumulated over 10K+ downloads worldwide." },
      ]},
      { type: 'subheading', value: "Rocket Blast! (2015)", children: [
        { type: 'text', value: "Rocket Blast! was a quick refactoring utilizing the same player-control concept but adapted into a new game with new assets and speed control with the gyroscope." },
      ]},
      { type: 'image', src: rocketBlast.src, alt: 'Rocket Blast! screenshot' },
      { type: 'subheading', value: "Leaping Ball (2017)", children: [
        { type: 'text', value: "After many tutorials on Unity, Leaping Ball was my first 3D game requiring players to tap on the screen to bounce along a wall whilst dodging obstacles in between. Although the concept was simple, it was a learning experience on 3D game development with C# and working Unity's physics which eventually led into the next project. This game shipped on both iOS and Android." },
      ]},
      { type: 'image', src: leapingBall.src, alt: 'Leaping Ball screenshot' },
      { type: 'subheading', value: "Hostile Moon (2017)", children: [
        { type: 'text', value: " The most ambitious project. Following my growing confidence with Unity, this game was a third-person shooter set on a spherical 'celestial' body where gravity wraps around the planet's surface rather than acting as a flat plane. Players could run around the moon and shoot aliens that spawned. A custom level-generation script allowed rapid creation of new levels from Unity's UI directly. Multiple game-modes were introduced from the pre-generated levels to an endless mode where players attempt to get the highest score. A variety of different weapon systems were added to provide diverse gameplay styles. The gravity system was a custom per-frame gravity vector pointing toward the planet's center. 3D models were built using Autodesk Maya, and the game was published to both iOS and Android." },
      ]},
      { type: 'image', src: proj5.src, alt: 'Mobile games collage' },
    ],
    pic: proj5.src,
    images: [proj5.src, rocketBlast.src, leapingBall.src],
    gitHub: "",
    demo: "https://www.youtube.com/watch?v=cucYpb_MY9M"
  },

  {
    id: 6,
    title: "Flood-React",
    description: "A browser-based puzzle based on Flood It! Built on a custom graph data structure with iterative DFS flood-fill.",
    content: [
      { type: 'text', value: "A browser-based clone of the classic puzzle game Flood-It! The player starts in the top-left of a 12×12 grid of randomly colored tiles and picks colors from a palette to flood the connected region outward, trying to fill the entire board in as few moves as possible. A move counter tracks attempts and a New Game button regenerates the board." },
      { type: 'subheading', value: "Architecture", children: [
        { type: 'text', value: "Clean separation of game logic and view: graph.js is framework-agnostic and contains all the puzzle mechanics — Node, Edge, and Graph classes plus the flood-fill — while React only handles rendering and event wiring. App.js holds the root state (graph, move count, restart), components/grid.js renders directly from graph.nodes, and the remaining components (cell, colourSelectors, selector) are purely presentational." },
      ]},
      { type: 'subheading', value: "Algorithm & Data Structures", children: [
        { type: 'text', value: "Each cell becomes a node in a custom graph, with adjacencies represented as weighted edges (weight 0 for same color, 1 for different). Flooding is implemented as an iterative DFS — a stack (processing.pop()) and a seenIds visited set traverse connected same-color components without recursion, sidestepping stack-overflow concerns at larger board sizes." },
        { type: 'text', value: "After each move, only edges that just became internal to the flooded region are recomputed rather than rebuilding the entire graph — lazy re-weighting that keeps the per-move cost proportional to what actually changed. Random board generation uses reservoir-style selection in randomIndexFromCollection for unbiased color distribution." },
      ]},
      { type: 'subheading', value: "Tech Stack", children: [
        { type: 'text', value: "React 16.2 with class components, setState, and constructor binding. React-Bootstrap 0.32 / Bootstrap 4 for layout primitives, Create React App (react-scripts 1.1.1) for the build pipeline, and vanilla CSS with flexbox and viewport units for a responsive board. ES6 throughout — classes, arrow functions, modules." },
      ]},
    ],
    pic: proj6.src,
    images: [proj6.src],
    gitHub: "https://github.com/rohan-dhir/Flood-React",
    demo: "https://flood-react-rohan.netlify.app/"
  },
];

export interface Experience {
  id: number;
  title: string;
  description: string;
  icon: string;
}

export const ExperienceList: Experience[] = [
  {
    id: 1,
    title:"Business Systems Analyst - Scotiabank",
    description: "March 2022 - Present",
    icon:exp1.src
  },
];

export interface Skill {
  id: number;
  title: string;
  description: string;
  icon: string;
}

export const SkillList: Skill[] = [
  {
    id: 1,
    title:"Bachelor of Science (Honours) - Computer Science ",
    description: "Studied Computer Science at Ryerson University in Toronto. Graduated in April 2021. Relevant Courses: Data Structures, Algorithms, and Operating Systems. Minor in Economics.",
    icon:logo.src
  },
   {
    id: 2,
    title:"Hobbyist Photographer",
    description: "Aside from coding, I am a hobbyist photographer and enjoy capturing portraits and landscapes during my travels.",
    icon:logo3.src
  },
];

export interface SliderItem {
  id: number;
  title: string;
  downloads: string;
  description: string;
  video: string;
  image: string;
  link: string;
}
