// ─── Types ────────────────────────────────────────────────────────────────────

export interface Feature {
  title: string;
  description: string;
}

export interface Challenge {
  title: string;
  description: string;
}

export interface Solution {
  title: string;
  description: string;
}

export interface FutureImprovement {
  title: string;
  description: string;
}

export interface ProjectData {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  description: string;
  overview: string;
  status: "Completed" | "In Progress" | "Planning" | "Archived";
  completionDate: string;
  role: string;
  platform: string;
  technologies: string[];
  features: Feature[];
  challenges: Challenge[];
  solutions: Solution[];
  futureImprovements: FutureImprovement[];
  screenshots: string[];
  /** Optional: which feature (by index) each screenshot shows. Defaults to the same position. */
  screenshotFeatures?: number[];
  coverImage: string;
  github: string;
  liveDemo: string;
}

// ─── Data ─────────────────────────────────────────────────────────────────────

const waterStation: ProjectData = {
  id: "water-station",

  title: "Water Refilling Station Listing System",

  subtitle: "Mobile inventory and sales management for water refilling businesses",

  category: "Mobile Application",

  description:
    "A full-featured mobile management system built for small to medium water refilling businesses. Replaces error-prone paper-based workflows with a centralized interface for inventory tracking, customer records, sales transactions, delivery scheduling, and PDF report generation.",

  overview:
    "Water refilling businesses in the Philippines typically rely on paper logbooks to track gallons, containers, customers, and deliveries — a process that is slow, error-prone, and impossible to audit reliably. This system was built to digitize that entire workflow. Owners and staff can log sales in seconds, view real-time inventory levels, schedule recurring deliveries, and export professional PDF reports for daily, weekly, or monthly periods. The application was designed for non-technical users: large tap targets, clear status indicators, and an onboarding flow that requires no training beyond a 15-minute walkthrough.",

  status: "In Progress",

  completionDate: "On Going",

  role: "Full-Stack Developer",

  platform: "Android / iOS (Mobile)",

  technologies: [
    "React Native",
    "Expo SDK 54",
    "Expo Router",
    "Expo Vector Icons",
    "NativeWind (Tailwind CSS)",
    "TypeScript",
    "AsyncStorage",
    "Figma",
    "GitHub",
    "Eas Build",
  ],

  features: [
    {
      title: "App Dashboard",
      description:
        "Monitors gallon counts and container stock in real time. Automatically flags low-stock items and triggers configurable alerts so the owner is never caught understocked.",
    },
    {
      title: "Customer Log Sheet",
      description:
        "Stores complete customer profiles including contact details, address, preferred delivery schedule, and full purchase history with balance tracking for credit accounts.",
    },
    {
      title: "Analytics Breakdown",
      description:
        "Visualizes sales and inventory data through detailed analytics, allowing business owners to monitor performance trends, identify best-selling products, and make data-driven decisions.",
    },
    {
      title: "Credit Paid Tracking",
      description:
        "Tracks customer credit balances and payment history, making it easier to monitor outstanding accounts, record repayments, and maintain accurate financial records.",
    },
    {
      title: "PDF Report Generation",
      description:
        "Exports professional daily, weekly, and monthly sales and inventory reports using iText PDF. Reports include transaction breakdowns, totals, and inventory snapshots.",
    },
    {
      title: "Role-Based Access",
      description:
        "Supports two user roles — Owner and Staff — with separate permission sets. Owners access financial summaries and settings; staff handle daily transactions only.",
    },
  ],

  challenges: [
    {
      title: "Designing for Non-Technical Users",
      description:
        "The primary users are business owners and staff with little to no computer experience. Standard desktop UI patterns such as right-click menus and multi-step dialogs were unfamiliar and caused confusion during early testing.",
    },
    {
      title: "Concurrent Inventory Updates",
      description:
        "When multiple staff members log transactions simultaneously, race conditions caused inventory counts to be recorded incorrectly — one sale would overwrite another.",
    },
    {
      title: "PDF Layout Fidelity Across Printers",
      description:
        "iText PDF output rendered correctly on screen but shifted or clipped on the thermal and inkjet printers the client used, making printed reports unusable.",
    },
    {
      title: "Packaging and Deployment",
      description:
        "Delivering a Java desktop app to a non-technical client without requiring them to install the JDK or configure MySQL manually was a significant distribution challenge.",
    },
  ],

  solutions: [
    {
      title: "Simplified, Task-Driven UI",
      description:
        "Redesigned every screen around a single primary action per view. Replaced right-click menus with visible buttons, added confirmation dialogs with plain-language prompts, and conducted two rounds of in-person usability testing with actual staff to validate changes.",
    },
    {
      title: "Database-Level Locking",
      description:
        "Wrapped all inventory-deduction queries inside explicit MySQL transactions with row-level locking (SELECT ... FOR UPDATE). This guaranteed that concurrent updates are serialized at the database layer, eliminating the race condition entirely.",
    },
    {
      title: "Printer-Safe PDF Templates",
      description:
        "Switched from absolute coordinates to table-based iText layouts with fixed column widths and explicit page margins tested against the client's specific printer models. Added a print-preview dialog so staff can verify the layout before sending to the printer.",
    },
    {
      title: "Self-Contained Installer via jpackage",
      description:
        "Used jpackage to bundle the JRE and application into a single Windows installer (.exe). MySQL was pre-configured and included as a service that starts automatically. The entire installation requires one double-click and no technical knowledge.",
    },
  ],

  futureImprovements: [
    {
      title: "Mobile Companion App",
      description:
        "A lightweight Android app for delivery staff to mark deliveries complete and collect signatures in the field, syncing back to the desktop system over a local network.",
    },
    {
      title: "SMS/GCash Payment Notifications",
      description:
        "Automatically send payment confirmations and outstanding balance reminders to customers via SMS or GCash once a payment gateway integration is added.",
    },
    {
      title: "Cloud Backup & Multi-Branch Support",
      description:
        "Optionally sync the local database to a cloud server so owners with multiple station branches can view consolidated reports from a single dashboard.",
    },
    {
      title: "Barcode Scanner Integration",
      description:
        "Support USB barcode scanners for faster container check-in and check-out, reducing the time to log a transaction from 10 seconds to under 3.",
    },
    {
      title: "Automated Low-Stock Reorder",
      description:
        "When inventory drops below a configurable threshold, automatically draft a reorder request and email it to the configured supplier contact.",
    },
  ],

  screenshots: [
    "/ProjectImages/water-station/Dashboard 1.webp",
    "/ProjectImages/water-station/sheet.webp",
    "/ProjectImages/water-station/Dashboard 2.webp",
    "/ProjectImages/water-station/credit 1.webp",
    "/ProjectImages/water-station/settings 1.webp",
    "/ProjectImages/water-station/settings 2.webp",
  ],

  // Dashboard, log sheet, analytics, credit, settings (access) , settings (export)
  screenshotFeatures: [0, 1, 2, 3, 5, 4],

  coverImage: "/ProjectImages/water-station/cover.jpg",

  github: "https://github.com/yourusername/water-refilling-station",

  liveDemo: "",
};

export default waterStation;
