# ALCHEConnect

**An interactive student services and campus-life portal**

ALCHEConnect is a responsive, browser-based prototype that helps students discover campus opportunities, view activity details, express interest, and maintain a personal shortlist. It is a coursework project built with semantic HTML, CSS, and vanilla JavaScript; it does not connect to a university system or a back-end service.

> **Prototype and privacy notice:** Activity schedules and some listings are demonstration content, not confirmed ALCHE offerings. Forms provide a local browser confirmation only. Do not enter real student names, IDs, email addresses, or other sensitive information.

## Contents

- [Project overview](#project-overview)
- [Features](#features)
- [Technology](#technology)
- [Run locally](#run-locally)
- [Project structure](#project-structure)
- [Data and privacy](#data-and-privacy)
- [Accessibility and responsive design](#accessibility-and-responsive-design)
- [Manual verification checklist](#manual-verification-checklist)
- [Team](#team)
- [Design rationale](#design-rationale)
- [Sources and acknowledgements](#sources-and-acknowledgements)
- [AI-use acknowledgement](#ai-use-acknowledgement)
- [Deployment](#deployment)

## Project overview

ALCHEConnect brings a set of student-facing discovery and activity-management journeys together in one small multi-page site. The experience is organized around a simple path: discover an opportunity, inspect its details, register interest, and find saved activities later.

The project is a **front-end prototype**, not a production service. Pages work in a modern browser without a build step, framework, or database. The activity catalog is maintained in JavaScript, and selected state is stored in the visitor's browser.

## Features

| Page | What it provides |
| --- | --- |
| **Home** (`index.html`) | Portal introduction, featured opportunities, keyword search, and category filters. |
| **Explore** (`explore.html`) | JavaScript-rendered activity catalog with keyword search, category filters, sorting, and shortlist controls. |
| **Activity Details** (`details.html`) | Activity information selected through a URL parameter, with actions to register interest or add the item to My Activities. |
| **Register Interest** (`register.html`) | Activity selection and a validated interest form. Submission displays a confirmation in the browser and saves demo data locally. |
| **My Activities** (`my-activities.html`) | Saved opportunities with search, category filters, sorting, removal, and a saved-item count. |
| **About & Contact** (`about.html`) | Project and team information, source notes, and a contact form that validates and confirms locally. |

The Explore catalog is defined in `JS/data.js`. Listings marked as samples are fictional. Other entries may still include demonstration dates, locations, costs, or eligibility details; check the listing and its linked source before treating any information as current.

## Technology

- HTML5 for page structure and semantic landmarks
- CSS3 for responsive layouts, visual design, and interaction states
- Vanilla JavaScript for rendering, filtering, validation, and browser storage
- Browser `localStorage` for the prototype shortlist and registration records

There is no package manager, compilation step, framework, or server-side API required.

## Run locally

Serve the repository root with a local static web server. This avoids common path and browser-storage limitations associated with opening pages directly using a `file://` URL.

### Python

From the project directory, run:

```bash
python3 -m http.server 8000
```

On Windows, if `python3` is not available, use:

```powershell
python -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000) in a browser. Press `Ctrl+C` in the terminal to stop the server.

Alternatively, open the repository in Visual Studio Code and use the Live Server extension if it is already installed. No dependency installation is needed.

## Project structure

```text
.
├── index.html                 # Home
├── explore.html               # Browse and filter opportunities
├── details.html               # Selected opportunity details
├── register.html              # Register-interest form
├── my-activities.html         # Personal shortlist
├── about.html                 # Team, sources, and contact form
├── CSS/                       # Page and shared stylesheets
├── JS/
│   ├── data.js                # Activity catalog
│   ├── explore.js             # Explore rendering and interactions
│   ├── details.js             # Activity details and shortlist action
│   ├── register.js            # Registration form and validation
│   ├── shortlist.js           # Shared shortlist storage helpers
│   ├── my-activities.js       # Saved activity list
│   ├── home.js                # Home page interactions
│   └── about.js               # Contact form validation
├── assets/                    # Local images and other static assets
└── individual-contribution-statements/ # Add individual statements before submission
```

## Data and privacy

- **No shared account or server:** browser storage is specific to the browser profile and site origin. Shortlists and form records do not automatically appear on a teammate's device or another browser.
- **Registration is local only:** submitting the interest form does not contact an organizer. The demo stores submitted form information in `localStorage` on that browser.
- **Contact is local only:** the About page contact form does not send email or upload its contents.
- **Use fictional test data:** do not enter genuine personal or institutional information. This prototype is not designed or approved for collecting real student data.
- **Clear demo data:** use the browser's site-data controls for the local site to remove its `localStorage` data. This also removes the saved shortlist and local registration records.

## Accessibility and responsive design

The pages use semantic headings and landmarks, labelled form controls, descriptive image text where applicable, keyboard-operable controls, visible focus styles, and live status or validation feedback. Layouts use responsive CSS so content can adapt to desktop and mobile viewports. Mobile navigation controls expose their expanded state to assistive technology.

These are implementation goals, not a claim of formal WCAG conformance. Verify the complete site with keyboard-only navigation, a screen reader, and representative viewport sizes before release.

## Manual verification checklist

No automated test runner is configured. Use the checklist below when reviewing a change; record the browser, viewport, date, and actual result in the project evidence.

| Area | Manual check | Expected result |
| --- | --- | --- |
| Navigation | Open each page from the primary and footer navigation. | Each link opens the intended page and the current page is identifiable. |
| Explore search | Search for an activity using different letter casing. | Matching activities remain visible and the result count updates. |
| Explore search edge case | Search using regex metacharacters or an invalid regex pattern. | The search does not break the page; invalid patterns receive user-facing feedback and are treated as literal text. |
| Explore filters and sort | Combine category filters with search, then change the sort order. | Visible results meet the selected filters and sort order. |
| Activity details | Open a card and inspect its details; try an unknown or missing activity ID. | A valid activity is displayed; invalid selections receive a useful fallback message. |
| Registration validation | Submit with required fields empty, then try invalid and valid test values. | Invalid values receive clear feedback; valid demo data produces an on-page confirmation only. |
| Shortlist | Add an opportunity, view My Activities, remove it, and reload the page. | The count and saved list update; saved items persist in the same browser and site origin. |
| Contact form | Submit an empty form and then a valid fictional test entry. | Errors are identified accessibly; valid input receives a local confirmation and is not emailed. |
| Responsive and keyboard use | Check narrow and wide layouts; navigate using only the keyboard. | Content remains usable without horizontal overflow, and interactive controls have visible focus. |

## Team

The About page identifies the following project roles:

| Team member | Project role |
| --- | --- |
| Ange Emmanuelle | Team lead; Home, About/Contact, and shared layout |
| Pelumi | UI/UX direction and Explore page |
| Frank Imbuki | Repository steward and Activity Details page |
| Sostene | Register Interest flow |
| Serieux Elias | My Activities dashboard |



## Design rationale

ALCHEConnect is organized around the way a student is likely to approach campus opportunities: first understand what is available, then inspect an item, express interest, and return to it later. The Home page introduces that journey and provides a quick route into the catalog. Explore is the primary discovery surface, while a dedicated Details page gives each activity a stable, shareable URL. Registration and the personal shortlist are separate tasks so that expressing interest does not become confused with simply saving an item. The About page makes the project team and prototype limitations visible.

The interface uses a consistent blue and warm-gold visual language, clear typographic hierarchy, and reusable card and navigation patterns. Blue identifies primary actions and active states; gold is used as a restrained accent. Responsive CSS adapts grids and navigation to narrower screens instead of relying on a desktop-only layout. Semantic landmarks, labelled inputs, visible focus treatment, and live status messages are included to support keyboard and assistive-technology use.

Search, filters, and sorting help students narrow a catalog without hiding the available choices behind a complex workflow. The activity data is kept separate from page rendering so the same records can be presented consistently in multiple journeys. Sample labels and local-only confirmation messages set appropriate expectations: this interface demonstrates how a portal could work, but it does not imply that a real organizer has received an application or contact message.

The implementation deliberately uses plain HTML, CSS, and JavaScript. This keeps the project easy to run and inspect, makes the relationship between the activity data and rendered cards explicit, and fits the assessment's browser-only scope. A shared activity catalog avoids maintaining separate copies of the same opportunities across Explore, Details, and registration. A small shortlist helper centralizes browser storage access. Since there is no back end, forms only validate and confirm locally, while the shortlist and registration records remain isolated to the current browser and site origin. Listings and schedules are clearly treated as prototype content; the site must not be presented as a live campus service or used to collect real student information.

## Sources and acknowledgements

- ALCHE's public website is used as a reference for some opportunity information and image links: [alcheducation.com](https://alcheducation.com/), including the [events](https://alcheducation.com/events/) and [ALCHE Advantage](https://alcheducation.com/the-alche-advantage/) pages.
- The activity catalog and fictional demonstration details are maintained in `JS/data.js`; sample listings are identified in the interface.
- Local campus and feature images in `assets/images/` were selected and supplied for this course project. They are used for visual presentation and are not claimed as original artwork by the project team.
- Team portrait photographs in `assets/images/home/` are supplied by and used with the consent of the five team members. Names and role assignments are shown on the About & Contact page.
- The ALCHE favicon set and `assets/icons/SITE-MAP.svg` are project branding assets created for the ALCHEConnect interface.
- External activity imagery is loaded from publicly accessible pages on [alcheducation.com](https://alcheducation.com/) where referenced in `JS/data.js`. Before public or production use, confirm final usage permission and replace external images with locally licensed copies if required.
- Icons used by the interface are simple interface graphics or SVG/CSS effects created for this project. No third-party icon-library assets are currently declared in the repository.
- Because ALCHEConnect is a coursework prototype, local assets and external references should be rechecked before any commercial or production deployment.
- Additional project and attribution notes are available on the About & Contact page.

## AI-use acknowledgement

AI tools were used as a development and learning aid to review code, suggest implementations, identify issues, and improve documentation. The project team reviewed and selected the changes included in the repository. AI assistance was not used to replace team implementation or authorship; all project decisions and final submissions remain attributable to the team.

## Deployment

The site consists of static files and can be hosted on GitHub Pages or another static web host. No deployment URL is recorded here; add the verified public URL after publishing. Configure the host to serve the repository root so the relative page, stylesheet, script, and asset paths resolve correctly.
