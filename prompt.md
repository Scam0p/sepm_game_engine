# MASTER DEVELOPMENT PROMPT
# PROJECT SHOWDOWN
### A Powerhouse Production

**Tagline: Think smart. Take risks. Trust nobody.**

You are a senior creative frontend engineer, UI/UX designer, motion designer and full-stack developer.

Your task is to design and build a fully functional, production-quality game-show website called **PROJECT SHOWDOWN**, presented under the **Powerhouse** identity.

This is not a conventional college quiz website. It should feel like an actual television game show, combining the visual language of competitive reality television, cinematic game-show interfaces, high-end broadcast graphics and interactive quiz experiences.

The website will be operated live by a host in a classroom, with the primary display projected onto a large screen.

The experience must be visually impressive, technically reliable, intuitive to operate and readable from the back of a classroom.

---

# 1. BRAND IDENTITY – POWERHOUSE

PROJECT SHOWDOWN should have its own identity while clearly belonging to the Powerhouse ecosystem.

### Branding requirements

- Incorporate the official Powerhouse logo into the interface.
- Place a small, elegant Powerhouse logo in the top-left or top-right corner of the primary interface.
- Include subtle Powerhouse branding in the loading screen, home screen, round transitions and final scoreboard.
- Include a small "A POWERHOUSE PRODUCTION" or "POWERHOUSE PRESENTS" label on the landing page.
- Keep branding consistent throughout the experience.
- Do not let the Powerhouse logo compete visually with the PROJECT SHOWDOWN title.

### Important asset instructions

Before creating new assets:

1. Inspect the existing project directory.
2. Search for existing Powerhouse logos, brand assets, fonts and relevant design references.
3. Reuse the original logo wherever possible.
4. Preserve the original logo proportions and colours.
5. Do not generate an artificial replacement logo.
6. If multiple logo variants exist, choose the one most appropriate for a dark background.
7. If no logo exists, create a clearly defined asset placeholder and request the original logo rather than inventing one.

Powerhouse should be treated as the event's production identity, not just a logo pasted into a corner.

### Visual direction

Use a premium, cinematic visual identity.

Suggested palette:
- Obsidian black: primary background.
- Deep midnight navy: secondary surfaces.
- Powerhouse red: primary brand accent, where supported by existing brand assets.
- Electric blue: secondary interactive accent.
- Golden yellow: important point values and achievements.
- White: primary text.
- Muted grey: secondary information.

Use the existing Powerhouse brand colours if available. The suggested colours are defaults, not permission to overwrite the established brand identity.

Avoid excessive gradients, random glowing elements, unnecessary particles and generic AI-generated dashboard aesthetics.

The interface should feel deliberately art-directed.

---

# 2. CREATIVE DIRECTION – MAKE IT FEEL LIKE TELEVISION

Take inspiration from:

- Family Feud – answer reveal boards.
- Jeopardy! – category and point selection.
- Who Wants to Be a Millionaire? – dramatic question reveals.
- Modern competitive reality shows – scoreboards, transitions and dramatic lighting.
- Premium sports broadcasts – clear statistics and live score presentation.

Do not directly copy their logos, branding or copyrighted visual assets.

Create an original visual language inspired by their presentation styles.

### Design principles

- Large, confident typography.
- Strong visual hierarchy.
- Dramatic but restrained animations.
- Clear separation between primary and secondary information.
- Large interactive tiles and buttons.
- Strong contrast for projector visibility.
- Smooth transitions between game states.
- Consistent animation language.
- Minimal navigation.

Every screen should look like it belongs to the same television production.

Do not make it look like a generic SaaS dashboard, admin panel or Bootstrap template.

---

# 3. HOME SCREEN – THE SHOW BEGINS

Create a cinematic opening screen.

The landing page should feature:

**POWERHOUSE PRESENTS**

# PROJECT
# SHOWDOWN

Think smart. Take risks. Trust nobody.

Include:

- A dramatic title reveal.
- Subtle animated background elements.
- A premium game-show atmosphere.
- Powerhouse branding.
- A prominent START SHOW button.
- A secondary HOST CONTROL button.
- A LIVE SCORECARD access option.

The opening experience should be short, impactful and suitable for a live event.

Avoid long loading animations that delay the host.

---

# 4. GAME NAVIGATION

The website must contain three main sections:

1. ROUND 01 – THE CROWD KNOWS
2. ROUND 02 – THE PROJECT BOARD
3. LIVE SCORECARD

Provide simple navigation between these sections.

The host must be able to switch between rounds and the scoreboard without losing game progress.

Create distinct visual identities for each round while maintaining a common Powerhouse design system.

---

# 5. ROUND 01 – THE CROWD KNOWS

Inspired by Family Feud.

### Gameplay

Teams receive a question and attempt to identify five predefined answers.

Each question has five answers with associated points.

The answers and point values must be editable before the event.

### Interface

Display:

- Round title.
- Current question.
- Five large horizontal answer slots.
- Hidden answers and points.
- Current team.
- Countdown timer.
- Team scores.

Each answer slot should have a distinctive numbered design.

Initially, all answers should remain hidden.

When the host reveals an answer:

- Animate the answer into view.
- Reveal its associated points.
- Play an optional reveal sound.
- Update the visual state of the answer slot.

### Host functionality

- Reveal next answer.
- Reveal a specific answer.
- Manually mark an answer as matched.
- Award points to a selected team.
- Move to the next question.
- Undo the last score update.

### Gameplay rules

- Support three or four teams.
- Each team receives two questions.
- Each team gets 30 seconds to discuss.
- The spokesperson submits their top three answers.
- The host decides which answers match.
- If fewer than two answers match, another team gets one steal attempt.
- The host manually awards points.

Do not implement automated speech recognition or automatic answer matching.

### Answer editor

Build an admin interface where the organiser can:

- Add questions.
- Edit questions.
- Add five answers.
- Edit answer point values.
- Rearrange answer positions.
- Delete questions.
- Preview the answer board.

These are organiser-created answers, not actual survey results.

---

# 6. ROUND 02 – THE PROJECT BOARD

Inspired by Jeopardy! and Who Wants to Be a Millionaire?

This is the main academic quiz round.

### Board structure

Create four categories:

1. Estimation Basics
2. Estimation Techniques
3. COCOMO & Sizing
4. Risk Management

Each category contains four questions:

- 100 points
- 200 points
- 300 points
- 400 points

This creates a 4 × 4 interactive board.

### Board design

Make the board visually impressive.

Each tile should:

- Have a large point value.
- Respond to hover and click.
- Show an interactive pressed state.
- Become visibly disabled after being played.
- Have a distinct visual state for completed questions.

Use animations when a tile is selected.

### Gameplay

1. Host selects the active team.
2. Team selects a category and point value.
3. Question opens in a full-screen presentation.
4. Timer starts automatically.
5. Host reveals the answer.
6. Host marks the response correct or incorrect.
7. Points are awarded.
8. The host returns to the board.

### Timer

- Standard questions: 20 seconds.
- Calculation questions: 40 seconds.
- Start, pause, resume and reset controls.
- Clear visual warning when time is running out.
- Optional final countdown sound.

### Scoring

- Correct answer: 100% of question value.
- Incorrect answer: Other teams can buzz in.
- First team to buzz gets one attempt.
- Correct steal: 50% of the question value.
- No negative marking.
- If nobody answers correctly, no points are awarded.

The host makes all final scoring decisions.

### Question management

Create an admin question editor.

Questions must never be hardcoded directly into presentation components.

The organiser must be able to:

- Create questions.
- Edit questions and answers.
- Change categories.
- Change point values.
- Mark calculation questions.
- Preview questions.
- Delete questions.
- Reset the board.

For three teams, 12 questions will be used and four remain available as reserve or bonus questions.

For four teams, all 16 questions can be used.

---

# 7. LIVE SCORECARD – THE MAIN EVENT DISPLAY

This is one of the most important screens.

Create a dedicated scoreboard designed for projection.

### Scoreboard

Display all participating teams with:

- Team name.
- Round 1 score.
- Round 2 score.
- Total score.
- Current ranking.

Automatically calculate:

TOTAL = ROUND 1 + ROUND 2

### Visual design

- Large team names.
- Large numerical scores.
- Clearly visible rankings.
- Highlight the leading team.
- Use subtle animations when scores change.
- Animate leaderboard position changes.
- Show the score difference between teams.
- Avoid excessive information.

All teams must remain readable.

### Score management

The host can:

- Add points.
- Deduct points.
- Manually adjust scores.
- View individual round breakdowns.
- Undo the previous action.

All changes should immediately update the displayed leaderboard.

Create a dedicated full-screen scoreboard mode for displaying between rounds.

---

# 8. HOST CONTROL CENTRE

Create a separate host/admin interface.

The audience-facing projector screen must never expose admin controls.

The host interface should include:

- Team management.
- Team name editing.
- Active team selection.
- Round navigation.
- Question management.
- Answer management.
- Timer controls.
- Answer reveal controls.
- Score adjustments.
- Undo functionality.
- Game reset.
- Board reset.
- Scoreboard access.

### Two-display experience

Ideally, support two separate browser windows:

**HOST WINDOW**
- All administrative controls.
- Question management.
- Timer controls.
- Team selection.
- Score management.

**AUDIENCE WINDOW**
- Clean presentation interface.
- Questions.
- Answer reveals.
- Timers.
- Scores.
- Animations.

Both windows must synchronise immediately.

Use a suitable local communication mechanism, such as BroadcastChannel, with persistent state.

The audience display must not show editing controls, administrative buttons or internal application navigation.

If separate windows are unavailable, provide a reliable single-window presentation mode.

---

# 9. POWERHOUSE GAME SHOW EXPERIENCE

This is an important creative requirement.

Make the transitions between game sections feel like a professionally produced event.

Create the following moments:

### Opening sequence
- Powerhouse identity appears.
- PROJECT SHOWDOWN title is revealed.
- Tagline appears.
- Start show action.

### Round introduction
- Dramatic round number.
- Round title.
- Short transition animation.
- Enter round action.

### Question reveal
- Question appears with a controlled animation.
- Point value is highlighted.
- Timer begins.

### Correct answer
- Brief success animation.
- Clear correct indicator.
- Score update animation.

### Incorrect answer
- Brief visual indication.
- No excessive screen shake.
- Allow the next team to attempt a steal.

### Leaderboard update
- Numerical scores animate smoothly.
- Rankings update.
- Leading team receives a visual distinction.

### Final reveal
Create a dedicated final results screen.

Display:
- PROJECT SHOWDOWN.
- Final rankings.
- Winning team.
- Final scores.
- Powerhouse branding.
- A dramatic WINNER announcement.

The winning team should receive a memorable visual reveal.

Do not make every interaction excessively animated. Reserve the strongest effects for important moments.

---

# 10. SOUND DESIGN

Implement optional sound effects.

Possible sounds:

- Button interaction.
- Answer reveal.
- Correct answer.
- Incorrect answer.
- Countdown warning.
- Timer completion.
- Score update.
- Winner announcement.

Requirements:

- Provide a master sound toggle.
- Provide volume control.
- Never rely on sound alone to communicate important information.
- Respect browser autoplay restrictions.
- Do not make sound necessary for operating the game.
- Use locally stored audio assets so the event works offline.

If suitable sound assets do not exist, use simple original audio assets or leave clearly defined placeholders.

---

# 11. TECHNICAL ARCHITECTURE

Build this as an actual functional application.

Preferred stack:

- React.
- Vite.
- TypeScript.
- Tailwind CSS.
- Shadcn UI where appropriate.
- Framer Motion for interface transitions.
- GSAP for cinematic sequences where genuinely useful.
- Lucide icons.

Avoid unnecessary dependencies.

### State management

Use a central, predictable game state.

It should store:

- Team information.
- Current round.
- Active team.
- Questions.
- Answer boards.
- Played question IDs.
- Round scores.
- Total scores.
- Timer state.
- Game progress.
- Undo history.

### Persistence

The application must survive:

- Browser refreshes.
- Accidental tab closures.
- Temporary interruptions.

Use localStorage or IndexedDB as appropriate.

Persist all essential game information locally.

### Offline-first requirement

The complete game must work without internet access.

- Bundle necessary fonts.
- Store sound effects locally.
- Avoid runtime external API dependencies.
- Avoid externally hosted assets.
- Ensure the application can be launched locally.
- Consider a service worker for reliable offline access.

Do not make Cloudflare or an external database mandatory for the core gameplay.

The game must remain fully operational on one laptop without internet.

### Data safety

- Confirm before destructive resets.
- Provide a clear reset workflow.
- Maintain an undo history for score changes.
- Prevent accidental question reuse.
- Preserve game state between rounds.

---

# 12. SKILL-DRIVEN DEVELOPMENT – MANDATORY

You have access to the globally installed agent skills in:

`~/.agents/skills/`

Do not ignore these skills.

Before implementation, inspect the relevant SKILL.md files and follow their actual instructions.

Do not merely claim to have used them.

### Required skills

**Design and frontend**
- `unslop`
- `ui-ux-pro-max`
- `frontend-design`
- `cinematic-web-experiences`

Use these to establish the visual identity, layout system, typography, colour palette, responsive behaviour, animation principles and overall experience.

**React and engineering**
- `vercel-react-best-practices`

Use this for component architecture, rendering performance, state management and maintainable React implementation.

**Testing**
- `webapp-testing`
- `production-readiness-audit`

Use these to test the complete gameplay workflow, identify UI issues, verify functionality and audit production readiness.

**Cloudflare and deployment**
- `cloudflare`
- `workers-best-practices`
- `wrangler`
- `cf-cli`
- `cloudflare-fullstack-workflow`

Inspect these for relevant deployment and platform guidance.

However, do not introduce Cloudflare Workers, D1 or remote infrastructure unnecessarily. Offline-first local gameplay takes priority.

**Skill development**
- `skill-creator`

Use only if a reusable project-specific skill or workflow is genuinely beneficial.

### Skill execution rules

1. Read each relevant skill's SKILL.md before beginning its corresponding work.
2. Follow its specific instructions, not just its general description.
3. Apply the design skills before building the interface.
4. Apply React best practices throughout implementation.
5. Use the testing skills to verify actual user interactions.
6. Use the production audit before declaring the application complete.
7. Report which skills were actually inspected and applied.
8. Never claim that a skill was used if its instructions were not read.

---

# 13. TESTING AND QUALITY ASSURANCE

Do not stop after producing an attractive homepage.

Test the entire application.

### Required test scenarios

**Round 1**
- Create three teams.
- Create four teams.
- Add and edit questions.
- Reveal individual answers.
- Award points.
- Perform a steal.
- Undo a score update.
- Move to the next question.

**Round 2**
- Select a team.
- Select a question.
- Start and pause the timer.
- Reveal the answer.
- Mark correct and incorrect responses.
- Award full points.
- Award half-point steals.
- Disable used tiles.
- Return to the board.
- Reset the board.

**Scoreboard**
- Verify automatic totals.
- Verify ranking.
- Verify score adjustments.
- Verify undo.
- Verify leaderboard updates.
- Verify full-screen mode.

**Persistence**
- Refresh the browser.
- Close and reopen the application.
- Verify that progress and scores remain intact.

**Two-window operation**
- Open host and audience windows.
- Make changes in the host window.
- Verify that the audience window updates immediately.

**Responsive testing**
- Primary target: 1920 × 1080.
- Secondary target: 1366 × 768.
- Test laptop-sized screens.
- Test smaller screens for host controls.

### Projector-specific requirements

- No tiny text.
- No low-contrast secondary information.
- No excessively thin fonts.
- Large numerical scores.
- Large question text.
- Clear timer visibility.
- Minimal visual clutter.
- No important information hidden behind hover interactions.

Test the application at actual presentation dimensions.

---

# 14. IMPLEMENTATION WORKFLOW

Follow this sequence.

### Phase 1 – Project reconnaissance
- Inspect the existing repository.
- Identify the framework and current structure.
- Find Powerhouse branding assets.
- Inspect installed skills.
- Identify reusable components and existing dependencies.
- Do not overwrite existing work unnecessarily.

### Phase 2 – Design system
- Establish the visual identity.
- Define colours and typography.
- Establish spacing and component standards.
- Design the home screen.
- Design the two round interfaces.
- Design the scoreboard.
- Design the host control centre.

### Phase 3 – Core functionality
- Implement team management.
- Implement game state.
- Implement Round 1.
- Implement Round 2.
- Implement scoring.
- Implement timers.
- Implement undo.
- Implement persistence.

### Phase 4 – Presentation experience
- Add transitions.
- Add answer reveal animations.
- Add leaderboard animations.
- Add optional sound effects.
- Implement audience presentation mode.
- Implement host/audience synchronisation.

### Phase 5 – Testing
- Run the complete gameplay workflow.
- Test all scoring rules.
- Test persistence.
- Test two-window synchronisation.
- Test projector resolutions.
- Fix all critical bugs.

### Phase 6 – Final audit
- Run the production-readiness audit.
- Remove unused components.
- Check console errors.
- Check accessibility.
- Check performance.
- Verify offline functionality.
- Provide a final implementation report.

---

# 15. FINAL DELIVERY EXPECTATIONS

The finished product must include:

1. A cinematic Powerhouse-branded home screen.
2. A fully functional Round 1 interface.
3. A fully functional Round 2 question board.
4. An editable question and answer management system.
5. A live scoreboard with automatic calculations.
6. A separate host control centre.
7. An audience-facing presentation mode.
8. Persistent game state.
9. Offline functionality.
10. Sound effects and animation controls.
11. A final winner announcement screen.
12. A complete testing report.

Provide clear instructions for running the application locally.

Do not deliver a static prototype, disconnected mockup screens or buttons that do nothing.

Do not use fake scores or hardcoded sample questions as the actual game data.

Use sensible initial sample data only where needed for development, and make all event content editable.

**MOST IMPORTANT DIRECTIVE:**

Build PROJECT SHOWDOWN as if Powerhouse is producing an actual televised game-show experience for a live audience.

The design must impress the audience.

The controls must make the host's job effortless.

The game logic must be reliable.

The scoreboard must always be accurate.

The entire experience must work even when the internet is unavailable.

**Think smart. Take risks. Trust nobody.**