const deadlockTargets = {
  coral: { l1: 'L1', l2: 'L2', l3: 'L3', l4: 'L4' },
  algae: { processor: 'Processor', barge: 'Barge' },
};
const deadlockPoses = Object.fromEntries(Object.entries(deadlockTargets).flatMap(([piece, targets]) => [
  ...['stow', 'intake'].map(position => `${piece}-${position}`),
  ...Object.keys(targets).map(target => `${piece}-score-${target}`),
]).map(pose => [pose, `score-mech-v2-${pose}.glb`]));

export const projects = [
  {
    id: 'downpour',
    title: '2026 Downpour',
    category: 'FRC 6800 · REBUILT',
    summaryTitle: 'Downpour',
    summaryRole: 'Design Lead for a world-championship competitive team.',
    tools: ['Onshape', 'Fusion', 'Confluence', 'Jira', 'OrcaSlicer'],
    hiddenTags: ['Onshape', 'Fusion', 'Jira', 'Confluence', 'OrcaSlicer'],
    tags: [
      'Onshape', 'Fusion', 'Project Management', 'Leadership', 'DFM', 'BOM', 'Robotics', 'FRC', 'CNC Milling', 'Manual Milling', 'CNC Router',
      'Manual Lathe', '3D Printing', 'Rapid Prototyping',
    ],
    description: 'Ironically, Downpour was a **midseason rebuild** for the 2026 FIRST REBUILT season after realizing our first robot, Drizzle, would not stay competitive at higher levels of play. This new robot lived up to its name, marking a milestone in our team’s history being the **WINNING alliance captain of the Curie division at worlds**, and seating us **4th overall** for the REBUILT season. For its first debut at Texas States, we won our division as alliance captain and **received UIL Gold**.',
    awards: [
      '**Fourth overall at the FRC World Championship** as captain of the Curie Division’s winning alliance.',
      '**UIL Gold at the Texas District Championship**.',
      '**Excellence in Engineering Award at the Texas District Championship**, recognizing a thorough design process and execution.',
      '**Industrial Design Award in the Curie Division**, recognizing mechanical design quality.',
    ],
    questions: [
      {
        question: 'What is this robot made to do?',
        answer: 'This robot was designed for the FIRST FRC game REBUILT, a competition where teams have 6 weeks to build a robot for a newly released game and then compete with it for 8 weeks. Downpour\'s design was started in the last six weeks of competition season. Downpour is designed to collect and score as many 6 in hard foam dodgeballs, Fuel, as possible and score them into the goal, the Hub. It does so by having an intake which could run into walls and shooter than **shoots a plane of Fuel**, **automatically alligning and aiming to the Hub**.',
        video: {
          src: new URL('../assets/project-media/downpour/downpour-shooting.mp4', import.meta.url).href,
          poster: new URL('../assets/project-media/downpour/downpour-shooting.jpg', import.meta.url).href,
          caption: 'Downpour\'s shooting a mostly full hopper',
        },
      },
      {
        question: 'How do you shoot in 2 directions?',
        answer: 'When we designing the shooter, I wanted to provide as many options on the field for downpour as possible in order to maybe turn the tide in a match. I realized shooting in 2 directions could make us less suceptible to defense, so I went around our cad messing with every way a fuel, the object being shot, could leave the shooter. In this search, I realized that by removing the hood it would shoot backwards. From there, the solution was simple, make the hood extend past the the line of shot of the lower section, allowing us to shoot in both directions. **I was the only person in the world to both think of and impliment this, with teams copying and implimenting our design in the offseason.**',
        video: {
          src: new URL('../assets/project-media/downpour/valor-clone-backshots.mp4', import.meta.url).href,
          poster: new URL('../assets/project-media/downpour/valor-clone-backshots.jpg', import.meta.url).href,
          caption: 'Someone rebuilding our shooter post season, running their first tests with their backwards shot\nclip by "notfong" on team 4201',
        },
      },
      {
        question: 'How did you design a robot in a third of the time as other teams, and seat 4th in the world?',
        answer: 'TLDR: through effective project management, scoping, design validation, and communication between subteams.\n\nWe reached a consensus rather fast that [Drizzle](./projects.html?project=drizzle) would not stay competitive once we got to worlds due to low firerate potential. There was a lot of debate between higher complexity turrets to fix this issue, similar to what the world champions had, but ultimately we decided that due to the limited time frame we wouldn\'t gamble our sucess. So we decided we would go with a fixed shooter layout. Within the day of deciding it, we made the layout sketches and plans of upgrades for all of our subsystems, deciding to keep our intake and chassis mostly the same excluding minor tweaks, and finishing their cad within day one of the rebuild so we could keep the machine shop busy. From there, I worked on the indexer and sat alonside the other designers answering questions, and giving reviews and feedback. I was available and working on this basically 24/7 for a few days straight, helping others with questions, verifying work, and when needed, hurrying along their CAD. This stagering of CAD getting finished was intentional, as it allowed our manufacturing team to constantly. Parallel to the mechanical work, we gave software our dimensions as soon as possible leading to them getting the robot driving and scoring in under 2 hours of hands on robot time. This lead to us having a week of driver practice before our first event, and getting out this Texas UIL gold winning robot in about 7 days.',
        video: {
          src: new URL('../assets/project-media/downpour/first-shot.mp4', import.meta.url).href,
          poster: new URL('../assets/project-media/downpour/first-shot.jpg', import.meta.url).href,
          caption: 'Robot\'s first shots',
        },
      },
    ],
    directory: 'downpour/v2',
    media: [
      {
        type: 'video',
        playOnGalleryClick: true,
        src: new URL('../assets/project-media/downpour/home-auto.mp4', import.meta.url).href,
        poster: new URL('../assets/project-media/downpour/home-auto.jpg', import.meta.url).href,
        caption: '20 second fully autonomous robot period of the match',
      },
      {
        type: 'video',
        youtube: { id: 'mPNj9xn-3dk', start: 7, title: '6800 Valor | Behind the Bumpers | Curie Winners' },
        caption: 'In depth interview on Downpour in a high stress environment',
      },
      {
        type: 'video',
        src: new URL('../assets/project-media/downpour/world-auto.mp4', import.meta.url).href,
        poster: new URL('../assets/project-media/downpour/world-auto.jpg', import.meta.url).href,
        caption: 'Downpour is in the back running autonomously, this is the 13th last match of the season.',
      },
    ],
    demo: 'downpour',
    assets: [{ id: 'rest', name: 'Hopper and intake', file: 'hopper.glb', preview: 'hopper-preview.glb', pickable: false }],
    contributions: [
      { id: 'shooter', name: 'Shooter', preview: 'shooter-normal-preview.glb',
        states: { closed: 'shooter-normal.glb', open: 'shooter-reverse.glb' },
        stateLabels: { closed: 'Normal shot', open: 'Backwards shot' },
        descriptionIntro: 'This shooter is designed to shoot 6-inch hard, foam dodge-balls(fuel) as fast as possible',
        description: [
          ['Firerate', 'In order to maximize fuel per second(fps), we decided to shoot a plane with fuel. The shooter was made a little over 24-inches to allow us to shoot as wide of a plane as possible.'],
          ['Accuracy', 'To get a consistent shot, we have our shooter wheel be a massive aluminum flywheel so there\'s a lower spike in velocity. But reducing the spike only does so much, we also pre accelerate the fuel in the lower passage to reduce the spike and add backspin to our shot with counter spinning rollers for accurate flight paths.'],
          ['Innovation', 'Providing more options to score and pass on the field, we have our shooter’s hood able to go 80 degrees up, moving the counter rollers out of the way and allowing us to shoot backwards. I am the only person to both think of and implement this idea in FRC, many teams implemented it on their offseason robots after worlds.'],
        ] },
      { id: 'indexer', name: 'Indexer', preview: 'rollers-down-preview.glb',
        states: { closed: 'rollers-down.glb', open: 'rollers-up.glb' },
        descriptionIntro: 'The indexer is a powered floor to push 6-inch hard, foam dodge-balls(fuel) into the shooter',
        description: [
          ['Repairable', 'The whole assembly is designed to be easily swapped out in just 4 screws, and by taking just 2 off it allows full access to the electronics panel.'],
          ['Optimized', 'The indexer’s gearing was calculated to work despite brown outs. The gear-ratio was calculated from motor testing data from CTRE’s site to be efficient for a 9 V operating voltage (we use 12 V batteries).'],
        ] },
      { id: 'chassis', name: 'Chassis', file: 'chassis.glb', preview: 'chassis-preview.glb',
        descriptionIntro: 'The chassis provided holonomic motion along the field for our robot, housed our electronics, and acted as protection against other teams ramming into the robot.',
        description: [
          ['Configurable', 'I designed the chassis pre season to be generatable by changing just a few inputs for any size or configuration of the swerve drive motion'],
          ['Durable', 'The chassis uses custom CNC milled bumper mounts that provided fast swap time and easy removal'],
          ['Controls', 'Electrical components were configured to minimize wire travel distance, and easy of assembly. All the controls were protected from outside elements from the large bellypan so we can drive over game pieces unbothered.'],
        ] },
    ],
    stats: [
      ['Season', '2026 REBUILT'], ['Scoring', 'Four-wide drum shooter'],
      ['Indexer', 'Roller floor'], ['Climber', 'Two pivoting hooks'],
    ],
  },
  {
    id: 'drizzle',
    title: '2026 Drizzle',
    homeAzimuth: 90,
    category: 'FRC 6800 · REBUILT',
    summaryTitle: 'Drizzle',
    summaryRole: 'Design Lead for a world-championship competitive team.',
    tools: ['Onshape', 'Fusion', 'Confluence', 'Jira', 'OrcaSlicer'],
    hiddenTags: ['Onshape', 'Fusion', 'Jira', 'Confluence', 'OrcaSlicer'],
    tags: [
      'Onshape', 'Fusion', 'Project Management', 'Leadership', 'DFM', 'BOM', 'Robotics', 'FRC', 'CNC Milling', 'Manual Milling', 'CNC Router',
      'Manual Lathe', '3D Printing', 'Rapid Prototyping',
    ],
    description: 'Drizzle was our first robot architecture for the 2026 FIRST REBUILT season. Drizzle was designed in a fast pace development cycle, **within 6 weeks** from the release of the game. Within its two showings, Drizzle **won both competitions it attended**, and received both the **Excellence in Engineering and Engineering Inspiration Awards**, celebrating the ability to document the design process and the teams ability to make engineers respectively.',
    awards: [
      '**FiT District Space City Event WINNER**',
      '**FiT District Manor Event WINNER**.',
      '**Excellence in Engineering Award at the FiT District Space City**, recognizing a thorough design process and execution.',
      '**Engineering Inspiration Award at the FiT District Manor**, recognizing the teams ability to make engineers.',
    ],
    questions: [
      {
        question: 'What is this robot made to do?',
        answer: 'This robot was designed for the FIRST FRC game REBUILT, a competition where teams have 6 weeks to build a robot for a newly released game and then compete with it for 8 weeks, where they can make changes between or during competitions. The objective of this game is to get as many 6" hard foam dodgeballs, Fuel, into a goalpost, the Hub. There were around 400 fuel on the field, and this robot was able to go over obsticles to get the the middle of the field, **pick up and hold about 70 of them**, and then get back to the scoring zone and depoisit all of the fuel by shooting them',
        youtube: {id: 'RchRocvoG1o', start: '34', title:'',},
      },
      {
        question: 'What is a turret, and why do you have one?',
        answer: 'A turret is a controlable rotary joint. In this case, our shooter is attached to our turret. We did a turret for 2 reasons, we thought we would be able to pass fuel into our zone, and then using a turret we could **intake and score at the same time** due to the intake direction and the shooter direction being seperable. The second reason ties into the first: we thought pinning defense would be the main defense instead of fuel stealing, as we thought fuel would be more abundant in the game. If someone is pinning you and you need to face the goal to score, you can\'t; a turret fixes this, and even allows you to **run away while scoring** so you can position yourself to leave easily after emptying a hopper.',
        video: { src: new URL('../assets/project-media/drizzle/sotm.mp4', import.meta.url).href, title: 'Drizzle shooting on the move' },
      },
      {
        question: 'What was the biggest challenges you faced with Drizzle?',
        answer: '**Jamming and brownouts**. I\'ll start with the jamming issue. Our prototypes and alpha robots showed Drizzle\'s indexer to be a lot better than it was. We didn\'t realize we just happened to stumble upon the perfect combination of variables to make it work so well. When we finally build the competition version of drizzle, reality had different plans. When it worked, it worked well enough to make up for when it didn\'t.\n\n The second issue was brownouts. Because playing with and against defense, and intaking and shooting so many fuel with so many rollers needed to have everything work, battery life was a major issue in the design. To combat inefficiencies, we played with **different belt tensions and tolerances**, calculated **optimal motor gearings**, and had our software team impliment **heavy current limits** to ensure we could last the whole match. Due to the current limits however, the robot\'s capabilities were further hindered.',
        video: {src: new URL('../assets/project-media/drizzle/drizzle-issues.mp4', import.meta.url).href, title: 'Drizzle experiencing jams'}
      },
    ],
    media: [
      {
        type: 'image',
        src: new URL('../assets/project-media/drizzle/solo.webp', import.meta.url).href,
        alt: 'Drizzle robot solo photo',
        caption: 'Drizzle at a NASA facility',
      },
      {
        type: 'video',
        playOnGalleryClick: true,
        src: new URL('../assets/project-media/drizzle/sotm.mp4', import.meta.url).href,
        poster: new URL('../assets/project-media/drizzle/sotm.jpg', import.meta.url).href,
        caption: 'Drizzle shooting on the move'
      },
      {
        type: 'image',
        src: new URL('../assets/project-media/drizzle/double-trouble.webp', import.meta.url).href,
        alt: 'Drizzle double trouble photo',
        caption: 'Drizzle taking a Manor victory photo with 118',
      },
    ],
    directory: 'downpour/v1',
    demo: 'drizzle',
    assets: [
      { id: 'rest', name: 'Hopper and intake', file: 'hopper.glb', preview: 'hopper-preview.glb', pickable: false },
      { id: 'shooter', name: 'Shooter', file: 'shooter.glb', preview: 'shooter-preview.glb', pickable: false },
    ],
    contributions: [
      { id: 'feeder', name: 'Feeder', file: 'feeder.glb', preview: 'feeder-preview.glb', 
        descriptionIntro: ["The feeder brought game elements from the serpentine's output into a feeder and mounted the shooter subsystem"], 
        description: [
        ['Rigid', 'Since the feeder mounted the shooter, it needed to be rigid to not destroy shooter accuracy. To do this, 1x1 aluminum tubing and perpendicular plates were used to create the rigid frame.'],
        ['Optimized', 'The gearing on the feeder was designed to run efficiently for brown out voltage so our robot can shoot even if our battery doesn’t want to.'],
      ] },
      { id: 'indexer', name: 'Serpentine', detail: 'Indexer', file: 'serpentine.glb', preview: 'serpentine-preview.glb', 
        descriptionIntro: ["The Serpentine mechanism indexed a 3D volume of game pieces into a singular stream of game pieces."],
        description: [
        ['Strong', 'The serpentine was cut from a lightweight flexible material, so to reduce flex ribs were added to provide the rigidity lacking from the material while still keeping everything light weight.'],
        ['Optimized', 'The gearing on the indexer was designed to run efficiently for brown out voltage so our robot can shoot even if our battery doesn’t want to.'],
      ] },
      { id: 'chassis', name: 'Chassis', file: 'chassis.glb', preview: 'chassis-preview.glb',
        descriptionIntro: 'The chassis provided holonomic motion along the field for our robot, housed our electronics, and acted as protection against other teams ramming into the robot.',
        description: [
          ['Configurable', 'I designed the chassis pre season to be generatable by changing just a few inputs for any size or configuration of the swerve drive motion'],
          ['Durable', 'The chassis uses custom CNC milled bumper mounts that provided fast swap time and easy removal'],
          ['Controls', 'Electrical components were configured to minimize wire travel distance, and easy of assembly. All the controls were protected from outside elements from the large bellypan so we can drive over game pieces unbothered.'],
        ] },
    ],
    stats: [
      ['Season', '2026 REBUILT'], ['Scoring', 'Single-stream turret'],
      ['Turret travel', '400°'], ['Indexer', 'Serpentine belts'], ['Chassis', '27 × 27 in'],
    ],
  },
  {
    id: 'deadlock',
    title: '2025 Deadlock',
    category: 'FRC 6800 · REEFSCAPE',
    summaryTitle: 'Deadlock',
    summaryRole: 'Design Lead for a world-championship competitive team.',
    indexSummary: 'Dual-purpose scoring mechanism with a **three-stage elevator**.',
    description: 'Deadlock was FRC Team 6800 Valor’s robot for the 2025 FIRST REEFSCAPE season, a competition where teams have 6 weeks to build a robot for a newly released game and then compete with it for 8 weeks, where they can make changes between or during competitions. **Deadlock won every single event it went to** up until the World Championship, where it was a FINALIST in the Johnson Division. The two versions show how the scoring mechanism evolved to handle more pickup and scoring positions.',
    awards: [
      '**FRC World Championship FINALIST Johnson Division** and recipient of the **Johnson Industrial Design Award**.',
      '**FIRST in Texas Championship WINNER** and recipient of the Industrial Design Award.',
      '**Manor District Event WINNER** and recipient of the Autonomous Award.',
      '**Tomball District Event WINNER** and recipient of the Industrial Design Award.',
      'The Industrial Design Awards celebrates mechanical design quality.',
      'The Autonomous Award celebrates the robot\'s autonomous capabilities.',
    ],
    questions: [
      {
        question: 'What is this robot made to do?',
        answer: 'This robot was designed for the 2026 FIRST FRC game, Reefscape. It was designed to **collect Large PVC pipes, Coral, and kickballs, Algae and score them through different objectives**. The final version of this robot was able to do every single task in this game, with ground pickup left out for the first revision. Here\'s the reveal videof for our v1. Our v2 had all of the capabilities of v1 + ground intaking.',
        youtube: { id: 'ubH2S-Ka0SM', start: 17, title: 'Valor 6800 - 2025 Reveal', caption: 'Deadlock\'s reveal video including our V1 mechanisms. Better with sound!',},
      },
      {
        question: 'Why did you replace the scoring mechanism?',
        answer: 'After winning the Texas District Championship as the alliance captain, we realized we were able to do so because our first pick had the ability to pick up, but more importantly **steal Algae from our opponents**, Algae being a limited recourse on the field. We saw it important enough to justify us adding a way to pick up algae and fix the issues we hadn\t gotten the chance to fix yet. \n\nIn the video you can hear a clicking sound. Since this was our first test of the mechanism, we hadn\'t properly adjusted the belts and there was skipping in the arm. However, it still reached it\'s final pisiton because of our sensor integration in this mechanism; in this case, we had **an absolute encoder on the arm**. This saved us later in the season, because our weaker tensioning still allowed the mechanism to work at full speed, while **having the intentionally belt slip to prevent robot damage** whenever our driver ran into a wall or another robot.',
        video: { src: new URL('../assets/project-media/deadlock/first-v2-algae.MOV', import.meta.url).href, title: 'Deadlock picking up and scoring an Algae' },
        caption: 'Robot\'s first ground Algae',
      },
      {
        question: 'How does the scoring mechanism do 3 different task?',
        answer: 'When adding ground algae, we realized another motor was a required to reach below/outside of the robots chassis. When looking at options to add, we realized if we made **a pincher for the Algae**, we could also be able to **pick up the Coral**, allowing us to grab the missed coral on the ground and **score L1 easier**. But I still was trying to think of any other benifits an extra degree of freedom could provide, and I realized we could now have **a powered transfer from the hopper to our shooter mechanism** to speed up the time it takes from the coral going into the robot to the scoring mechanism. The ideas all worked! It made it extremely constraining to design, but this is by far my favorite mechanism due to this.',
        video: {
          src: new URL('../assets/project-media/deadlock/indexing.mp4', import.meta.url).href,
          poster: new URL('../assets/project-media/deadlock/indexing.jpg', import.meta.url).href,
          title: 'Deadlock using the score mech to index faster',
        },
        caption: 'improved indexing times'
      },
    ],
    media:[
      {
        type: 'video',
        playOnGalleryClick: true,
        youtube: { id: 'ubH2S-Ka0SM', start: 17, title: 'Valor 6800 - 2025 Reveal' },
        caption: 'Deadlock\'s reveal video including our V1 mechanisms',
      },
      {
        type: 'video',
        src: new URL('../assets/project-media/deadlock/ground-scoral.mp4', import.meta.url).href,
        poster: new URL('../assets/project-media/deadlock/ground-scoral.jpg', import.meta.url).href,
        caption: 'Deadlock picking up coral from the ground and scoring it'
      },
      {
        type: 'video',
        youtube: { id: '-xSD9j92NOI', start: 234, title: '6800 Valor | Behind the Bumpers | 2025 FRC REEFSCAPE Robot' },
        caption: 'In depth interview on Deadlock in a high stress environment',
      },
    ],
    versionLabel: 'Scoring mechanism version',
    defaultVersion: 'v2',
    directory: 'deadlock',
    tools: ['Onshape', 'Fusion', 'Jira', 'OrcaSlicer'],
    hiddenTags: ['Onshape', 'Fusion', 'Jira', 'OrcaSlicer'],
    tags: [
      'Onshape', 'Fusion', 'Project Management', 'Leadership', 'DFM', 'BOM', 'Robotics', 'FRC', 'CNC Milling', 'Manual Milling', 'CNC Router',
      'Manual Lathe', '3D Printing', 'Rapid Prototyping',
    ],
    assets: [{ id: 'rest', name: 'Robot without scoring mechanism', file: 'rest.step' }],
    contributions: [],
    stats: [
      ['Season', '2025 REEFSCAPE'], ['Chassis', '28 × 28 in'], ['Drivetrain', 'WCP Swerve X2t'],
      ['Elevator', '3-stage cascade'], ['Game pieces', 'Coral and algae'],
    ],
    versions: {
      v1: {
        label: 'Scoring mechanism V1',
        demo: 'deadlock-v1',
        assets: [{ id: 'rest', name: 'Remaining assemblies', file: 'rest-v1.glb', preview: 'rest-v1-preview.glb', pickable: false }],
        contributions: [
          { id: 'scoring', name: 'Scoring mechanism', fallbackFile: 'score-mech-v1.step',
            preview: 'score-mech-v1-coral-stow-preview.glb', anchorNode: 'ScoreMechanismAnchor', fitOnStateChange: true,
            descriptionIntro: 'The V1 score mechanism was designed to do every game piece related task but intake algae and coral from the floor.',
            description: [
              ['Flipper','The flipper is the roller that folds out when the score mech raises. I designed this with the question of what is the simplest way to grab the algae from the field, and I invented a cam that the flipper would sit on when the chassis is. There was worry that the flipper, might break the cam if holding an algae in stow, as in it can’t close, so I even added mechanical logic by making the cam sprung to prevent worse case scenario.'],
              ['Simple','The score mechanism can: intake coral, shoot coral, extend to reach algae, intake algae, and score algae, all with one motor. Neat!'],
            ],
            states: Object.fromEntries(Object.keys(deadlockPoses)
              .filter(pose => !pose.endsWith('-intake'))
              .map(pose => [pose, `score-mech-v1-${pose}.glb`])),
            scoringTargets: deadlockTargets, defaultTargets: { coral: 'l3', algae: 'processor' } },
          { id: 'chassis', name: 'Chassis', file: 'chassis-v1.glb', preview: 'chassis-v1-preview.glb',
            descriptionIntro: 'The chassis provided holonomic motion along the field, alowing us to postion ourselves to score reliably.',
            description:[
            ['Protected', 'Due to the potential of coral (large PVC pipe game pieces) being shot at our robot from up high, we hid all of the electronics under the robot, and shielded our drive modules to prevent damages'],
            ['Holonomic', 'Since we had such a precise linup, we needed to be able to move in any direction regardless of robot orientation. To do this, we used 4 swerve drives that allows motion similar to an IKEA shopping cart.'],
            ['Unjamable','Because the score mech needs to stow, it would leave a cavity in the robot for the game piece to get stuck. To fix this, we have a compliant guard pops back up when the score mechanism leaves'],
          ]
          },
        ],
      },
      v2: {
        label: 'Scoring mechanism V2',
        demo: 'deadlock-v2',
        assets: [{ id: 'rest', name: 'Remaining assemblies', file: 'rest-v2.glb', preview: 'rest-v2-preview.glb', pickable: false }],
        contributions: [
          { id: 'scoring', name: 'Scoring mechanism', fallbackFile: 'score-mech-v2.step',
            preview: 'score-mech-v2-coral-stow-preview.glb', anchorNode: 'ScoreMechanismAnchor', fitOnStateChange: true, states: deadlockPoses,
            scoringTargets: deadlockTargets, defaultTargets: { coral: 'l3', algae: 'processor' },
          descriptionIntro: 'The score mechanism was designed to score algae and coral in all positions, intake algae and coral from all position, all while being able to take a hit.',
          description: [
            ['Innovative','The score mechanism did 7 unique actions with just 2 motors. The arm went backwards to index with the large black wheel shortening indexer times, the blue wheels picked up and scored both algae and coral, and the main wheels shot coral onto poles.'],
            ['Indestructable','Since the score mechanism would take hits from the field, we needed it to be compliant when under high loads. We used bent strand reinforced polypropelene with bends to make it rigid enough to score, but compliant enough to flex out of the way when smacked. In pit judging, I\'d punch it to show it\'s durability!'],
            ['Controlable','With such a precise mechanism, many sensors were needed to control its whole motion. To do this, we have absolute encoders on the arm, and TOF sensors to detect when the coral passes into the mechanism to allow for a well controlled state machine'],
          ]},
          { id: 'chassis', name: 'Chassis', file: 'chassis.glb', preview: 'chassis-preview.glb', 
            descriptionIntro: 'The chassis provided holonomic motion along the field and provided safety for the electronics.',
            description:[
            ['Protected', 'Due to the potential of coral (large PVC pipe game pieces) being shot at our robot from up high, we hid all of the electronics under the robot, and shielded our drive modules to prevent damages'],
            ['Holonomic', 'Since we had such a precise linup, we needed to be able to move in any direction regardless of robot orientation. To do this, we used 4 swerve drives that allows motion similar to an IKEA shopping cart.'],
            ['Unjamable','Because the score mech needs to stow, it would leave a cavity in the robot for the game piece to get stuck. To fix this, we have a compliant guard pops back up when the score mechanism leaves'],
          ]
           },
        ],
      },
    },
  },
  {
    id: 'swerve',
    title: 'Swerve Drive',
    summaryRole: 'Fully custom personal project.',
    category: 'Drivetrain module',
    description: 'This is a custom swerve drive module **I designed, coded, build, and tested**. This project was for me to get out of my comfort zone and finally learn **microcontrollers and C++**. I had a test bed and 2 itterations to arrive at this version, check out the Q&A for a full explination!',
    tools: ['Onshape', 'Solidworks', 'VSCode', 'PlatformIO', 'OrcaSlicer', 'Ninja Air-Fryer'],
    tags: ['Robotics', '3D Printing', 'C++', 'ESP32', 'CAN Bus', 'PID Control'],
    questions: [
      {
        question: 'Why did you encorperate CAN Bus?',
        answer: 'Because swerve modules are usefull after you have more than one, I wanted to be able to easily add more modules if I ever got there. So, I designed the software in a way that adding more would be as easy as building another module and wiring it up. To do this, I did **a linear canbus topology**, with a main controller **sending desired velocity vectors to each module**, and then the module can use its own brain and sensors to achieve that desired state. I even set up the code in such a way that **the math for desired module state would account for however many modules you had on initialization** in the code.',
        video: { src: new URL('../assets/project-media/swerve/drive-working.mp4', import.meta.url).href, title: 'Custom swerve drive in operation' },
        caption: '**Watch this video!**\nvideo of the swerve testbed running by a PS5 controller',
      },
      {
        question: 'What is a swerve module?',
        answer: 'In order to describe what this does and can do, I want you to **imagine an IKEA shopping cart**. Maybe this is just me, but I find it mesmorizing when you shove their shopping carts forward and give it a spin, it\'s so cool! it travels in a straight line while being rotating, this is called **holonomic motion**. You can actually solve for the velocity vectors needed to do this.',
        youtube: { id: 'wCakzMfRPKs', start: 45, title: 'Orbit 1690 swerve drive demonstration', caption: 'Swerve drive example from team Orbit 1690' },
      },
      {
        question: 'Why is a Ninja Air-Fryer listed in tools used?',
        answer: 'Short answer: **part tempering!** real answer: Because I did not have access to CNC lathes or 5 axis mills, I had to 3dp all of the mildly complex gears. Since this was designed to accelerate me, I needed the gears to take high loads. This lead me to using **tempered 3D printed nylon**, and hence, using my parent\'s Ninja Air-Fryer.',
        image: { src: new URL('../assets/project-media/swerve/air-fryer.png', import.meta.url).href, alt: 'Ninja air fryer used for the swerve drive gears' },
        caption: 'The air fryer in question',
      },
    ],
    directory: 'swerve',
    demo: 'swerve',
    assets: [
      { id: 'wheel-module', name: 'Wheel module', file: 'wheel.glb', fallbackFile: 'Swerve.step', preview: 'wheel-preview.glb', stepPath: ['Main', 'Wheel module <1>'], hotspot: true, showStats: false },
      { id: 'mount', name: 'Mount', file: 'mount.glb', fallbackFile: 'Swerve.step', preview: 'mount-preview.glb', stepPath: ['Main', 'Mounting <1>'], hotspot: true, showStats: false },
    ],
  },
  {
    id: 'flatline',
    title: '2024 Flatline',
    summaryTitle: 'Flatline',
    summaryRole: 'Design Lead for a world-championship competitive team.',
    category: 'FRC 6800 · CRESCENDO',
    description: 'Flatline was Valor 6800’s robot for the 2024 FIRST FRC season, a competition where teams have 6 weeks to build a robot for a newly released game and then compete with it for 8 weeks, where they can make changes between or during competitions. This was also **my first year as design lead**. This was a rebuilding year for the team, as I was the only design veteran. As the only design lead, I was in charge of ensuring functional designs between subsystems and stepped up to the role. We managed to Seat as **SEMI-FINALIST at almost every event** we went to, including our division at the World Championship.',
    awards: [
      '**Chezy Champs FINALIST**',
      '**FRC World Championship Milstien Division SEMI-FINALIST**',
      'FIRST in Texas Championship **Apollo Division recipient of the Industrial Design Award**.',
      '**San Antonio District Event WINNER** and recipient of the Excellence in Engineering Award.',
      '**Waco District Event SEMI-FINALIST** and recipient of the Industrial Design Award.',
      'The Industrial Design Awards celebrates mechanical design quality.',
      'The Excellence in Engineering Award celebrates a thorough design process and execution.',
    ],
    questions: [
      {
        question: 'What was this robot made to do?',
        answer: 'This robot was made to compete in the 2024 FIRST FRC game crecendo. The fundemental aspects of this game involve getting a squishy orange torus, a "note," from one side of the field and **shooting it into the scoring area**. This game also had other deciding factors in the game, like the climb on the stage where you need to **climb off of the ground using a chain** and getting bonuses for climbing on the same chain with other robots.',
        video: { src: new URL('../assets/project-media/flatline/robot-overview.mp4', import.meta.url).href, title: 'Flatline robot overview' },
        caption: 'The driver practicing the last ten seconds of a match',
      },
      {
        question: 'Why was the hook sprung out?',
        answer: 'We needed to be able to reach past the bumper to reach a chain, the object we needed to climb on, but we were space constrained by height for most of the match and other subsystems. In order to work around this, I made the hook spring out for **extra horizontal and veritcal height** at the end of the match **once the height requirement was no longer an issue**',
        video: { src: new URL('../assets/project-media/flatline/hook.mp4', import.meta.url).href, title: 'Flatline climber hook springing out' },
        caption: 'The climber extending, the hook flipping out, and then retracting',
      },
      {
        question: 'Why does the climber ratchet?',
        answer: 'To achieve the points for a climb, the robot must be fully supporting itself off of the chain. However, this is counted after the match when the robot is powered off. So, the ratchet ensures we get the climb point the second we get off the ground, allowing for **very last second climbs**',
        viewLink: { label: 'View the climber ratchet in CAD', assembly: 'climber', view: 'ratchet' },
      },
      {
        question: 'If the climber ratchets, what happens if you miss?',
        answer: 'We have **a servo to disengage the ratchet** incase we do miss. The last few seconds of a match are very stressfull, so we wanted to include as many failsafes as possible, even though it never happened in match! The hook stays sprung out, which is fine since we don\'t have the height constraint',
      },
      {
        question: 'What do you mean the chassis is raised so a gamepiece can fit under it?',
        answer: 'I feel like a video demonstrates this one best. Heres one of our earlier minimally viable versions of the bot runnin an autonomous routine. The **double sided intake is also shown in action** with the last game piece!',
        video: { src: new URL('../assets/project-media/flatline/chassis-clearance.mp4', import.meta.url).href, title: 'Game piece passing under Flatline’s chassis' },
        caption: 'An early version of our autonomous routine',
      },
    ],
    directory: 'flatline',
    demo: 'flatline',
    tools: ['Onshape', 'Fusion', 'Jira', 'OrcaSlicer'],
    hiddenTags: ['Onshape', 'Fusion', 'Jira', 'OrcaSlicer'],
    tags: [
      'Onshape', 'Fusion', 'Project Management', 'Leadership', 'DFM', 'BOM', 'Robotics', 'FRC', 'CNC Milling', 'Manual Milling', 'CNC Router',
      'Manual Lathe', '3D Printing', 'Rapid Prototyping',
    ],
    assets: [{ id: 'rest', name: 'Remaining assemblies', file: 'other.glb', preview: 'other-preview.glb', pickable: false }],
    contributions: [
      { id: 'climber', name: 'Climber', detail: 'Gearbox and extension', fixedFile: 'gearbox.glb', fixedPreview: 'gearbox-preview.glb',
        preview: 'extension-closed-preview.glb', states: { closed: 'extension-closed.glb', open: 'extension-open.glb' },
        cameraViews: {
          ratchet: { target: [307, 105, -58], radius: 77, azimuth: 41, elevation: 77 },
        },
        descriptionIntro: 'The climber was designed to lift the robot off of the ground by grabbing onto a chain hung from a wall',
        description: [
          ['Compact','Due to the space constraint, we were unable to extend far enough past the chassis to actually grab onto the chain. In order to get the extra little extension, the hook is sprun out, held in by the first stage. This hook was named "the goose."'],
          ['Fast','The only requirement for the climb was to not be touching the ground when the game ended, so we added a ratched controlled by a servo so the second we get even a milimeter off of the ground, we can stay above the ground after the robot turns off.'],
        ]
      },
      { id: 'chassis', name: 'Chassis', file: 'chassis.glb', preview: 'chassis-preview.glb', 
        descriptionIntro:'The chassis provided motion and aim to our robot, housed our electronics, and allowed game pieces to pass under the chassis to our intake.',
        description: [
          ['Indestructible','Our chassis broke 3 robots, and dentend many more across the 2024 season. We did FEA analysis to determine that a 2x2 tube was 81 times stronger than the standard 1x2 tube. Since this game would involve teams 150lb robots ramming into eachother at 20ft/s, we decided to overkill our chassis.'],
          ['Integrated','Due to the high speed collisions in this game, we wanted our intake to be fully under the robot. To do this, we had enough ground clearance for the game pieces to pass under the robot. This form of intaking even allowed for a double sided intake.'],
        ]
       },
    ],
    stats: [
      ['Season', '2024 CRESCENDO'], ['Chassis', '2 × 2 in rails'],
      ['Modules', 'WCP Swerve X, flipped'], ['Shooter', 'High pivot, 4 motors'],
      ['Shooter speed', '6,000 RPM'], ['Intake', 'Dual-sided, 2 NEO motors'],
    ],
  },
];

export function projectView(project, version) {
  return { ...project, ...project.versions?.[version] };
}

export function assemblySlots(view) {
  return [
    ...view.assets,
    ...(view.contributions ?? []).map(slot => ({ ...slot, hotspot: true })),
    ...(view.assemblies ?? []),
  ];
}
