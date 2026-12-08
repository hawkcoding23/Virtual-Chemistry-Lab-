# Chemistry World: complete A-to-Z implementation prompts

Paste these into a coding agent with the Chemistry World repository open. Use Prompt 1 and finish its checks before starting Prompt 2. Attach the three supplied screenshots with Prompt 1. They are visual references: first-person blue gloved hand and bench, coat rail, and modern lab room. Preserve Chemistry World’s own identity and do not copy Labster branding, exact proprietary geometry, or text.

## Prompt 1 — Build the first-person safety-wear and reaction-bench experience

```text
ROLE AND OUTCOME
Work as a senior React, Three.js, React Three Fiber, interaction-design, and school-chemistry engineer. Improve the EXISTING Chemistry World application in this repository. Do not create a mockup-only page or isolated demo. Implement a coherent first-person experience in the current lab where a learner sees and collects safety wear from a physical stand, sees a blue-gloved hand reach to collect each chemical bottle, and observes the correct apparatus and outcome for the selected supported reaction.

The attached references communicate these ideas:
- Image 1: a blue nitrile-gloved hand in first-person view, close to a clean workbench with beaker, bottles, and instruments.
- Image 2: a freestanding rail with white coats on hangers beside lab equipment.
- Image 3: a modern, uncluttered laboratory with a central workstation.

Translate those ideas into Chemistry World’s existing warm cream/stone, walnut-brown, teal, and restrained safety-red palette. The references do not authorize copying Labster’s brand, logos, exact 3D assets, interface text, or proprietary layout.

DEFINITION OF DONE
1. A learner can find and physically collect a lab coat, goggles, and gloves at a 3D stand near the entrance.
2. Collected gear visibly disappears from its hook and appears as worn/active status in the game. Do not use a checkbox or settings form as the collection mechanic.
3. A successful chemical-bottle pickup plays a brief first-person gloved-hand reach, grasp, and return animation. The animation is triggered by the same successful event that adds the chemical to inventory.
4. The workbench opens only after the intended interaction: E/aim on desktop or the hand action on touch. It has a clear close button and does not allow movement controls to move the player under it.
5. Every rendered reaction uses a setup and visual outcome supported by its catalogue data. Never display an arbitrary generic vessel or invent chemistry.
6. Desktop, touch phone, tablet, and keyboard/mouse TV usage remain usable. The reaction remains visible on a phone.
7. Existing sign-in, guest mode, profiles, inventory, notes, quizzes, settings, translations, reactions, and history keep working.
8. Run a production build and targeted interaction checks. Do not publish, deploy, or modify the live website.

A. REPOSITORY AUDIT BEFORE EDITING
Inspect the project before changing code. Find and read the app entry point, current scene mount(s), room layout, player and camera controls, raycast/interaction target registration, bottle component, inventory state, safety state if present, reaction data/catalogue, bench/workstation UI, reaction renderer, CSS breakpoints, mobile controls, sound manager, guide/settings, and error/loading boundaries. Inspect package.json and reuse the installed libraries. Do not assume filenames or API names from this prompt; use what actually exists in this repository.

Write down a brief dependency map for yourself: which component owns scene state, which callback collects chemicals, how the interaction target is registered, how a reaction is selected, and how the player opens the bench. Then implement the smallest cohesive change in those existing paths. Do not rewrite the app architecture, duplicate the reaction catalogue, replace authentication, or add a new animation package when the current stack can handle the work.

B. WORLD COORDINATES, PLACEMENT, AND VISIBILITY
Use the room’s existing coordinate system and actual spawn point. Put the safety rail close to the main lab entrance, in the player’s initial field of view or clearly indicated from it. It must be reachable at normal walking speed and within the existing interaction range. Do not place it behind the player, inside a wall, in a doorway, behind a cabinet, under the floor, inside the central reaction bench, or at a distance that requires a jump.

Check the stand from the initial desktop camera and a phone aspect ratio. Align its front face toward the approach path. Keep its collider separate from the interaction surfaces so the player can approach within reach. Add a collider that blocks walking through the physical stand, but do not let that collider block the raycast target. Verify each gear hit area maps to the visible item rather than a hidden rectangle elsewhere. Avoid overlap with stools, bench, doors, storage shelves, posters, and touch controls.

For the workbench, use the current central-bench location and existing station approach rules. Keep apparatus on the bench surface, not floating, intersecting the floor, hidden behind text, or outside the camera’s view. Use a close reaction camera/focus only if the existing reaction flow supports it and always give the user a clear way back to the room.

C. PHYSICAL SAFETY-WEAR STAND MODEL
Create one believable, freestanding rail or peg stand with grounded feet, two vertical uprights, a horizontal rail, stable hooks, and restrained shadows. Model the following as distinct, targetable objects:
- One white lab coat on a hanger, with sleeves and a visible collar. Keep the shape simple enough to render efficiently.
- One pair of clear splash goggles with a visible frame and bridge. Avoid presenting ordinary glasses as safety goggles.
- One pair of blue or teal nitrile gloves, shaped clearly as gloves rather than bottles or buttons.
- A compact sign reading “LAB SAFETY” and “Take before handling chemicals.” Keep lettering legible at normal approach distance and remove it if the camera cannot display it clearly.

Use materials consistent with the current lab. Keep the coat warm white rather than pure emissive white; make goggles translucent without hiding their frame; use a solid but softly lit glove color. Add a small highlight or outline to the currently aimed-at item. Do not add a modal, confirmation checkbox, floating toolbar, or hover-only instruction as a replacement for picking up the 3D object.

D. SAFETY-GEAR STATES AND LEARNER FEEDBACK
Represent each gear item with one explicit state: available on stand, being collected, or collected/worn. Keep all three states in the app’s existing central state owner or a single dedicated state object. Do not store contradictory copies in separate components. Use stable IDs such as coat, goggles, and gloves only if those names fit existing conventions.

On collection, perform this sequence:
1. Confirm that the target is in range and that the item is still available.
2. Play one restrained pickup sound, only when sound settings permit it.
3. Animate that item off its hook toward the camera/player, then remove it from the rail.
4. Update the worn-status indicator and the central safety state exactly once.
5. If a prepared reaction was explicitly queued pending safety gear, resume it only according to the existing flow. Never auto-start an unrequested experiment.

Make duplicate event paths harmless. If the R3F mesh click, global canvas click, or mobile hand button all see one action, the item must still be collected once, play one sound, and update once. Disable or ignore an item’s hit target after collection. Do not mark gear as worn before the collection animation completes unless the current state model requires immediate interaction feedback; if it does, make the transition visually clear.

Show a compact status such as coat, goggles, and gloves with distinct on/off states. Use readable icons and accessible labels. Do not show a giant modal over the lab. Do not claim the learner’s full body is wearing a coat when the game has no visible avatar. The display can say “Collected for this session” or “Safety gear ready,” according to the actual state.

E. SAFETY GATING AND SCIENTIFIC SCOPE
Use the project’s existing safety rules. Require the full set of coat, goggles, and gloves only for starting/running a reaction if that is the intended lesson rule. Chemical browsing, reading posters, opening notes, settings, quizzes, and learning the controls must remain available without gear. If the project intentionally requires gloves just for sample handling, explain that rule consistently and do not introduce a different rule in another screen.

When an action is blocked, show one short, specific message naming the missing item(s) and telling the learner where the stand is. Preserve the selected samples and bench setup so the learner does not lose work. After taking gear, let the learner retry the blocked action. Never silently ignore a click.

Display that the experience is a simulated educational model and that real experiments require teacher supervision and an approved laboratory. Do not tell students to reproduce hazardous experiments at home. Avoid actionable instructions for dangerous quantities or unsafe handling beyond the school curriculum already in the project.

F. FIRST-PERSON GLOVE AND ARM MODEL
Show a camera-attached forearm and right hand in the lower-right foreground. Use a 3D model or carefully built mesh group with consistent proportions, visible palm, thumb, and separated fingers. The glove should read as blue nitrile with soft highlights, subtle folds, and non-metallic material. Use a lab-sleeve cuff only if it integrates cleanly with the existing first-person body style. Do not render a flat emoji, cursor icon, oversized mitten, detached hand, extra finger, backwards thumb, or hand that permanently blocks the center of the screen.

Anchor the hand in camera space so it remains in the lower-right while the learner looks around. Choose a distance and scale that do not cause clipping through the camera, flickering, or intersection with the near plane. It must not cover the crosshair, chemical labels, mobile controls, reaction vessel, observations, or close button. Test landscape phone and desktop. On very small or portrait viewports, scale or reposition it, or hide it when it would cover the experiment. Do not hide the only glove cue while requiring gloves; the safety indicator must still communicate the state.

Provide a neutral resting pose when no action occurs. Animate the arm with a smooth shoulder/elbow-like reach and a hand with a subtle wrist rotation. Use eased motion and avoid robotic linear translation. For reduced motion, use a short fade or very small movement and preserve the pickup confirmation.

G. EXACT BOTTLE-PICKUP ANIMATION
Trigger the glove animation from the successful bottle-collection callback, not from pointer hover or every pointermove. Pass the selected bottle’s world position or screen target if the current architecture permits it. If it does not, animate a believable reach toward the lower center and ensure the actual bottle’s selection still succeeds. Do not fake a pickup when gloves are missing or the bottle was not collected.

Target timing at normal speed: about 0.8–1.1 seconds total, adjustable to fit existing motion. Use these readable phases:
- 0–120 ms: small anticipation, hand lifts slightly from rest.
- 120–380 ms: forearm reaches toward the bottle with a gentle arc.
- 380–520 ms: fingers close once around an implied grip; use a brief contact highlight on the bottle.
- 520–850 ms: hand returns to rest; the bottle inventory updates and the pickup sound plays once.
- After return: hand settles into the same rest pose; there is no loop.

If the product design shows a bottle held in hand, attach a temporary bottle to the palm only during the return, then transition it cleanly into the inventory UI. If the current inventory has no world-held-item system, do not invent a second chemical state. Use a tasteful local bottle highlight/pop and keep the inventory model authoritative. The learner must not see a bottle moving across the room without a hand or explanation.

H. DESKTOP, MOUSE, KEYBOARD, AND TV CONTROLS
Preserve current WASD movement and Shift sprint behavior. Keep Space for jump only where it exists. Keep E for a world interaction when the relevant target is aimed at and in range. Mouse look must not lock merely because the user clicks a button or clicks to collect a sample. If pointer lock is supported, make it opt-in and reversible with Escape and the project’s visible release control. Do not suppress normal clicking on DOM buttons, selects, or panels. Right-click should not be required to collect objects.

For a TV with a keyboard/mouse, preserve normal focus, pointer interaction, and keyboard navigation. Do not rely on hover alone. Keep interface text large enough at TV distance. Do not change key mappings without updating the guide/settings and every prompt.

I. PHONE AND TABLET CONTROLS
Treat phone as a first-class target, not a reduced desktop layout. Use the existing on-screen joystick/directional controls and hand action where available. Define which action collects the stand gear, which action collects a bottle, which action opens the bench, and which action closes it. Do not make the learner guess whether the hand icon means “pick up” or “open.” The prompt should name the current target, and the hand button should perform that target’s action.

Reserve the screen center for the reaction. Anchor movement controls to the lower-left and action controls to the lower-right with safe-area insets. Size touch targets for thumbs with comfortable spacing. Keep overlays away from browser bars and the notch. When the workstation is open, hide or disable player movement controls and stop movement input at its source. When the reaction is running on mobile, hide or collapse explanatory side panels so the vessel and product remain visible. Keep audio controls accessible without covering the product.

Support pointer/touch down, move, up, cancel, and lost-capture paths so a held joystick never stays stuck. Prevent page scroll only while the learner is actively dragging the 3D view or joystick. Keep normal page/UI scrolling available elsewhere. Use touch-action rules narrowly, not on the entire app.

J. THE WORKBENCH OPEN/CLOSE FLOW
Only open the workstation when the player is aimed at or deliberately taps the reaction bench interaction target and presses E/hand. Do not auto-open it on entering the lab, selecting a chemical, collecting an item, or running a reaction. Add an obvious close X with an accessible name. Close by X and Escape when appropriate. Ensure focus returns to a useful scene control after close.

While open: stop movement and jump input; suppress scene clicks behind the panel; keep its scroll container actually scrollable; maintain chemical selection and sample mass; prevent the cursor from being hidden over DOM; keep close and run controls tappable; and do not dismiss the panel when the user taps inside it. On phone, use a bottom sheet or near-full-screen panel sized to the viewport. On desktop, retain a readable centered workbench panel. Do not shrink the reaction table until labels are unreadable.

K. REACTION APPARATUS MUST FOLLOW REACTION DATA
Before making any 3D reaction changes, inspect the reaction catalogue and existing renderer. Build on the current reaction ID, setup metadata, station, reactant/product data, observation data, and progression state. The reaction data is the source of truth. Do not infer an apparatus solely from a broad type label if the exact experiment data says something different. Do not alter balanced equations, chemicals, coefficients, products, quantities, or observations just to make an animation easier.

Implement or verify these school-level visual patterns only when the corresponding reaction exists in the catalogue:
- Magnesium combustion in oxygen: a short magnesium ribbon/tong or suspended strip above a safe simulated burner; a ceramic heat-resistant dish beneath to collect white magnesium oxide; a normal warm yellow/orange burner flame before contact; a brief intense white glow at combustion; visible white product collecting in the dish. Do not leave the flame white before ignition or show a random bottle entering the flame.
- Iron displacing copper from copper sulfate: an iron nail or strip suspended/immersed in blue copper sulfate solution in a beaker; gradual red-brown copper deposition on the iron; solution changes toward pale green as supported by the model. Keep the metal in the liquid and the beaker stable. Do not use a detached syringe floating beside an unexplained green cube.
- Precipitation/double displacement: two aqueous reactants enter the same suitable beaker or test tube; show mixing, cloudiness, and a solid forming/settling only if the catalogue identifies a precipitate. Keep the precipitate inside the liquid and vessel. Do not show unrelated gas or flame effects.
- Gas evolution: use a reaction vessel and collection setup only if that is the actual experiment. Bubbles must originate in the liquid/reaction zone and move into the correct collection apparatus when modeled. Never place bubbles outside the vessel as decoration.
- Thermal decomposition: show a stable vessel being heated with appropriate support; show the supported gas/product transition. Do not use a generic burner for reactions that do not require heating.
- Neutralisation or solution color changes: use appropriate aqueous vessels and indicators/instruments only where the chemistry data supports them. Do not invent pH values or sudden color shifts.

For every supported reaction, explicitly check: vessel type, vessel orientation, stand/clamp where required, reactant positions, liquid levels, product location, heat/light/gas/precipitate effect, camera visibility, and whether the result matches the balanced equation and observations. If the current catalogue lacks enough setup detail, choose a conservative classroom-appropriate visual model and label it “visual model.” Do not present estimated sample mass as actual experimental yield.

L. 3D OBJECT PLACEMENT AND COLLISION CHECKS
Use one coordinate convention and helper for placing each experiment’s props. Define a bench surface height and ensure all apparatus bases rest on that surface. Keep glassware upright unless the real setup requires a different orientation. Avoid intersecting cylinders, labels, liquid meshes, tabletop, hands, or neighboring props. Use transparent glass material settings that preserve vessel outlines and liquid visibility. Avoid heavy transparent meshes overlapping the whole scene if they make the reaction hard to see.

Make important objects targetable through the current interaction registry. Give each hit surface a stable payload and a hit volume close to the visible object. Use one reliable click/raycast route for each action, or make duplicate routes idempotent. Test the object from the learner’s expected standing position and phone viewpoint. Check that a foreground transparent item does not block the target behind it.

M. REACTION VISUAL TIMELINE AND CAMERA FOCUS
Use a short, clear reaction sequence driven by the actual reaction progress state, not unrelated timers. Sequence steps: setup ready; heat/mix/combination begins when appropriate; visible transformation; product settles/collects; final result remains inspectable. Do not animate every bottle from a shelf. If a reaction has no physical bottle pour, keep the samples visually stable and animate only what the experiment requires.

Make the vessel and product the visual focus. The camera may push toward the apparatus when the reaction starts, but ease in smoothly, preserve enough context to understand the setup, and return to the original view when the experiment closes or resets. Do not let UI panels cover the reaction. Add pause/restart/speed only if the existing model supports them. Pause should stop visual progression and narration consistently; replay should reset every transient effect and object to the initial state.

N. SOUND, NARRATION, AND FEEDBACK
Use existing sound assets/manager and respect sound settings. Keep one pickup sound per successful collection. Keep reaction audio short, low-volume by default, and tied to actual stages. Do not play a flame sound on a precipitation experiment. Do not trigger spoken narration without the existing consent/control behavior. Provide visible status when narration is on. No continuous loud hum or sound requiring headphones.

O. UI, LABELS, AND INFORMATION HIERARCHY
Maintain the app’s existing theme and typography. Use short, readable labels near apparatus and a detailed explanation in the appropriate side/result panel. Never put long chemical names over the vessel. On desktop, a full observation/detail panel can sit at the side. On phone, collapse details into an accessible expandable area or move them below the visible experiment; keep the active reaction in view. Use the existing language system for all new strings in English and Hindi. Do not hard-code only English in a shared UI.

P. STATE, CLEANUP, AND ERROR PREVENTION
Keep one authoritative state for worn gear, inventory, selected samples, open bench, reaction progress, and animation trigger IDs. Reset or cleanup pending timers, animation frames, event listeners, pointer locks, and audio nodes on unmount, close, reset, and route change. Protect against stale closures and React Strict Mode double effects. Do not install a new global listener every render. Guard against repeated item pickups and multiple reaction starts. If a 3D model fails, the user must still be able to read the reaction result and close the scene.

Q. PERFORMANCE AND VISUAL QUALITY
Target smooth interaction on a mid-range phone. Reuse geometry/materials for repeated objects. Avoid excessive real-time shadows, high-particle counts, per-frame React state updates, and perpetual animation loops when off-screen or idle. Use the project’s existing quality settings. Use fewer particles on mobile. Keep animated glove rendering light enough not to reduce touch responsiveness. Respect prefers-reduced-motion and browser visibility changes.

R. ACCESSIBILITY
Give all DOM actions accessible names, focus indicators, and keyboard operation. Announce important non-visual state changes such as “gloves collected” and “reaction started” without reading the entire scene every frame. Do not encode gear state by color alone. Use sufficient contrast for prompts and warnings. Ensure pointer-lock release and close controls remain findable. Do not make an essential action depend on precise mouse aim if there is an accessible alternative.

S. LANGUAGE AND EDUCATIONAL TONE
Use simple school-level language. Preserve English/Hindi translation conventions already in the repository. Keep safety warnings direct and factual. Avoid exaggerated claims such as “exactly like a real laboratory.” Call the experience a simulation or visual model. Keep formulas typographically clear and preserve chemical subscripts where the app supports them.

T. IMPLEMENTATION ORDER
1. Audit the existing code and report a short plan tied to actual files.
2. Implement the stand, hit targets, gear state, and feedback.
3. Implement the camera-space gloved hand and event-triggered pickup animation.
4. Verify existing interaction paths, then improve bench open/close and mobile suppression only where needed.
5. Review reaction-specific apparatus and placement using catalogue IDs; fix incorrect setup mappings without changing chemistry facts.
6. Add translations and responsive styles.
7. Run build and targeted checks. Fix all errors before delivery.

U. REQUIRED MANUAL/LOCAL SCENARIOS
Desktop: enter the lab; see the rail; walk to it; aim at each item; press E; confirm each item disappears once; collect a chemical; see hand reach and return; confirm inventory increments once; approach the bench; open with E; close with X; verify clicking DOM controls does not lock the mouse; run one supported reaction; inspect the vessel and result; reset and repeat.

Phone: use the on-screen movement control to approach the rail; collect each item with the hand button; collect a reagent; confirm hand animation does not cover the scene; open the bench with the hand action; verify player movement controls stop while it is open; close it; run an experiment; verify vessel/product remains visible and the details do not cover it. Check portrait and landscape and browser safe areas.

Reaction coverage: inspect at least one heat/light reaction, one metal displacement, and one precipitation or solution reaction. Check apparatus, stability, product position, labels, animation reset, and science text. If a reaction in these categories is unavailable, state that clearly rather than fabricating one.

V. AUTOMATED CHECKS
Run the production build. Run existing relevant tests if they exist and do not add tests unless the project already has a suitable test harness for the changed behavior. Check for browser console errors, invalid React updates, missing assets, and event listener leaks through the available local workflow. Check reduced-motion and narrow-screen CSS. Do not say a real device was tested unless it actually was.

W. SCOPE CONTROL
Do not redesign the home page in this task. Do not remove reaction choices, notes, quizzes, authentication, guest mode, statistics, profiles, or the inventory. Do not change the live site. Do not add a tracking service, external API, or paid asset. Do not include API keys in frontend code. Do not store new sensitive personal data.

X. FAILURE HANDLING
If the scene or asset fails, display a stable fallback and preserve the rest of the app. If a gear animation fails, still update the state and explain that gear was collected. If audio fails or is blocked by the browser, continue silently. If a reaction lacks reliable 3D setup metadata, keep the scientifically supported text result and use a conservative visual model with a visible qualification.

Y. FINAL REVIEW
Inspect the changed components and rendered scene at normal screen scale. Check no stand is obstructed, no gear floats, no bottle floats, no crosshair or custom cursor blocks buttons, no two cursor graphics appear, no controls move away from the pointer, no modal traps scroll, and no touch controls remain active under the workstation. Check English and Hindi strings. Check one complete desktop flow and one phone flow.

Z. DELIVERY RESPONSE
Summarize the files changed, what the learner now does, the reaction types checked, the build/check results, and any limits that remain. Explicitly say: “No live deployment was made.”
```

## Prompt 2 — Build the phone-first scroll-driven motion-graphics website

```text
ROLE AND OUTCOME
Work as a senior creative developer and frontend motion designer. Redesign the EXISTING Chemistry World welcome page in this repository as a polished, scroll-driven visual story about chemistry learning. Use smooth, purposeful animation to help visitors understand what the project does, then guide them into the existing lab. Do not replace the lab game or its route.

The design must feel like Chemistry World: the current warm cream/stone surfaces, walnut brown, teal accents, glass-like highlights, and restrained safety red/orange. Do not use the previous generic blue/purple sci-fi treatment. Use the supplied screenshots as the in-lab visual references, not as permission to copy third-party branding. The existing application and feature set remain the source of truth.

DEFINITION OF DONE
1. Welcome page loads with meaningful visible content, readable text, and working entry/sign-in/guest actions even when animation or WebGL fails.
2. Scrolling through the page reveals a clear chemistry story in order. Reverse scrolling restores the visual scene correctly.
3. Phone users can scroll naturally, understand each section, and reach the same features without horizontal overflow or hover-only interaction.
4. The page describes only features that actually exist in the project: supported reaction models, 3D lab, periodic table, interactive posters/query corner if present, notes, and quiz room.
5. Sign-in, continue as guest, skip intro, language toggle, navigation, and lab entry all continue to work.
6. Reduced-motion settings produce a complete, understandable page.
7. Asset/WebGL failure never produces a blank white screen.
8. Build and review the local result. Never deploy or publish the live site.

A. AUDIT THE CURRENT SITE
Inspect the current welcome component, routes, React app shell, authentication/guest flow, language provider and translations, styles, current animation library, scene/asset loading, error boundaries, SEO/meta tags, mobile breakpoints, and current lab palette. Reuse installed dependencies. Do not assume GSAP or any file exists; use the animation stack already in the project. Do not add a large dependency or external analytics without a clear need. Keep app navigation and the game code intact.

Before editing, identify which component owns “Enter the lab,” where profile sign-in and guest mode are selected, how the language toggle works, and how the lab loading error is handled. Keep those flows connected to their existing callbacks. The welcome page should be a layer around the existing product, not a second application.

B. BRAND AND VISUAL SYSTEM
Use the current lab interface as the style source. Extract and reuse existing design tokens when possible. If tokens do not exist, define a small set and document them in CSS variables:
- Warm cream/off-white for the page background and readable panels.
- Walnut/brown for furniture, strong type accents, and grounded surfaces.
- Teal for chemistry highlights and the primary action.
- Safety red/orange only for heat, caution, and small accent marks.
- Cool glass blue only for transparent glass/liquid, not as a replacement page theme.

Keep body copy readable and restrained. Use the project’s current font or a system fallback. Use generous spacing and a clear hierarchy. Make the CTA obvious. Use large scene art sparingly and leave a quiet region behind text. Keep all text within the viewport at 360 px width. Do not add decorative tiny labels, overlapping floating badges, dense card grids, noisy stars, fake map data, or a meaningless globe. A map or school statistic may appear only if the project has verified source data and it materially helps the story.

C. STORY AND PAGE ORDER
Build this exact narrative order, adapting wording to existing project features:
1. HERO / WHAT IT IS: “Chemistry you can see and explore” or a similarly direct message. One sentence explains that the project offers interactive chemistry learning for Classes 9–12. Primary CTA enters the existing lab. Secondary CTA scrolls to the explanation. Provide sign-in and continue-as-guest through the existing flow.
2. MOLECULE / CONCEPT: show a few labeled atoms or a simple molecule assembling. Explain one small chemistry idea using accurate labels. Do not create fake element data.
3. REACTION / OBSERVE: show two labeled reactants approaching an appropriate vessel and a supported outcome forming. Magnesium combustion may show ribbon, burner, white glow, and white product in a dish if that reaction is already supported. A precipitation example may show a white solid forming in a liquid if that reaction exists. Use the project catalogue and balanced equation. Do not mix examples into one impossible experiment.
4. THE LAB: reveal the existing warm-toned virtual lab or a lightweight representative illustration. Explain that users can move around and interact with the equipment. Do not claim an actual wet laboratory or exact real-world replication.
5. LEARNING TOOLS: describe only existing tools, in distinct understandable moments: periodic table, interactive learning posters/query area, chapter notes, quiz room, and reaction models. Each moment must state what the learner can do there. Do not list a feature if it is absent or disabled in the current build.
6. ENTER / CLOSE: invite the visitor into the lab. Keep the main CTA and guest path visible. Include accessible contact/navigation/footer links already supported by the product.

D. SCROLL BEHAVIOR AND TIMELINE
Use natural document scrolling. Do not trap the page in a long pinned section or require scroll-jacking. Tie motion to scroll progress so it is deterministic and can reverse smoothly. Prefer section-based timelines with clear start/end bounds. Suggested narrative distribution: opening in the first viewport; concept assembly in the next short section; reaction around the middle; lab reveal after that; features in a scannable sequence; final CTA at the end. These are relative story beats, not fixed pixel heights.

Define each animation’s initial, midpoint, and final state. On reverse scroll, restore the exact prior state. Do not leave objects drifting after the user scrolls backward. Avoid stateful animations that fire once and remain misplaced when the visitor returns. Use IntersectionObserver for section reveals and an existing timeline library for motion if available. Avoid React state updates on every scroll tick; use refs/CSS variables/requestAnimationFrame where appropriate. Clean up observers, listeners, timelines, and raf on unmount.

E. MOTION CHOREOGRAPHY
Hero: quiet atmospheric movement only. Keep headline and primary CTA still and easy to click. Use gentle depth/parallax on background artwork, never on controls.

Concept: separate a small number of particles/atoms, move them toward a readable molecular structure, then reveal a concise label. Motion must reinforce the concept and not imply an incorrect bond or formula.

Reaction: show labeled reactants entering a single appropriate setup. Use anticipation, contact/combination, one clear effect, then a stable final product. Effects must be specific: flame for heat input, brief flash for supported light, bubbles for supported gas, settling particles for a precipitate, or color transition for supported solution change. Do not show arbitrary sparks, explosions, smoke, or bottle-shuffling. Do not use a violent or hazardous “boom.”

Lab: transition from the reaction close-up to the lab space with a controlled camera-like pullback or a short crossfade. Keep a static fallback image/illustration available. Do not require WebGL just to view the welcome page.

Feature reveals: each feature becomes visible once it enters the viewport. Use modest opacity/position transitions. Avoid making cards fly across the screen. Keep feature text readable while animation plays.

Final CTA: settle all scene elements, then emphasize the “Enter the lab” action. Do not flash, shake, pulse continuously, or pull the pointer toward the button.

F. CHEMISTRY ACCURACY AND CLAIMS
Read reaction names, equations, classes, observations, and setup data from the existing catalogue. Keep balanced equations and chemical subscripts accurate. If sample masses are illustrative, label them as illustrative. Never fabricate student counts, school counts, chemical usage statistics, safety guarantees, exam outcomes, curriculum approvals, or geographical facts. Do not claim the model is an exact substitute for a supervised experiment. Label stylized visualization as a model when its scale or behavior is simplified.

G. CONTENT AND WRITING
Write short, direct sentences for Classes 9–12 and teachers. Avoid exaggerated marketing and generic slogans. The visitor should understand what the project is, what they can interact with, and how to enter within a few seconds. Each section should have one message and one action at most. Preserve the English/Hindi language toggle and translate every new visible string using the existing localization approach. Do not hard-code English into shared components.

H. PHONE-FIRST LAYOUT
Treat phone as the primary target. Verify 360 px, 390 px, and 430 px viewport widths; also check tablet and desktop. Ensure:
- No horizontal scroll, clipped heading, or overlapping text/art.
- The hero headline, explanation, and primary CTA fit the first view or remain immediately reachable.
- Buttons have thumb-friendly dimensions and safe spacing.
- Scroll input is never captured by a canvas or gesture handler except while a deliberate drag interaction is active.
- The main chemistry scene stays within the screen and never covers the CTA or text.
- Motion scale and particle count reduce on small/mobile devices.
- A phone in landscape still has enough vertical room for its content and actions.
- The page does not rely on hover, pointer lock, right-click, or keyboard shortcuts to reveal required content.
- Browser safe areas are respected. The menu can open and close by tap and keyboard.

I. ACCESSIBILITY AND REDUCED MOTION
Honor prefers-reduced-motion at the page and component level. In reduced-motion mode, render the complete page with static scenes and small fades only. Do not hide sections until animation runs. Respect keyboard tab order and focus visibility. Use semantic headings, buttons, nav, main, and footer. Provide descriptive accessible names for controls and concise alt text for informative imagery. Mark purely decorative 3D art as hidden from assistive technology. Maintain text/background contrast. Ensure skip intro works by click, touch, and keyboard. Do not auto-play sound; audio requires an explicit user action and follows the current sound setting.

J. LOADING, WEBGL, AND ERROR STATES
The welcome page must not depend on successful 3D rendering. Load heavy scenes only when needed. Show a lightweight static scene while assets load. If a model/texture fails, replace it with a CSS/SVG or local image fallback and keep the text and entry CTA. If WebGL is unsupported or context is lost, show a clear static version rather than a blank page. Do not block profile or guest entry behind an infinite loader. Preserve the existing error boundary and error message style.

K. PERFORMANCE
Keep first content fast. Avoid loading large 3D assets and below-the-fold media immediately. Lazy-load heavy imagery/scenes. Reuse the renderer or assets already in the project where possible. Avoid unnecessary postprocessing, giant textures, hundreds of particles, per-frame React renders, and background loops when a section is offscreen. Test scroll smoothness on a mid-range phone profile. Provide a static fallback if a device cannot maintain the animation. Do not make a performance claim without measurement.

L. BROWSER AND DEVICE COMPATIBILITY
Use responsive CSS and the project’s current browser support. Check Chrome/Edge desktop and mobile browser behavior if a local workflow is available. Handle resize and orientation changes without resetting the route or losing sign-in state. Do not make pointer cursor changes that interfere with native controls. Never apply cursor:none over the whole page. Do not introduce accidental pointer lock. Keep form inputs and buttons natively clickable.

M. SECURITY AND PRIVACY
Do not expose API keys, Firebase secrets, or environment values in the welcome bundle. Do not add third-party tracking, remote scripts, or analytics. Do not send profile details to a new service. Preserve current authentication and data rules.

N. MAINTAIN EXISTING PRODUCT FEATURES
Do not remove sign-in, guest mode, notes, quizzes, periodic table, query/help area, settings, language control, reaction catalogue, profile, or accessibility options. Keep all links and callbacks wired. Do not rebuild the app shell or change the reaction simulation as part of the welcome redesign unless a specific integration bug prevents entry.

O. IMPLEMENTATION ORDER
1. Audit current component and entry flows.
2. Write the content outline and map each section to an existing feature.
3. Build the static responsive page first so its content works without animation.
4. Add scroll-bound animation to each section with reversible states.
5. Add mobile adjustments, reduced-motion mode, and failure fallbacks.
6. Confirm sign-in/guest/entry callbacks and bilingual copy still work.
7. Run the production build and review all breakpoints before delivery.

P. ACCEPTANCE TESTS
- Open the page with normal motion, reduced motion, and failed WebGL/asset simulation. Each state is readable and has working entry actions.
- Scroll from top to bottom, then reverse. Check all objects return to correct positions and no section disappears.
- Tab through navigation, sign-in, guest, skip, and entry actions.
- Test phone touch scrolling, menu open/close, guest entry, and CTA. Confirm no horizontal overflow.
- Check English and Hindi text fit and remain accurate.
- Verify every educational feature named on the page exists and opens the right area.
- Verify the reaction visual matches an existing balanced reaction and its supported observation.
- Check network loading/error behavior and console errors where local tools permit.
- Run production build. State which devices were simulated and which were physically tested; do not overclaim.
- Confirm no live deployment occurred.

Q. DELIVERY RESPONSE
Summarize changed files, story/animation behavior, phone and accessibility handling, feature flows preserved, checks run, and any remaining limits. Explicitly state: “No live deployment was made.”
```

## How to apply them safely

1. Open the local Chemistry World repository in the coding agent and attach the three screenshots.
2. Paste Prompt 1 first. Review its repo audit and test the local lab flow before moving on.
3. Paste Prompt 2 only after Prompt 1 is stable. It changes the welcome page and should not rewrite the lab scene.
4. Ask for a local build and screenshot review. Keep any live deployment as a separate step that you choose explicitly.

## Design references

- Blue-gloved first-person hand and chemistry bench: supplied image 1.
- Coat rail and white safety coats: supplied image 2.
- Modern central workbench and lab room: supplied image 3.
- Brand direction to preserve: Chemistry World’s existing cream, walnut, teal, and restrained safety-red palette.
