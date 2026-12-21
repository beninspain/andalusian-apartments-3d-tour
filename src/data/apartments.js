export const APARTMENTS = [
  {
    id: 'penthouse',
    floor: 3,
    badge: 'Featured · Fully Staged',
    title: 'Apartment 3 — The Penthouse',
    subtitle: '2 Bed · 2 Bath · Huge Wrap-Around Sea-View Terrace',
    status: 'live',
    specs: [
      '2 Bedrooms (Master + Guest)',
      '2 Bathrooms (Family Bath + En-Suite)',
      'Family Bathroom: Freestanding bath, 2× stone vessel sinks, walk-in shower, WC & backlit mirror',
      'En-Suite: Walk-in rain shower, floating vanity sink & WC',
      'Utility Room: Wall-mounted boiler, oak countertop, washer & dryer space',
      'Open-Plan Living & Dining with architectural column & pendant lighting',
      '2× Hot & Cold Air Conditioning units serving every living space',
      'Freestanding Matte-Black Pellet Burner in living room',
      'Fully Fitted Kitchen to Spec — Choose Your Own Kitchen (Small or Large)',
      '1 Huge Wrap-Around Rooftop Terrace with panoramic mountain & sea views'
    ],
    highlights: [
      { label: 'Bedrooms', value: '2' },
      { label: 'Bathrooms', value: '2' },
      { label: 'Terrace', value: 'Wrap-Around Sea View' },
      { label: 'Climate', value: '2× A/C + Pellet Burner' }
    ]
  },
  {
    id: 'apt2',
    floor: 2,
    badge: 'Second Floor · Sea View',
    title: 'Apartment 2 — Sea-View Residence',
    subtitle: '3 Bed · 2 Bath · 2 Sea-View Balconies',
    status: 'coming-soon',
    specs: [
      '3 Bedrooms',
      '2 Bathrooms (Family Bath + En-Suite)',
      'Family Bathroom: Freestanding bath, 2× sinks, walk-in shower, WC & mirror',
      'En-Suite: Walk-in shower, sink & WC',
      'Utility Room with boiler & countertop',
      'Open-Plan Living Space & Kitchen with 3 French balcony doors',
      '2× Hot & Cold Air Conditioning units serving every living space',
      'Pellet Burner in the living room',
      'Fully Fitted Kitchen to Spec — Choose Your Own Kitchen',
      '2 Balconies with panoramic sea & valley views'
    ],
    highlights: [
      { label: 'Bedrooms', value: '3' },
      { label: 'Bathrooms', value: '2' },
      { label: 'Balconies', value: '2× Sea View' },
      { label: 'Climate', value: '2× A/C + Pellet Burner' }
    ]
  },
  {
    id: 'apt1',
    floor: 1,
    badge: 'First Floor · 3-Bed Family',
    title: 'Apartment 1 — Garden-Level Residence',
    subtitle: '3 Bed · 2 Bath · 2 Balconies',
    status: 'coming-soon',
    specs: [
      '3 Bedrooms',
      '2 Bathrooms (Family Bath + En-Suite)',
      'Family Bathroom: Freestanding bath, 2× sinks, walk-in shower, WC & mirror',
      'En-Suite: Walk-in shower, sink & WC',
      'Utility Room with boiler & countertop',
      'Open-Plan Living Space & Kitchen',
      '2× Hot & Cold Air Conditioning units serving every living space',
      'Pellet Burner in the living room',
      'Fully Fitted Kitchen to Spec — Choose Your Own Kitchen',
      '2 Private Balconies'
    ],
    highlights: [
      { label: 'Bedrooms', value: '3' },
      { label: 'Bathrooms', value: '2' },
      { label: 'Balconies', value: '2× Private' },
      { label: 'Climate', value: '2× A/C + Pellet Burner' }
    ]
  }
];

export const PENTHOUSE_ROOMS = [
  {
    id: 'living-1',
    name: 'Open-Plan Lounge',
    shortName: 'Lounge',
    tag: 'Living Space · 360° Live',
    description: 'Sun-drenched open-plan living room with anthracite terrace doors, architectural round column, linear wood-and-black pendants, freestanding pellet burner, and warm Modern Mediterranean styling.',
    raw: './media/raw/penthouse-living-1.jpg',
    staged: './media/staged/penthouse-living-1.jpg',
    splat3d: { url: './media/splats/penthouse-living.spz', expectedPath: 'public/media/splats/penthouse-living.spz' },
    pano360: {
      url: './media/pano360/penthouse-living-360.jpg',
      initialYaw: -135,
      initialPitch: -3,
      initialFov: 54,
      hotspots: [
        { label: 'Dining & Kitchen Alcove', yaw: 2, pitch: -8, kind: 'floor', lookTo: { yaw: 2, pitch: -5, fov: 50 } },
        { label: 'Pellet Burner & Hallway', yaw: -54, pitch: -4, lookTo: { yaw: -54, pitch: -2, fov: 50 } },
        { label: 'Sea-View Terrace Doors', yaw: -130, pitch: -2, lookTo: { yaw: -130, pitch: -2, fov: 52 } },
        { label: 'Sofa & Lounge Corner', yaw: 168, pitch: -10, kind: 'floor', lookTo: { yaw: 168, pitch: -6, fov: 54 } }
      ]
    },
    hotspot3D: { x: 1.05, y: 7.6, z: 1.85 },
    camera3D: { pos: [5.2, 10.8, 8.0], target: [1.0, 7.2, 1.8] }
  },
  {
    id: 'living-2',
    name: 'Dining & Living Panorama',
    shortName: 'Dining',
    tag: 'Living & Dining · 360° Live',
    description: 'Expansive sightline across the dining and lounge zones featuring a 6-seat light-oak dining table, gallery wall art, ceramic console, and seamless indoor-outdoor flow to the terrace.',
    raw: './media/raw/penthouse-living-2.jpg',
    staged: './media/staged/penthouse-living-2.jpg',
    splat3d: { url: './media/splats/penthouse-living.spz', expectedPath: 'public/media/splats/penthouse-living.spz' },
    pano360: {
      url: './media/pano360/penthouse-living-360.jpg',
      initialYaw: 4,
      initialPitch: -5,
      initialFov: 54,
      hotspots: [
        { label: 'Fitted White-Gloss Kitchen', yaw: 2, pitch: -3, lookTo: { yaw: 2, pitch: -2, fov: 42 } },
        { label: 'Pellet Burner & Hallway', yaw: -54, pitch: -4, lookTo: { yaw: -54, pitch: -2, fov: 50 } },
        { label: 'Sea-View Terrace Doors', yaw: -130, pitch: -2, kind: 'floor', lookTo: { yaw: -130, pitch: -2, fov: 52 } },
        { label: 'Sofa & Lounge Zone', yaw: 168, pitch: -10, kind: 'floor', lookTo: { yaw: 168, pitch: -6, fov: 54 } }
      ]
    },
    hotspot3D: { x: -2.65, y: 7.6, z: 0.35 },
    camera3D: { pos: [-5.8, 10.8, 6.8], target: [-2.6, 7.2, 0.3] }
  },
  {
    id: 'kitchen',
    name: 'Penthouse Large L-Shaped Kitchen',
    shortName: 'Kitchen',
    tag: 'Penthouse Spec',
    description: 'Large wall-to-wall L-shaped designer kitchen (4.0m × 2.6m) fitted cleanly into the Penthouse alcove: handleless white gloss PET cabinetry, honed matt black granite worktops & recessed kickboards, continuous upper cabinets with warm under-cabinet LEDs, integrated fridge tower, induction hob with concealed extractor, and tall oven/microwave tower.',
    raw: './media/raw/penthouse-kitchen.jpg',
    staged: './media/staged/penthouse-kitchen.jpg',
    splat3d: { url: './media/splats/penthouse-living.spz', expectedPath: 'public/media/splats/penthouse-living.spz' },
    hotspot3D: { x: -3.45, y: 7.7, z: -2.0 },
    camera3D: { pos: [-5.8, 10.8, -7.2], target: [-3.4, 7.2, -1.9] }
  },
  {
    id: 'terrace-1',
    name: 'Wrap-Around Sea-View Terrace',
    shortName: 'Terrace Lounge',
    tag: 'Outdoor Living',
    description: 'Huge open-sky rooftop terrace finished in Andalusian terracotta tiles and white balustrades, staged with teak outdoor lounge seating, Mediterranean olive planters, and unobstructed mountain & sea views.',
    raw: './media/raw/penthouse-terrace-1.jpg',
    staged: './media/staged/penthouse-terrace-1.jpg',
    splat3d: { url: './media/splats/penthouse-terrace.spz', expectedPath: 'public/media/splats/penthouse-terrace.spz' },
    hotspot3D: { x: -5.5, y: 7.5, z: 2.0 },
    camera3D: { pos: [-11.5, 10.4, 8.0], target: [-5.3, 7.1, 1.8] }
  },
  {
    id: 'terrace-2',
    name: 'Al-Fresco Terrace Dining',
    shortName: 'Terrace Dining',
    tag: 'Outdoor Dining',
    description: 'Sunlit wrap-around terrace walkway styled with a 6-seater teak outdoor dining table right outside the living room sliding doors, flanked by potted olive trees and lavender.',
    raw: './media/raw/penthouse-terrace-2.jpg',
    staged: './media/staged/penthouse-terrace-2.jpg',
    splat3d: { url: './media/splats/penthouse-terrace.spz', expectedPath: 'public/media/splats/penthouse-terrace.spz' },
    hotspot3D: { x: -1.8, y: 7.5, z: 2.85 },
    camera3D: { pos: [-3.8, 10.2, 8.8], target: [-1.8, 7.1, 2.7] }
  },
  {
    id: 'master-bed',
    name: 'Master Suite',
    shortName: 'Master Bed',
    tag: 'Bedroom 1',
    description: 'Serene principal bedroom with private terrace access, oatmeal-linen upholstered king bed, oak nightstands, abstract canvas art, sheer linen drapes, and discreet wall-mounted A/C.',
    raw: './media/raw/penthouse-master-bed.jpg',
    staged: './media/staged/penthouse-master-bed.jpg',
    splat3d: { url: './media/splats/penthouse-master-bed.spz', expectedPath: 'public/media/splats/penthouse-master-bed.spz' },
    hotspot3D: { x: -6.15, y: 7.6, z: -1.25 },
    camera3D: { pos: [-11.5, 10.8, -4.8], target: [-6.0, 7.2, -1.2] }
  },
  {
    id: 'ensuite',
    name: 'Master En-Suite',
    shortName: 'En-Suite',
    tag: 'Bathroom 2',
    description: 'Spa-inspired en-suite featuring a walk-in matte-black rain shower, floating vanity with vessel sink, backlit black-framed LED mirror, and warm sand porcelain tiling.',
    raw: './media/raw/penthouse-ensuite.jpg',
    staged: './media/staged/penthouse-ensuite.jpg',
    splat3d: { url: './media/splats/penthouse-ensuite.spz', expectedPath: 'public/media/splats/penthouse-ensuite.spz' },
    hotspot3D: { x: -5.55, y: 7.6, z: -2.95 },
    camera3D: { pos: [-9.2, 10.8, -8.2], target: [-5.5, 7.2, -2.9] }
  },
  {
    id: 'family-bath',
    name: 'Family Spa Bathroom',
    shortName: 'Family Bath',
    tag: 'Bathroom 1',
    description: 'Generous family bathroom with freestanding oval tub, solid-wood vanity with twin carved stone vessel sinks, walk-in rain shower, backlit mirror, and woven rattan ceiling pendant.',
    raw: './media/raw/penthouse-family-bath.jpg',
    staged: './media/staged/penthouse-family-bath.jpg',
    splat3d: { url: './media/splats/penthouse-family-bath.spz', expectedPath: 'public/media/splats/penthouse-family-bath.spz' },
    hotspot3D: { x: 0.45, y: 7.6, z: -0.95 },
    camera3D: { pos: [1.6, 10.8, -7.2], target: [0.45, 7.2, -0.9] }
  },
  {
    id: 'utility',
    name: 'Kitted-Out Utility Room',
    shortName: 'Utility',
    tag: 'Laundry & Tech',
    description: 'Dedicated utility & laundry room fitted with wall-mounted electric boiler, full-length oak worktop, side-by-side front-loading washer & heat-pump dryer, floating shelves, and woven storage.',
    raw: './media/raw/penthouse-utility.jpg',
    staged: './media/staged/penthouse-utility.jpg',
    splat3d: { url: './media/splats/penthouse-utility.spz', expectedPath: 'public/media/splats/penthouse-utility.spz' },
    hotspot3D: { x: 2.75, y: 7.6, z: -0.3 },
    camera3D: { pos: [5.4, 10.8, -6.4], target: [2.7, 7.2, -0.3] }
  },
  {
    id: 'bed2',
    name: 'Guest Bedroom',
    shortName: 'Bedroom 2',
    tag: 'Bedroom 2',
    description: 'Bright second bedroom finished with warm sand & white linen bedding, woven natural headboard, light-oak nightstands, framed modern artwork, and dual black-framed windows.',
    raw: './media/raw/penthouse-bed2.jpg',
    staged: './media/staged/penthouse-bed2.jpg',
    splat3d: { url: './media/splats/penthouse-bed2.spz', expectedPath: 'public/media/splats/penthouse-bed2.spz' },
    hotspot3D: { x: 4.45, y: 7.6, z: 2.55 },
    camera3D: { pos: [10.8, 10.6, 5.2], target: [4.4, 7.2, 2.5] }
  },
  {
    id: 'exterior',
    name: 'Andalusian Residence Exterior',
    shortName: 'Exterior',
    tag: '3-Storey Building',
    description: 'Traditional whitewashed Andalusian façade with ochre architectural trim, terracotta roofline, private ground-floor garage & storage rooms, and three full-floor apartments.',
    raw: './media/raw/exterior-street.jpg',
    staged: './media/staged/exterior-street.jpg',
    hotspot3D: { x: 5.8, y: 3.4, z: 2.4 },
    camera3D: { pos: [14.2, 8.8, 15.6], target: [-0.2, 4.8, 0.2] }
  }
];

export const KITCHEN_OPTIONS = {
  large: {
    id: 'large',
    name: 'Penthouse Large L-Shaped Kitchen',
    dimensions: 'Apartment 3 (Penthouse) · 4,000 × 2,600 mm',
    summary: 'Fitted to Apartment 3 (Penthouse): continuous 900mm white gloss handleless upper & base cabinetry around both legs of the alcove, honed matt black granite worktops & kickboards, concealed integrated extractor, tall fridge-freezer tower, and waist-height oven & microwave tower.',
    features: [
      'Designed specifically for Apartment 3 — The Penthouse',
      '4.0m sink & prep run + 2.6m cooking return',
      'Honed matt black granite worktops & 100mm recessed kickboards',
      'Integrated tall fridge-freezer + dedicated oven/microwave tower',
      'Concealed stainless mesh extractor & continuous under-cabinet LED strip'
    ],
    views: [
      { label: 'Hero 3/4 View', src: './media/kitchens/large-kitchen-photoreal.jpg' },
      { label: 'Along Sink Run', src: './media/kitchens/large-kitchen-02.jpg' },
      { label: 'Toward Fridge Tower', src: './media/kitchens/large-kitchen-03.jpg' },
      { label: 'Elevated Layout', src: './media/kitchens/large-kitchen-04.jpg' },
      { label: 'Hob & Concealed Hood', src: './media/kitchens/large-kitchen-05.jpg' }
    ]
  },
  small: {
    id: 'small',
    name: 'Compact Peninsula Kitchen',
    dimensions: 'Apartments 1 & 2 · 4,400 × 3,000 mm',
    summary: 'Fitted to Apartments 1 & 2 (Floors 1 & 2): open-plan peninsula configuration maximizing floor flow, featuring handleless white gloss PET fronts, honed matt black granite worktops & plinths, statement T-shaped chimney hood, built-in microwave bay, and integrated fridge tower.',
    features: [
      'Designed for Apartments 1 & 2 (Floors 1 & 2)',
      '1.8m projecting peninsula creating an open culinary zone',
      'Honed matt black granite worktops & 100mm recessed kickboards',
      'Undercounter oven + induction hob with T-shaped chimney extractor',
      'Integrated dishwasher, sink cabinet, built-in microwave & 600mm fridge tower'
    ],
    views: [
      { label: 'Hero Frontal View', src: './media/kitchens/small-kitchen-photoreal.jpg' },
      { label: 'From Right Aisle', src: './media/kitchens/small-kitchen-02.jpg' },
      { label: 'From Left Passage', src: './media/kitchens/small-kitchen-03.jpg' },
      { label: 'Elevated Layout', src: './media/kitchens/small-kitchen-04.jpg' },
      { label: 'Coffee & Cooking Detail', src: './media/kitchens/small-kitchen-05.jpg' }
    ]
  }
};
