// Everything Rizz says lives here, so you can edit the copy without touching the component.

export const PET_NAME = "Rizz";

/**
 * Rizz's artwork. To use your own, replace the files in /public/pet/ (or point `src` somewhere else)
 * and update the numbers below. See README-inky.md for how to prepare the frames.
 *  - run:   horizontal strip of equal-size frames, played while he moves (transparent background)
 *  - idle:  one still frame shown while he stands (breathing is added by CSS)
 *  - blink: optional still frame with eyes closed, flashed now and then (delete the line to skip)
 */
export const SPRITES = {
  run: { src: "/pet/inky-run-steady.webp", frames: 36, fps: 32 },
  idle: { src: "/pet/inky-idle-wave.webp" },
  blink: { src: "/pet/inky-blink-wave.webp" } as { src: string } | undefined,
  /** frame width / frame height of ONE frame (204 x 145 px for the current art). */
  aspect: 204 / 145,
  /** Set false if your art faces left; Rizz will be mirrored the other way. */
  facesRight: true,
  /** Size on screen in CSS pixels. */
  width: { desktop: 60, mobile: 44 },
};

/**
 * Where Rizz's top-left corner goes.
 * - With `target`: x/y are a point on that element (0,0 = its top-left, 1,1 = its bottom-right).
 * - Without `target`: x is a point across the content area, y a point down the visible screen.
 * dx/dy then nudge it in pixels (negative = left/up).
 */
// ax/ay pick which point of Rizz lands on that spot at a tour stop (0,0 = his top-left, 1,1 = his bottom-right).
export type Anchor = { target?: string; x: number; y: number; dx?: number; dy?: number; ax?: number; ay?: number };

/** The About spot: bottom-right of the intro paragraph, clear of the photo. Used as the start AND as tour stop 1. */
export const ABOUT_SPOT: Anchor = { target: "#home .intro__bio", x: 1, y: 1, dx: -320, dy: 10 };

/** Where Rizz first appears (he waits here until the visitor clicks him). */
export const START: Anchor = ABOUT_SPOT;
/** Used if the About paragraph isn't on screen (e.g. the page was opened on another route). */
export const FALLBACK_START: Anchor = { x: 0, y: 1, dx: 24, dy: -128 };

/** What he says the first time he is clicked, before asking about the tour. */
export const intro = {
  lines: [
    "Hi! I'm Rizz, welcome to Jaimes' portfolio 👋",
    "Here you'll find his projects, services, tech stack and blog.",
  ],
  ask: "Want me to give you a tour?",
  yes: "Yes, tour me",
  no: "Not now",
  declined: "No problem! Click me anytime. 🫧",
  hint: "Click me! 👋", // small nudge shown once after load; set to "" to turn it off
};

export type TourStep = {
  /** CSS selector of the element the pet walks to. */
  target: string;
  /** Section element to scroll into view first. */
  section: string;
  /** Which side of the target the pet stands on. */
  side: "left" | "right";
  /** Exact position for this stop. Overrides `side` / `stand`. */
  anchor?: Anchor;
  /** Which way Rizz faces while talking at this stop. Default: the way he walked in. */
  face?: "left" | "right";
  /** Open the speech bubble above or below Rizz (default: wherever there is room). */
  bubble?: "above" | "below";
  /** "bottom" parks the pet at the bottom edge of the target; default stands it beside the heading. */
  stand?: "bottom";
  lines: string[];
};

export const tour: TourStep[] = [
  {
    section: "#home",
    target: "#home .intro__bio",
    side: "right",
    anchor: ABOUT_SPOT,
    bubble: "below",
    face: "left", // look back toward the photo while introducing Jaimes
    lines: [
      "This is Jaimes Cortez, an animator & developer from the Philippines.",
      "He builds digital experiences with clarity, motion, and structured visual design.",
      "The tools he uses every day are right below: React, TypeScript, Figma, Node.js and more.",
    ],
  },
  {
    section: "#portfolio",
    target: "#portfolio .carousel",
    side: "left",
    face: "right", // look back toward the carousel while introducing the projects
    anchor: { target: "#portfolio .carousel", x: 0, y: 1, ax: 0, ay: 1 },
    lines: ["Here are his projects. Drag or scroll the carousel, and open a card to see the full case study."],
  },
  {
    section: "#services",
    target: "#services .grid",
    side: "right",
    face : "left", // look back toward the grid while introducing the services
    anchor: { target: "#services .grid", x: 1, y: 1, ax: 1, ay: 0, dx: -320, dy: -8 },
    lines: ["These are the services he offers. Freelance and collaborations are welcome."],
  },
  {
    section: "#stack",
    target: "#stack .sec__head",
    side: "left",
    face: "right", // look back toward the stack while introducing it
    anchor: { target: "#stack .sec__head", x: 0, y: 0, ax: 0, ay: 1, dy: 8 },
    lines: ["The full stack, grouped by what each tool is for. Frontend is where he is strongest."],
  },
  {
    section: "#blog",
    target: "#blog .postList",
    side: "right",
    face: "left", // look back toward the blog while introducing it
    anchor: { target: "#blog .postList", x: 1, y: 1, ax: 1, ay: 0, dx: -320, dy: -4 },
    lines: ["He writes about the things he builds, from a Java debugging game to this very portfolio."],
  },
  {
    section: "#contact",
    target: "#contact",
    side: "left",
    face: "right", // look back toward the contact form while introducing it
    anchor: { target: "#contact", x: 0, y: 1, ax: 0, ay: 1, dy: -8 },
    lines: [
      "And this is the last stop. Have a project in mind? Send Jaimes a message here.",
      "That's the whole tour. Thanks for following me! 🫧",
    ],
  },
];

export const quips = [
  "Boop! 👆",
  "I'm made of ink, but friendly ink.",
  "Psst, the contact form is at the bottom.",
  "I could roam this site all day.",
  "Careful, I might leave a mark. 🖋️",
  "Did you know Jaimes is also an animator? I move on his command.",
];

export const hoverLines = ["Hey you! 👋", "Oh, hello!", "Click me!", "Hi hi! 🫧"];
export const ticklish = ["Hehe, that tickles!", "Okay okay, I'm dizzy! 🌀", "Stop, I'll splash! 💦"];
export const cursorLines = ["Oh, there you are!", "Following you around. 👀", "Got you!"];
