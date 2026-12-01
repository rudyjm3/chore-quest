# Design Pirate Map

> Imported from ChatGPT for the Chore Quest project on December 1, 2026.
> The temporary ChatGPT share link used for extraction was deleted after import.

Worked for 1m 50s
Chore Quests — Pirate Adventure Map

GAME ASSET DESIGN · CONCEPT 01

From our previous game-system discussion, the first pirate adventure is The Lost Treasure of Blackbeard Bay.

The progress map will be the centerpiece of the child's adventure. Rather than displaying a traditional progress bar, it will show their pirate ship sailing toward new destinations as they complete real-world chores and tasks.

The adventure route

1. Home Port — Starting location

Meet the crew and prepare the ship

2. Parrot Island — First expedition

Earn supplies and discover secrets

3. Shipwreck Cove — Exploration

Find hidden treasure and map fragments

4. Skull Reef — Chapter challenge

Navigate dangerous waters and face a Kraken encounter

5. Whispering Jungle — Final clues

Collect the remaining map fragments

6. Treasure Island — Final destination

Unlock the hidden island and claim the adventure reward

The visual direction is a colorful, hand-painted 2D fantasy pirate map, combining old parchment-style cartography with modern children's adventure-game artwork. It should feel adventurous and slightly mysterious, but not frightening or overly childish.

The map will include a winding sailing route, a ship marker for current progress, optional side-mission locations, collectible map fragments, and unexplored areas that can be revealed as the child progresses.

Assets we'll need for the complete pirate game

The map is our first visual concept. To turn it into a functioning, interactive game, we'll need separate assets rather than using one flattened illustration.

Asset group

Assets to create

Map environment

Ocean, islands, coastlines, fog, sailing routes, compass

Island landmarks

Home Port, Parrot Island, Shipwreck Cove, Skull Reef, Whispering Jungle, Treasure Island

Pirate characters

Child pirate avatar, Pip the Parrot, NPC pirates, enemies

Ship customization

Pirate ship, hull upgrades, sails, flags, decorations

Progress indicators

Current position, completed locations, locked destinations, quest markers

Collectibles and rewards

Gold coins, treasure chests, artifacts, six treasure-map fragments

Missions and encounters

Side-quest icons, Kraken, hidden discoveries, challenge indicators

Game UI

Progress meter, inventory, quest cards, chapter panels, reward popups

Making the map functional

I recommend building the actual game map with layered graphics so we can:

Animate the child's ship traveling between locations.

Reveal undiscovered islands by removing fog.

Visually distinguish completed, current, and locked locations.

Spawn side missions without modifying the background.

Support both mobile and tablet layouts.

Next design priority: Create a clean, reusable map background, then produce the pirate ship and location markers as individual transparent assets. That will give us a foundation for building the actual interactive Chore Quests experience.

Worked for 7m 48s

The overview gives us a consistent art style for the six islands, ship upgrades, rewards, and character assets. Next I’m separating the map from the interface so it can serve as the actual game background.

The second concept now shows how the map and progress panel could fit together. I’m moving to the first reusable sprite: the child’s starter pirate ship, isolated from the background for placement anywhere along the route.

I now have an initial prototype asset pack assembled from the concepts, including six island illustrations, four ship appearances, seven marker types, and a separate scalable ocean background. I’m checking the cutouts and map preview before sharing it; these are prototype assets, not final production sprites.

Chore Quests — Pirate Map Asset Pack, Version 1

I've created a first modular prototype using the pirate adventure artwork. This separates the main game locations, ships, and markers so they can eventually be controlled individually by the app.

Layered prototype showing six islands, a sailing route, progress indicators, and the child's pirate ship.

Pirate Prototype Asset Pack

ZIP · 17 PNG sprites, SVG ocean, preview, and asset manifest

Get asset pack

What we've established

The six islands represent the main chapters. The ship marks the child's current position, while completed destinations, locked areas, and challenges have different visual markers.

Importantly, the map can now be treated as separate layers:

Ocean background

Sailing route

Island illustrations

Pirate ship and progression markers

Side missions, fog, collectibles, and game UI

These are prototype cutouts from the concept artwork, not final production-ready transparent sprites. Some edges and embedded location labels still need cleanup.

What I'd refine next

I recommend keeping the colorful 3D-cartoon style from the polished concepts above, but making the final island artwork completely independent of labels and interface elements.

We should also develop the starter pirate ship as a consistent character asset with different views, sail upgrades, and a short sailing animation. The child would see that same ship move across the map each time they complete enough chores to advance.

This will establish the visual style we can reuse across the entire pirate adventure, including side missions and treasure encounters.

Worked for 8m 49s

The new asset sheet establishes matching ship upgrades and sailing frames. I’m isolating the starter ship next, without the map, labels, or presentation panels, so it can be used as a transparent sprite.

The five ship cutouts are now separated from the artwork. I’m packaging them at consistent canvas sizes and adding a simple sailing/bobbing animation plus a map preview that demonstrates how they’ll be used.

Chore Quests — Pirate Ship & Upgrade Assets

The next stage expands the pirate map into a game that visibly responds to completed chores.

Ship progression

I recommend five visual tiers, with upgrades earned through adventure milestones rather than requiring children to spend their chore points.

Ship tier

Appearance

Unlock milestone

1. Starter

Cream sails, wooden hull

Beginning of adventure

2. Explorer

Red sails

Parrot Island completed

3. Voyager

Blue sails and upgraded trim

Shipwreck Cove completed

4. Captain

Black pirate sails

Skull Reef completed

5. Legendary

Golden sails and decorations

Final treasure discovered

This gives children something tangible to work toward, while allowing the parent to control chores, task difficulty, and reward frequency.

New ship asset preview

The starter ship uses red-and-cream striped sails; the Explorer uses solid red. Each upgrade has its own transparent PNG sprite.

Files created

Complete Ship Asset Pack V2

ZIP · 36 files, including ships, animations, map assets, and interactive demo

Download asset pack

Sailing Animation

12-frame bobbing animation, plus PNG sprite strip and animated WebP

View sailing animation

Interactive Progress Map

HTML/CSS/JavaScript prototype with chapter progress slider and selectable ship upgrades

Included in the ZIP as interactive_map_demo.html. Extract the ZIP first, then open it in a browser.

These remain prototype-quality sprites extracted from concept artwork, not final high-resolution production artwork. The sailing motion is a bobbing animation, not a full frame-by-frame sail animation.

Next asset set: the six island locations, beginning with Home Port. Each island should have an unlocked, completed, and undiscovered appearance, with the location name and quest markers handled separately by the UI.

Worked for 17m 9s

The concept sheet shows the six locations and how their locked/unlocked/completed states could differ. For implementation, I’m going to keep the island illustrations free of labels and put the status effects on separate layers. That way unlocking a location won’t replace its artwork or make it jump in position.

The earlier island sprites still have parchment name banners baked into the image. I’m treating those as reference artwork, not final sprites. For the next pack, the banners, lock effects, and completion effects will be independent so we can update them through CSS and JavaScript.

The island sprites now have four visible gameplay states: unlocked, current, completed, and locked, plus a clean base layer. The state changes are working without changing the island’s position. I’m assembling them into the interactive map demo next, including the sailing route and chapter progression.

The assembled map preview is ready. It shows completed islands in full color, the current island with a blue marker, and future islands under fog. I’m doing the final asset cleanup and packaging the transparent PNGs, preview images, and interactive HTML demo.

Chore Quests — Pirate Island Assets V3

The next asset set is ready! I've expanded the pirate adventure with all six islands, their different progression states, and an interactive map prototype.

1. Updated adventure map
   Example of a child progressing through Shipwreck Cove, with two islands completed and three destinations still locked.

The islands now have separate artwork from their names and status indicators, making the game map more flexible.

2. Island states

Each island has five transparent PNG variants, including a clean base illustration.

Unlocked: Full-color island, ready to explore.

Current: Blue indicator showing the active destination.

Completed: Gold highlights and a green completion marker.

Locked: Desaturated island with fog and a lock indicator.

That's 30 island sprites across six locations.

3. Download the asset pack

Chore Quests — Island Assets V3

ZIP · 12 MB · 39 files

Download complete asset pack

The package includes the transparent island PNGs, UI overlays, the starter ship, two previews, an asset manifest, and an interactive HTML/CSS/JavaScript prototype.

Extract the ZIP and open interactive_island_map.html in your browser. You can simulate completing chores to move the pirate ship, earn coins, collect map fragments, and unlock islands. It's a front-end demonstration; no backend is connected yet.

These are still concept-derived prototype assets, with some minor cutout imperfections. Final production artwork will need higher-resolution individual illustrations.

4. Next design: Home Port gameplay

The next logical step is to design Home Port as a playable chapter, including the dock, pirate captain, Pip the Parrot, quest board, supply inventory, and the first rewards.

This will help establish exactly how a child moves from seeing the adventure map to completing chores and earning progress within an island.

Worked for 15m 50s

The Home Port concept gives us six useful areas: the dock, quest board, supply shop, crew camp, lighthouse, and a hidden cove for optional missions. I’m keeping the task list in an interface panel instead of painting it into the scenery, so parents’ assignments can change without needing new artwork.

The visual layout is taking shape. I’m building the playable prototype around a short Home Port objective: earn three approved supply crates to launch the ship. Children can submit chores for review, while a clearly labeled demo parent panel lets us test approvals and rewards.

The clickable Home Port page is built with the quest board, six location tiles, ship supply tracker, and chapter unlock flow. I’m testing the desktop and mobile layouts now, including whether rewards stay locked until the demo parent approves a chore.

The desktop and mobile demos are rendering correctly, and the test flow confirms the launch reward appears only after three approved main chores. I’m finishing the downloadable package now, including a single-file HTML version that can be opened without installing dependencies.

Chore Quests — Home Port: Chapter 1

PIRATE ADVENTURE · GAMEPLAY DESIGN V4

Home Port will be the child's first interactive game location. It's where they meet the crew, prepare their ship, complete their first quests, and begin their voyage to Parrot Island.

The first chapter introduces six areas: Dock & Ship, Quest Board, Supply Shop, Crew Camp, Lighthouse, and Hidden Cove. Each can eventually become an interactive location, rather than just a decorative part of the map.

The main gameplay loop is:

Get Quest

Complete

Earn Supplies

Set Sail

To keep the game tied to actual responsibilities, chore completion will be confirmed through the app's parent-review rules before awarding progression. Side missions will be optional bonuses, not requirements for reaching the next island.

Playable Home Port Prototype

I’ve also built a working HTML/CSS/JavaScript prototype rather than stopping at the concept artwork.

Desktop gameplay preview — real interface panels placed over the pirate harbor illustration.

The prototype includes:

Seven example quests, including one optional side mission.

A pending-review state followed by simulated parent approval.

Gold, XP, and supply rewards.

A three-crate chapter progress tracker.

Six clickable Home Port locations.

A chapter-completion sequence unlocking Parrot Island.

Saved demo progress and a reset option.

I tested the main interaction: submit chores, approve three, unlock Set Sail, and collect the chapter reward. The responsive mobile view also renders without horizontal overflow.

Chapter completion and rewards
Download and try it

Playable Home Port Demo

Single HTML file · Artwork included · No installation required

Open or download playable demo

Complete Chapter 1 Development Pack

ZIP · Source code, artwork, reference concepts, screenshots, and gameplay specification

Download Home Port V4

You can also view the mobile layout.

The approval system is simulated for demonstration, and progress is saved locally in the browser. It isn't connected to a parent account or database yet.

Next chapter: Parrot Island. We can expand the adventure with Pip's jungle missions, hidden collectibles, branching side quests, and the first interactive challenge while maintaining this same visual style and gameplay system.

Worked for 13m 9s

The Chapter 2 artwork and location cutouts are prepared. The demo will include four main chores, optional side missions, an explorable island scene, and a compass puzzle that unlocks only after the four chore clues are approved. I’m implementing those rules now.

The playable flow is working in browser testing: approving all four main chores unlocks the compass puzzle, solving it enables Set Sail, and the chapter reward increases the map count to 2 of 6 fragments. I also checked the mobile layout at 390px wide; it fits without horizontal scrolling. I’m packaging the artwork, source files, and standalone demo now.

Chore Quests — Chapter 2: Parrot Island

PIRATE ADVENTURE · GAMEPLAY & ASSET DESIGN V5

The Lost Compass Mystery

After setting sail from Home Port, the child arrives at Parrot Island, where Pip discovers that the crew's magical compass is missing.

To recover it, the child must collect four Compass Feathers by completing approved real-world chores. Each feather reveals a clue pointing toward the hidden compass shrine.

The chapter introduces a little more gameplay than Home Port without turning chores into a complicated game.

🪶

Earn clues

🧭

Find shrine

🧩

Solve puzzle

🗺️

Unlock voyage

The main chapter reward will be another treasure-map fragment and access to Shipwreck Cove. Optional side missions offer extra coins or cosmetic collectibles, but aren't required to advance.

Playable Parrot Island Prototype — V5

The new prototype includes an interactive island scene with four explorable locations, a quest board, Pip's dialogue, collectible feathers, a compass puzzle, and chapter rewards.

Download and play

Playable Parrot Island Demo

Single HTML file · Artwork embedded · No installation required

Open or download the playable demo

Complete Chapter 2 Development Pack

ZIP · 12.3 MB · HTML/CSS/JS, assets, concept art, screenshots, gameplay specification

Download Parrot Island V5

Island exploration

Chapter rewards

You can also view the actual mobile prototype screenshot and completed chapter preview.

What comes next

The next chapter will be Shipwreck Cove, where the child helps restore a damaged pirate ship by collecting salvage materials through approved chores. We can introduce ship repairs, a new environmental puzzle, an optional hidden treasure mission, and the third map fragment.

Before moving to a production build, we'll also want to connect these individual chapters to one persistent world map and replace concept-art cutouts with finalized independent sprites.

Uploaded an image
I like this image style and map better
Worked for 39s

I've verified all four original ZIP files. All four archives passed the integrity check, and I've combined them into one new download.

Chore Quests — Complete Asset Collection

ZIP · 42.4 MB · All four previous asset packs

Download All 4 Asset Packs

Individual downloads

If you'd prefer separate files:

Pirate Ship Assets V2

Pirate Island Assets V3

Home Port Chapter 1 V4

Parrot Island Chapter 2 V5

What to do next

Download the combined package, extract it, and place the four ZIP files in your project's design/incoming/ directory.

Then have Claude Code perform the asset audit using the instructions I provided earlier.

If the new download link also fails, tell me whether you're getting an error message or the download simply isn't starting. That will help narrow down the issue.

https://github.com/rudyjm3/chore-quest/pull/17

Worked for 45s

I reviewed Chore Quests Pull Request #17 and the asset audit Claude Code created.

Merged into main
Asset Audit Results

Claude successfully analyzed all four asset packages and created documentation mapping the artwork to the existing game.

Source files audited

116

Temporarily usable assets

22

Current manifest placeholders

29

Unregistered asset IDs

16
Important findings

None of the existing artwork is production-ready. However, 22 assets can serve as temporary placeholders, with nine requiring minor cleanup.

Ship assets: All five ship tiers can work as icons, but they aren't consistent enough for interchangeable sail, flag, and cosmetic upgrades.

Chapter scenes: Home Port has a usable temporary background. The remaining five chapters need clean scene artwork.

Missing artwork: Collectibles, achievement badges, cosmetics, branding, and PWA icons.

Visual direction: Claude never received the Parrot Island image you selected as our preferred style.

No production artwork was replaced, and no gameplay code or hotspot positions were modified.

What I recommend next

The immediate priority is to give Claude the approved Parrot Island reference image so it can finalize the visual style guide.

Then I'd proceed in this order:

Create the finalized world map and six matching island illustrations.

Create five consistent ship sprites with properly defined cosmetic attachment points.

Finalize Home Port and Parrot Island scenes around their existing interactive hotspot positions.

Produce collectibles, characters, and interface artwork.

Complete the remaining chapter scenes and secondary assets.

Claude has documented this work in Missing Production Assets, including dimensions, manifest IDs, and production priorities.

One additional recommendation: Keep design/incoming/ separate from production assets for now. Claude's audit confirms these files are better suited to prototyping and reference work until we approve replacements.

Next step

Upload your preferred Parrot Island image to Claude Code and have it generate the final style guide and confirm the first batch of production asset specifications. This will prevent us from creating more artwork that needs to be redone later.

Once that is established, we can work directly from the manifest IDs and exact dimensions Claude has documented.

Tue, Nov 17 at 7:50 PM
Review audit info in
rudyjm3/chore-quest#17
Worked for 1m 22s
Chore Quests — PR #17 Asset Audit Review
Merged into main

I reviewed the actual audit documentation and CSV inventories in Pull Request #17.

Overall assessment: Claude Code did a thorough job auditing the existing artwork, identifying technical problems, and mapping assets to the application's manifest. The audit is a strong foundation for the next stage, but I found one inventory discrepancy and several decisions we should resolve before integrating assets.

1. What the audit confirmed

Source files classified

116

Temporarily usable

22

Existing placeholders

29

Missing manifest registrations

16

The 22 temporarily usable files consist of 13 that can be used as-is and nine requiring minor cleanup. None are classified as production-ready.

The audit also identified 13 duplicate files, six superseded assets, and three assets that need regeneration.

No production files, game functionality, or hotspot positions were changed in this PR.

2. My assessment by asset category

Category

Audit finding

Recommendation

World map

Ocean SVG available; detailed map has embedded UI

Create clean layered world map

Islands

Six usable prototype island bases

Clean for temporary use, replace for production

Ships

Five tiers available but inconsistent attachment positions

Use as icons; redesign for equipment and cosmetics

Home Port

Temporary scene and six location crops

Retune hotspots only after visual approval

Parrot Island

Existing scene has baked-in UI

Regenerate using approved reference

Other chapters

Four full scenes missing

Produce after initial chapters

Collectibles

All 14 production icons missing

High priority

Characters

Captain and Pip only available as cropped portraits

Generate transparent character sprites

Achievements

Eleven icons missing

Implement after core assets

Branding

No finalized production assets

Create app icon, favicon, logo, and PWA assets

The biggest technical finding concerns ship customization.

The audit measured approximately 10–17% variation in key attachment positions between ship tiers. That means cosmetic overlays won't align reliably.

I agree with Claude's recommendation to create a consistent five-ship set with separately defined flag, sail, head, and deck attachment points.

3. One discrepancy I found

The audit README says there are 11 proposed new asset IDs.

However, I checked current-manifest-inventory.csv and counted:

Manifest category

Count

Existing manifest entries

29

Referenced but missing entries

16

Proposed new entries

13

Total inventory rows

58

The 13 proposed IDs include six Home Port location illustrations, six island markers, and one reward chest.

This is a documentation inconsistency, not an application bug. Claude should update the README and related summaries to reflect the actual CSV.

4. I would adjust the production priorities

Claude marked all six chapter scenes as P0 (pilot priority).

I would divide production into two milestones instead.

Milestone A — First polished playable experience

Approved visual style, world map, six island markers, Home Port, Parrot Island, Captain, Pip, initial collectibles, and the five ship designs.

Milestone B — Complete Pirate Adventure

Shipwreck Cove, Skull Reef, Whispering Jungle, Treasure Island, remaining collectibles, achievements, puzzles, and additional animations.

This would let us finalize the interactive map and first two chapters without waiting for every piece of artwork in the campaign.

5. Owner decisions still needed

Claude identified four particularly important outstanding decisions:

Approved art direction: The preferred Parrot Island reference image did not arrive with the ZIP packages. It needs to be supplied separately.

Temporary asset usage: Decide whether the 22 prototype assets can be used during development.

Hotspot adjustments: The existing Home Port scene does not match its seven defined clickable locations. Any retuning should preserve the intended gameplay.

Asset storage and provenance: Decide where incoming artwork will be stored and complete the pending commercial-rights review before release.

I recommend approving temporary prototype use for internal development only, while retaining the placeholder artwork where integration is not yet reliable.

6. Files worth keeping available

These are the most useful audit documents:

Asset audit overview
Source-to-manifest mapping
Missing production assets
Ship customization assessment
Recommendation: Move to production artwork

I would consider the asset discovery and inventory phase largely complete.

Rather than spending more time reviewing existing prototype artwork, we should begin replacing it using the exact manifest IDs and dimensions from the audit.

The next useful deliverable is an approved Pirate Adventure Visual Style Guide, based on your preferred Parrot Island reference. It should define character proportions, camera angles, lighting, colors, asset dimensions, and background composition rules.

Once Claude has that guide, we can create artwork that fits the actual game architecture instead of repeatedly extracting sprites from full-screen concepts.

ChatGPT is AI and can make mistakes.
