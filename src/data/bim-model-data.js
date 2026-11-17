export const BIM_CONFIG = {
  H: 3.8, // Typical commercial floor-to-floor height (meters)
  H_LOBBY: 4.8, // Grand ground concourse height
  campusWidth: 180, // Total campus breadth along X (meters)
  campusDepth: 156, // Total campus depth along Y (meters)
  totalStoreys: 15,
  totalGfa: '208,600 m²',
  centerPoint: [90.0, 70.0, 28.0],

  // 5 Coordinated Campus Blocks
  blocks: [
    { id: 'block_a', code: 'BLK-A', name: 'Grand Central Headquarters Tower', storeys: 15, gfa: '31,000 m²', bounds: [66, 46, 114, 94] },
    { id: 'block_b', code: 'BLK-B', name: 'North Technology & Innovation Tower', storeys: 15, gfa: '28,800 m²', bounds: [66, 102, 114, 142] },
    { id: 'block_c', code: 'BLK-C', name: 'South Financial & Exchange Center', storeys: 15, gfa: '28,800 m²', bounds: [66, -2, 114, 38] },
    { id: 'block_d', code: 'BLK-D', name: 'East Life-Sciences & R&D Pavilion', storeys: 15, gfa: '54,000 m²', bounds: [126, 22, 174, 118] },
    { id: 'block_e', code: 'BLK-E', name: 'West Executive Concourse & Galleria', storeys: 15, gfa: '54,000 m²', bounds: [6, 22, 54, 118] }
  ],

  // 15 Complete Storey Levels (Ground + 14 Upper Levels)
  storeys: [
    { id: 'all', name: 'All Storeys (15 Levels · 5 Blocks · ~200k m²)', elevation: 0.0, height: 58.8 },
    { id: 0, name: 'Level 0 — Grand Ground Concourse & Atrium', elevation: 0.0, height: 4.8 },
    { id: 1, name: 'Level 1 — Podium & Retail Galleria', elevation: 4.8, height: 3.8 },
    { id: 2, name: 'Level 2 — Commercial Podium & Skywalks', elevation: 8.6, height: 3.8 },
    { id: 3, name: 'Level 3 — Corporate Office Suites', elevation: 12.4, height: 3.8 },
    { id: 4, name: 'Level 4 — Corporate Office Suites', elevation: 16.2, height: 3.8 },
    { id: 5, name: 'Level 5 — High-Tech R&D Suites', elevation: 20.0, height: 3.8 },
    { id: 6, name: 'Level 6 — Skybridge Nexus Level', elevation: 23.8, height: 3.8 },
    { id: 7, name: 'Level 7 — Mid-Rise Transfer & Mechanical', elevation: 27.6, height: 3.8 },
    { id: 8, name: 'Level 8 — Mid-Rise Commercial', elevation: 31.4, height: 3.8 },
    { id: 9, name: 'Level 9 — Mid-Rise Commercial', elevation: 35.2, height: 3.8 },
    { id: 10, name: 'Level 10 — High-Rise Skybridge & Terraces', elevation: 39.0, height: 3.8 },
    { id: 11, name: 'Level 11 — High-Rise Executive Suites', elevation: 42.8, height: 3.8 },
    { id: 12, name: 'Level 12 — Executive Sky-Terraces', elevation: 46.6, height: 3.8 },
    { id: 13, name: 'Level 13 — Penthouse & Boardrooms', elevation: 50.4, height: 3.8 },
    { id: 14, name: 'Level 14 — Rooftop Central Plant & Heliport', elevation: 54.2, height: 4.6 }
  ],

  layers: [
    { id: 'arch', name: 'Architecture & Envelope', color: '#4DA2EC', fill: 'rgba(77, 162, 236, 0.25)', defaultOn: true },
    { id: 'fac', name: 'Facade & Masonry', color: '#C8644A', fill: 'rgba(200, 100, 74, 0.25)', defaultOn: true },
    { id: 'str', name: 'Structural Frame', color: '#8899AA', fill: 'rgba(136, 153, 170, 0.25)', defaultOn: true },
    { id: 'hvac', name: 'HVAC Mechanical', color: '#38BDF8', fill: 'rgba(56, 189, 248, 0.25)', defaultOn: true },
    { id: 'pipe', name: 'Chilled Water & Hydronics', color: '#3B82F6', fill: 'rgba(59, 130, 246, 0.25)', defaultOn: true },
    { id: 'fire', name: 'Fire Protection Sprinklers', color: '#EF4444', fill: 'rgba(239, 68, 68, 0.25)', defaultOn: true },
    { id: 'elec', name: 'Electrical & Cable Trays', color: '#F59E0B', fill: 'rgba(245, 158, 11, 0.25)', defaultOn: true }
  ],

  clashes: [
    {
      id: 'clash-0',
      code: 'CLASH-01',
      title: 'Block A Primary Supply Air Duct vs RC Transfer Girder',
      storey: 3,
      storeyName: 'Level 3 Corporate Office Suites',
      grid: 'Grid A-C3 (Block A Central Core)',
      location: [90.0, 70.0, 15.6],
      bb: [88.8, 69.4, 15.2, 91.2, 70.6, 16.0],
      severity: 'Critical Hard Clash',
      status: 'Open / Assigned to HVAC Lead',
      disciplines: ['HVAC', 'Structure'],
      elementA: {
        name: 'Primary Supply Air Duct (Rectangular Header)',
        ifcClass: 'IfcDuctSegment',
        spec: 'Galvanized Sheet Steel 1600 x 800 mm (DW144 Class B)',
        guid: '3aB8xQ2Z18vP9eKm_L0114',
        system: 'HVAC Supply Air Primary Header (SA-03)'
      },
      elementB: {
        name: 'Transverse Concrete Transfer Girder',
        ifcClass: 'IfcBeam',
        spec: 'Post-Tensioned RC Transfer Girder 500 x 900 mm (C45/55)',
        guid: '1fG7kL9W02rT5vBn_S0883',
        system: 'Structural Primary Framing'
      },
      description: 'The horizontal primary 1600x800mm supply air duct directly intersects the bottom 300mm of the post-tensioned transfer girder, clashing with bonded rebar tendons.',
      recommendation: 'Split into twin 900x550mm shallow ducts hugging girder soffit, or coordinate a cast-in oval penetration sleeve with certified structural PE endorsement.'
    },
    {
      id: 'clash-1',
      code: 'CLASH-02',
      title: 'Block B Data & Comms Riser vs Chilled Water Supply Riser',
      storey: 6,
      storeyName: 'Level 6 Skybridge Nexus Level',
      grid: 'Grid B-N2 (Block B North Core)',
      location: [90.0, 122.0, 26.8],
      bb: [89.4, 121.5, 26.4, 90.6, 122.5, 27.2],
      severity: 'Major Service Clearance Clash',
      status: 'Open / Requires RFI #204',
      disciplines: ['Electrical', 'Plumbing'],
      elementA: {
        name: 'Double-Tier Low-Voltage Data Containment Riser',
        ifcClass: 'IfcCableCarrierSegment',
        spec: 'Galvanized Perforated Steel Tray 600 x 100 mm',
        guid: '9qR4mP8X33vC1wTn_P0452',
        system: 'Telecommunications & High-Speed Fiber Backbone'
      },
      elementB: {
        name: 'Chilled Water Primary Supply Riser (DN250)',
        ifcClass: 'IfcPipeSegment',
        spec: 'Insulated Carbon Steel DN250 (10-inch) with vapor barrier',
        guid: '2kH6vT5Q88yM3xPz_S0120',
        system: 'CHWS (Chilled Water Supply)'
      },
      description: 'The vertical high-speed fiber data tray infringes within 100mm of the insulated chilled water riser, violating minimum moisture clearance standards in electrical shafts.',
      recommendation: 'Offset the data tray by 350mm to the opposite shaft wall and install an impermeable stainless drip tray barrier below pipe joint fittings.'
    },
    {
      id: 'clash-2',
      code: 'CLASH-03',
      title: 'Block C Heavy Busduct vs Fire Sprinkler Zone Main',
      storey: 0,
      storeyName: 'Level 0 Grand Ground Concourse',
      grid: 'Grid C-S1 (Block C South Concourse)',
      location: [90.0, 18.0, 4.2],
      bb: [89.2, 17.5, 4.0, 90.8, 18.5, 4.5],
      severity: 'Moderate Clearance Conflict',
      status: 'Pending Coordination Signoff',
      disciplines: ['Electrical', 'Fire Protection'],
      elementA: {
        name: '1600A Cast-Resin Electrical Busduct Trunking',
        ifcClass: 'IfcElectricDistributionBoard',
        spec: 'IP68 Cast Resin Sandwich Busway 1600A 400V',
        guid: '7yU3eW5R91bV8mKx_E0772',
        system: 'Primary Low-Voltage Distribution'
      },
      elementB: {
        name: 'Wet Chemical Fire Sprinkler Distribution Main',
        ifcClass: 'IfcPipeSegment',
        spec: 'Black Steel Schedule 40 DN150 (6-inch)',
        guid: '4tO9iU2A11nE7rQw_F0338',
        system: 'Wet Chemical Fire Suppression'
      },
      description: 'The horizontal busduct trunking passes directly beneath a threaded mechanical coupling on the 6-inch sprinkler header, failing NFPA 13 drip-zone safety rules.',
      recommendation: 'Invert the relative elevation: route busduct 300mm above the sprinkler line or apply welded seamless piping across the 2-meter electrical crossing zone.'
    },
    {
      id: 'clash-3',
      code: 'CLASH-04',
      title: 'Block D Laboratory Fume Exhaust vs Structural Wind Truss',
      storey: 8,
      storeyName: 'Level 8 Mid-Rise Commercial',
      grid: 'Grid D-E2 (Block D East Wing)',
      location: [150.0, 70.0, 34.6],
      bb: [149.2, 69.4, 34.2, 150.8, 70.6, 35.0],
      severity: 'Critical Hard Clash',
      status: 'Under Review by Structural & MEP Teams',
      disciplines: ['HVAC', 'Structure'],
      elementA: {
        name: 'Stainless Steel Chemical Exhaust Duct',
        ifcClass: 'IfcDuctSegment',
        spec: '316L Stainless Steel Welded Round Duct 900 mm dia',
        guid: '5mK2pL8J66sD4vWx_M0991',
        system: 'Specialized Laboratory Exhaust (LE-04)'
      },
      elementB: {
        name: 'Diagonal Structural Wind Bracing Strut',
        ifcClass: 'IfcMember',
        spec: 'Heavy Welded Box Section 400 x 400 x 25 mm (S355JR)',
        guid: '8vC4nB1Z99kQ2eRm_A0553',
        system: 'Lateral Wind & Seismic Resisting System'
      },
      description: 'The 900mm diameter stainless fume exhaust duct bisects the diagonal structural wind strut at midpoint, causing physical member intersection.',
      recommendation: 'Re-route exhaust duct horizontally around the exterior perimeter bay with twin 45-degree smooth radius elbows.'
    },
    {
      id: 'clash-4',
      code: 'CLASH-05',
      title: 'Block E West Skybridge Expansion Joint vs Power Feeder Trapeze',
      storey: 10,
      storeyName: 'Level 10 High-Rise Skybridge & Terraces',
      grid: 'Grid E-W3 (Skybridge West Link)',
      location: [60.0, 70.0, 42.2],
      bb: [59.2, 69.5, 41.8, 60.8, 70.5, 42.6],
      severity: 'Major Movement Clearance Clash',
      status: 'Open / Assigned to Structural Specialist',
      disciplines: ['Electrical', 'Architecture'],
      elementA: {
        name: 'High-Voltage 11kV Substation Feed Conduits',
        ifcClass: 'IfcCableCarrierSegment',
        spec: 'Continuous Rigid Aluminum Cable Tray 450 mm',
        guid: '6vN2yT9L14kP7rQm_E0329',
        system: 'Inter-Block 11kV Redundant Power Ring'
      },
      elementB: {
        name: 'Skybridge Structural Seismic Expansion Joint Cover',
        ifcClass: 'IfcBuildingElementProxy',
        spec: 'Multi-Directional Seismic Joint Assembly ±150 mm travel',
        guid: '3pL5wX8B22mT9vKn_A0912',
        system: 'Architectural & Structural Expansion Control'
      },
      description: 'Rigid continuous cable tray crosses the 150mm structural seismic movement joint without flexible braided bonding or cable expansion loops.',
      recommendation: 'Provide 600mm generous flexible S-curve cable expansion loops and articulated tray bridge transitions across the seismic gap.'
    }
  ]
};

// Returns IFC metadata and engineering parameters for any modeled component
export function getBimElementMetadata(component) {
  const defaults = {
    guid: '2bX9kM4Z18vT9eQm_' + Math.abs(component.id || 100).toString(36),
    lod: 'LOD 350',
    phase: 'New Construction',
    status: 'Design Verified',
    fireRating: '120 Minutes (REI 120)',
    omniClass: '23-13 00 00 Structural Framing',
    uniClass: 'Pr_20_85_15_05 Concrete Columns',
    uValue: 'N/A'
  };

  switch (component.layer) {
    case 'str':
      return {
        ...defaults,
        ifcClass: component.name.includes('Column') ? 'IfcColumn' : component.name.includes('Beam') || component.name.includes('Girder') ? 'IfcBeam' : component.name.includes('Slab') ? 'IfcSlab' : 'IfcWall',
        lod: 'LOD 400 (Fabrication / Rebar Detailing)',
        omniClass: '23-13 23 Cast-in-Place Concrete Framing',
        uniClass: 'Pr_20_85_15 Concrete Framing Components',
        fireRating: '120–180 Minutes (EN 13501-2)',
        concreteGrade: 'C40/50 Self-Compacting High-Strength Concrete',
        rebarRatio: '210 kg/m³ high-yield rebar B500B'
      };
    case 'fac':
      return {
        ...defaults,
        ifcClass: 'IfcCovering',
        lod: 'LOD 350',
        omniClass: '23-15 11 Masonry Wall Construction',
        uniClass: 'Pr_25_71_53 Masonry Units',
        fireRating: '240 Minutes',
        uValue: '0.16 W/m²·K (Continuous Cavity Insulation)',
        acousticRating: 'Rw 56 dB'
      };
    case 'arch':
      return {
        ...defaults,
        ifcClass: component.name.includes('Glazing') || component.name.includes('Curtain') ? 'IfcCurtainWall' : component.name.includes('Balustrade') ? 'IfcRailing' : 'IfcBuildingElementProxy',
        lod: 'LOD 350',
        omniClass: '23-17 13 Architectural Glazing & Railings',
        uniClass: 'Pr_30_59_36 Glazed Units',
        uValue: '1.0 W/m²·K (Argon-filled Low-E Triple Glazing)',
        solarHeatGain: 'g-value 0.32'
      };
    case 'hvac':
      return {
        ...defaults,
        ifcClass: component.name.includes('AHU') ? 'IfcUnitaryEquipment' : 'IfcDuctSegment',
        lod: 'LOD 350',
        omniClass: '23-31 00 HVAC Distribution',
        uniClass: 'Pr_60_65_24 Ductwork',
        fireRating: 'Motorized fire-smoke dampers at compartment boundaries',
        airflowVelocity: '6.2 m/s primary / 4.2 m/s branches',
        pressureDrop: '0.95 Pa/m'
      };
    case 'pipe':
      return {
        ...defaults,
        ifcClass: component.name.includes('Chiller') ? 'IfcChiller' : 'IfcPipeSegment',
        lod: 'LOD 350',
        omniClass: '23-21 00 Hydronic Piping',
        uniClass: 'Pr_65_52_63 Pipework Systems',
        operatingPressure: '16 bar test pressure (PN16)',
        testMedium: 'Treated chilled water (5.5°C supply / 11.5°C return)'
      };
    case 'fire':
      return {
        ...defaults,
        ifcClass: component.name.includes('Sprinkler') ? 'IfcFireSuppressionTerminal' : 'IfcPipeSegment',
        lod: 'LOD 400',
        omniClass: '23-29 00 Fire Protection Systems',
        uniClass: 'Pr_65_54_31 Fire Sprinkler Systems',
        hazardClass: 'Ordinary Hazard Group 2 (OH2)',
        kFactor: 'K115 (8.0 gpm/psi½)'
      };
    case 'elec':
      return {
        ...defaults,
        ifcClass: component.name.includes('Tray') ? 'IfcCableCarrierSegment' : 'IfcElectricDistributionBoard',
        lod: 'LOD 350',
        omniClass: '23-27 00 Electrical Distribution',
        uniClass: 'Pr_65_70_11 Cable Support Systems',
        voltageRating: '11kV / 400V 3-Phase 50Hz Substation Feed',
        containmentFill: '40% maximum permissible cable load factor'
      };
    default:
      return defaults;
  }
}
