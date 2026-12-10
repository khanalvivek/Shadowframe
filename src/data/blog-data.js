export const BLOG_CATEGORIES = [
  'All',
  'BIM Coordination',
  'Scan-to-BIM',
  'OpenBIM & ISO 19650',
  'GIS & Digital Twins',
];

export const BLOG_POSTS = [
  {
    id: 'federated-clash-detection-workflow',
    category: 'BIM Coordination',
    date: 'Dec 04, 2026',
    readTime: '6 min read',
    author: 'Vivek Khanal',
    role: 'BIM Coordinator',
    featured: true,
    title: 'Zero-Rework Coordination: Structuring Federated Clash Matrices Before Construction',
    excerpt:
      'Why running a single global clash test creates thousands of false positives—and how grouping discipline tolerances by priority eliminates site bottlenecks.',
    takeaways: [
      'Separate hard geometric clashes (structural vs. pressurized MEP) from soft clearance zones.',
      'Assign clash ownership by trade hierarchy: Gravity Drainage > Primary Ductwork > Fire Protection > Electrical.',
      'Track resolution velocity using BCF 3.0 viewpoints rather than static PDF clash logs.',
    ],
    body: [
      'Running an unfiltered clash test between Architecture, Structure, and MEPF models frequently generates 4,000+ apparent conflicts—most of which are harmless sleeve penetrations or modeling tolerances. When teams drown in noise, critical structural-mechanical collisions get buried.',
      'An effective coordination matrix sequences tests by spatial priority. Gravity-fed sanitary lines and main structural transfer girders take geometric precedence because their slopes and depths cannot easily shift on site. Flexible conduits and small-bore pressurized piping route around them.',
      'By pairing automated Navisworks search sets with standardized BCF issue tracking, weekly coordination meetings shift from hunting for collisions to signing off clash-free zones ahead of shop drawing release.',
    ],
  },
  {
    id: 'scan-to-bim-point-cloud-tolerances',
    category: 'Scan-to-BIM',
    date: 'Nov 21, 2026',
    readTime: '5 min read',
    author: 'Vivek Khanal',
    role: 'BIM Coordinator',
    featured: false,
    title: 'Scan-to-BIM Tolerances: Modeling As-Built Reality Without Over-Idealizing Geometry',
    excerpt:
      'Balancing orthogonal Revit modeling rules against real-world slab deflection, out-of-plumb columns, and point cloud noise.',
    takeaways: [
      'Define Level of Accuracy (LOA 20 vs. LOA 30) in the BIM Execution Plan before modeling begins.',
      'Use deviation heatmaps to flag structural sag rather than forcing every beam strictly horizontal.',
      'Subsample dense E57/RCP scans by floor zone to keep authoring viewports responsive.',
    ],
    body: [
      'Terrestrial laser scanners capture existing structures down to millimeter precision, including every bowed masonry wall and settled floor slab. Attempting to model every millimeter of deviation creates unusable, non-parametric geometry—yet forcing everything onto an idealized orthogonal grid hides real site constraints.',
      'The practical middle ground is establishing explicit deviation thresholds. When an existing structural member falls within 15mm of its design axis, model it orthogonally for clean documentation; when it exceeds tolerance, model the true inclination and attach a deviation report for the structural engineer.',
    ],
  },
  {
    id: 'iso-19650-cde-naming-conventions',
    category: 'OpenBIM & ISO 19650',
    date: 'Nov 08, 2026',
    readTime: '7 min read',
    author: 'Vivek Khanal',
    role: 'BIM Coordinator',
    featured: false,
    title: 'Practical ISO 19650: Setting Up a Common Data Environment Teams Actually Follow',
    excerpt:
      'How clear Work-in-Progress, Shared, and Published gates prevent contractors from building off unapproved design models.',
    takeaways: [
      'Enforce strict status codes (S0–S4) so every linked model communicates its suitability for coordination or construction.',
      'Automate file-naming validation at upload rather than auditing folders manually.',
      'Export clean IFC 4.3 reference models at every milestone freeze.',
    ],
    body: [
      'Most project data loss happens in the gap between disciplines sharing informal working files and teams assuming those files are approved for construction. ISO 19650 solves this through four distinct information states: Work in Progress (WIP), Shared, Published, and Archived.',
      'When each discipline owns its WIP container and promotes models to Shared only after internal QA/QC checks, downstream engineers can link structural and MEP models with confidence—knowing exactly what is locked and what remains preliminary.',
    ],
  },
  {
    id: 'gis-bim-coordinate-alignment',
    category: 'GIS & Digital Twins',
    date: 'Oct 24, 2026',
    readTime: '5 min read',
    author: 'Vivek Khanal',
    role: 'BIM Coordinator',
    featured: false,
    title: 'Eliminating Coordinate Drift Between Regional GIS Terrain and Building BIM Models',
    excerpt:
      'Managing Survey Points, Project Base Points, and projected CRS transformations so vertical buildings land accurately on municipal topography.',
    takeaways: [
      'Never model far from the internal origin; link real-world Northing/Easting coordinates via Shared Coordinates.',
      'Validate elevation datums (MSL vs. local project datum) before merging DEM surfaces with foundation models.',
      'Use open GeoJSON and geo-referenced IFC schemas to federate corridor infrastructure with building assets.',
    ],
    body: [
      'Floating-point precision errors occur in 3D authoring tools when geometry is modeled hundreds of kilometers away from the internal origin. Yet civil and GIS workflows depend on exact projected coordinates to align roads, drainage culverts, and building footprints.',
      'Establishing a single geo-referenced control file early in design keeps the building geometry centered near local zero while preserving true real-world coordinates for IFC and GIS digital twin exports.',
    ],
  },
];