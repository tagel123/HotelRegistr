// ES 3808-1:2014 Hotels – Rating Requirements and Classification, encoded for assessment.
// Descriptions are condensed paraphrases of the standard's criteria for inspector use.
// Part types: ['p', label, [[pts, text], ...]] = pick one option; ['t', pts, text] = tick if present.
// An option whose text starts with '!' is the standard's "unacceptable" level (triggers the 3-month remedy rule).
const L = (...lv) => ['p', 'Level', lv];
const STANDARD = {
  code: 'ES 3808-1:2014',
  title: 'Hotels – Rating Requirements and Classification',
  thresholds: [ // minimum % in BOTH sections
    { star: 6, label: '5★ Deluxe', min: 90 },
    { star: 5, label: '5★', min: 80 },
    { star: 4, label: '4★', min: 70 },
    { star: 3, label: '3★', min: 60 },
    { star: 2, label: '2★', min: 50 },
    { star: 1, label: '1★', min: 30 },
  ],
  remedyMonths: 3,
  sections: [
    { id: 'S1', name: 'Section 1 · Standard criteria' },
    { id: 'S2', name: 'Section 2 · Category-specific criteria' },
  ],
  // Mandatory requirements: stars = the star levels for which the item is compulsory (6 = 5★ Deluxe).
  mandatory: [
    { id: 'm_rooms', cat: 'Entry', text: 'At least 10 guest rooms', stars: [1,2,3,4,5,6], auto: 'rooms' },
    { id: 'm_statutory', cat: 'Entry', text: 'All statutory requirements met (health, safety & security, fire, environment/waste) with certified documentary evidence', stars: [1,2,3,4,5,6] },
    { id: 'm_hygiene', cat: 'Entry', text: 'Kitchen and public-area hygiene and sanitation at a high standard', stars: [1,2,3,4,5,6] },
    { id: 'm_staff', cat: 'Entry', text: 'Skilled, qualified and certified staff', stars: [1,2,3,4,5,6] },
    { id: 'm_barrest', cat: 'Entry', text: 'At least one bar and one restaurant', stars: [1,2,3,4,5,6] },
    { id: 'm_service7', cat: 'Entry', text: 'Rooms serviced 7 days a week (linen/towel change, rubbish removal, cleaning)', stars: [1,2,3,4,5,6] },
    { id: 'm_reception', cat: 'Entry', text: 'Formal, separate and independent reception area/desk', stars: [1,2,3,4,5,6] },
    { id: 'm_ensuite', cat: 'Entry', text: 'Bathroom en-suite or adjacent to the room and dedicated to its guests', stars: [1,2,3,4,5,6] },
    { id: 'm_24h', cat: 'Entry', text: 'On-site representative contactable 24/7; breakfast, lunch, dinner and beverages served from outlets on the property', stars: [1,2,3,4,5,6] },
    { id: 'm_exterior', cat: 'Exterior', text: 'Exterior lighting, functional drainage system and signage', stars: [1,2,3,4,5,6] },
    { id: 'm_beds', cat: 'Bedrooms', text: 'Bed sizes: single ≥ 0.90 × 1.90 m, double ≥ 1.80 × 1.90 m', stars: [1,2,3,4,5,6] },
    { id: 'm_beds45', cat: 'Bedrooms', text: 'Double beds ≥ 1.80 × 2.00 m (4★ and 5★)', stars: [4,5,6] },
    { id: 'm_roomlight', cat: 'Bedrooms', text: 'Appropriate lighting in all rooms with well-fitted, safe switches', stars: [1,2,3,4,5,6] },
    { id: 'm_roomsize', cat: 'Bedrooms', text: 'Guest room size at least 15 m²', stars: [1,2,3,4,5,6] },
    { id: 'm_smoking', cat: 'Public areas', text: 'Separate smoking room', stars: [3,4,5,6] },
    { id: 'm_dinecap', cat: 'Bar & dining', text: 'Dining room can seat 100% of bedroom guests', stars: [1,2,3,4,5,6] },
    { id: 'm_dinefurn', cat: 'Bar & dining', text: 'Well-kept, maintained chairs and tables in bar and dining rooms', stars: [1,2,3,4,5,6] },
    { id: 'm_uniform', cat: 'Service', text: 'Clean, neat uniforms with proper staff identification', stars: [1,2,3,4,5,6] },
    { id: 'm_reserv', cat: 'Service', text: 'Documented reservation system', stars: [3,4,5,6] },
    { id: 'm_porter', cat: 'Service', text: 'Regular porterage service', stars: [3,4,5,6] },
    { id: 'm_roomsvc', cat: 'Service', text: 'Room service facilities', stars: [3,4,5,6] },
    { id: 'm_drycl', cat: 'Service', text: 'Dry-cleaning service', stars: [4,5,6] },
    { id: 'm_business', cat: 'Service', text: 'Business centre', stars: [3,4,5,6] },
    { id: 'm_kitchen', cat: 'Kitchen', text: 'Kitchen located next to the restaurant', stars: [1,2,3,4,5,6] },
    { id: 'm_gm', cat: 'Staff', text: 'Qualified, experienced professional general manager', stars: [1,2,3,4,5,6] },
  ],
  categories: [
  { id: 'ext', no: 1, section: 'S1', name: 'Exterior', docMax: 70, items: [
    { id: 'ext.bld', name: 'Building exterior', max: 20, parts: [L(
      [20, 'Modern building or well-preserved historic structure; strong lighting; clear, attractive signage around the property; distinctive architecture'],
      [16, 'New-looking, unweathered building (older buildings with harmonised paintwork); quality external lighting; clear signage'],
      [12, 'High-quality paint, stone or brickwork; some natural weathering; some added external features'],
      [10, 'Windows, drains etc. functional; no obvious structural defects; plain features'],
      [8, 'Paintwork well applied and clean; signage readable'],
      [0, '!Neglected, shabby, peeling paintwork'])] },
    { id: 'ext.grd', name: 'Grounds and gardens', max: 15, parts: [L(
      [15, 'Year-round garden service; well-tended garden; even, well-lit paths and driveway; no litter; high-quality weather-resistant garden furniture'],
      [12, 'Pleasant, tidy garden all year; no clutter around service areas; good lighting and driveway; quality furniture'],
      [9, 'Neat gardens with good design; comfortable good-quality garden furniture'],
      [7, 'No overgrown areas near the building; some attempt at design; external lighting maintained'],
      [6, 'Gardens and enclosed area tidy; basic garden furniture'],
      [0, '!Neglected and overgrown; potholed driveway; rubbish; poor lighting'])] },
    { id: 'ext.park', name: 'Parking, access, signage & points of entry', max: 20, parts: [L(
      [20, 'Valet service and enough covered parking in a secure area near accommodation; illuminated directional signage; hard-surfaced, marked bays'],
      [16, 'Marked hard-surfaced bays in a secure area; entrance canopy; separate staff/delivery entrance; good lighting and signage'],
      [12, 'Lighting between parking and accommodation; compacted surfaces'],
      [10, 'Lighting between parking and accommodation'],
      [8, 'Property signage and sufficient parking'],
      [0, '!Potholes or unsafe gravel; no or poor signage; too few parking spaces'])] },
    { id: 'ext.sec', name: 'Safety and security (exterior)', max: 15, parts: [L(
      [12, 'Lit pathways; security person on site 24 h; emergency information in English with pictograms; intercom; lockable security doors/gates; controlled access'],
      [10, 'Lit pathways; security person on call 24 h; emergency and after-hours info in English with pictograms; controlled access'],
      [8, 'Lit pathways; security contactable in emergencies; alarm systems/burglar bars on all doors and windows'],
      [6, 'Good lighting for a secure environment'],
      [5, 'Lockable doors and burglar bars on main doors only'],
      [0, '!No security measures; uncontrolled access; bad lighting']),
      ['t', 5, 'Well-positioned CCTV covering external and internal areas (additional points)']] },
  ]},
  { id: 'bed', no: 2, section: 'S1', name: 'Bedrooms', docMax: 317, items: [
    { id: 'bed.dec', name: 'Decoration', max: 20, parts: [L(
      [20, 'Outstanding: well-harmonised wall coverings, thoughtful coordination, quality art/objects, well executed'],
      [16, 'Excellent: harmonised, impressive décor of excellent quality'],
      [12, 'Very good: harmonised; minimal but attractive décor'],
      [10, 'Good: good-quality coverings, reasonable coordination; up to 5 years old, undamaged'],
      [8, 'Satisfactory: acceptable, plain, basic harmonised paint/wallpaper'],
      [0, '!Low-grade, uncoordinated, worn or stained; exposed wiring; damp'])] },
    { id: 'bed.furn', name: 'Furniture', max: 35, parts: [L(
      [25, 'High intrinsic value, pristine upholstery; dressing table with mirror & chair, coffee table, luggage rack, armchair, minibar'],
      [20, 'Good intrinsic value, pristine; same minimum furniture set'],
      [16, 'Good quality, some signs of use, no damage; same furniture set'],
      [12, 'Sound and usable, well maintained; dressing table & chair, coffee table, luggage rack, armchair'],
      [10, 'Acceptable, well used but functional; dressing table, coffee table, luggage rack'],
      [0, '!Uncoordinated styles; stained or worn upholstery']),
      ['p', 'Bedside table per sleeping position', [[4, 'Bedside table/shelf larger than 350 × 350 mm'], [1, 'Bedside table/shelf larger than 200 × 300 mm']]],
      ['t', 5, 'Easy chair provided per guest']] },
    { id: 'bed.elec', name: 'Electronic appliances', max: 58, parts: [
      ['p', 'Television', [[8, 'Flat-screen HD multi-channel TV in all rooms'], [6, 'Flat-screen HD multi-channel TV in most rooms']]],
      ['t', 4, 'TV visible from bed; working remote control'],
      ['t', 5, 'Telephone'],
      ['t', 10, 'Internet access / Wi-Fi'],
      ['t', 5, 'Clock/alarm (radio) in all bedrooms'],
      ['t', 5, 'Minibar with soft and alcoholic drinks'],
      ['p', 'Hair dryer', [[5, 'Working hair dryer in all bedrooms'], [3, 'Working hair dryer in most bedrooms']]],
      ['t', 2, 'Electronic safe'],
      ['t', 5, 'Electric sockets with voltage indicated']] },
    { id: 'bed.ward', name: 'Wardrobe, hanging space & hangers', max: 13, parts: [
      ['t', 3, 'Wardrobe / built-in hanging space in all bedrooms'], ['t', 3, 'Cupboard'],
      ['t', 3, 'Enough hangers per guest for the grade'], ['t', 2, 'Specialised hangers (skirt, trouser, satin, pegs)'], ['t', 2, 'Wooden hangers']] },
    { id: 'bed.curt', name: 'Curtains and window covering', max: 15, parts: [L(
      [15, 'Highest-quality, fully lined curtains or top-quality blinds/shutters; block-out'],
      [12, 'Good full curtains or blinds; effective block-out'],
      [10, 'Good curtains/blinds; total privacy; block-out'],
      [7, 'More basic curtains/blinds in good working order'],
      [5, 'Acceptable, working'],
      [0, '!Fraying, stained, damaged; blinds need replacing'])] },
    { id: 'bed.floor', name: 'Flooring, ceiling, skirting & cornices', max: 15, parts: [L(
      [15, 'Outstanding materials; ceiling ≥ 2.86 m'], [12, 'Excellent materials; ceiling ≥ 2.86 m'],
      [9, 'Very good materials; ceiling ≥ 2.86 m'], [7, 'Good materials; ceiling ≥ 2.86 m'],
      [3, 'Acceptable, plain, clean; ceiling ≥ 2.86 m'],
      [0, '!Worn carpets, poor fitting, missing tiles, sagging ceilings, water seepage'])] },
    { id: 'bed.linen', name: 'Bedding and linen', max: 20, parts: [L(
      [20, 'Luxurious linen coordinated with décor; outstanding pillow choice; spare blankets'],
      [16, 'Excellent coordinated linen; excellent pillow choice; spare blankets'],
      [12, 'Very good coordinated linen; spare blankets'],
      [10, 'Good coordinated linen; spare blankets and pillows'],
      [8, 'Acceptable, no signs of wear; spare blankets'],
      [0, '!Cheap sheets, stains, fraying, holes']),
      ['t', 5, 'All bedding well fitted (additional)']] },
    { id: 'bed.form', name: 'Form of bedding', max: 10, parts: [L(
      [10, 'Larger than standard (king, extra length); matching ensemble; quality headboards; extra blankets/pillow'],
      [8, 'Queen beds; excellent mattresses and bases; quality headboards'],
      [6, 'Standard double or two full singles; domestic-quality frames; headboards'],
      [5, 'Good frames; clean, well-kept mattresses'],
      [4, 'Acceptable mattresses/frames; simple headboard'],
      [0, '!Creaking, sagging, broken or damaged beds'])] },
    { id: 'bed.env', name: 'Environmental control (heating/cooling, noise)', max: 15, parts: [L(
      [15, 'Thermostatic individual heating/cooling, silent, remote-controlled; noise < 40 dB'],
      [12, 'Individual guest control or good natural ventilation; noise < 40 dB'],
      [9, 'Effective heating/cooling with individual control and natural ventilation; noise < 40 dB'],
      [8, 'Free-standing appliance; doors and windows well sealed'],
      [7, 'Free-standing appliance; basic sealing'],
      [0, '!Broken appliances; heating/cooling not working'])] },
    { id: 'bed.light', name: 'Lighting, power & switches', max: 26, parts: [L(
      [20, 'Dimmable highest-quality lighting; bedside master switch; recessed spots; power points to international standard'],
      [16, 'Excellent fittings beyond centre and bedside lamps; well-placed power points'],
      [12, 'More than adequate; bedside lamps with separate control per guest'],
      [10, 'Meets minimum (centre light and bedside lamps); power points available'],
      [8, 'Minimum light; no bare bulbs or damaged fittings'],
      [0, '!Dim, gloomy, damaged fittings, wobbly connections']),
      ['t', 1, 'Reading lights and convenient switch locations'], ['t', 1, 'Spare, convenient power points'],
      ['t', 1, 'International power points at desk level'], ['t', 1, 'Specialised lighting (mood, picture, desk)'],
      ['t', 1, 'Bed lamps near each sleeping position'], ['t', 1, 'Effective lighting at mirror']] },
    { id: 'bed.mirror', name: 'Mirrors', max: 15, parts: [
      ['p', 'Mirror size', [[9, 'Mirror at least 600 × 450 mm (inside frame)'], [6, 'Mirror at least 450 × 350 mm']]],
      ['t', 6, 'Conveniently located']] },
    { id: 'bed.acc', name: 'Room accessories (extras for guests)', max: 20, parts: [L(
      [20, 'Wide range (fruit, flowers, books, suit stand, newspaper, mending kit, shoe-shine, water, tea tray, umbrella, slippers, torch, DND sign, wake-up call…)'],
      [16, 'About eight of these items'], [12, 'About six items'], [10, 'Three or four good-quality items'],
      [6, 'One or two good-quality items'], [0, 'None'])] },
    { id: 'bed.space', name: 'Spaciousness and overall impression', max: 15, parts: [L(
      [15, 'Room ≥ 30 m²; separate lounge area; luxurious; luggage store'],
      [12, 'Room ≥ 25 m²; well planned; sitting area; luggage space'],
      [9, 'Room ≥ 20 m²; good access; luggage does not clutter'],
      [7, 'Room ≥ 15 m²; all necessary furniture; no intrusive noise'],
      [6, 'Limited floor space; some audible noise'],
      [0, '!Overcrowded furniture; clearly audible noise'])] },
    { id: 'bed.secur', name: 'Room access & security', max: 15, parts: [
      ['t', 5, 'Peephole in door'], ['t', 5, 'Electronic key'], ['t', 5, 'Safety chain on door']] },
  ]},
  { id: 'bath', no: 3, section: 'S1', name: 'Bathrooms', docMax: 168, items: [
    { id: 'bath.type', name: 'Type of bathroom', max: 25, parts: [L(
      [20, 'Two-person en-suite (double vanity); separate bath and shower; enclosed toilet; hot water on demand'],
      [15, 'Two-person en-suite in more than 50% of bedrooms; hot water on demand'],
      [10, 'Separate bath and shower, basin, toilet; hot water on demand'],
      [6, 'Shower over bath, basin, toilet; hot water on demand'],
      [5, 'Bath or shower, basin, toilet; hot water 07–10 h and 18–23 h']),
      ['p', 'Spacious layout', [[5, 'More than 4 m²'], [3, 'More than 2 m²']]]] },
    { id: 'bath.floor', name: 'Flooring, ceiling and walls', max: 15, parts: [L(
      [15, 'Exceptional, perfect condition'], [12, 'Excellent, professionally fitted'],
      [10, 'Seamless, high-quality materials'], [7, 'Professionally fitted, not necessarily recent'],
      [6, 'Acceptable, plain, clean'], [0, '!Tired; damp, mould, chipped, smelly'])] },
    { id: 'bath.fix', name: 'Fixtures and fittings', max: 53, parts: [L(
      [25, 'Extra-large shower, perfect coordinated fittings, extra-large bath and basin'],
      [20, 'Large shower, excellent matching fittings, sturdy bath, attractive screen'],
      [16, 'High quality throughout; hot water at all times'],
      [10, 'Good range of sturdy fittings'], [7, 'Acceptable condition'],
      [0, '!Chipped, stained, cracked, leaking, discoloured']),
      ['t', 4, 'Spa bath'], ['t', 2, 'No unsightly plumbing'], ['t', 4, 'Heated towel rails'], ['t', 4, 'Bathroom heating'],
      ['t', 2, 'At least two clothes hooks'], ['t', 2, 'Facilities conveniently positioned'],
      ['t', 2, 'Retractable magnifying mirror and soap dishes'], ['t', 4, 'Jacuzzi'], ['t', 4, 'Telephone']] },
    { id: 'bath.basin', name: 'Hand basin and toilet areas', max: 20, parts: [
      ['t', 2, 'Hand basin at least 300 × 200 mm'], ['t', 2, 'Bench/shelf adjacent to basin'],
      ['p', 'Shelf clear space', [[5, 'At least 300 × 200 mm clear space'], [5, 'Less than 300 × 200 mm clear space']]],
      ['p', 'Toilet brush', [[2, 'With covered holder'], [2, 'With uncovered holder']]],
      ['t', 1, 'Toilet paper holder conveniently located'], ['t', 2, 'Sanitary bags']] },
    { id: 'bath.towel', name: 'Towelling', max: 20, parts: [L(
      [20, 'Full range per guest (bath sheet, hand towel, face cloth), robes & slippers, thick quality, changed daily, two bath mats'],
      [15, 'Wide range including bath sheet; excellent bath mat; changed daily'],
      [12, 'Range of relatively high-quality towels per guest'],
      [9, 'Adequate good-quality towels'], [5, 'Acceptable quality'],
      [0, '!Thin, frayed, stained, faded']),
      ['t', 1, 'Additional towel for beach or pool']] },
    { id: 'bath.light', name: 'Lighting & ventilation', max: 20, parts: [L(
      [20, 'Exquisite first-class lighting, good at basin/shaving point; opening window or working extractor'],
      [15, 'Recessed/spot lighting; window or working extractor'],
      [12, 'Centre light plus shaving light; window or extractor'],
      [10, 'Well-positioned good fittings; window or extractor'],
      [6, 'Acceptable fittings; window or extractor'],
      [0, '!Gloomy, badly placed, damaged lighting'])] },
    { id: 'bath.acc', name: 'Bathroom accessories', max: 15, parts: [L(
      [15, 'Luxury double-ply paper; wide range (wrapped soap, gel, shampoo, conditioner, cap, lotion, tissues, cotton buds, toothbrush, bath mat)'],
      [12, 'Reasonable share of these; excellent double-ply paper'],
      [9, 'Small range in good condition; very good paper'],
      [7, 'One or two good items; good double-ply paper'],
      [6, 'One or two acceptable items'],
      [0, '!No accessories; ageing bottles, scrappy sachets'])] },
  ]},
  { id: 'pub', no: 4, section: 'S2', name: 'Public areas', docMax: 200, items: [
    { id: 'pub.dec', name: 'Decoration', max: 15, parts: [L(
      [15, 'Faultless; architectural features and artwork'], [12, 'High quality, coordinated, professional'],
      [9, 'High-quality materials, coordinated'], [7, 'Interesting style; competent workmanship'],
      [6, 'Acceptable, tired, basic'], [0, '!Damaged, damp, exposed wiring, neglect'])] },
    { id: 'pub.furn', name: 'Furnishings and fittings', max: 15, parts: [L(
      [15, 'Luxurious, highest intrinsic quality'], [12, 'High comfort and luxury; coordinated extras'],
      [9, 'High-quality comfortable seating'], [7, 'Good, sound, well maintained'],
      [6, 'Appropriate; well used but functional'], [0, '!Low quality, damaged, grubby'])] },
    { id: 'pub.floor', name: 'Flooring, ceiling and skirting', max: 15, parts: [L(
      [15, 'Perfect, highest-quality materials'], [12, 'High-quality materials'], [9, 'High quality, comfortable'],
      [7, 'Good quality'], [6, 'Plain, neat, clean'], [0, '!Worn, damaged, water seepage'])] },
    { id: 'pub.light', name: 'Lighting', max: 20, parts: [L(
      [20, 'Exquisite; full coverage'], [16, 'Designed for effect; excellent fittings'],
      [12, 'More than adequate; occasional and reading lamps'], [10, 'Main light plus occasional lamps'],
      [8, 'Acceptable for practical use'], [0, '!Exposed wires, dim, harsh, broken'])] },
    { id: 'pub.amb', name: 'Atmosphere and ambience', max: 15, parts: [L(
      [15, 'Superb; soundproofed; A/C; corridors ≥ 1.5 m, ceiling ≥ 2.86 m'],
      [12, 'Harmonious; spacious; A/C; corridors ≥ 1.118 m, ceiling ≥ 2.86 m'],
      [9, 'Comfortable; A/C; corridors ≥ 1.118 m, ceiling ≥ 2.86 m'],
      [7, 'Comfortable, relaxed'], [6, 'Acceptable comfort'],
      [0, '!Uncomfortable, noisy, smoky, draughty'])] },
    { id: 'pub.svc', name: 'Guest services', max: 50, parts: [
      ['t', 5, 'Smoking and non-smoking areas clearly identified'], ['t', 10, 'Beauty salon, souvenir, flower, pastry/bakery shops'],
      ['t', 10, 'On-site tour agency'], ['t', 5, 'Shoe-shine machine on each floor'],
      ['t', 10, 'Foreign currency exchange'], ['t', 10, 'Credit cards accepted (per National Bank regulation)']] },
    { id: 'pub.lift', name: 'Escalators / lifts', max: 50, appliesIf: 'floors3', parts: [L(
      [50, 'Guest lift (6 adults) up to 30 rooms + one per extra 70 rooms; braille, speaker, bell, emergency call; separate service lift'],
      [30, 'Additional lift per extra 100 rooms; braille, speaker, bell, emergency call; service lift'],
      [15, 'Lift/escalator to all floors (wheelchair + 1 adult, or 3 adults with luggage)'],
      [0, '!No lift in a building of 3 floors or more'])] },
    { id: 'pub.add', name: 'Additional services', max: 20, parts: [
      ['t', 10, 'Taxi available or on call'], ['t', 10, 'Free airport shuttle']] },
  ]},
  { id: 'dine', no: 5, section: 'S2', name: 'Bar and dining', docMax: 285, items: [
    { id: 'dine.dec', name: 'Decoration', max: 15, parts: [L(
      [15, 'Eye-catching, high-value materials, artwork'], [12, 'High-value, coordinated, professional finish'],
      [9, 'Good-quality, coordinated'], [7, 'Good style; competent'],
      [0, '!Tired, damaged, damp, neglected'])] },
    { id: 'dine.furn', name: 'Furnishings', max: 20, parts: [L(
      [20, 'Extremely comfortable chairs, spacious tables, high-value upholstery; child/booster seats'],
      [16, 'Well-spaced comfortable chairs; themed; booster seats'],
      [12, 'Comfortable, coordinated; booster seats'],
      [10, 'Large tables; mixed styles in good order'],
      [8, 'Functional, lower quality'], [0, '!Inadequate tables; cramped, uncomfortable'])] },
    { id: 'dine.floor', name: 'Flooring, ceiling, skirting and cornice', max: 15, parts: [L(
      [15, 'High-value materials with architectural features'], [12, 'High-value materials'],
      [9, 'Durable, attractive'], [7, 'Good materials'], [6, 'Acceptable, plain, clean'],
      [0, '!Worn carpets, poor fitting, damage, seepage'])] },
    { id: 'dine.light', name: 'Lighting', max: 15, parts: [L(
      [15, 'Exquisite'], [12, 'High, attractive, designed for effect'], [9, 'More than adequate'],
      [7, 'Main light plus occasional lamps'], [6, 'Acceptable'], [0, '!Poor, exposed, harsh, broken'])] },
    { id: 'dine.table', name: 'Table appointments', max: 15, parts: [L(
      [15, 'Matching cutlery & crockery, luxurious linen, glassware/crystal for each use, candlesticks, coasters'],
      [12, 'Linen and large napkins; ice buckets, sauce boats; high-quality items'],
      [9, 'Quality crockery, fine glass, stainless steel'],
      [7, 'Matching main-service cutlery/crockery; thick paper napkins'],
      [6, 'Varied acceptable styles; sauces in bottles/packets'],
      [0, '!Mismatched, chipped; thin napkins; sticky bottles'])] },
    { id: 'dine.amb', name: 'Atmosphere and ambience', max: 15, parts: [L(
      [15, 'Superb; soundproofed; A/C; covers for 80% of max occupancy'],
      [12, 'Harmonious; A/C; covers for 60%'], [9, 'Comfortable; A/C; covers for 60%'],
      [7, 'Comfortable; covers for 50%'], [6, 'Acceptable; covers for 50%'],
      [0, '!Uncomfortable, noisy, smoky, cooking smells'])] },
    { id: 'dine.pres', name: 'Dinner presentation', max: 30, parts: [L(
      [30, 'Exemplary; gastronomic presentation at the right temperature'],
      [25, 'Well presented; buffet replenished'], [15, 'Obvious care and attention'],
      [10, 'Attractive; standard garnish'], [5, 'Acceptable; minimal garnish'],
      [0, '!Badly presented; dried out; lukewarm'])] },
    { id: 'dine.qual', name: 'Dinner quality', max: 50, parts: [L(
      [50, 'Unique dishes, best ingredients; at least 3 courses (entrée, choice of 3 mains, dessert); child menu'],
      [35, 'Skilful use of finest fresh ingredients; balanced menu; child menu'],
      [20, 'Aiming for better choice; fresh, balanced; child menu'],
      [10, 'Mix of fresh ingredients, well prepared; child menu'],
      [5, 'Basic, minimal options; child portions'],
      [0, '!Poorly prepared, burnt, inedible'])] },
    { id: 'dine.bkf', name: 'Breakfast', max: 15, parts: [L(
      [15, 'Hot and cold; plated mains and eggs to order; specialities; table service; covers for full occupancy'],
      [12, 'Attractive cold buffet; breads & pastries; covers for full occupancy'],
      [9, 'Buffet with smaller cooked range; covers for full occupancy'],
      [7, 'Cold and hot courses; fresh ingredients'], [6, 'Sufficient, acceptable cooked choice'],
      [0, '!No choice; poor quality; badly cooked'])] },
    { id: 'dine.bar', name: 'Bar', max: 25, parts: [L(
      [25, 'Separate bar; bar & table service; extensive international drinks incl. premium; wine list; draught & bottled beer; nibbles; local drinks; cocktail menu with house special'],
      [20, 'Separate bar; bar & table service; extensive range; wine by glass; nibbles; cocktail menu'],
      [15, 'Separate bar; bar & table service; extensive range incl. premium; nibbles as extras'],
      [10, 'Separate bar; bar service; limited range; nibbles'],
      [5, 'Bar service in at least one seated public area; limited range'], [0, 'No bar service'])] },
    { id: 'dine.add', name: 'Additional dining points', max: 65, parts: [
      ['t', 15, 'Two restaurants (informal incl. breakfast + formal for lunch/dinner)'], ['t', 15, 'Specialty menus'],
      ['t', 10, 'Dedicated cocktail bar for diners'], ['t', 10, 'Public restrooms adjacent to restaurant'],
      ['t', 10, 'Ethiopian cuisine menu for lunch and dinner'], ['t', 10, 'Ethiopian cultural restaurant']] },
  ]},
  { id: 'svc', no: 6, section: 'S2', name: 'General services', docMax: 305, items: [
    { id: 'svc.welc', name: 'Welcome, friendliness and attitude', max: 20, parts: [L(
      [20, 'All staff friendly and proactive; extra attention at check-in, meals, check-out; tourist info, luggage help'],
      [16, 'Warm and helpful; luggage and information; excellent rapport'],
      [12, 'Cheerful; shown to room with information'], [10, 'Pleasant; helps when asked'],
      [8, 'Acceptable behaviour'], [0, '!Surly or rude; indifferent'])] },
    { id: 'svc.appear', name: 'Appearance of staff', max: 15, parts: [L(
      [15, 'Immaculate high-quality uniforms; pristine grooming'], [12, 'Clean, neat, smart'],
      [9, 'Clean and smart'], [7, 'Noticeable attempt; no stains'], [6, 'Basic clean uniform'],
      [0, '!Dirty, stained clothing; poor hygiene'])] },
    { id: 'svc.resv', name: 'Reservation and check-in', max: 20, parts: [L(
      [20, 'Phone reservations 18–24 h/day; all bookings confirmed in writing; thorough check-in; messages forwarded; online guest-history system'],
      [16, 'Reservations until 23:00; confirmation on request; effective check-in'],
      [12, 'Reservations until 21:00; efficient check-in'], [10, 'Handled fairly well; guest directed to room'],
      [8, 'Details taken; brief directions'], [0, '!Name only; errors; reluctant'])] },
    { id: 'svc.porter', name: 'Porterage', max: 15, parts: [L(
      [15, 'Dedicated uniformed porters; luggage handled arrival to room and departure; city knowledge'],
      [12, 'Staff readily offer help with bags; local knowledge'], [9, 'Willing; may have other duties'],
      [7, 'Staff member available to carry bags'], [6, 'Luggage help on request day and evening'],
      [0, '!Bags ignored or misdelivered; no porter'])] },
    { id: 'svc.room', name: 'Room service', max: 15, parts: [L(
      [15, 'Delivered within 30 min; correct; quality presentation; prompt clearing; 24-hour room service'],
      [12, 'Within 30 min; tray/table provided; 18-hour room service'],
      [9, 'Within 40 min; 18-hour room service'], [7, 'Efficient; correct order'],
      [6, 'Most items available; acceptable'], [0, '!Long delays; not available; wrong orders'])] },
    { id: 'svc.laundry', name: 'Laundry services', max: 10, parts: [
      ['p', 'Laundry/dry cleaning', [[7, 'Full laundry/dry cleaning, 6 days a week'], [4, 'Limited laundry/dry cleaning, at least 3 days'], [2, 'Communal laundry']]],
      ['t', 3, 'Express service (2 hours or less)']] },
    { id: 'svc.meal', name: 'Meal service', max: 20, parts: [L(
      [20, 'Exceptionally friendly, professional; food & wine pairing advice; impeccable timing'],
      [16, 'Cheerful, well trained; prompt'], [12, 'Well motivated; very good food & wine knowledge'],
      [10, 'Friendly, efficient'], [8, 'Acceptable'], [0, '!Slow, unfriendly, dirty dishes left'])] },
    { id: 'svc.checkout', name: 'Check-out efficiency', max: 15, parts: [L(
      [15, 'Bill pre-prepared and explained; all payment methods; feedback asked; future offers'],
      [12, 'Prompt; correct bill; all payment methods'], [9, 'Correct bill; professional, friendly'],
      [7, 'Correct bill; efficient'], [6, 'Bill wrong or unexplained'],
      [0, '!Long wait; cannot handle some payment methods'])] },
    { id: 'svc.tour', name: 'Tourist information', max: 15, parts: [L(
      [15, 'Info packs in rooms/reception/lounge; personalised itineraries; tour booking; info screens; concierge'],
      [12, 'Info at reception or rooms; excellent knowledge; bookings; concierge'],
      [9, 'Very good range of information'], [7, 'Good variety of pamphlets'],
      [6, 'Acceptable info at reception only'], [0, '!None or out of date'])] },
    { id: 'svc.biz', name: 'Communication and business facilities', max: 160, parts: [
      ['t', 10, 'Direct-dial / operator-assisted phones'], ['t', 10, '24/7 operator'],
      ['p', 'Phone access', [[5, 'Limited access'], [5, 'Pay/office phone only (24 h)']]],
      ['t', 10, 'Local phone book in all rooms'], ['t', 10, 'Additional handset in each room'],
      ['t', 10, 'Service directory and operating instructions'], ['t', 10, 'Dedicated data line in room'],
      ['t', 10, 'Wireless internet in all rooms + business desk'], ['t', 10, 'Photocopying'],
      ['t', 10, 'Fax'], ['t', 40, 'Wi-Fi in public areas']] },
  ]},
  { id: 'hk', no: 7, section: 'S2', name: 'Housekeeping & maintenance', docMax: 165, items: [
    { id: 'hk.sched', name: 'Scheduling', max: 20, parts: [['t', 20, 'Cleaning and maintenance scheduled to minimise guest disturbance']] },
    { id: 'hk.store', name: 'Material and equipment storage', max: 20, parts: [['t', 20, 'Adequate, safe storage of cleaning materials, hidden from guests']] },
    { id: 'hk.bed', name: 'Bedrooms cleanliness', max: 15, parts: [L(
      [15, 'Very high standard; turn-down service; lights on & curtains drawn in evening'],
      [12, 'High standard; tidied; evening service'], [9, 'High standard; tidied; trays removed'],
      [7, 'All surfaces dirt-free and polished'], [6, 'Clean and maintained'],
      [0, '!Heavy dust, debris, neglect, broken equipment'])] },
    { id: 'hk.bath', name: 'Guest bathrooms cleanliness', max: 15, parts: [L(
      [15, 'Fastidious; gleaming; fresh'], [12, 'Excellent; gleaming'], [9, 'Very good'],
      [7, 'Good'], [6, 'Acceptable'], [0, '!Dirt, grime, stained, smelly'])] },
    { id: 'hk.pub', name: 'Public areas cleanliness', max: 15, parts: [L(
      [15, 'Carpets vacuumed, surfaces polished, fresh flowers, tidy reading material'],
      [12, 'Excellent'], [9, 'Very good'], [7, 'Clean and tidy'], [6, 'Clean, no clutter'],
      [0, '!Neglected; dusty; cobwebs; dirty glasses'])] },
    { id: 'hk.toilet', name: 'Public toilets', max: 10, parts: [L(
      [10, 'Fastidious; gleaming'], [8, 'Excellent'], [6, 'Very good'], [5, 'Good'], [4, 'Acceptable'],
      [0, '!Dirt, grime, stained, smelly'])] },
    { id: 'hk.dine', name: 'Bar, restaurant and dining areas', max: 20, parts: [L(
      [20, 'Immaculate; tables set to pristine standard'], [15, 'Excellent; efficient cleaning'],
      [10, 'Very good; no dirt or dust'], [7, 'Tidy and clean in time for service'],
      [6, 'Acceptable; some dust or crumbs'], [0, '!Smeared, stained, dirty ashtrays'])] },
    { id: 'hk.maint', name: 'Maintenance', max: 50, parts: [L(
      [50, 'Technician on call 24/7; full consumables & spare parts; replacement TVs, minibars, phones, hair dryers in stock'],
      [40, 'Technician on call 08–20 h; full consumables & spares in stock'],
      [30, 'Technician 08–20 h; consumables; electrical replacements at 24 h notice'],
      [20, 'Technician at 4 h notice 08–20 h; consumables in stock'],
      [10, 'At least one trained staff member; basic consumables'],
      [0, '!No organised maintenance'])] },
  ]},
  { id: 'fac', no: 8, section: 'S2', name: 'Additional facilities', docMax: 340, items: [
    { id: 'fac.conf', name: 'Business / conference', max: 135, parts: [
      ['t', 25, 'Conference room for 50+'], ['t', 15, 'Conference/meeting room for 20+'],
      ['t', 15, 'Function/banqueting suite for 100+'], ['t', 10, 'Function/banqueting suite for 50+'],
      ['t', 15, 'Communication equipment (projector, screen, flipcharts, translation)'],
      ['t', 15, 'Soundproofed conference and meeting rooms'], ['t', 15, 'VIP bedroom suite'],
      ['t', 10, 'Public areas usable for informal meetings'], ['t', 15, 'Gallery and entertainment facilities']] },
    { id: 'fac.leis', name: 'Leisure', max: 115, parts: [
      ['p', 'Swimming pool', [[20, 'Large in-ground pool (over 20 × 5 m)'], [15, 'Medium in-ground pool (over 12 × 4 m)'], [5, 'Small in-ground pool (under 12 × 4 m)']]],
      ['t', 10, 'Pool usable in all seasons'], ['t', 5, 'Male & female saunas'], ['t', 5, 'Spa / hot tub'],
      ['t', 5, 'Male & female steam rooms'], ['t', 5, 'Professional in-house massage (M & F)'],
      ['t', 5, 'Two resident lounges'], ['t', 5, 'Two bars'], ['t', 5, 'Sporting facilities / gym'],
      ['t', 10, 'Playground'], ['t', 10, 'Comprehensive recreation room'], ['t', 10, 'BBQ area']] },
    { id: 'fac.gen', name: 'General facilities', max: 90, parts: [
      ['t', 25, 'Luggage storage (early arrival / late departure)'], ['t', 25, 'Childcare facilities'],
      ['t', 25, 'Customer feedback card / mechanism'], ['t', 15, 'Lost and found']] },
  ]},
  { id: 'sus', no: 9, section: 'S2', name: 'Sustainability', docMax: 85, items: [
    { id: 'sus.water', name: 'Water and waste', max: 40, parts: [
      ['t', 4, 'Water-efficient dishwashers'], ['t', 2, 'Water-saving fittings (aerated taps and shower heads)'],
      ['t', 2, '"No towel change" option, explained to guests'], ['t', 2, '"No linen change" option, explained to guests'],
      ['t', 2, 'Grey water treated and reused (e.g. garden watering)'], ['t', 4, 'Gardens watered early morning or late afternoon'],
      ['t', 4, 'Water-wise landscaping'], ['t', 3, 'Reduced or dual-flush cisterns'],
      ['t', 5, 'Biodegradable dish and laundry detergents'], ['t', 4, 'Green waste composted'],
      ['t', 2, 'Paper products from recycled paper'], ['t', 2, 'Recycling programme (plastic, paper, glass, cans, cartridges)'],
      ['t', 2, 'Electrical appliances switched off (not standby) between guests']] },
    { id: 'sus.energy', name: 'Energy', max: 30, parts: [
      ['t', 10, 'Central boiler'], ['t', 5, 'Light sensors in corridors, gym, games rooms'],
      ['t', 5, 'Task lighting where needed (shaving, make-up, reading)'], ['t', 5, 'Energy-saving bulbs'],
      ['t', 5, 'Solar power / heating initiatives']] },
    { id: 'sus.biz', name: 'Business practices', max: 15, parts: [
      ['t', 5, 'Supports local community initiatives'], ['t', 10, 'Supports local producers; buys in bulk']] },
  ]},
  { id: 'kit', no: 10, section: 'S2', name: 'Kitchen', docMax: 100, items: [
    { id: 'kit.design', name: 'Design and layout', max: 100, note: 'For each feature choose the quality tier observed (Tier 1 = full points).', parts: [
      ['p', 'Kitchen equipment (gas & electric stoves, refrigerators, walk-in cold room, sinks, utensils), departmentalised', [[10, 'Tier 1'], [9, 'Tier 2'], [5, 'Tier 3 – clean, uncluttered, adequate stoves & storage']]],
      ['p', 'Distinct food preparation stations', [[10, 'Tier 1']]],
      ['p', 'Utensil, dish and cutlery washing', [[9, 'Tier 1'], [9, 'Tier 2'], [4, 'Tier 3']]],
      ['p', 'Separate storage for cooking equipment and utensils', [[8, 'Tier 1'], [8, 'Tier 2'], [3, 'Tier 3']]],
      ['p', 'Separate storage & preparation for meat, vegetables, raw food', [[7, 'Tier 1'], [8, 'Tier 2'], [3, 'Tier 3']]],
      ['p', 'Separate produce reception & storage with external access', [[7, 'Tier 1'], [7, 'Tier 2'], [3, 'Tier 3']]],
      ['p', 'Separate staff access', [[6, 'Tier 1'], [7, 'Tier 2']]],
      ['p', 'Easy staff circulation', [[6, 'Tier 1'], [6, 'Tier 2']]],
      ['p', 'Service hatch for waiter pick-up and dish return', [[6, 'Tier 1'], [6, 'Tier 2']]],
      ['p', 'Double entry doors to dining rooms', [[6, 'Tier 1'], [5, 'Tier 2']]],
      ['p', 'Adjacent to restaurant / direct access separate from public areas', [[5, 'Tier 1'], [4, 'Tier 2'], [3, 'Tier 3']]],
      ['p', 'Good, functional cooling and ventilation', [[5, 'Tier 1'], [4, 'Tier 2'], [3, 'Tier 3']]],
      ['p', 'Waste collection separate from food preparation and storage', [[5, 'Tier 1'], [3, 'Tier 2'], [3, 'Tier 3']]],
      ['p', 'Washable wall surfaces', [[5, 'Tier 1'], [5, 'Tier 2']]],
      ['p', 'Hands-free hand washing', [[5, 'Tier 1'], [5, 'Tier 2']]]] },
  ]},
  { id: 'saf', no: 11, section: 'S2', name: 'Safety and security', docMax: 110, items: [
    { id: 'saf.entry', name: 'Entry security', max: 30, parts: [L(
      [30, 'Luggage scanner and walk-through scanner; 24-hour professional guards; monitored CCTV in public areas'],
      [20, 'Walk-through scanner; guard 06–24 h; monitored CCTV'],
      [15, 'Guard 06–24 h; monitored CCTV in public areas'],
      [10, 'Porters/doormen trained in security; CCTV in public areas'],
      [5, 'CCTV in public areas'], [0, '!No entry security'])] },
    { id: 'saf.fire', name: 'Fire safety', max: 30, parts: [L(
      [30, 'Extinguishers in all public, sales & kitchen areas; hose reel and fire alarm on every floor; smoke detectors AND sprinklers in bedrooms & every floor; fire-retardant doors, carpets, furnishings in rooms & public areas; staff trained in fire drills & first aid; evacuation instructions in English & Amharic in all rooms'],
      [20, 'As above, but sprinklers per floor and fire-retardant materials in public areas only'],
      [10, 'Extinguishers; fire alarm; smoke detector on every floor; trained staff; evacuation instructions in English & Amharic'],
      [0, '!Fire safety below minimum'])] },
    { id: 'saf.med', name: 'Medical / first aid', max: 50, parts: [
      ['t', 20, 'Doctor/clinic on call'], ['t', 15, 'First-aid boxes available on demand'], ['t', 15, 'Dedicated treatment/recovery room']] },
  ]},
  { id: 'stf', no: 12, section: 'S2', name: 'Staff facilities & training', docMax: 160, items: [
    { id: 'stf.qual', name: 'Qualifications', max: 20, parts: [L(
      [20, 'GM: ≥ 10 yrs in hotels, ≥ 5 in middle management, hotel-management degree; 95% of full-time staff (> 1 yr) trained and passed COC'],
      [15, 'GM: ≥ 5 yrs, ≥ 2 in middle management, degree; 75% of staff trained and passed COC'],
      [10, 'GM: ≥ 5 yrs, ≥ 2 in middle management, degree; 50% of staff trained and passed COC'],
      [0, '!Below these levels'])] },
    { id: 'stf.cond', name: 'Training and working conditions', max: 140, parts: [
      ['t', 20, 'Documented HR policy (rewards, transfers, in-house & external training, training department)'],
      ['t', 20, 'Employee handbook: rights, duties, ethics, management guidelines'],
      ['t', 20, 'Staff cafeteria with seating for all staff on shift'],
      ['t', 20, 'Gender-separated private changing rooms'],
      ['t', 20, 'Separate M/F washrooms with hot & cold water, mirror, tissue, soap, towels'],
      ['t', 20, 'Individual lockable lockers'], ['t', 20, 'Adequate name tags and uniforms in good condition']] },
  ]},
  ],
};
if (typeof module !== 'undefined') module.exports = { STANDARD };
