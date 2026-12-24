/**
 * SkillHub documentation content.
 *
 * Every page is plain data: a title, a description and a list of blocks.
 * To add a page, add an object to a category below. The layout, sidebar,
 * search, table of contents and previous/next cards update by themselves.
 *
 * Block types:
 *   { type: "h2" | "h3", text }
 *   { type: "p", text }
 *   { type: "list", items: [text], ordered?: boolean }
 *   { type: "steps", items: [{ title, text }] }
 *   { type: "callout", tone: "tip" | "warning" | "note", title?, text }
 *   { type: "screenshot", src, alt, caption, description, annotations? }
 *   { type: "table", headers: [text], rows: [[text]] }
 *   { type: "links", items: [{ label, to, text }] }
 *
 * Inline text supports **bold** and `code`.
 */

export const docCategories = [
  {
    id: "start",
    title: "Getting started",
    description: "What SkillHub is and how to finish your first course.",
    items: [
      {
        slug: "overview",
        title: "Introduction & overview",
        description:
          "What SkillHub does, who it is for, and what you can do with it.",
        keywords:
          "intro about welcome start learn teach courses tools community events study rooms",
        blocks: [
          {
            type: "p",
            text: "SkillHub is a learning workspace for technical skills. You take structured courses, practise with browser tools, join study rooms and workshops, and keep your progress in one account. Anyone signed in can also create a course and share it with other learners.",
          },
          {
            type: "screenshot",
            src: "/docs/landing-page.png",
            alt: "SkillHub landing page with the hero headline and course cards",
            caption: "The public landing page. It links to the catalog, tools and workshops.",
            description:
              "Open the home page at 1440px wide and capture the hero section with the floating course, tool and workshop cards.",
          },
          { type: "h2", text: "What you can do" },
          {
            type: "list",
            items: [
              "**Learn with courses.** Browse the catalog, enrol in a course, work through lessons in order, take quizzes and mark lessons complete.",
              "**Track progress.** The dashboard and My learning show your active courses, completed lessons and weekly goal.",
              "**Create courses.** The Creator studio lets you build sections, lessons, quizzes and visual diagrams, then publish when the checklist passes.",
              "**Practise with tools.** Seven developer tools run fully in your browser: JSON, JWT, Base64, URL, UUID, regex and Markdown.",
              "**Study together.** Join live study rooms with a shared note, RSVP to events, and discuss topics in communities.",
              "**Find things fast.** Search courses and resources, follow skill paths and external roadmaps, and share useful links in the resource library.",
            ],
          },
          { type: "h2", text: "Who it is for" },
          {
            type: "table",
            headers: ["You are a…", "Use SkillHub to…"],
            rows: [
              ["Learner", "Enrol in courses, complete lessons, take quizzes, keep notes, join study rooms and communities."],
              ["Creator", "Build a course in the studio, add lessons and quizzes, and publish it to the catalog."],
              ["Visitor", "Read the landing page, browse public pages, then create an account to start learning."],
              ["Administrator", "Manage users, categories, reports and platform content from the admin screens."],
            ],
          },
          {
            type: "callout",
            tone: "note",
            title: "No payments",
            text: "SkillHub has no checkout or paid plans. Every course, tool and community is open to signed-in learners.",
          },
          { type: "h2", text: "How this guide is organised" },
          {
            type: "p",
            text: "Use the sidebar on the left to move between topics, or type in the search box to filter pages. Each page has a table of contents on the right. At the bottom of every page you will find links to the previous and next topic.",
          },
          {
            type: "links",
            items: [
              {
                label: "Quickstart guide",
                to: "/docs/quickstart",
                text: "Create an account and finish your first lesson in under five minutes.",
              },
              {
                label: "Interface tour",
                to: "/docs/interface-tour",
                text: "See what every sidebar item, header control and dashboard panel does.",
              },
            ],
          },
        ],
      },
      {
        slug: "quickstart",
        title: "Quickstart guide",
        description:
          "Create an account, find a course and complete your first lesson in under five minutes.",
        keywords:
          "quick start register sign up verify email enrol first lesson dashboard",
        blocks: [
          {
            type: "p",
            text: "Follow these five steps to go from a new visitor to a learner with one finished lesson. You need an email address and a browser.",
          },
          {
            type: "steps",
            items: [
              {
                title: "Create your account",
                text: "Open the home page and click **Create account**. Enter your full name, email address and a password, then submit the form.",
              },
              {
                title: "Verify your email",
                text: "SkillHub sends a one-time code to your email. Enter the code on the verify page. If the code expires, request a new one.",
              },
              {
                title: "Sign in and open the dashboard",
                text: "After verification you land in your workspace. The dashboard shows your stats, your next lesson and a **Resume** or **Browse courses** button.",
              },
              {
                title: "Find a course and enrol",
                text: "Click **Courses** in the sidebar. Filter by level or category, open a course, then click **Enrol**. The course now appears in **My learning**.",
              },
              {
                title: "Complete your first lesson",
                text: "Open the course from **My learning**. Read the lesson, then click **Mark lesson complete**. Your progress updates at once, and the next lesson opens if you kept the autoplay setting on.",
              },
            ],
          },
          {
            type: "screenshot",
            src: "/docs/register-account.png",
            alt: "Create account form with full name, email and password fields",
            caption: "The create account form. Verification happens right after you submit it.",
            description:
              "Capture the create account page with the three fields filled in with sample data.",
          },
          {
            type: "callout",
            tone: "tip",
            title: "Use the search shortcut",
            text: "Press `Ctrl+K` (or `Cmd+K` on a Mac) anywhere on the site to open quick search. It finds pages and tools without leaving the current screen.",
          },
          {
            type: "callout",
            tone: "warning",
            title: "One active device at a time",
            text: "Your account stays signed in on one device. If you sign in on a second device, the first session is blocked. Use **Settings → Account → Log out other device** to free the account yourself.",
          },
          { type: "h2", text: "What to do next" },
          {
            type: "list",
            items: [
              "Set a weekly study goal in **Settings → Learning** so the dashboard can track it.",
              "Open **Tools** and try one utility that matches what you are learning.",
              "Visit **Skill paths** to see which courses build on each other.",
              "If you want to teach, open **Creator studio** and start a draft course.",
            ],
          },
        ],
      },
      {
        slug: "interface-tour",
        title: "Workspace & interface tour",
        description:
          "A guide to every main page, sidebar group, header control and settings panel.",
        keywords:
          "sidebar header dashboard navigation workspace tour pages menu settings",
        blocks: [
          {
            type: "p",
            text: "After you sign in, SkillHub shows a workspace with a left sidebar, a top header and a main content area. The public site (home page, docs) uses a different header with links to the catalog, tools and sign in.",
          },
          { type: "h2", text: "The left sidebar" },
          {
            type: "p",
            text: "The sidebar is grouped into three sections. On desktop you can collapse it to icons only with the arrow button on its edge, or from **Settings → Appearance → Icon-only sidebar**. On small screens it opens as a slide-out drawer from the menu button.",
          },
          {
            type: "screenshot",
            src: "/docs/workspace-sidebar.png",
            alt: "Workspace sidebar showing Workspace, Discover and Account groups",
            caption: "The sidebar groups every workspace page into three clear sections.",
            description:
              "Capture the open sidebar on a signed-in page, with the Dashboard row highlighted.",
            annotations: [
              { label: "Workspace: Dashboard, My learning, Courses, Search, Creator studio", x: 50, y: 22 },
              { label: "Discover: Resources, Communities, Study rooms, Skill paths, Events, Tools", x: 50, y: 52 },
              { label: "Account: Profile and Settings", x: 50, y: 78 },
            ],
          },
          {
            type: "table",
            headers: ["Sidebar item", "What it contains", "When to use it"],
            rows: [
              ["Dashboard", "Stats, continue learning, upcoming events and recommended courses.", "Jump back into an active course."],
              ["My learning", "Every course you joined, with progress, next lesson and filters for in progress and completed.", "Review your courses and pick up where you stopped."],
              ["Courses", "The published catalog with search, level, category and sort filters.", "Find a new course to enrol in."],
              ["Search", "Search across courses and resources, with voice search and recent searches.", "Look for a specific topic or link."],
              ["Creator studio", "Your courses, drafts, stats and the button to create a new course.", "Build, edit and publish courses."],
              ["Resources", "The shared link library and the form to add a resource.", "Share an article, video or repository with learners."],
              ["Communities", "Discussion rooms grouped by discipline.", "Ask questions and talk with other learners."],
              ["Study rooms", "Small live rooms with a shared note.", "Study alongside two to five other learners."],
              ["Skill paths", "A map of published courses connected by shared tags and levels.", "Plan what to learn next."],
              ["Events", "Workshops and sessions with a host and date.", "Find a session and RSVP."],
              ["Tools", "Seven browser utilities for practice.", "Format JSON, test regex, decode tokens and more."],
              ["Profile", "Your public profile card and activity.", "Check how others see you."],
              ["Settings", "Appearance, learning, notifications, privacy and account controls.", "Change how the app looks and behaves."],
            ],
          },
          { type: "h2", text: "The top header" },
          {
            type: "list",
            items: [
              "**Search** opens quick search. The same dialog opens with `Ctrl+K` or `Cmd+K`.",
              "**Notification bell** shows unread updates and links to the Activity page.",
              "**Account menu** shows your name and email, with links to Dashboard, My learning, Profile, Settings and Sign out.",
              "**Menu button** (small screens) opens the sidebar drawer.",
            ],
          },
          { type: "h2", text: "The dashboard" },
          {
            type: "p",
            text: "The dashboard is a compact cockpit that fits on one screen on desktop. It is the first place to look when you sign in.",
          },
          {
            type: "screenshot",
            src: "/docs/dashboard-overview.png",
            alt: "Dashboard with the continue learning card, also in progress, popular courses, weekly study goal dots and upcoming events",
            caption: "The dashboard puts your next lesson, active courses, weekly streak and upcoming sessions in one view.",
            description:
              "Sign in with a learner account that has at least one active course and seeded demo data. Capture the full dashboard at 1440px wide.",
            annotations: [
              { label: "Top bar: page title, date, active, lessons done and finished counts, and the Resume button", x: 67, y: 4 },
              { label: "Continue learning: course cover background, next lesson, progress ring and Resume, Save and Notes buttons", x: 53, y: 31 },
              { label: "Also in progress: cover, next lesson and lesson beads for your other active courses", x: 43, y: 56 },
              { label: "Popular right now: course covers, level pills and categories for courses you have not joined", x: 69, y: 68 },
              { label: "Weekly study goal: goal ring, active day dots and streak", x: 93, y: 28 },
              { label: "Upcoming events: next sessions with date, time and host", x: 90, y: 75 },
            ],
          },
          {
            type: "list",
            items: [
              "**Top bar** shows the page title, the date, your active, lessons done and finished counts, and a **Resume** button.",
              "**Continue learning** is a card with the course cover as its background: the next lesson, a progress ring and **Resume lesson**, **Save** and **Notes** buttons.",
              "**Also in progress** lists your other active courses with the next lesson and one progress bead per lesson. **Popular right now** lists popular courses you have not joined, with a level pill and the category.",
              "**Side panels** show your weekly study goal with this week's active day dots and your streak, upcoming events, and quick links to Communities and Host event.",
              "If a panel fails to load, it shows its own retry button. The rest of the page keeps working.",
            ],
          },
          { type: "h2", text: "Public pages" },
          {
            type: "p",
            text: "The public site has its own header with Learn and Explore menus, a search button and Sign in / Create account buttons. The footer links to the catalog, tools, events, account pages and this documentation. Signed-in users see their avatar menu instead of the sign-in buttons.",
          },
        ],
      },
    ],
  },
  {
    id: "features",
    title: "Core features",
    description: "Deep dives into every main area of the app.",
    items: [
      {
        slug: "courses-lessons",
        title: "Courses, lessons & quizzes",
        description:
          "How to find a course, learn a lesson, take a quiz, keep notes and track progress.",
        keywords:
          "courses catalog enrol lesson quiz notes progress video study pack visual diagram mark complete",
        blocks: [
          {
            type: "p",
            text: "Courses are the core of SkillHub. A course has sections, and each section has lessons. A lesson can hold text, code, images, video, callouts, resources, diagrams and a quiz.",
          },
          { type: "h2", text: "Browse and enrol" },
          {
            type: "steps",
            items: [
              {
                title: "Open the catalog",
                text: "Click **Courses** in the sidebar. You can search by title, filter by level and category, and sort by most popular, newest or shortest. The microphone button searches by voice.",
              },
              {
                title: "Open a course",
                text: "Click a course card to see its description, level, language, duration, lesson count and curriculum. Lessons marked as free preview can be read before you enrol.",
              },
              {
                title: "Enrol",
                text: "Click **Enrol**. If you are already enrolled, the button opens the course workspace instead. You cannot enrol twice in the same course.",
              },
            ],
          },
          {
            type: "screenshot",
            src: "/docs/course-catalog.png",
            alt: "Course catalog page with search, filters and course cards",
            caption: "The catalog lists only published courses, newest and most popular sorts included.",
            description:
              "Capture the Courses page at 1440px wide with at least six published course cards visible.",
          },
          { type: "h2", text: "The learning workspace" },
          {
            type: "p",
            text: "The workspace opens at `/learning/:courseId` and fills the screen without the shared header. The outline lists sections and lessons. The main area shows the selected lesson, and the toolbar shows your progress.",
          },
          {
            type: "screenshot",
            src: "/docs/learning-workspace.png",
            alt: "Learning workspace with the lesson outline and a lesson open",
            caption: "The lesson outline on the left and the active lesson on the right.",
            description:
              "Open a published lesson in a course you are enrolled in. Capture the outline, the lesson content and the Mark lesson complete button.",
            annotations: [
              { label: "Course outline with sections and lessons; completed lessons show a check mark", x: 16, y: 45 },
              { label: "Lesson content: text, code, images, callouts and diagrams", x: 55, y: 45 },
              { label: "Mark lesson complete and lesson notes", x: 78, y: 82 },
            ],
          },
          {
            type: "list",
            items: [
              "**Mark lesson complete** saves your progress. Clicking it again does nothing, so a double click never changes your count twice.",
              "**Continue to the next lesson** is on by default. Turn it off in **Settings → Learning** if you want to stay on the lesson after completing it.",
              "**Lesson notes** open in a dialog. Turn on **Autosave lesson notes** to save while you type, or save manually.",
              "If a lesson is removed by the creator, the workspace shows a clear message instead of an empty page.",
            ],
          },
          {
            type: "callout",
            tone: "note",
            title: "How progress is calculated",
            text: "Your percentage is completed lessons divided by published lessons, rounded and clamped between 0 and 100. Draft lessons from the creator do not lower your progress. Progress on the dashboard and My learning always comes from the same records, so the numbers match.",
          },
          { type: "h2", text: "Lesson content types" },
          {
            type: "table",
            headers: ["Content", "What you see"],
            rows: [
              ["Text and code", "Formatted text with headings, lists and tables; code blocks with syntax highlighting and a copy button."],
              ["Image", "A framed image with optional caption and alt text."],
              ["Video", "YouTube and Vimeo players embedded in the page. Other links show as an external source card instead of pretending to play."],
              ["Callout", "A tinted box for notes, tips, warnings and key ideas."],
              ["Resource", "A linked resource card with open and study pack actions."],
              ["Visual diagram", "An interactive 2D or 3D diagram. Use the mouse wheel or the zoom buttons to zoom, and drag or use the pan buttons to move."],
              ["Tool", "A small practice hint that links to one of the browser tools."],
            ],
          },
          { type: "h2", text: "Quizzes" },
          {
            type: "p",
            text: "When a lesson includes a quiz, the quiz intro shows the title, question count and passing score. Click **Start Quiz** to begin.",
          },
          {
            type: "list",
            items: [
              "You answer one question at a time. **Next** needs a selected answer, and **Submit Quiz** needs every question answered.",
              "The server grades your attempt. The result screen shows your score, pass or fail, and a review of each question.",
              "You can retake a quiz or reopen an earlier attempt from the attempt history.",
              "A submitted quiz does not mark the lesson complete by itself. Click **Mark lesson complete** when you are ready.",
            ],
          },
          {
            type: "callout",
            tone: "warning",
            title: "Wrong answer on submit?",
            text: "If a quiz fails to submit, the page keeps your selected answers and shows the error. Check your connection and submit again.",
          },
          { type: "h2", text: "Video recommendations and study packs" },
          {
            type: "list",
            items: [
              "When a lesson has no video added by the creator, a shelf of YouTube videos appears, filtered by course, section and category. Use the length and quality chips to narrow it.",
              "On a resource block you can click **Generate study pack** to get three summary points and five flashcards from the linked page. This needs a working link.",
            ],
          },
        ],
      },
      {
        slug: "creator-studio",
        title: "Creator studio",
        description:
          "Build a course: details, cover, curriculum, lessons, diagrams and publishing.",
        keywords:
          "create teach author studio course editor curriculum lesson blocks publish cover visual scene undo redo import",
        blocks: [
          {
            type: "p",
            text: "Any signed-in user can create a course. You own the courses you create, and only you can edit or publish them (administrators can manage content too).",
          },
          { type: "h2", text: "Open the studio and create a draft" },
          {
            type: "steps",
            items: [
              {
                title: "Open Creator studio",
                text: "Click **Creator studio** in the sidebar. The page lists your drafts and published courses with their stats.",
              },
              {
                title: "Start a new course",
                text: "Click **New course**, fill in the title, description, category, level and duration, and save. SkillHub creates a draft and opens the editor.",
              },
              {
                title: "Fill in the details and cover",
                text: "Use the inspector tabs **Details**, **Cover** and **Publish** to finish the course information. Cover images can be JPEG, PNG, WebP or AVIF up to 8 MB.",
              },
              {
                title: "Build the curriculum",
                text: "On the canvas, add sections and lessons. Reorder them by dragging the grip handle, or focus a handle and press the up and down arrow keys.",
              },
              {
                title: "Write lessons and publish",
                text: "Open a lesson to edit its blocks. Publish each lesson, then open the **Publish** tab and click publish once every checklist item is green.",
              },
            ],
          },
          {
            type: "screenshot",
            src: "/docs/creator-studio.png",
            alt: "Creator studio with stats, a New course button and cards for draft and published courses",
            caption: "The Creator studio lists your courses with status badges, stats and quick actions.",
            description:
              "Capture the Creator studio with one draft course and one published course, plus the stats row.",
            annotations: [
              { label: "Studio stats: courses, published, drafts, lessons and learners", x: 27, y: 31 },
              { label: "New course opens a new draft in the editor", x: 83, y: 19 },
              { label: "Your course cards: status badge, sections, lessons and actions", x: 59, y: 70 },
            ],
          },
          {
            type: "screenshot",
            src: "/docs/course-editor.png",
            alt: "Course editor with the curriculum canvas and the resizable inspector panel",
            caption: "The editor combines the curriculum canvas with a resizable inspector panel.",
            description:
              "Open one of your courses in the studio. Capture the canvas with the inspector showing the Details tab.",
            annotations: [
              { label: "Curriculum canvas: sections and lessons, drag to reorder", x: 35, y: 45 },
              { label: "Inspector tabs: Details, Cover, Publish", x: 82, y: 22 },
              { label: "Drag the panel edge to resize it; double-click to reset", x: 76, y: 60 },
            ],
          },
          { type: "h2", text: "Course rules" },
          {
            type: "table",
            headers: ["Field", "Rule"],
            rows: [
              ["Title", "At least 3 characters."],
              ["Description", "At least 20 characters."],
              ["Category", "Must be chosen."],
              ["Duration", "At least 1 minute."],
              ["Cover", "One uploaded image. You need it before publishing."],
            ],
          },
          {
            type: "callout",
            tone: "note",
            title: "Automatic cover images",
            text: "If you leave the cover empty when you create a course, SkillHub fills it from a matching Unsplash photo when the server has an Unsplash key. Otherwise it uses a generated graphic with the course title. You can replace it at any time.",
          },
          { type: "h2", text: "Curriculum builder" },
          {
            type: "list",
            items: [
              "Sections and lessons are saved in order. Dragging updates the order on the server, and the page shows **Saving order…** while it saves.",
              "If a save fails, the order snaps back to the server copy and an error toast appears. The page never keeps an order the server rejected.",
              "You can reorder lessons inside a section. Moving a lesson to another section is not supported, so the editor does not offer it.",
              "Learners see only published lessons. Draft lessons stay visible to you in the editor.",
            ],
          },
          { type: "h2", text: "Editing a lesson" },
          {
            type: "p",
            text: "The lesson editor opens under the lesson row (or after **Add lesson**). It holds the title, summary, minutes, free-preview flag and an ordered list of blocks. You can add, select, move up or down and remove blocks, with a live preview.",
          },
          {
            type: "list",
            items: [
              "**Text / Markdown** with a formatting toolbar and emoji picker.",
              "**Code** with a language picker for syntax highlighting.",
              "**Video** with provider detection and an inline player preview.",
              "**Image** with URL, alt text and caption.",
              "**Callout** with tone choices: note, tip, warning, important, key concept, example and summary.",
              "**Resource, quiz and tool** blocks that link to existing records.",
              "**Visual diagram** that opens the visual scene editor.",
            ],
          },
          {
            type: "callout",
            tone: "warning",
            title: "Empty blocks are rejected",
            text: "A block with no content stops the save and shows a message telling you which block is empty. Fill it in or remove it before saving.",
          },
          { type: "h2", text: "Visual diagram editor" },
          {
            type: "p",
            text: "A visual block opens a canvas where you build nodes and connections. Learners can view the finished diagram in 2D or 3D inside the lesson.",
          },
          {
            type: "screenshot",
            src: "/docs/visual-scene-editor.png",
            alt: "Visual diagram editor with a node selected and the node form open",
            caption: "Drag from a node handle to connect it. Right-click a node for quick actions.",
            description:
              "Create a lesson with a visual block, add three nodes and two connections, then capture the editor with one node selected.",
            annotations: [
              { label: "Canvas: scroll to zoom, drag the background to pan", x: 35, y: 45 },
              { label: "Undo and Redo buttons (Ctrl+Z, Ctrl+Shift+Z)", x: 12, y: 12 },
              { label: "Node form: edit label, description, colour and connections", x: 82, y: 45 },
            ],
          },
          {
            type: "list",
            items: [
              "**Zoom and pan:** use the mouse wheel or the zoom buttons. Use the pan buttons or drag the background. Reset zoom returns to 100%.",
              "**Connect:** drag from a node handle to another node. A wrong connection can be undone at once.",
              "**Undo and Redo:** click the toolbar buttons or press `Ctrl+Z` to undo and `Ctrl+Shift+Z` (or `Ctrl+Y`) to redo. Undo covers nodes, connections, labels and edits made in the form.",
              "**Right-click a node** for a quick menu: **Edit node**, **Duplicate node** and **Remove node**. Click outside the menu or press `Escape` to close it.",
              "**Compressed forms:** the node and connection forms use compact rows that open one at a time, so the whole diagram is easy to edit without long scrolling.",
              "**Base diagram store:** pick a starter diagram when you want a head start, or begin from blank.",
            ],
          },
          { type: "h2", text: "Import lesson material from the web" },
          {
            type: "p",
            text: "Inside the lesson editor you can open the import panel, search the web for a topic, or paste an article link. The panel turns the page into an editable draft. Nothing is saved until you click **Add lesson** or save the lesson yourself. Check imported text for accuracy and fix formatting before publishing.",
          },
          { type: "h2", text: "Publishing checklist" },
          {
            type: "p",
            text: "The **Publish** tab lists every requirement. The publish button stays disabled until all items pass:",
          },
          {
            type: "list",
            ordered: true,
            items: [
              "Title has at least 3 characters and the description has at least 20.",
              "A category is set.",
              "A cover image is uploaded.",
              "At least one section exists.",
              "At least one lesson is published.",
            ],
          },
          {
            type: "callout",
            tone: "tip",
            title: "Archive instead of deleting",
            text: "Archiving hides a course from the catalog but keeps enrolments and records. Deleting removes the course, its sections, lessons and enrolments. The delete control sits in the Danger zone of the Publish tab.",
          },
        ],
      },
      {
        slug: "search-resources-skills",
        title: "Search, resources & skill paths",
        description:
          "Find courses and resources, share links safely and plan your learning with skill paths.",
        keywords:
          "search voice recent resource library share link duplicate tags skill path prerequisite map external roadmaps roadmap.sh flow chart subtopic mark done progress sync account browser starter path reset",
        blocks: [
          { type: "h2", text: "Search" },
          {
            type: "p",
            text: "The **Search** page at `/search` finds published courses and shared resources. Type at least two characters to start. Results appear after a short pause while you type.",
          },
          {
            type: "list",
            items: [
              "Use the tabs to switch between **Everything**, **Courses** and **Resources**.",
              "Click the microphone to search by voice. Your browser asks for microphone permission the first time.",
              "Your last five searches are saved in this browser only, so you can repeat them quickly.",
              "Press `Ctrl+K` or `Cmd+K` anywhere to open the quick search dialog for pages and tools.",
            ],
          },
          {
            type: "screenshot",
            src: "/docs/search-results.png",
            alt: "Search page showing course and resource results",
            caption: "Search covers published courses and shared resources.",
            description:
              "Search for a common word such as JavaScript and capture the results with both course and resource cards.",
          },
          { type: "h2", text: "Sharing a resource" },
          {
            type: "p",
            text: "The **Resources** page is a shared library of links used by lessons and learners. Use the form to submit a title, URL, type, description and tags. Pick the type from the four tiles. A library preview shows the card before you submit it, and the Recently added list shows the newest links with their host and type.",
          },
          {
            type: "table",
            headers: ["Field", "Rule"],
            rows: [
              ["Title", "At least 2 characters."],
              ["URL", "Must start with `http://` or `https://`."],
              ["Type", "Article or link, Document, Video or Repository."],
              ["Description", "Optional summary shown with the link."],
              ["Tags", "Comma separated. Up to 10 tags are kept."],
            ],
          },
          {
            type: "callout",
            tone: "note",
            title: "Duplicate check comes first",
            text: "Before anything is saved, SkillHub checks the link and title against the existing library. If a close match exists, you see it and nothing is written. If the check itself fails, nothing is saved either. Remove the duplicate or change the link and submit again.",
          },
          {
            type: "screenshot",
            src: "/docs/resources-library.png",
            alt: "Resources page with a dark library header, the share form, a live preview and the recently added list",
            caption: "Submit a link once; the live preview shows the card and the duplicate check stops repeats.",
            description:
              "Open the Resources page with sample values typed into the form, then capture the form, the library preview and the recently added list.",
            annotations: [
              { label: "Share form: title, link, type, description and tags", x: 36, y: 43 },
              { label: "Library preview updates as you type", x: 84, y: 42 },
              { label: "Recently added links with host, type and a quick open", x: 84, y: 72 },
            ],
          },
          {
            type: "p",
            text: "Shared links are checked in the background. If a link stops working, SkillHub records it and tells the person who shared it through the Activity page.",
          },
          { type: "h2", text: "Skill paths" },
          {
            type: "p",
            text: "The **Skill paths** page has two tabs. **Course map** draws a map of published courses connected by shared tags and levels. Use it to see which courses are beginner friendly and which ones build on a topic you already started.",
          },
          { type: "h2", text: "External roadmaps from roadmap.sh" },
          {
            type: "p",
            text: "**External roadmaps** brings the official roadmaps from roadmap.sh into SkillHub. You can browse the full list, filter it by type, or search for any topic. SkillHub matches your topic or course to the closest roadmap.sh roadmap and shows it as a flow chart. Matching SkillHub courses and shared resources sit below the chart, and a button opens the original roadmap on roadmap.sh.",
          },
          { type: "h3", text: "Find a roadmap" },
          {
            type: "steps",
            items: [
              {
                title: "Open Skill paths",
                text: "Click **Skill paths** in the Discover group of the sidebar, then open the **External roadmaps** tab. The **Course map** tab shows the SkillHub course graph instead.",
              },
              {
                title: "Pick a topic, a course or a catalogue card",
                text: "Type any topic, for example React, Docker or system design, and click **Find roadmap**. Or pick a SkillHub course from the list to load its roadmap. You can also open a card from the roadmap.sh catalogue and filter the catalogue by roles, skills or best practices. Each catalogue card shows the roadmap.sh preview image as a faint background, so a card is easy to spot at a glance.",
              },
              {
                title: "Read the result",
                text: "When roadmap.sh has a matching roadmap, SkillHub shows a header with the roadmap title, description, step count, topic count and update date, followed by the flow chart. When roadmap.sh has no match, you get a starter path instead.",
              },
            ],
          },
          {
            type: "callout",
            tone: "tip",
            title: "Open a course from its page",
            text: "On a course page, click **View roadmap** in the course card. Skill paths opens on the **External roadmaps** tab with that course already picked, and the page loads the matching roadmap for it.",
          },
          { type: "h3", text: "How the flow chart is built" },
          {
            type: "p",
            text: "The chart follows the roadmap.sh steps in drawing order. It groups the steps into stages with a label above each group, and draws an arrow between the cards in a stage.",
          },
          {
            type: "list",
            items: [
              "**Topics** are cards with a check circle, the topic name and its step number.",
              "**Subtopics** sit on a dashed branch under their topic when roadmap.sh links them clearly. SkillHub only attaches a subtopic to a topic when roadmap.sh has a direct link from the topic to the subtopic, or when a section box holds the subtopic and exactly one topic. SkillHub never guesses from drawing order.",
              "If a subtopic has more than one possible parent, or no clear link, it shows as its own card in the flow. This keeps every subtopic visible without showing it under the wrong topic.",
              "Each step keeps its roadmap.sh tag: **Recommended**, **Alternative** or **Flexible order**. The legend at the top of the card explains the colours.",
            ],
          },
          { type: "h3", text: "Mark steps done and reset progress" },
          {
            type: "steps",
            items: [
              {
                title: "Mark a step done",
                text: "Click the circle on a topic card or a subtopic row. The circle fills with a check mark, the step title gets a line through it, and the card gets a green tint.",
              },
              {
                title: "Read your progress",
                text: "The summary above the chart shows **X of Y steps done**, the percentage and a progress bar. The count covers topics and subtopics only. Stage labels are not steps and cannot be marked.",
              },
              {
                title: "Change a mark or reset",
                text: "Click a checked circle again to clear that one step. Click **Reset progress** to clear every mark for that roadmap. Reset clears the marks in this browser and on your account.",
              },
            ],
          },
          {
            type: "callout",
            tone: "note",
            title: "Marks work without an account",
            text: "If you are signed out, marks still work and are saved in this browser only. When you sign in and open the same roadmap, SkillHub loads your account marks and combines them with the marks already in this browser. It also copies the marks from this browser to your account, so your first sign-in never hides your guest marks. Every toggle and reset then saves to both places, so your progress follows you to other devices.",
          },
          { type: "h3", text: "Where your progress is saved" },
          {
            type: "table",
            headers: ["Situation", "What happens"],
            rows: [
              ["Signed in", "The roadmap opens and SkillHub loads your saved marks from your account. It also reads the marks in this browser and shows the combined list. Any browser marks that are not on the account are copied to the account on this first load."],
              ["Signed in, mark or reset a step", "SkillHub saves the new list in this browser and sends the full list to your account. Other devices get it the next time the roadmap opens."],
              ["Signed out", "SkillHub skips the account request. Marks are saved in this browser only, under the same browser storage used by all roadmap progress."],
              ["Account request fails", "Your marks in this browser still show and still save locally. Reload later to sync with the account again."],
              ["Two devices, same account", "Open the roadmap on the second device after you mark steps on the first. The saved marks load from the account."],
            ],
          },
          {
            type: "p",
            text: "SkillHub needs one key per roadmap for the saved marks. A roadmap.sh roadmap uses its own slug, for example `react` or `frontend`. A starter path uses a key that starts with `starter:`, for example `starter:guitar` or `starter:machine-learning`. The colon is not allowed in roadmap.sh slugs, so a starter key can never clash with a roadmap key. The same key is used in browser storage and on the account.",
          },
          { type: "h3", text: "Starter path when roadmap.sh has no match" },
          {
            type: "p",
            text: "When roadmap.sh has no roadmap for a topic, the tab still answers with a **starter path**. It builds a short reading list from an open web search and adds any SkillHub courses and shared resources on the topic.",
          },
          {
            type: "list",
            items: [
              "Each starter step shows the page title, the site name and a short summary. Click the title to open the page in a new tab.",
              "Click the circle on a starter step to mark it done. The circle fills with a check mark and the title gets a line through it.",
              "The summary shows **X of Y steps done**, and **Reset progress** clears all marks for that starter path.",
              "Starter path marks load from your account and save to your account and this browser, like roadmap.sh roadmap marks. If you are signed out, they stay in this browser only. Guest marks in this browser are copied to the account when you first sign in and open the same starter path.",
              "The starter key is built from the topic text, so `Machine Learning` and `machine learning` share the same marks. Small spelling differences make a different key, so type the topic the same way to see the same marks again.",
            ],
          },
          {
            type: "callout",
            tone: "warning",
            title: "Starter paths need a working search",
            text: "A starter path comes from a live web search. If the search finds no reading links and no SkillHub content matches the topic, the page shows a clear empty message. Try a broader topic, for example React, Docker, Python or System design.",
          },
          {
            type: "screenshot",
            src: "/docs/skill-paths.png",
            alt: "Skill paths page on the External roadmaps tab with a roadmap from roadmap.sh shown as a flow chart with progress marks",
            caption: "The External roadmaps tab turns any topic or course into a flow chart from roadmap.sh.",
            description:
              "Open Skill paths, switch to External roadmaps, type React in the topic box and click Find roadmap. Mark two steps as done. Capture the tabs, the topic box and the roadmap header with its flow chart and progress bar.",
            annotations: [
              { label: "Two tabs: the SkillHub course map and External roadmaps", x: 34, y: 10 },
              { label: "Type any topic or pick a SkillHub course", x: 40, y: 23 },
              { label: "Roadmap.sh result as a flow chart with a progress bar", x: 46, y: 48 },
              { label: "Every step keeps its tag: Recommended, Alternative or Flexible order", x: 92, y: 79 },
            ],
          },
          {
            type: "callout",
            tone: "tip",
            title: "Empty map?",
            text: "Skill paths need published courses with shared tags. If no courses are published yet, the page says so instead of drawing an empty graph.",
          },
        ],
      },
      {
        slug: "study-rooms",
        title: "Study rooms",
        description:
          "Study with two to five learners in a live room with one shared note.",
        keywords:
          "study room live shared note presence cursor join leave expire",
        blocks: [
          {
            type: "p",
            text: "A study room is a small live note pad for two to five learners. Every room has a title, an optional topic, an optional course link, a host and one shared note of up to 20,000 characters.",
          },
          { type: "h2", text: "Join or create a room" },
          {
            type: "steps",
            items: [
              {
                title: "Open Study rooms",
                text: "Click **Study rooms** in the sidebar. The page lists open rooms with their member counts and the time left before each room closes. Notes are hidden until you join.",
              },
              {
                title: "Create a room",
                text: "To start a new session, create a room with a title. You can add a topic and link a course so others know what you are working on.",
              },
              {
                title: "Join and type",
                text: "Open a room and click join. As members type, the note syncs live. You see who is present and where their cursors are.",
              },
            ],
          },
          {
            type: "screenshot",
            src: "/docs/study-room.png",
            alt: "Study room with the shared note, participant list and connection badge",
            caption: "The badge at the top shows whether live sync is connected.",
            description:
              "Open a study room with two accounts in the same room and capture the shared note and participant list.",
          },
          { type: "h2", text: "Rules and limits" },
          {
            type: "list",
            items: [
              "A room holds up to five members and closes after its time limit. The default limit is two hours from creation, and the room page shows the time left.",
              "If no one is in the room, it closes after a short grace period. The default is two minutes after the last person leaves.",
              "When a room closes, the page shows **Ended** and the reason. The shared note is kept, but edits stop.",
              "The shared note caps at 20,000 characters.",
              "Only the note is saved. Presence and cursors last only while you are connected.",
            ],
          },
          {
            type: "callout",
            tone: "warning",
            title: "Edit conflict",
            text: "If two people save at the same moment, the later save gets a conflict notice and shows the current server text. Copy anything you still need from your draft before you accept the newer version. Room saves are also rate limited to protect the server.",
          },
          {
            type: "callout",
            tone: "note",
            title: "Connection badge",
            text: "**Live** means changes sync at once. **Connecting…** or **Reconnecting…** means the socket is coming back. **Ended** means the room closed. **Live sync off** means the browser could not open the live connection; reload the page to try again.",
          },
        ],
      },
      {
        slug: "events-communities",
        title: "Events & communities",
        description:
          "Find workshops, RSVP, host your own session, and take part in community discussions.",
        keywords:
          "event workshop rsvp host manage cancel community post comment like join discussion",
        blocks: [
          { type: "h2", text: "Events and workshops" },
          {
            type: "p",
            text: "Events are scheduled sessions with a date, a category, a host and a location. Each event has one category: **Workshop**, **Webinar**, **Study group**, **Meetup**, **Ask me anything** or **Hackathon**. The **Events** page lists upcoming sessions. Open one to read the full description and session details. Use the category chips to filter, and switch between **List** and **Calendar** views. The calendar shows each event name on its date with a small SVG category glyph, and the arrows or **Today** move between months.",
          },
          {
            type: "screenshot",
            src: "/docs/events-list.png",
            alt: "Events page in calendar view with category chips and events shown on their dates with SVG category glyphs",
            caption: "Category chips filter both views. The calendar shows each event name and category glyph on its date.",
            description:
              "Open the Events page, switch to Calendar view and capture the category chips together with the month grid.",
            annotations: [
              { label: "Category chips filter the list and the calendar", x: 30, y: 8 },
              { label: "Switch between List and Calendar views", x: 93, y: 14 },
              { label: "Move between months or jump back to Today", x: 91, y: 28 },
              { label: "Each date shows the event name with its category SVG glyph", x: 25, y: 63 },
            ],
          },
          { type: "h3", text: "Attend an event" },
          {
            type: "list",
            items: [
              "Open an event to see its category, date, time, location, host, seats left and attendee count.",
              "Click **RSVP** to register. The attendee count updates after the server confirms.",
              "If an event was cancelled or removed, the page says so and links back to all events.",
            ],
          },
          { type: "h3", text: "Host an event" },
          {
            type: "p",
            text: "Open **Manage events** from the Events page (or go to `/events/manage`) to create and run your own sessions.",
          },
          {
            type: "steps",
            items: [
              {
                title: "Create a draft",
                text: "Fill in the title, description, category, date and time, location and banner link, then save. New events start as drafts.",
              },
              {
                title: "Publish",
                text: "Publish the event so it appears on the public Events page. You can edit the details at any time.",
              },
              {
                title: "Cancel if plans change",
                text: "Use cancel on your event. Cancelled events stay in your list with a cancelled badge, and learners cannot RSVP.",
              },
            ],
          },
          {
            type: "callout",
            tone: "note",
            title: "Dates follow your device time zone",
            text: "Event dates are stored in a standard format and shown in your local time. The date field accepts your local date and time when you host.",
          },
          { type: "h2", text: "Communities" },
          {
            type: "p",
            text: "Communities are discussion rooms grouped by discipline. Anyone signed in can read public threads. Join a community to post, comment and react. The room page shows the feed in dark cards, with a Room pulse panel for members, posts and live status.",
          },
          {
            type: "screenshot",
            src: "/docs/community-discussion.png",
            alt: "Community discussion feed with dark post cards, comments, reaction controls and the room pulse panel",
            caption: "Posts, comments and likes update live for members who are online.",
            description:
              "Open a community with at least one post and two comments, scroll to the Discussion heading and capture the feed.",
            annotations: [
              { label: "Room pulse: members, posts and live feed status", x: 87, y: 17 },
              { label: "Post card: like and comment controls sit under each post", x: 24, y: 31 },
              { label: "Comments stay inside the post as tinted rows", x: 48, y: 41 },
              { label: "Type a comment and click Comment", x: 44, y: 52 },
            ],
          },
          {
            type: "list",
            items: [
              "Click **Join community** to take part, or **Leave community** to stop following it.",
              "**Start a discussion** accepts up to 10,000 characters. Click **Publish post** to share it.",
              "Members can like posts and add comments up to 5,000 characters.",
              "You can delete your own posts. Community admins and site admins can remove any post and pin important ones.",
              "When someone is online, new posts, comments and likes appear right away without reloading.",
            ],
          },
          {
            type: "callout",
            tone: "tip",
            title: "Want fewer alerts?",
            text: "Turn off **Community replies** in **Settings → Notifications** to stop notifications about answers on your posts. Turn off **Allow community messages** in **Settings → Privacy** if you do not want other learners to start a direct message with you.",
          },
        ],
      },
      {
        slug: "tools",
        title: "Practice tools",
        description:
          "Seven browser utilities that run on your device, with nothing uploaded.",
        keywords:
          "tools json jwt base64 url uuid regex markdown formatter decoder browser",
        blocks: [
          {
            type: "p",
            text: "SkillHub includes seven practice tools. They run fully in your browser, so the text you paste never leaves your device.",
          },
          {
            type: "table",
            headers: ["Tool", "What it does"],
            rows: [
              ["JSON Formatter", "Format, validate and inspect JSON from an API or file."],
              ["JWT Decoder", "Read the header and payload of a JSON Web Token."],
              ["Base64 Encoder / Decoder", "Convert text to and from Base64."],
              ["URL Encoder / Decoder", "Encode and decode URL parts and query values safely."],
              ["UUID Generator", "Create unique IDs for tests and databases."],
              ["Regex Tester", "Test a regular expression against sample text with instant feedback."],
              ["Markdown Previewer", "Write Markdown and see the rendered result."],
            ],
          },
          {
            type: "screenshot",
            src: "/docs/tools-library.png",
            alt: "Tools library page listing all seven browser tools",
            caption: "Open any tool directly; there is nothing to install.",
            description:
              "Capture the Tools page at 1440px wide with all seven tool cards visible.",
          },
          {
            type: "callout",
            tone: "warning",
            title: "Decoding is not verifying",
            text: "The JWT Decoder only reads the token. It does not check the signature, so never treat a decoded token as proof that it is valid.",
          },
          {
            type: "callout",
            tone: "tip",
            title: "Tools inside lessons",
            text: "Some lessons include a tool block that links to the matching utility, so you can practise the idea right after reading it. You can also find tools from the quick search dialog (`Ctrl+K`).",
          },
        ],
      },
      {
        slug: "activity",
        title: "Activity & notifications",
        description:
          "See every reply, reaction, broken link alert and account notice in one feed.",
        keywords:
          "activity notifications bell unread mark read replies likes broken link login alert",
        blocks: [
          {
            type: "p",
            text: "The bell in the header shows unread updates. Click it, or open **Activity** from the account menu, to see the full page at `/activity`.",
          },
          {
            type: "screenshot",
            src: "/docs/activity-feed.png",
            alt: "Activity page with a notification list and the community activity feed",
            caption: "Notifications sit on the left and the wider SkillHub activity feed sits beside them.",
            description:
              "Sign in with an account that has at least three notifications and capture the Activity page.",
          },
          { type: "h2", text: "What appears in the feed" },
          {
            type: "list",
            items: [
              "**Likes and comments** on your community posts and replies.",
              "**Quiz results** and learning updates linked to your account.",
              "**Broken link alerts** when a resource you shared stops working.",
              "**Sign-in attempt notices** when a new device tries to use your account.",
              "**Achievement alerts** when you earn a certificate, streak or milestone (if enabled).",
            ],
          },
          {
            type: "p",
            text: "Updates arrive live while you are online. Click **Mark all read** to clear the unread badge. Which notifications you receive is controlled in **Settings → Notifications**.",
          },
        ],
      },
    ],
  },
  {
    id: "account",
    title: "Account & help",
    description: "Your profile, privacy, security controls and answers to common problems.",
    items: [
      {
        slug: "account-settings",
        title: "Account, privacy & settings",
        description:
          "Manage your profile, appearance, learning defaults, notifications, privacy and active device.",
        keywords:
          "account profile settings appearance learning notifications privacy security device session password email reset",
        blocks: [
          { type: "h2", text: "Your profile" },
          {
            type: "p",
            text: "Open **Profile** from the sidebar or account menu to see your profile card, activity and achievements. Click **Edit profile** (or go to `/profile/edit`) to change your name, photo and bio.",
          },
          {
            type: "callout",
            tone: "note",
            title: "Public profile switch",
            text: "A profile is visible to signed-in users by default. Turn on **Public profile** in Settings → Privacy to also let people who are not signed in view it.",
          },
          { type: "h2", text: "Settings overview" },
          {
            type: "p",
            text: "Open **Settings** (`/profile/settings`) to change how SkillHub looks and behaves. Changes save to your account automatically and apply right away. The page has five tabs:",
          },
          {
            type: "screenshot",
            src: "/docs/settings-appearance.png",
            alt: "Settings page with the Appearance tab open",
            caption: "Settings are grouped into five tabs and save to your account.",
            description:
              "Open Settings and capture the Appearance tab at 1280px wide.",
          },
          {
            type: "table",
            headers: ["Tab", "Controls"],
            rows: [
              ["Appearance", "Type scale (small, default, large), compact layout, icon-only sidebar and interface animations."],
              ["Learning", "Landing page after sign-in, weekly study goal, continue to the next lesson, autosave notes, show notes actions, preferred language, time zone and week start."],
              ["Notifications", "Email, push, course updates, achievement alerts, community replies, weekly digest, daily reminder time and product emails."],
              ["Privacy", "Public profile, show activity, show progress and allow community messages."],
              ["Account", "Email, display name, verification status, log out other device, edit profile, studio link and reset preferences."],
            ],
          },
          { type: "h3", text: "What each setting does" },
          {
            type: "list",
            items: [
              "**Type scale** changes the base text size across the whole app.",
              "**Compact layout** tightens spacing in lists and page headers so more fits on screen.",
              "**Icon-only sidebar** collapses the sidebar to icons on desktop.",
              "**Interface animations** turns entrance and hover motion off for a still interface.",
              "**Landing page** picks the first page you see after signing in: Dashboard, My learning, Course catalog or Creator studio.",
              "**Weekly study goal** sets the target shown on your dashboard, from 30 to 2400 minutes per week.",
              "**Language**, **time zone** and **week start** are saved as hints. The interface text is in English only at the moment.",
              "**Achievement alerts** and **community replies** are enforced by the server, so turning them off really stops those notifications.",
            ],
          },
          {
            type: "callout",
            tone: "warning",
            title: "Some notification switches are stored only",
            text: "Email digests, browser push alerts, daily reminders and course-update emails are saved as preferences but are not sent yet. SkillHub only sends email codes for account verification and password reset, plus in-app notifications.",
          },
          { type: "h2", text: "Security and single-device sessions" },
          {
            type: "p",
            text: "SkillHub keeps your account signed in on one device at a time. A session is tied to your network address and your browser's device signature.",
          },
          {
            type: "list",
            items: [
              "Two people on the same Wi-Fi share an address, but the device signature keeps their sessions separate.",
              "A browser update on the same computer keeps the same signature, so you are not locked out after an update.",
              "If you sign in on a new device while another session is active, the new device is blocked until the old session ends.",
              "To free the account yourself, open **Settings → Account** and click **Log out other device**. Every other session ends at once, and this device stays signed in. You can then sign in on the new device.",
              "Sessions also end after a period of inactivity.",
            ],
          },
          {
            type: "screenshot",
            src: "/docs/settings-account.png",
            alt: "Settings Account tab with the Log out other device button",
            caption: "The Account tab shows your identity details and the active-session control.",
            description:
              "Capture the Settings Account tab with the Log out other device button visible.",
          },
          { type: "h2", text: "Passwords and email" },
          {
            type: "list",
            items: [
              "Forgot your password? On the sign-in page click **Forgot password**, enter your email, then enter the code sent to you and choose a new password.",
              "If your email is not verified yet, open the verification page and enter the code from your inbox. You can request a new code if it expires.",
              "Your password is stored as a secure hash on the server. Even the site team cannot read it.",
            ],
          },
          { type: "h2", text: "Privacy and your data" },
          {
            type: "list",
            items: [
              "Your notes, quiz attempts and progress are private to your account. Other learners do not see them.",
              "Turning off **Show activity** hides your recent lessons, posts and events on your profile.",
              "Your settings control what is shown publicly, and the server enforces those choices when it returns data.",
              "Tools run in your browser. Text pasted into a tool is not sent to the server.",
              "Study room notes are visible to the room's members and are removed when a room closes.",
            ],
          },
          { type: "h2", text: "Reset preferences" },
          {
            type: "p",
            text: "At the bottom of **Settings → Account**, click **Reset to defaults**, then **Reset everything** to restore every appearance, learning, notification and privacy default. Your courses, notes and progress are not touched.",
          },
        ],
      },
      {
        slug: "faq",
        title: "FAQ & troubleshooting",
        description:
          "Short answers to common questions and fixes for frequent errors.",
        keywords:
          "faq help problem error fix cannot login blocked device publishing duplicate password quiz video diagram",
        blocks: [
          { type: "h2", text: "Frequent problems and fixes" },
          {
            type: "table",
            headers: ["Problem", "Fix"],
            rows: [
              ["I am blocked because my account is active on another device.", "Open Settings → Account on the device that is already signed in and click **Log out other device**. If you cannot reach it, wait for the session idle timeout, then sign in again."],
              ["I updated my browser and now get a device warning.", "Browser updates keep the same device signature, so this should not happen. Sign out and sign in again to refresh the session record."],
              ["I forgot my password.", "On the sign-in page click **Forgot password**, enter your email, then use the code to set a new password."],
              ["I did not get the verification code.", "Check spam and promotions folders, confirm the address is spelled correctly, then request a new code from the verification page."],
              ["A course does not appear in the catalog.", "Only published courses appear in the catalog. Draft and archived courses are hidden. Ask the creator to publish it."],
              ["The publish button is disabled.", "Open the **Publish** tab and check the list: title of 3+ characters, description of 20+ characters, a category, a cover image, at least one section and at least one published lesson."],
              ["My progress percentage did not change.", "Click **Mark lesson complete** at the end of the lesson. Progress counts published lessons only, and saving happens on the server."],
              ["A resource was rejected.", "The link or title matches an existing resource, or the URL is not a valid `http://` or `https://` address. Change the link or title and submit again."],
              ["A video shows an external link instead of a player.", "SkillHub embeds YouTube, Vimeo and direct video files. Other sites open as an external source card."],
              ["A visual diagram is blank or will not load.", "3D diagrams need WebGL. Unsupported browsers fall back to the 2D view. Try a different browser or update your graphics driver."],
              ["A study room shows Reconnecting or Live sync off.", "Check your connection and reload the page. A room also closes after two hours or two minutes with no members."],
              ["Search returns nothing.", "Type at least two characters. Only published courses and shared resources are searchable."],
              ["Quiz results did not appear after submitting.", "Keep the page open and submit again; your answers are kept. If the quiz has no questions, the start button stays disabled."],
              ["My roadmap marks did not appear on another device.", "Make sure you are signed in with the same account on both devices. Open the roadmap after the marks load. Signed-out marks stay in the browser on that device only."],
              ["A roadmap subtopic is not under the topic I expected.", "SkillHub only puts a subtopic under a topic when roadmap.sh links them clearly. Other subtopics show as their own cards so they are never placed under the wrong topic."],
              ["My starter path marks disappeared for a topic.", "Starter marks use a key built from the topic text. Open the topic with the same wording, for example the same spacing and spelling, to load the same marks. Sign in to keep them across devices."],
            ],
          },
          { type: "h2", text: "General questions" },
          { type: "h3", text: "Is SkillHub free?" },
          {
            type: "p",
            text: "Yes. There is no checkout, subscription or paid tier. Create an account and use every course and tool.",
          },
          { type: "h3", text: "Can I create a course?" },
          {
            type: "p",
            text: "Yes. Any signed-in learner can create a course in **Creator studio** and publish it. You control the courses you own.",
          },
          { type: "h3", text: "Do roadmap marks sync across devices?" },
          {
            type: "p",
            text: "Yes. When you are signed in, roadmap.sh roadmap marks and starter path marks save on your account and in your browser. Open the same roadmap or starter path on another device with the same account and your marks load. When you are signed out, marks stay in this browser only. If you mark steps while signed out and then sign in, those browser marks are copied to your account on first load.",
          },
          { type: "h3", text: "Can I use SkillHub on my phone?" },
          {
            type: "p",
            text: "Yes. The layout is responsive, and the sidebar becomes a slide-out drawer on small screens. There is no separate mobile app.",
          },
          { type: "h3", text: "Do I lose my work if I close the browser?" },
          {
            type: "p",
            text: "No. Courses, progress, notes, settings and study room notes are saved on the server. Your last five searches are saved in the browser only.",
          },
          { type: "h3", text: "Why do I see a placeholder instead of a screenshot in this guide?" },
          {
            type: "p",
            text: "The guide shows a labelled box with the exact file path when an image is missing. Save the PNG at that path inside `public/docs/` and the real screenshot appears in its place.",
          },
          { type: "h3", text: "Still stuck?" },
          {
            type: "p",
            text: "Open the **Communities** page and ask in the community that matches your topic. Include the page you were on and what you expected to happen.",
          },
          {
            type: "links",
            items: [
              {
                label: "Open the course catalog",
                to: "/courses",
                text: "Find a course and start learning.",
              },
              {
                label: "Open Settings",
                to: "/profile/settings",
                text: "Change appearance, privacy or sign out another device.",
              },
            ],
          },
        ],
      },
    ],
  },
];

export const docPages = docCategories.flatMap((category) =>
  category.items.map((item) => ({
    ...item,
    categoryId: category.id,
    categoryTitle: category.title,
  })),
);

export const firstDocPage = docPages[0];

export const findDocPage = (slug) =>
  docPages.find((page) => page.slug === slug) || null;

export const slugifyHeading = (text) => {
  const slug = String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return slug || "section";
};

export const docHeadingsOf = (page) =>
  (page?.blocks || [])
    .filter((block) => block.type === "h2" || block.type === "h3")
    .map((block) => ({
      id: slugifyHeading(block.text),
      text: block.text,
      level: block.type === "h2" ? 2 : 3,
    }));

const collectText = (value, parts) => {
  if (typeof value === "string") {
    parts.push(value);
    return;
  }

  if (Array.isArray(value)) {
    value.forEach((entry) => collectText(entry, parts));
    return;
  }

  if (value && typeof value === "object") {
    Object.values(value).forEach((entry) => collectText(entry, parts));
  }
};

export const docSearchText = (page) => {
  const parts = [page?.title, page?.description, page?.keywords];
  collectText(page?.blocks, parts);
  return parts.filter(Boolean).join(" ").toLowerCase();
};
