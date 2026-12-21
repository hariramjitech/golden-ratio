import { formatCmyk, getContrastRatio, getReadableInk, hexToHsl, hexToRgb, hslToHex } from '../utils/colorMath.js';

/**
 * Massive Open-Source Print Color Fan Deck ("Full Book" reference — 1,290 colors).
 *
 * Legal note: All swatch names, reference codes (PHI-xxx / FD-xxx), and strips below
 * are original open-source reference entries created for PHI Atelier. They are
 * NOT official Pantone® colors and are not affiliated with Pantone LLC.
 * Official Pantone Matching System (PMS) books are proprietary/licensed products
 * of Pantone LLC; this open fan deck provides a huge print-ready, free-for-commercial-use
 * alternative with HEX, RGB, CMYK, HSL, shade strips, and closest-color matching.
 */

export const SWATCH_FAMILIES = [
  'All',
  'Reds & Clay',
  'Pinks & Magenta',
  'Oranges & Coral',
  'Yellows & Amber',
  'Golds & Metallic',
  'Greens & Sage',
  'Teals & Aqua',
  'Blues & Cobalt',
  'Purples & Violet',
  'Pastels & Dreamcore',
  'Neons & Gen Z Pop',
  'Earth & Browns',
  'Skin & Portrait',
  'Neutrals & Paper',
];

export const SWATCH_COLLECTIONS = [
  'All',
  'Flagship',
  'Solid Coated',
  'Muted Print',
  'Pastels',
  'Neons',
  'Earth & Mineral',
  'Skin & Portrait',
  'Metallics',
  'Grey Scales',
];

const RAW_FLAGSHIP = [
  // ── 100 · REDS & CLAY (14) ───────────────────────────────────────────────
  ['PHI-101', 'Drafting Vermilion', 'Reds & Clay', '#B84A27', 'Primary accent, focal CTAs, exhibition headlines', '#F6F3EC'],
  ['PHI-102', 'Kunsthalle Crimson', 'Reds & Clay', '#9E2A2B', 'Editorial posters, bold book covers, alerts', '#F8F4EC'],
  ['PHI-103', 'Kiln Terracotta', 'Reds & Clay', '#C86B49', 'Warm lifestyle brands, ceramic/craft packaging', '#1E1A18'],
  ['PHI-104', 'Soft Coral Wash', 'Reds & Clay', '#E07A5F', 'Friendly accents, tags, dark-mode highlights', '#143632'],
  ['PHI-105', 'Dusty Rose Clay', 'Reds & Clay', '#C4928B', 'Subtle dividers, calm print backgrounds', '#1E1817'],
  ['PHI-106', 'Signal Scarlet', 'Reds & Clay', '#D62828', 'High-impact posters, street banners, callouts', '#FDF0D5'],
  ['PHI-107', 'Garnet Press', 'Reds & Clay', '#6F1D1B', 'Luxury packaging, wine labels, dark titles', '#F6F3EC'],
  ['PHI-108', 'Oxblood Velvet', 'Reds & Clay', '#4A1019', 'Evening invitations, moody editorial grounds', '#F3DFBF'],
  ['PHI-109', 'Poppy Poster', 'Reds & Clay', '#E63946', 'Event flyers, energetic youth branding', '#F1FAEE'],
  ['PHI-110', 'Brick Rust', 'Reds & Clay', '#A43820', 'Heritage prints, tactile craft zines', '#F7E7CE'],
  ['PHI-111', 'Cinnabar Ink', 'Reds & Clay', '#C23B22', 'Stamp graphics, bold woodblock prints', '#FAF5EB'],
  ['PHI-112', 'Ruby Lacquer', 'Reds & Clay', '#8B1E3F', 'Fashion editorials, dramatic dark accents', '#FFF0F3'],
  ['PHI-113', 'Adobe Blush', 'Reds & Clay', '#D99B82', 'Warm studio walls, minimalist skincare packaging', '#2B1B17'],
  ['PHI-114', 'Burgundy Reserve', 'Reds & Clay', '#5C1A2A', 'Fine dining menus, classic book spines', '#EAE2D3'],

  // ── 200 · PINKS & MAGENTA (14) ───────────────────────────────────────────
  ['PHI-201', 'Hyperpop Magenta', 'Pinks & Magenta', '#FF2E93', 'Gen Z posters, hyperpop covers, club flyers', '#0B0E14'],
  ['PHI-202', 'Bubblegum Vinyl', 'Pinks & Magenta', '#FF5CA8', 'Playful merch, pop art titles, stickers', '#1D1135'],
  ['PHI-203', 'Fuchsia Riot', 'Pinks & Magenta', '#D81B60', 'Bold packaging, bold exhibition typography', '#FFFFFF'],
  ['PHI-204', 'Electric Orchid', 'Pinks & Magenta', '#FF4FD8', 'Surreal dreamscape accents, neon signage', '#2B1142'],
  ['PHI-205', 'Raspberry Press', 'Pinks & Magenta', '#B5175C', 'Editorial fashion covers, magazine badges', '#FFF5F8'],
  ['PHI-206', 'Blush Silk', 'Pinks & Magenta', '#F4ACB7', 'Soft backgrounds, stationery, calm prints', '#2B1B17'],
  ['PHI-207', 'Rosewater Mist', 'Pinks & Magenta', '#FFE5EC', 'Light poster canvas, romantic lookbooks', '#5C1A2A'],
  ['PHI-208', 'Peony Bloom', 'Pinks & Magenta', '#EC6B96', 'Wellness brands, floral event posters', '#1A0F14'],
  ['PHI-209', 'Mulberry Ink', 'Pinks & Magenta', '#722347', 'Deep contrast ink on blush or cream paper', '#FFE5EC'],
  ['PHI-210', 'Flamingo Pop', 'Pinks & Magenta', '#FC5185', 'Brutalist zines, summer concert flyers', '#0B132B'],
  ['PHI-211', 'Mauve Suede', 'Pinks & Magenta', '#A56C82', 'Muted editorial cards, refined fashion', '#FAF5F2'],
  ['PHI-212', 'Dragonfruit', 'Pinks & Magenta', '#E91E63', 'Energetic CTAs, festival wristbands', '#111111'],
  ['PHI-213', 'Velvet Plum Rose', 'Pinks & Magenta', '#8E3B5C', 'Autumn lookbooks, artisan chocolate wraps', '#F6ECE4'],
  ['PHI-214', 'Sugar Quartz', 'Pinks & Magenta', '#F9C6D0', 'Dreamcore graphics, delicate borders', '#2B1142'],

  // ── 300 · ORANGES & CORAL (14) ───────────────────────────────────────────
  ['PHI-301', 'Thermal Orange', 'Oranges & Coral', '#FF5C00', 'Melting surreal posters, underground art drops', '#121010'],
  ['PHI-302', 'Tangerine Zest', 'Oranges & Coral', '#F77F00', 'Street posters, dynamic sports layouts', '#003049'],
  ['PHI-303', 'Sunset Punch', 'Oranges & Coral', '#FF6B35', 'Retro-pop flyers, music festival branding', '#FFF5E1'],
  ['PHI-304', 'Persimmon Print', 'Oranges & Coral', '#E55934', 'Risograph prints, bold editorial covers', '#FAF8F5'],
  ['PHI-305', 'Apricot Wash', 'Oranges & Coral', '#F6BD60', 'Warm highlights, cafe menus, inviting UI', '#2B1B17'],
  ['PHI-306', 'Peach Fizz', 'Oranges & Coral', '#FFB997', 'Soft pastel posters, beauty packaging', '#2B1B17'],
  ['PHI-307', 'Marigold Ink', 'Oranges & Coral', '#F4A261', 'Dark-mode accents, vintage cinema flyers', '#0E1318'],
  ['PHI-308', 'Burnt Orange', 'Oranges & Coral', '#C8551E', 'Autumn campaigns, mid-century modern design', '#F6F3EC'],
  ['PHI-309', 'Mandarin Signal', 'Oranges & Coral', '#FF7F11', 'High-visibility labels, indie event tickets', '#161513'],
  ['PHI-310', 'Melon Glow', 'Oranges & Coral', '#FF9F68', 'Summer playlists, playful card backgrounds', '#181615'],
  ['PHI-311', 'Paprika Press', 'Oranges & Coral', '#B84418', 'Spice labels, tactile paper posters', '#FAF3E7'],
  ['PHI-312', 'Nectar Cream', 'Oranges & Coral', '#FFE5C4', 'Warm cream alternative for bright layouts', '#3D2217'],
  ['PHI-313', 'Flaming Coral', 'Oranges & Coral', '#FF6F59', 'Energetic headlines, friendly badges', '#141B34'],
  ['PHI-314', 'Amber Rust', 'Oranges & Coral', '#A64B2A', 'Craft coffee bags, earthy editorial grids', '#F5EFE6'],

  // ── 400 · YELLOWS & AMBER (14) ───────────────────────────────────────────
  ['PHI-401', 'Sunlit Amber', 'Yellows & Amber', '#E9C46A', 'Highlights on dark navy/crimson, playful callouts', '#181615'],
  ['PHI-402', 'Taxicab Yellow', 'Yellows & Amber', '#F4C430', 'Brutalist banners, warning accents, street art', '#141414'],
  ['PHI-403', 'Buttercream', 'Yellows & Amber', '#FFF4CC', 'Soft warm poster paper, editorial spreads', '#1D1135'],
  ['PHI-404', 'Saffron Gold', 'Yellows & Amber', '#E59F00', 'Cultural posters, rich vibrant accents', '#181615'],
  ['PHI-405', 'Honey Ochre', 'Yellows & Amber', '#D9A441', 'Artisan packaging, warm brand marks', '#1F1A14'],
  ['PHI-406', 'Canary Flash', 'Yellows & Amber', '#FFEA00', 'Ultra-bright poster headlines, zine covers', '#111111'],
  ['PHI-407', 'Lemon Sorbet', 'Yellows & Amber', '#FFF199', 'Friendly light highlights, bakery menus', '#2B1B17'],
  ['PHI-408', 'Mustard Press', 'Yellows & Amber', '#C99A1A', 'Retro 70s posters, corduroy-era palettes', '#1A1612'],
  ['PHI-409', 'Turmeric Dye', 'Yellows & Amber', '#CC8B00', 'Botanical prints, expressive folk posters', '#FCFBF7'],
  ['PHI-410', 'Vanilla Custard', 'Yellows & Amber', '#FAF0CA', 'Warm background canvas, gentle cards', '#0D3B66'],
  ['PHI-411', 'Mimosa Light', 'Yellows & Amber', '#FDE68A', 'Badge fills, sunlit UI highlights', '#1F2937'],
  ['PHI-412', 'Ochre Clay', 'Yellows & Amber', '#B8860B', 'Heritage typography, archival dividers', '#FCFBF7'],
  ['PHI-413', 'Solar Flare', 'Yellows & Amber', '#FFB703', 'Festival posters, high-energy accents', '#023047'],
  ['PHI-414', 'Pollen Dust', 'Yellows & Amber', '#E6C229', 'Mid-tone yellow with crisp dark contrast', '#1A1A1A'],

  // ── 500 · GOLDS & METALLIC (12) ──────────────────────────────────────────
  ['PHI-501', 'Golden Brass', 'Golds & Metallic', '#926F34', 'Spiral guide lines, refined metallic-style rules', '#FCFBF7'],
  ['PHI-502', 'Archival Ochre', 'Golds & Metallic', '#C99B4E', 'Warm awards, dark poster foil accents', '#161513'],
  ['PHI-503', 'Champagne Foil', 'Golds & Metallic', '#E6D5B8', 'Luxury invitations, subtle metallic wash', '#1C1917'],
  ['PHI-504', 'Antique Bronze', 'Golds & Metallic', '#7A542E', 'Engraved print style, museum placards', '#F6F3EC'],
  ['PHI-505', 'Copper Leaf', 'Golds & Metallic', '#B87333', 'Craft distilling labels, warm foil accents', '#181615'],
  ['PHI-506', 'Rose Gold Foil', 'Golds & Metallic', '#D4A59A', 'Modern stationery, boutique packaging', '#2A1D1B'],
  ['PHI-507', 'Liquid Silver', 'Golds & Metallic', '#C0C5CE', 'Y2K chrome posters, futuristic borders', '#111318'],
  ['PHI-508', 'Brushed Chrome', 'Golds & Metallic', '#8D99AE', 'Industrial graphics, sleek technical UI', '#0B0E14'],
  ['PHI-509', 'Gunmetal Steel', 'Golds & Metallic', '#4A4E69', 'Architectural prints, moody monochrome', '#F2E9E4'],
  ['PHI-510', 'Studio Pewter', 'Golds & Metallic', '#9A9EA4', 'Minimalist foil stamps, subtle captions', '#16181D'],
  ['PHI-511', 'Burnished Gold', 'Golds & Metallic', '#B89B5E', 'Nocturne gala posters, fine serif accents', '#10141A'],
  ['PHI-512', 'Platinum Sheen', 'Golds & Metallic', '#E5E7EB', 'Clean icy metallic neutral ground', '#111827'],

  // ── 600 · GREENS & SAGE (14) ─────────────────────────────────────────────
  ['PHI-601', 'Blueprint Forest', 'Greens & Sage', '#1F4E46', 'Verified states, calm dark hero backgrounds', '#F2EEE5'],
  ['PHI-602', 'Botanical Sage', 'Greens & Sage', '#5D7A62', 'Wellness UI, eco print materials, calm accents', '#FAF8F5'],
  ['PHI-603', 'Mineral Pine', 'Greens & Sage', '#143632', 'Deep poster grounds, architectural websites', '#E9C46A'],
  ['PHI-604', 'Pale Eucalyptus', 'Greens & Sage', '#D6E2DA', 'Soft surfaces, status badge backgrounds', '#1C2A23'],
  ['PHI-605', 'Matcha Leaf', 'Greens & Sage', '#7A9A5B', 'Organic cafes, calm studio identities', '#FAF8F2'],
  ['PHI-606', 'Emerald Press', 'Greens & Sage', '#0F766E', 'Bold editorial blocks, crisp data charts', '#F0FDFA'],
  ['PHI-607', 'Moss Velvet', 'Greens & Sage', '#3A5A40', 'Outdoor brands, nature photography frames', '#DAD7CD'],
  ['PHI-608', 'Olive Monograph', 'Greens & Sage', '#606C38', 'Book covers, autumn minimalist posters', '#FEFAE0'],
  ['PHI-609', 'Basil Fresh', 'Greens & Sage', '#2D6A4F', 'Eco-friendly packaging, confident green ink', '#F1FAEE'],
  ['PHI-610', 'Pistachio Tint', 'Greens & Sage', '#CFE1B9', 'Soft dreamy background for dark ink', '#1E2D1B'],
  ['PHI-611', 'Hunter Canopy', 'Greens & Sage', '#1B4332', 'Classic heritage posters, deep luxury green', '#E9F5DB'],
  ['PHI-612', 'Fern Meadow', 'Greens & Sage', '#52B788', 'Fresh lively accents, modern botanical art', '#081C15'],
  ['PHI-613', 'Cypress Shadow', 'Greens & Sage', '#283618', 'Rich dark olive alternative to black ink', '#FEFAE0'],
  ['PHI-614', 'Mint Frost', 'Greens & Sage', '#D8F3DC', 'Clean light surface, airy wellness posters', '#1B4332'],

  // ── 700 · TEALS & AQUA (14) ──────────────────────────────────────────────
  ['PHI-701', 'Oxide Teal', 'Teals & Aqua', '#2A7B7C', 'Data visualization, editorial infographics', '#FFFFFF'],
  ['PHI-702', 'Electric Aqua', 'Teals & Aqua', '#08D9D6', 'Cyberpunk/Gen Z poster accents, bold flyers', '#141414'],
  ['PHI-703', 'Glacier Cyan', 'Teals & Aqua', '#00F0FF', 'Y2K chrome highlights, futuristic UI', '#0D0D12'],
  ['PHI-704', 'Deep Lagoon', 'Teals & Aqua', '#0B4F6C', 'Editorial dark sections, marine posters', '#FBFBFF'],
  ['PHI-705', 'Turquoise Pop', 'Teals & Aqua', '#00BFA6', 'Modern packaging, fresh creative studios', '#181615'],
  ['PHI-706', 'Seafoam Glass', 'Teals & Aqua', '#A8DADC', 'Soft calm backgrounds, spa & wellness', '#1D3557'],
  ['PHI-707', 'Petrol Ink', 'Teals & Aqua', '#005F73', 'Sophisticated print ink, modern magazines', '#E9D8A6'],
  ['PHI-708', 'Peacock Teal', 'Teals & Aqua', '#0A9396', 'Bold exhibition titles, poster color blocks', '#FFFFFF'],
  ['PHI-709', 'Arctic Mist', 'Teals & Aqua', '#E0F7FA', 'Light crisp ground for dark teal type', '#004D56'],
  ['PHI-710', 'Verdigris Patina', 'Teals & Aqua', '#43AA8B', 'Aged bronze-inspired illustration accents', '#161A1D'],
  ['PHI-711', 'Abyssal Teal', 'Teals & Aqua', '#002B36', 'Dark-mode editorial canvas, sleek code themes', '#EEE8D5'],
  ['PHI-712', 'Caribbean Wave', 'Teals & Aqua', '#2EC4B6', 'Vibrant summer event posters, badges', '#011627'],
  ['PHI-713', 'Icebreaker Blue', 'Teals & Aqua', '#94D2BD', 'Pastel retro-futurist stripes, zines', '#001219'],
  ['PHI-714', 'Slate Teal', 'Teals & Aqua', '#3D7068', 'Muted print neutral with green-blue depth', '#F6F3EC'],

  // ── 800 · BLUES & COBALT (14) ────────────────────────────────────────────
  ['PHI-801', 'International Cobalt', 'Blues & Cobalt', '#1E3A8A', 'Swiss posters, confident trust-focused branding', '#FAF8F5'],
  ['PHI-802', 'Prussian Slate', 'Blues & Cobalt', '#1D3557', 'Corporate reports, classic maritime palettes', '#F6F3EC'],
  ['PHI-803', 'Cerulean Wash', 'Blues & Cobalt', '#457B9D', 'Secondary UI links, charts, calm headers', '#FFFFFF'],
  ['PHI-804', 'Midnight Ultramarine', 'Blues & Cobalt', '#141B34', 'Dark mode surfaces, luxury evening print', '#E9C46A'],
  ['PHI-805', 'Mist Steel', 'Blues & Cobalt', '#CFDCE6', 'Cool subtle dividers, technical grids', '#141B34'],
  ['PHI-806', 'Klein Electric', 'Blues & Cobalt', '#002FA7', 'Iconic museum poster blue, ultra-vivid print', '#FFFFFF'],
  ['PHI-807', 'Hyperlink Blue', 'Blues & Cobalt', '#2563EB', 'Sharp digital accents, modern UI buttons', '#FFFFFF'],
  ['PHI-808', 'Periwinkle Sky', 'Blues & Cobalt', '#7B93FF', 'Dreamy Y2K posters, playful headlines', '#14142B'],
  ['PHI-809', 'Cornflower Ink', 'Blues & Cobalt', '#5B7DB1', 'Vintage blueprint aesthetics, book jackets', '#FAF8F5'],
  ['PHI-810', 'Denim Indigo', 'Blues & Cobalt', '#2B4162', 'Balanced heritage navy for everyday print', '#F5F0E6'],
  ['PHI-811', 'Powder Horizon', 'Blues & Cobalt', '#BFD7EA', 'Airy poster backdrops, minimal UI panels', '#0B3954'],
  ['PHI-812', 'Royal Sapphire', 'Blues & Cobalt', '#0F4C81', 'Classic calm authority blue', '#FFFFFF'],
  ['PHI-813', 'Azure Signal', 'Blues & Cobalt', '#0077B6', 'Oceanic posters, crisp infographics', '#CAF0F8'],
  ['PHI-814', 'Abyssal Navy', 'Blues & Cobalt', '#001F3F', 'High-contrast deep blue ground for posters', '#F6F3EC'],

  // ── 900 · PURPLES & VIOLET (14) ──────────────────────────────────────────
  ['PHI-901', 'Ultraviolet Pulse', 'Purples & Violet', '#4B32FF', 'Bold Gen Z posters, electric digital brands', '#F4FF52'],
  ['PHI-902', 'Amethyst Ink', 'Purples & Violet', '#6B21A8', 'Rich risograph overlays, bold display headers', '#FAF5FF'],
  ['PHI-903', 'Iris Dream', 'Purples & Violet', '#7C3AED', 'Modern creative agencies, crisp violet accents', '#FFFFFF'],
  ['PHI-904', 'Cosmic Aubergine', 'Purples & Violet', '#2B1142', 'Surreal psychedelic poster backgrounds', '#FFE8A3'],
  ['PHI-905', 'Lavender Haze', 'Purples & Violet', '#C4B5FD', 'Soft Y2K aesthetic, dreamy social graphics', '#1E1B4B'],
  ['PHI-906', 'Lilac Chrome', 'Purples & Violet', '#B794F6', 'Rave flyers, futuristic metallic accents', '#181A20'],
  ['PHI-907', 'Wisteria Tint', 'Purples & Violet', '#E6D9FF', 'Dreamcore poster ground, airy UI surfaces', '#1D1135'],
  ['PHI-908', 'Indigo Void', 'Purples & Violet', '#16003B', 'Pixel-core Y2K dark canvas, arcade posters', '#8AFF80'],
  ['PHI-909', 'Grape Vinyl', 'Purples & Violet', '#581C87', 'Music festival artwork, bold album sleeves', '#FDE047'],
  ['PHI-910', 'Plum Monograph', 'Purples & Violet', '#4A2545', 'Editorial luxury, literary journals', '#F6ECE4'],
  ['PHI-911', 'Periwinkle Dusk', 'Purples & Violet', '#6665DD', 'Dynamic gradient anchor, tech posters', '#FFFFFF'],
  ['PHI-912', 'Electric Violet', 'Purples & Violet', '#9D4EDD', 'Vivid festival graphics, vibrant badges', '#10002B'],
  ['PHI-913', 'Midnight Orchid', 'Purples & Violet', '#3C096C', 'Deep surreal purple alternative to black', '#F72585'],
  ['PHI-914', 'Dusty Iris', 'Purples & Violet', '#9381FF', 'Friendly retro-modern digital illustrations', '#141414'],

  // ── 1000 · PASTELS & DREAMCORE (12) ──────────────────────────────────────
  ['PHI-1001', 'Cloud Milk', 'Pastels & Dreamcore', '#FFF0F5', 'Whimsical posters, soft dreamy canvas', '#2F195F'],
  ['PHI-1002', 'Matcha Cream', 'Pastels & Dreamcore', '#E9F5DB', 'Calm botanical zines, soft green paper', '#1B4332'],
  ['PHI-1003', 'Vapor Peach', 'Pastels & Dreamcore', '#FFD6BA', 'Warm dreamcore gradients, playful flyers', '#3A2E39'],
  ['PHI-1004', 'Sky Cotton', 'Pastels & Dreamcore', '#D0E8FF', 'Cloud-soft editorial backgrounds, airy cards', '#14213D'],
  ['PHI-1005', 'Lilac Milk', 'Pastels & Dreamcore', '#F0E6FF', 'Pastel Y2K themes, soft sticker sheets', '#2E1065'],
  ['PHI-1006', 'Banana Milk', 'Pastels & Dreamcore', '#FFF8C4', 'Cheerful Gen Z zines, sunny posters', '#1F2421'],
  ['PHI-1007', 'Mint Soda', 'Pastels & Dreamcore', '#CCFBF1', 'Refreshing aqua pastel, clean social cards', '#115E59'],
  ['PHI-1008', 'Strawberry Milk', 'Pastels & Dreamcore', '#FDE2E4', 'Cute stationery, playful poster frames', '#6D2E46'],
  ['PHI-1009', 'Opal Periwinkle', 'Pastels & Dreamcore', '#E2E8F8', 'Calm dreamy neutral with cool undertone', '#1E293B'],
  ['PHI-1010', 'Melon Sorbet', 'Pastels & Dreamcore', '#FFE4D6', 'Warm inviting poster ground, soft editorial', '#4A2511'],
  ['PHI-1011', 'Dewdrop Sage', 'Pastels & Dreamcore', '#E0EAE4', 'Serene wellness canvas, minimal prints', '#1F3A34'],
  ['PHI-1012', 'Bubblegum Mist', 'Pastels & Dreamcore', '#FAD2E1', 'Playful dreamscape accent, soft covers', '#2B1142'],

  // ── 1100 · NEONS & GEN Z POP (12) ────────────────────────────────────────
  ['PHI-1101', 'Acid Lime', 'Neons & Gen Z Pop', '#C9FF2E', 'Rave posters, glitch headlines, high contrast', '#0B0E14'],
  ['PHI-1102', 'Highlighter Volt', 'Neons & Gen Z Pop', '#F4FF52', 'Viral Gen Z posters, bold brutalist blocks', '#141414'],
  ['PHI-1103', 'Cyber Green', 'Neons & Gen Z Pop', '#8AFF80', 'CRT terminal type, pixel art accents', '#16003B'],
  ['PHI-1104', 'Laser Pink', 'Neons & Gen Z Pop', '#FF3E9D', 'Club nights, hyperpop merch, neon badges', '#111111'],
  ['PHI-1105', 'Neon Cyan', 'Neons & Gen Z Pop', '#00F5D4', 'Futurist posters, rave schedules, digital art', '#0A0908'],
  ['PHI-1106', 'Plasma Blue', 'Neons & Gen Z Pop', '#00BBF9', 'Electric accents on dark slate or navy', '#0B132B'],
  ['PHI-1107', 'Fluoro Orange', 'Neons & Gen Z Pop', '#FF6D00', 'Risograph fluorescent orange substitute', '#121212'],
  ['PHI-1108', 'Chartreuse Pop', 'Neons & Gen Z Pop', '#D6F599', 'Fresh riso-inspired acidic pastel ground', '#162417'],
  ['PHI-1109', 'Hot Coral Neon', 'Neons & Gen Z Pop', '#FF2E63', 'Tokyo brutalist street zines, skate art', '#EAEAEA'],
  ['PHI-1110', 'Hyper Purple', 'Neons & Gen Z Pop', '#9B5DE5', 'Energetic gradient anchor, pop flyers', '#FFFFFF'],
  ['PHI-1111', 'Arcade Yellow', 'Neons & Gen Z Pop', '#FEE440', 'Retro gaming labels, bold poster highlights', '#181615'],
  ['PHI-1112', 'Matrix Mint', 'Neons & Gen Z Pop', '#00FF9F', 'Cyberpunk UI, high-contrast dark posters', '#05080A'],

  // ── 1200 · EARTH & BROWNS (12) ───────────────────────────────────────────
  ['PHI-1201', 'Burnt Sienna', 'Earth & Browns', '#8A4F24', 'Heritage typography, coffee/wood packaging', '#F6F3EC'],
  ['PHI-1202', 'Espresso Roast', 'Earth & Browns', '#3D261C', 'Rich warm dark alternative to pure black', '#F6F3EC'],
  ['PHI-1203', 'Cocoa Suede', 'Earth & Browns', '#6F4E37', 'Artisan chocolate, leather goods, warm UI', '#FAF3E7'],
  ['PHI-1204', 'Raw Umber', 'Earth & Browns', '#5C4033', 'Archival book covers, classical print ink', '#EFE7D5'],
  ['PHI-1205', 'Warm Taupe', 'Earth & Browns', '#A38B76', 'Organic neutral cards, editorial dividers', '#1E1A18'],
  ['PHI-1206', 'Desert Sand', 'Earth & Browns', '#D9C3A3', 'Calm earthy poster ground, ceramic labels', '#2B1B17'],
  ['PHI-1207', 'Cinnamon Bark', 'Earth & Browns', '#7B3F00', 'Autumn posters, spice & craft packaging', '#FFF5E1'],
  ['PHI-1208', 'Driftwood Ash', 'Earth & Browns', '#8B7D6B', 'Muted captions, tactile paper borders', '#FAF8F5'],
  ['PHI-1209', 'Chestnut Press', 'Earth & Browns', '#6D3B27', 'Warm luxury stationery, vintage maps', '#F6EFE6'],
  ['PHI-1210', 'Oatmeal Linen', 'Earth & Browns', '#E6DCD0', 'Natural uncoated paper feel, warm panels', '#1F1A17'],
  ['PHI-1211', 'Mahogany Ink', 'Earth & Browns', '#4A2511', 'Deep earthy headline ink for cream posters', '#FFE4D6'],
  ['PHI-1212', 'Caramel Glaze', 'Earth & Browns', '#B07D4B', 'Warm mid-tone accent, cozy café menus', '#181615'],

  // ── 1300 · NEUTRALS & PAPER (14) ─────────────────────────────────────────
  ['PHI-1301', 'Pure Gallery White', 'Neutrals & Paper', '#FFFFFF', 'Clean digital surfaces, high-contrast cards', '#181615'],
  ['PHI-1302', 'Warm Ivory', 'Neutrals & Paper', '#FCFBF7', 'Soft paper canvas, fine art prints', '#181615'],
  ['PHI-1303', 'Archival Vellum', 'Neutrals & Paper', '#F6F3EC', 'Primary warm page ground, comfortable reading', '#181615'],
  ['PHI-1304', 'Drafting Chalk', 'Neutrals & Paper', '#ECE6D9', 'Sunk panel surfaces, subtle table headers', '#181615'],
  ['PHI-1305', 'Raw Linen', 'Neutrals & Paper', '#E5D7BE', 'Warm secondary cards, book endpapers', '#181615'],
  ['PHI-1306', 'Newsprint Gray', 'Neutrals & Paper', '#D8D5CD', 'Editorial borders, vintage newspaper feel', '#181615'],
  ['PHI-1307', 'Fog Stone', 'Neutrals & Paper', '#B8B3A8', 'Muted structural hairlines, inactive icons', '#181615'],
  ['PHI-1308', 'Warm Concrete', 'Neutrals & Paper', '#8A847A', 'Secondary labels, subtle metadata', '#FFFFFF'],
  ['PHI-1309', 'Stone Graphite', 'Neutrals & Paper', '#57534E', 'Secondary body text, captions, specs', '#FFFFFF'],
  ['PHI-1310', 'Press Charcoal', 'Neutrals & Paper', '#2B2825', 'High-contrast UI chrome, dark cards', '#F6F3EC'],
  ['PHI-1311', 'Carbon Ink', 'Neutrals & Paper', '#181615', 'Primary typography, crisp editorial ink', '#F6F3EC'],
  ['PHI-1312', 'Obsidian Matte', 'Neutrals & Paper', '#111111', 'Bold poster grounds, brutalist monochrome', '#F6F3EC'],
  ['PHI-1313', 'Rich Ink Black', 'Neutrals & Paper', '#0B0E14', 'Deep cool black for neon & cyber posters', '#C9FF2E'],
  ['PHI-1314', 'Cool Slate', 'Neutrals & Paper', '#334155', 'Modern interface copy, dark technical UI', '#F8FAFC'],
];

const FLAGSHIP_SWATCHES = RAW_FLAGSHIP.map(([code, name, family, hex, usage, pairWith]) => {
  const normHex = hex.toUpperCase();
  const normPair = pairWith.toUpperCase();
  return {
    code,
    name,
    family,
    collection: 'Flagship',
    hex: normHex,
    cmyk: formatCmyk(normHex),
    usage,
    // Keep hand-curated pairWith when it passes WCAG AA (≥ 4.5:1); otherwise pick an AA-compliant ink.
    pairWith: getContrastRatio(normHex, normPair) >= 4.5 ? normPair : getReadableInk(normHex, true),
    stripId: null,
  };
});

// ── Systematic Print Fan-Deck Strip Generator (1,100+ extra swatches) ──────
const TONE_LABELS = ['Tint', 'Mist', 'Light', 'Base', 'Rich', 'Deep', 'Shadow'];
const NEUTRAL_LABELS = ['050', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950'];

function hueToFamily(h) {
  if (h >= 345 || h < 14) return 'Reds & Clay';
  if (h < 34) return 'Oranges & Coral';
  if (h < 58) return 'Yellows & Amber';
  if (h < 152) return 'Greens & Sage';
  if (h < 194) return 'Teals & Aqua';
  if (h < 252) return 'Blues & Cobalt';
  if (h < 306) return 'Purples & Violet';
  return 'Pinks & Magenta';
}

const HUE_NAMES = [
  [0, 'Crimson'],
  [10, 'Vermilion'],
  [20, 'Scarlet Flame'],
  [30, 'Tangerine'],
  [40, 'Marigold'],
  [50, 'Saffron'],
  [60, 'Lemon'],
  [70, 'Chartreuse'],
  [80, 'Lime'],
  [90, 'Spring Leaf'],
  [100, 'Meadow'],
  [110, 'Lawn'],
  [120, 'Clover'],
  [130, 'Basil'],
  [140, 'Botanical'],
  [150, 'Emerald'],
  [160, 'Mint'],
  [170, 'Jade'],
  [180, 'Cyan'],
  [190, 'Lagoon'],
  [200, 'Cerulean'],
  [210, 'Azure'],
  [220, 'Cobalt'],
  [230, 'Royal'],
  [240, 'Ultramarine'],
  [250, 'Indigo'],
  [260, 'Iris'],
  [270, 'Violet'],
  [280, 'Amethyst'],
  [290, 'Orchid'],
  [300, 'Fuchsia'],
  [310, 'Magenta'],
  [320, 'Berry'],
  [330, 'Rose'],
  [340, 'Peony'],
  [350, 'Ruby'],
];

const LIGHTNESS_7 = [92, 82, 70, 56, 44, 32, 20];
const LIGHTNESS_5 = [88, 74, 56, 42, 28];
const LIGHTNESS_11 = [97, 92, 84, 74, 62, 50, 40, 31, 22, 14, 8];

function makeStrip({ id, title, family, collection, usage, swatches }) {
  return { id, title, family, collection, usage, swatches };
}

function buildGeneratedDeck() {
  const strips = [];
  const flat = [];
  const usedHexes = new Set(FLAGSHIP_SWATCHES.map((sw) => sw.hex));

  const ensureUniqueHex = (rawHex) => {
    let candidate = rawHex.toUpperCase();
    if (!usedHexes.has(candidate)) {
      usedHexes.add(candidate);
      return candidate;
    }
    const base = hexToHsl(candidate);
    for (let step = 1; step <= 20; step += 1) {
      const next = hslToHex({
        h: (base.h + step * 3) % 360,
        s: Math.min(100, Math.max(0, base.s + (step % 2 === 0 ? step : -step))),
        l: Math.min(99, Math.max(2, base.l + (step % 3 === 0 ? -1 : 0))),
      }).toUpperCase();
      if (!usedHexes.has(next)) {
        usedHexes.add(next);
        return next;
      }
    }
    usedHexes.add(candidate);
    return candidate;
  };

  const pushStrip = (stripId, title, family, collection, usage, entries) => {
    const items = entries.map((e, idx) => {
      const hex = ensureUniqueHex(e.hex);
      const sw = {
        code: `${stripId}-${String(idx + 1).padStart(2, '0')}`,
        name: e.name,
        family,
        collection,
        hex,
        cmyk: formatCmyk(hex),
        usage,
        pairWith: getReadableInk(hex, true),
        stripId,
      };
      flat.push(sw);
      return sw;
    });
    strips.push(makeStrip({ id: stripId, title, family, collection, usage, swatches: items }));
  };

  // 1. Solid Coated Spectrum (36 hues × 7 steps = 252 colors)
  HUE_NAMES.forEach(([h, label], i) => {
    const stripId = `C${String(i + 1).padStart(2, '0')}`;
    const fam = hueToFamily(h);
    const sat = h >= 42 && h <= 65 ? 92 : 78;
    const entries = LIGHTNESS_7.map((l, step) => ({
      name: `${label} ${TONE_LABELS[step]}`,
      hex: hslToHex({ h, s: Math.max(48, sat - Math.abs(step - 3) * 4), l }),
    }));
    pushStrip(stripId, `${label} Coated`, fam, 'Solid Coated', 'Spot-print solid coated scale · packaging & posters', entries);
  });

  // 2. Muted Editorial Print (36 hues × 7 steps = 252 colors)
  HUE_NAMES.forEach(([h, label], i) => {
    const stripId = `M${String(i + 1).padStart(2, '0')}`;
    const fam = hueToFamily(h);
    const entries = LIGHTNESS_7.map((l, step) => ({
      name: `Muted ${label} ${TONE_LABELS[step]}`,
      hex: hslToHex({ h, s: 28 + (3 - Math.abs(step - 3)) * 4, l: Math.min(93, Math.max(18, l)) }),
    }));
    pushStrip(stripId, `${label} Muted`, fam, 'Muted Print', 'Uncoated editorial tone · books, branding & UI', entries);
  });

  // 3. Pastel & Dreamcore Chalks (18 hues × 7 steps = 126 colors)
  const pastelNames = [
    [350, 'Petal Blush'],
    [10, 'Coral Milk'],
    [25, 'Peach Cream'],
    [40, 'Apricot Mist'],
    [54, 'Vanilla Glow'],
    [72, 'Pear Sorbet'],
    [95, 'Matcha Dew'],
    [130, 'Sage Cloud'],
    [158, 'Mint Fizz'],
    [178, 'Aqua Glass'],
    [198, 'Sky Cotton'],
    [218, 'Powder Blue'],
    [238, 'Periwinkle Mist'],
    [262, 'Lavender Silk'],
    [282, 'Lilac Haze'],
    [302, 'Orchid Milk'],
    [322, 'Sakura Fizz'],
    [338, 'Rosewater'],
  ];
  pastelNames.forEach(([h, label], i) => {
    const stripId = `P${String(i + 1).padStart(2, '0')}`;
    const ls = [97, 94, 90, 86, 81, 75, 68];
    const entries = ls.map((l, step) => ({
      name: `${label} ${step + 1}`,
      hex: hslToHex({ h, s: 44 + step * 5, l }),
    }));
    pushStrip(stripId, label, 'Pastels & Dreamcore', 'Pastels', 'Soft pastel background & dreamcore print wash', entries);
  });

  // 4. Neons & Electric Pop (12 hues × 5 steps = 60 colors)
  const neonNames = [
    [348, 'Laser Red'],
    [18, 'Fluoro Orange'],
    [44, 'Volt Gold'],
    [60, 'Acid Yellow'],
    [78, 'Electric Lime'],
    [118, 'Hyper Green'],
    [156, 'Plasma Mint'],
    [180, 'Neon Cyan'],
    [206, 'Arc Blue'],
    [255, 'Ultraviolet'],
    [292, 'Cyber Violet'],
    [324, 'Hot Magenta'],
  ];
  neonNames.forEach(([h, label], i) => {
    const stripId = `N${String(i + 1).padStart(2, '0')}`;
    const entries = LIGHTNESS_5.map((l, step) => ({
      name: `${label} ${step + 1}`,
      hex: hslToHex({ h, s: 96, l: Math.min(82, Math.max(40, l + 4)) }),
    }));
    pushStrip(stripId, label, 'Neons & Gen Z Pop', 'Neons', 'High-chroma risograph & neon poster accent', entries);
  });

  // 5. Earth, Mineral & Clay (18 strips × 7 steps = 126 colors)
  const earthStrips = [
    [10, 42, 'Red Clay'],
    [18, 48, 'Terracotta'],
    [24, 38, 'Sienna'],
    [28, 32, 'Cinnamon'],
    [32, 26, 'Raw Umber'],
    [36, 36, 'Bronze'],
    [40, 44, 'Ochre'],
    [44, 34, 'Sandstone'],
    [48, 22, 'Driftwood'],
    [62, 22, 'Lichen'],
    [76, 26, 'Olive Bark'],
    [96, 20, 'Moss'],
    [122, 18, 'Pine Shadow'],
    [152, 18, 'Eucalyptus'],
    [186, 20, 'River Slate'],
    [208, 18, 'Basalt'],
    [352, 22, 'Oxblood Ash'],
    [16, 16, 'Espresso'],
  ];
  earthStrips.forEach(([h, s, label], i) => {
    const stripId = `E${String(i + 1).padStart(2, '0')}`;
    const entries = LIGHTNESS_7.map((l, step) => ({
      name: `${label} ${TONE_LABELS[step]}`,
      hex: hslToHex({ h, s: Math.min(60, s + (step === 3 ? 6 : 0)), l: Math.max(12, Math.min(90, l - 4)) }),
    }));
    pushStrip(stripId, label, 'Earth & Browns', 'Earth & Mineral', 'Organic pigment tone · craft, ceramics & print', entries);
  });

  // 6. Skin & Portrait Tones (14 strips × 7 steps = 98 colors)
  const skinStrips = [
    [22, 34, 'Porcelain'],
    [18, 42, 'Ivory Rose'],
    [26, 44, 'Fair Peach'],
    [32, 42, 'Warm Alabaster'],
    [28, 48, 'Light Honey'],
    [34, 46, 'Golden Beige'],
    [24, 38, 'Sand Neutral'],
    [28, 40, 'Olive Warm'],
    [24, 44, 'Caramel Tan'],
    [22, 40, 'Amber Bronze'],
    [20, 36, 'Chestnut'],
    [18, 34, 'Rich Cocoa'],
    [16, 30, 'Espresso Deep'],
    [14, 24, 'Ebony Warm'],
  ];
  skinStrips.forEach(([h, s, label], i) => {
    const stripId = `S${String(i + 1).padStart(2, '0')}`;
    const ls = [90, 82, 72, 62, 50, 36, 22];
    const entries = ls.map((l, step) => ({
      name: `${label} ${step + 1}`,
      hex: hslToHex({ h, s, l }),
    }));
    pushStrip(stripId, label, 'Skin & Portrait', 'Skin & Portrait', 'Natural complexion reference · illustration & retouching', entries);
  });

  // 7. Metallics & Foils (10 strips × 7 steps = 70 colors)
  const metallicStrips = [
    [42, 54, 'Classic Gold Foil'],
    [36, 46, 'Antique Brass'],
    [26, 52, 'Burnished Copper'],
    [16, 38, 'Rose Gold'],
    [46, 28, 'Champagne'],
    [214, 10, 'Liquid Silver'],
    [220, 14, 'Brushed Steel'],
    [228, 16, 'Gunmetal'],
    [200, 16, 'Titanium'],
    [30, 12, 'Pewter'],
  ];
  metallicStrips.forEach(([h, s, label], i) => {
    const stripId = `F${String(i + 1).padStart(2, '0')}`;
    const ls = [90, 80, 68, 56, 44, 32, 20];
    const entries = ls.map((l, step) => ({
      name: `${label} ${TONE_LABELS[step]}`,
      hex: hslToHex({ h, s, l }),
    }));
    pushStrip(stripId, label, 'Golds & Metallic', 'Metallics', 'Foil-stamp & metallic print approximation', entries);
  });

  // 8. Neutral & Grey Scales (12 strips × 11 steps = 132 colors)
  const greyScales = [
    [0, 0, 'Pure Neutral'],
    [36, 8, 'Warm Stone'],
    [214, 10, 'Cool Slate'],
    [40, 18, 'Archival Paper'],
    [24, 12, 'Taupe Grey'],
    [150, 8, 'Sage Grey'],
    [195, 10, 'Steel Grey'],
    [228, 14, 'Indigo Grey'],
    [275, 8, 'Mist Violet'],
    [345, 8, 'Rose Grey'],
    [76, 10, 'Olive Grey'],
    [210, 4, 'Carbon Grey'],
  ];
  greyScales.forEach(([h, s, label], i) => {
    const stripId = `G${String(i + 1).padStart(2, '0')}`;
    const entries = LIGHTNESS_11.map((l, step) => ({
      name: `${label} ${NEUTRAL_LABELS[step]}`,
      hex: hslToHex({ h, s, l }),
    }));
    pushStrip(stripId, `${label} Scale`, 'Neutrals & Paper', 'Grey Scales', 'Calibrated light-to-dark UI & print neutral ramp', entries);
  });

  return { strips, flat };
}

const { strips: GENERATED_STRIPS, flat: GENERATED_SWATCHES } = buildGeneratedDeck();

// Group Flagship swatches into family strips too so Fan Strip view shows everything seamlessly
const FLAGSHIP_STRIPS = (() => {
  const byFamily = new Map();
  FLAGSHIP_SWATCHES.forEach((sw) => {
    if (!byFamily.has(sw.family)) byFamily.set(sw.family, []);
    byFamily.get(sw.family).push(sw);
  });
  const list = [];
  let idx = 1;
  byFamily.forEach((swatches, family) => {
    // Split into strips of 7 so cards stay crisp and balanced like real fan deck blades
    for (let i = 0; i < swatches.length; i += 7) {
      const chunk = swatches.slice(i, i + 7);
      const id = `PHI-${String(idx).padStart(2, '0')}`;
      idx += 1;
      list.push(
        makeStrip({
          id,
          title: `${family}${i > 0 ? ' II' : ''}`,
          family,
          collection: 'Flagship',
          usage: 'Curated editorial & poster flagship swatches',
          swatches: chunk,
        }),
      );
    }
  });
  return list;
})();

export const FAN_DECK_STRIPS = [...FLAGSHIP_STRIPS, ...GENERATED_STRIPS];
export const OPEN_SWATCH_BOOK = [...FLAGSHIP_SWATCHES, ...GENERATED_SWATCHES];

/**
 * Finds the closest colors in the entire color database to any target HEX color
 * using a redmean-weighted perceptual Euclidean distance.
 */
export function findClosestSwatches(targetHex, limit = 16) {
  const t = hexToRgb(targetHex);
  const scored = OPEN_SWATCH_BOOK.map((sw) => {
    const c = hexToRgb(sw.hex);
    const rMean = (t.r + c.r) / 2;
    const dr = t.r - c.r;
    const dg = t.g - c.g;
    const db = t.b - c.b;
    const dist = Math.sqrt(
      (2 + rMean / 256) * dr * dr +
        4 * dg * dg +
        (2 + (255 - rMean) / 256) * db * db,
    );
    const similarity = Math.max(0, Math.round((1 - dist / 765) * 100));
    return { ...sw, distance: dist, similarity };
  });
  scored.sort((a, b) => a.distance - b.distance);
  return scored.slice(0, limit);
}
