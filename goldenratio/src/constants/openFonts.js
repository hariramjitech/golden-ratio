/**
 * Curated DaFont-style open-source font catalog.
 * Every font listed here is free for personal and commercial use (SIL OFL / Apache 2.0)
 * via Google Fonts / Fontsource, and works live in the browser AND in transparent PNG exports.
 *
 * Includes rare & expressive display styles often missing from default Canva/editor lists:
 * Tall/Long Condensed, Wide/Extended, Blackletter/Gothic, Glitch/Horror, Graffiti/Brush,
 * Script/Calligraphy, Retro/Groovy/Y2K, Techno/Sci-Fi, Pixel/Bitmap, Editorial/Serif,
 * Handwriting, and Typewriter/Mono.
 */

export const DAFONT_CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'tag:tall', label: 'Tall / Long' },
  { id: 'tag:wide', label: 'Wide' },
  { id: 'tag:gothic', label: 'Gothic / Blackletter' },
  { id: 'tag:horror', label: 'Glitch / Horror' },
  { id: 'tag:graffiti', label: 'Graffiti / Brush' },
  { id: 'tag:script', label: 'Script / Callig' },
  { id: 'tag:retro', label: 'Retro / Groovy' },
  { id: 'tag:techno', label: 'Techno / Sci-Fi' },
  { id: 'tag:pixel', label: 'Pixel' },
  { id: 'tag:editorial', label: 'Editorial Serif' },
  { id: 'display', label: 'Display' },
  { id: 'serif', label: 'Serif' },
  { id: 'handwriting', label: 'Handwriting' },
  { id: 'monospace', label: 'Mono / Typewriter' },
  { id: 'sans-serif', label: 'Sans' },
];

export const FREE_FONT_LIBRARIES = [
  { name: 'DaFont (100% Free)', count: 'Huge archive', url: 'https://www.dafont.com/theme.php?cat=101&fpp=200&l[]=10', note: 'Filter: 100% Free commercial' },
  { name: 'Google Fonts', count: '1,700+ fonts', url: 'https://fonts.google.com/', note: 'SIL OFL / Apache 2.0' },
  { name: 'Fontshare', count: '100+ pro', url: 'https://www.fontshare.com/', note: 'Free commercial ITF' },
  { name: 'Velvetyne', count: 'Experimental', url: 'https://velvetyne.fr/', note: 'Libre art & poster type' },
  { name: 'Open Foundry', count: 'Curated OFL', url: 'https://open-foundry.com/', note: 'Indie open-source gems' },
  { name: 'Uncut.wtf', count: 'Contemporary', url: 'https://uncut.wtf/', note: 'Free modern display & grotesk' },
  { name: 'Collletttivo', count: 'Open Collective', url: 'https://www.collletttivo.it/', note: 'Bold editorial & art type' },
  { name: 'League of Moveable Type', count: 'Classic OFL', url: 'https://www.theleagueofmoveabletype.com/', note: 'Timeless free poster fonts' },
  { name: 'Fontsource', count: '1,500+ web', url: 'https://fontsource.org/', note: 'Self-hostable open source' },
];

const CURATED_LIST = [
  // ── TALL / LONG / CONDENSED POSTER ────────────────────────────────────────
  ['anton', 'Anton', 'display', ['tall', 'retro'], 'Ultra-bold manifesto headlines & impact posters'],
  ['bebas-neue', 'Bebas Neue', 'display', ['tall'], 'Classic tall cinema & concert poster caps'],
  ['big-shoulders-display', 'Big Shoulders Display', 'display', ['tall'], 'Towering industrial poster display'],
  ['big-shoulders-stencil-display', 'Big Shoulders Stencil Display', 'display', ['tall', 'techno'], 'Tall military/street stencil display'],
  ['six-caps', 'Six Caps', 'display', ['tall'], 'Extreme ultra-narrow skyscraper lettering'],
  ['antonio', 'Antonio', 'sans-serif', ['tall'], 'Sharp vertical editorial & sports headers'],
  ['league-gothic', 'League Gothic', 'display', ['tall', 'editorial'], 'Timeless tall newsroom & poster gothic'],
  ['barlow-condensed', 'Barlow Condensed', 'sans-serif', ['tall'], 'Clean condensed UI & poster headers'],
  ['oswald', 'Oswald', 'sans-serif', ['tall'], 'Bold energetic narrow display'],
  ['teko', 'Teko', 'display', ['tall', 'techno'], 'Square-shouldered tall futuristic caps'],
  ['staatliches', 'Staatliches', 'display', ['tall'], 'Geometric poster caps with bold presence'],
  ['fjalla-one', 'Fjalla One', 'sans-serif', ['tall'], 'Medium-contrast tall versatile headline'],
  ['pathway-gothic-one', 'Pathway Gothic One', 'sans-serif', ['tall'], 'Sleek tall cinema billing font'],
  ['squada-one', 'Squada One', 'display', ['tall', 'techno'], 'Blocky condensed athletic & street display'],
  ['saira-condensed', 'Saira Condensed', 'sans-serif', ['tall', 'techno'], 'Technical tall condensed grotesk'],
  ['yanone-kaffeesatz', 'Yanone Kaffeesatz', 'sans-serif', ['tall'], 'Warm narrow poster & café signage'],
  ['amatic-sc', 'Amatic SC', 'handwriting', ['tall'], 'Quirky tall hand-drawn poster caps'],
  ['wire-one', 'Wire One', 'sans-serif', ['tall'], 'Razor-thin ultra-tall fashion lettering'],
  ['tulpen-one', 'Tulpen One', 'display', ['tall'], 'Delicate Art Deco tall display'],
  ['poiret-one', 'Poiret One', 'display', ['tall', 'retro'], 'Geometric Art Deco thin display'],
  ['stint-ultra-condensed', 'Stint Ultra Condensed', 'serif', ['tall', 'editorial'], 'Super skinny tall serif headline'],
  ['abel', 'Abel', 'sans-serif', ['tall'], 'Flat-sided clean modern tall sans'],
  ['archivo-narrow', 'Archivo Narrow', 'sans-serif', ['tall'], 'Swiss-inspired crisp narrow grotesque'],
  ['economica', 'Economica', 'sans-serif', ['tall'], 'Compact tall modern editorial sans'],

  // ── WIDE / EXTENDED / FUTURISTIC ──────────────────────────────────────────
  ['unbounded', 'Unbounded', 'display', ['wide', 'techno', 'retro'], 'Super-wide Y2K streetwear & web3 display'],
  ['syncopate', 'Syncopate', 'sans-serif', ['wide', 'techno'], 'Extended chrome rave & album caps'],
  ['syne', 'Syne', 'display', ['wide', 'editorial'], 'Experimental wide art-gallery grotesque'],
  ['dela-gothic-one', 'Dela Gothic One', 'display', ['wide', 'retro'], 'Chunky brutalist wide street poster type'],
  ['archivo-black', 'Archivo Black', 'sans-serif', ['wide'], 'Heavy Swiss-meets-street block headlines'],
  ['michroma', 'Michroma', 'sans-serif', ['wide', 'techno'], 'Wide micro-tech aerospace lettering'],
  ['bruno-ace', 'Bruno Ace', 'display', ['wide', 'techno'], 'Sleek extended motorsport/sci-fi display'],
  ['bruno-ace-sc', 'Bruno Ace SC', 'display', ['wide', 'techno'], 'Small-caps extended cyber headline'],
  ['major-mono-display', 'Major Mono Display', 'monospace', ['wide', 'techno'], 'Geometric experimental wide mono display'],
  ['bungee', 'Bungee', 'display', ['wide', 'retro'], 'Urban stacked signboard block display'],
  ['bungee-outline', 'Bungee Outline', 'display', ['wide', 'retro'], 'Hollow outline poster display'],
  ['bungee-shade', 'Bungee Shade', 'display', ['wide', 'retro'], '3D extruded shadow display lettering'],
  ['plaster', 'Plaster', 'display', ['wide', 'retro'], 'Cutout stencil brutalist wide display'],
  ['monoton', 'Monoton', 'display', ['wide', 'retro'], 'Triple-line neon disco retro display'],

  // ── GOTHIC / BLACKLETTER / MEDIEVAL ───────────────────────────────────────
  ['unifrakturmaguntia', 'UnifrakturMaguntia', 'display', ['gothic'], 'Authentic heavy German blackletter'],
  ['unifrakturcook', 'UnifrakturCook', 'display', ['gothic'], 'Sharp bold medieval fraktur display'],
  ['pirata-one', 'Pirata One', 'display', ['gothic'], 'Modern street-ready gothic blackletter'],
  ['grenze-gotisch', 'Grenze Gotisch', 'display', ['gothic'], 'Bold dark fantasy editorial blackletter'],
  ['texturina', 'Texturina', 'serif', ['gothic', 'editorial'], 'Readable modern blackletter serif'],
  ['almendra-display', 'Almendra Display', 'serif', ['gothic', 'editorial'], 'Calligraphic gothic storybook display'],
  ['medievalsharp', 'MedievalSharp', 'display', ['gothic'], 'Angular fantasy & tattoo-style caps'],
  ['cinzel-decorative', 'Cinzel Decorative', 'display', ['gothic', 'editorial'], 'Ornate chiseled Roman display'],
  ['ewert', 'Ewert', 'display', ['gothic', 'retro'], 'Woodblock Western slab ornament'],
  ['rye', 'Rye', 'display', ['gothic', 'retro'], 'Vintage circus & Americana slab'],
  ['sancreek', 'Sancreek', 'display', ['gothic', 'retro'], 'Ornate carnival poster display'],

  // ── GLITCH / HORROR / DISTORTED / SURREAL ─────────────────────────────────
  ['rubik-glitch', 'Rubik Glitch', 'display', ['horror', 'techno'], 'Cyber-glitch shredded poster headline'],
  ['rubik-wet-paint', 'Rubik Wet Paint', 'display', ['horror', 'graffiti'], 'Dripping liquid horror/street display'],
  ['rubik-burned', 'Rubik Burned', 'display', ['horror'], 'Charred eroded flame edges'],
  ['rubik-storm', 'Rubik Storm', 'display', ['horror'], 'Windswept static distortion display'],
  ['rubik-iso', 'Rubik Iso', 'display', ['techno', 'wide'], 'Isometric 3D optical wireframe'],
  ['rubik-puddles', 'Rubik Puddles', 'display', ['retro'], 'Blobby melting acid puddles'],
  ['rubik-maze', 'Rubik Maze', 'display', ['techno'], 'Labyrinth geometric optical lines'],
  ['rubik-distressed', 'Rubik Distressed', 'display', ['horror', 'graffiti'], 'Grunge stamped distressed texture'],
  ['rubik-vinyl', 'Rubik Vinyl', 'display', ['retro'], 'Thick glossy sticker outline'],
  ['rubik-broken-fax', 'Rubik Broken Fax', 'display', ['horror', 'techno'], 'Lo-fi scanline fax distortion'],
  ['climate-crisis', 'Climate Crisis', 'display', ['horror', 'wide'], 'Sculpted melting surreal display'],
  ['creepster', 'Creepster', 'display', ['horror'], 'Classic spooky drip movie title'],
  ['nosifer', 'Nosifer', 'display', ['horror'], 'Extreme dripping gore horror lettering'],
  ['butcherman', 'Butcherman', 'display', ['horror'], 'Jagged torn zombie display caps'],
  ['eater', 'Eater', 'display', ['horror'], 'Twisted rough Halloween display'],
  ['metal-mania', 'Metal Mania', 'display', ['horror', 'gothic'], 'Heavy metal album cover spikes'],

  // ── GRAFFITI / STREET / BRUSH / COMIC ─────────────────────────────────────
  ['sedgwick-ave-display', 'Sedgwick Ave Display', 'handwriting', ['graffiti'], 'Authentic raw street graffiti tag'],
  ['sedgwick-ave', 'Sedgwick Ave', 'handwriting', ['graffiti'], 'Urban marker street script'],
  ['rubik-spray-paint', 'Rubik Spray Paint', 'display', ['graffiti'], 'Stencil aerosol spray-paint texture'],
  ['rubik-marker-hatch', 'Rubik Marker Hatch', 'display', ['graffiti'], 'Cross-hatched raw marker fill'],
  ['permanent-marker', 'Permanent Marker', 'handwriting', ['graffiti'], 'Thick sharpie street poster lettering'],
  ['rock-salt', 'Rock Salt', 'handwriting', ['graffiti'], 'Scratchy dry-brush rebel capitals'],
  ['bangers', 'Bangers', 'display', ['graffiti', 'retro'], 'Punchy comic-book action headline'],
  ['luckiest-guy', 'Luckiest Guy', 'display', ['graffiti', 'retro'], 'Heavy playful cartoon poster title'],
  ['freckle-face', 'Freckle Face', 'display', ['graffiti', 'retro'], 'Quirky hand-cut zine display'],
  ['finger-paint', 'Finger Paint', 'display', ['graffiti'], 'Thick tactile hand-painted letters'],
  ['covered-by-your-grace', 'Covered By Your Grace', 'handwriting', ['graffiti'], 'Tall energetic marker handwriting'],
  ['caveat-brush', 'Caveat Brush', 'handwriting', ['graffiti'], 'Expressive sweeping brush script'],
  ['kaushan-script', 'Kaushan Script', 'handwriting', ['graffiti', 'script'], 'Energetic angular brush calligraphy'],

  // ── SCRIPT / CALLIGRAPHY / SIGNATURE ──────────────────────────────────────
  ['pinyon-script', 'Pinyon Script', 'handwriting', ['script', 'editorial'], 'Formal high-contrast copperplate script'],
  ['great-vibes', 'Great Vibes', 'handwriting', ['script'], 'Flowing luxury wedding & logo script'],
  ['alex-brush', 'Alex Brush', 'handwriting', ['script'], 'Clean sweeping brush calligraphy'],
  ['monsieur-la-doulaise', 'Monsieur La Doulaise', 'handwriting', ['script', 'editorial'], 'Dramatic vintage signature calligraphy'],
  ['tangerine', 'Tangerine', 'handwriting', ['script', 'editorial'], 'Delicate chancery italic script'],
  ['allura', 'Allura', 'handwriting', ['script'], 'Smooth clean feminine signature script'],
  ['parisienne', 'Parisienne', 'handwriting', ['script'], 'Breezy 1960s boutique script'],
  ['sacramento', 'Sacramento', 'handwriting', ['script'], 'Monoline retro airy signature'],
  ['italianno', 'Italianno', 'handwriting', ['script', 'editorial'], 'Classic fine Italian calligraphy'],
  ['dancing-script', 'Dancing Script', 'handwriting', ['script'], 'Lively casual bouncing script'],
  ['pacifico', 'Pacifico', 'handwriting', ['script', 'retro'], 'Bold retro surf brush script'],
  ['satisfy', 'Satisfy', 'handwriting', ['script'], 'Timeless smooth brush logo script'],

  // ── RETRO / GROOVY / Y2K / BUBBLE ─────────────────────────────────────────
  ['shrikhand', 'Shrikhand', 'display', ['retro'], 'Liquid groovy 70s italic display'],
  ['rubik-bubbles', 'Rubik Bubbles', 'display', ['retro'], 'Inflated 3D pop-art bubble letters'],
  ['oi', 'Oi', 'display', ['retro', 'wide'], 'Ultra-fat sculptural risograph serif'],
  ['modak', 'Modak', 'display', ['retro'], 'Soft blobby puffy cloud display'],
  ['righteous', 'Righteous', 'display', ['retro'], 'Clean retro-pop geometric display'],
  ['titan-one', 'Titan One', 'display', ['retro'], 'Chunky rounded nostalgic poster type'],
  ['bowlby-one-sc', 'Bowlby One SC', 'display', ['retro', 'wide'], 'Heavy all-caps vintage sign block'],
  ['faster-one', 'Faster One', 'display', ['retro', 'techno'], 'Striped high-speed racing italic'],
  ['fascinate-inline', 'Fascinate Inline', 'display', ['retro'], 'Art Deco inline cinema marquee'],
  ['limelight', 'Limelight', 'display', ['retro'], 'Classic 1920s Broadway deco display'],
  ['megrim', 'Megrim', 'display', ['retro', 'techno'], 'Minimalist experimental geometric lines'],
  ['fredoka', 'Fredoka', 'sans-serif', ['retro'], 'Friendly rounded bouncy modern sans'],
  ['bricolage-grotesque', 'Bricolage Grotesque', 'sans-serif', ['retro', 'editorial'], 'Quirky Gen Z ink-trap grotesque'],

  // ── TECHNO / SCI-FI / CYBER ───────────────────────────────────────────────
  ['orbitron', 'Orbitron', 'sans-serif', ['techno', 'wide'], 'Sharp geometric sci-fi headline'],
  ['audiowide', 'Audiowide', 'display', ['techno', 'wide'], 'Rounded futuristic synthwave display'],
  ['chakra-petch', 'Chakra Petch', 'sans-serif', ['techno'], 'Angular square-cut cyberpunk sans'],
  ['oxanium', 'Oxanium', 'display', ['techno'], 'Crisp squared gaming & UI display'],
  ['electrolize', 'Electrolize', 'sans-serif', ['techno'], 'Clean wide hardware/HUD sans'],
  ['rajdhani', 'Rajdhani', 'sans-serif', ['techno', 'tall'], 'Technical squared condensed UI sans'],
  ['iceland', 'Iceland', 'display', ['techno', 'tall'], 'Minimalist angular cyber poster display'],
  ['aldrich', 'Aldrich', 'sans-serif', ['techno'], 'Industrial wide-shouldered sci-fi'],
  ['nova-square', 'Nova Square', 'display', ['techno'], 'Geometric beveled square poster caps'],
  ['goldman', 'Goldman', 'display', ['techno', 'wide'], 'Bold futuristic athletic & HUD title'],
  ['tektur', 'Tektur', 'display', ['techno'], 'Sharp brutalist gaming & cyber title'],
  ['tourney', 'Tourney', 'display', ['techno', 'tall'], 'Outline futuristic tournament display'],

  // ── PIXEL / BITMAP / ARCADE ───────────────────────────────────────────────
  ['silkscreen', 'Silkscreen', 'display', ['pixel', 'techno'], 'Razor-sharp crisp Y2K pixel font'],
  ['press-start-2p', 'Press Start 2P', 'display', ['pixel', 'retro'], 'Authentic 8-bit arcade cabinet title'],
  ['vt323', 'VT323', 'monospace', ['pixel', 'techno'], 'Tall CRT terminal retro bitmap'],
  ['pixelify-sans', 'Pixelify Sans', 'display', ['pixel'], 'Modern versatile blocky pixel display'],
  ['dotgothic16', 'DotGothic16', 'sans-serif', ['pixel', 'techno'], 'Japanese dot-matrix LED sign font'],
  ['micro-5', 'Micro 5', 'display', ['pixel'], 'Ultra-compact tiny retro screen bitmap'],
  ['jersey-10', 'Jersey 10', 'display', ['pixel', 'tall'], 'Tall crisp modern pixel poster font'],
  ['jersey-20', 'Jersey 20', 'display', ['pixel'], 'Balanced bold pixel display headline'],

  // ── EDITORIAL / HIGH-CONTRAST SERIF ───────────────────────────────────────
  ['fraunces', 'Fraunces', 'serif', ['editorial'], 'Warm soft-serif variable monograph display'],
  ['instrument-serif', 'Instrument Serif', 'serif', ['editorial', 'tall'], 'Sharp condensed cultural poster serif'],
  ['bodoni-moda', 'Bodoni Moda', 'serif', ['editorial'], 'Extreme high-contrast Vogue Didone serif'],
  ['playfair-display', 'Playfair Display', 'serif', ['editorial'], 'Classic luxurious editorial magazine serif'],
  ['cormorant-garamond', 'Cormorant Garamond', 'serif', ['editorial'], 'Delicate poetic gallery serif'],
  ['dm-serif-display', 'DM Serif Display', 'serif', ['editorial'], 'Confident bold editorial cover serif'],
  ['gloock', 'Gloock', 'serif', ['editorial', 'retro'], 'Heavy dark-romance surreal ball-terminal serif'],
  ['italiana', 'Italiana', 'serif', ['editorial', 'tall'], 'Whisper-thin luxury fashion capitals'],
  ['abril-fatface', 'Abril Fatface', 'display', ['editorial', 'retro'], 'High-contrast heavy poster Didone'],
  ['yeseva-one', 'Yeseva One', 'display', ['editorial'], 'Curvy feminine editorial cover serif'],
  ['rozha-one', 'Rozha One', 'serif', ['editorial', 'tall'], 'Dramatic sharp high-contrast headline'],
  ['prata', 'Prata', 'serif', ['editorial'], 'Refined teardrop luxury magazine serif'],
  ['libre-baskerville', 'Libre Baskerville', 'serif', ['editorial'], 'Crisp readable book body serif'],
  ['lora', 'Lora', 'serif', ['editorial'], 'Warm brushed contemporary essay serif'],

  // ── HANDWRITING / QUIRKY ──────────────────────────────────────────────────
  ['caveat', 'Caveat', 'handwriting', ['script'], 'Natural quick studio marker notes'],
  ['shadows-into-light', 'Shadows Into Light', 'handwriting', ['tall'], 'Clean neat rounded journal script'],
  ['homemade-apple', 'Homemade Apple', 'handwriting', ['script'], 'Authentic cursive pen-on-paper note'],
  ['kalam', 'Kalam', 'handwriting', ['graffiti'], 'Informal friendly felt-tip handwriting'],
  ['patrick-hand', 'Patrick Hand', 'handwriting', [], 'Crisp legible comic/note printing'],
  ['architects-daughter', 'Architects Daughter', 'handwriting', [], 'Neat drafting-blueprint hand lettering'],

  // ── MONO / TYPEWRITER ─────────────────────────────────────────────────────
  ['jetbrains-mono', 'JetBrains Mono', 'monospace', ['techno'], 'Clean developer & spec-sheet mono'],
  ['ibm-plex-mono', 'IBM Plex Mono', 'monospace', ['editorial', 'techno'], 'Architectural poster metadata mono'],
  ['space-mono', 'Space Mono', 'monospace', ['retro', 'techno'], 'Quirky retro-tech zine mono'],
  ['dm-mono', 'DM Mono', 'monospace', ['editorial'], 'Minimal clean contemporary tags mono'],
  ['special-elite', 'Special Elite', 'display', ['horror', 'retro'], 'Grungy vintage distressed typewriter'],
  ['courier-prime', 'Courier Prime', 'monospace', ['editorial'], 'Crisp screenplay classic typewriter'],
  ['cutive-mono', 'Cutive Mono', 'monospace', ['editorial'], 'Warm mechanical typewriter serif mono'],
  ['xanh-mono', 'Xanh Mono', 'monospace', ['editorial', 'tall'], 'High-contrast poetic serif mono'],
  ['syne-mono', 'Syne Mono', 'monospace', ['wide', 'retro'], 'Eccentric artistic wide monospace'],
  ['martian-mono', 'Martian Mono', 'monospace', ['wide', 'techno'], 'Brutalist wide technical monospace'],

  // ── ESSENTIAL UI & PAIRING SANS (Offline Handoff Support) ──────────────────
  ['plus-jakarta-sans', 'Plus Jakarta Sans', 'sans-serif', ['editorial'], 'Clean geometric warm grotesque for pairings & UI'],
  ['inter', 'Inter', 'sans-serif', [], 'Neutral high-legibility workhorse sans-serif'],
  ['space-grotesk', 'Space Grotesk', 'sans-serif', ['techno'], 'Quirky proportional neo-grotesk display & UI'],
  ['work-sans', 'Work Sans', 'sans-serif', [], 'Open relaxed neo-grotesk for clean reading'],
  ['dm-sans', 'DM Sans', 'sans-serif', [], 'Low-contrast modern geometric body sans'],
];

function getGoogleFontsUrl(familyName) {
  return `https://fonts.google.com/specimen/${encodeURIComponent(familyName).replace(/%20/g, '+')}`;
}

export const OPEN_FONTS = CURATED_LIST.map(([id, name, category, tags, note]) => ({
  id,
  name,
  family: name,
  category,
  tags,
  note,
  license: 'Open Source',
  url: getGoogleFontsUrl(name),
}));

export const CURATED_TAGS_BY_ID = new Map(OPEN_FONTS.map((f) => [f.id, f.tags]));
export const CURATED_NOTE_BY_ID = new Map(OPEN_FONTS.map((f) => [f.id, f.note]));

/**
 * Automatically classifies any live Fontsource font family name into DaFont-style tags
 * so users get hundreds of hits in Tall, Wide, Gothic, Script, Graffiti, Pixel, etc.
 */
export function inferDaFontTags(familyName, category, id) {
  const n = (familyName || '').toLowerCase();
  const slug = id || n.replace(/\s+/g, '-');
  const base = CURATED_TAGS_BY_ID.get(slug) || [];
  const tags = new Set(base);

  if (/\b(condensed|narrow|compressed|tall|oswald|bebas|anton|teko|six caps|shoulders|pathway|yanone|league gothic)\b/.test(n)) {
    tags.add('tall');
  }
  if (/\b(extended|wide|expanded|unbounded|syncopate|michroma|bruno|monoton|bungee)\b/.test(n)) {
    tags.add('wide');
  }
  if (/\b(fraktur|gotisch|pirata|medieval|almendra|texturina|cinzel|blackletter|uncial|fell|cloister|germania)\b/.test(n)) {
    tags.add('gothic');
  }
  if (/\b(glitch|creep\w*|nosifer|butcher\w*|eater|metal mania|wet paint|burned|storm|distressed|broken fax|horror|chiller|monster|zombie|blood|grunge)\b/.test(n)) {
    tags.add('horror');
  }
  if (/\b(graffiti|spray|marker|sedgwick|bangers|freckle|rock salt|paint|chalk|comic|cartoon|street|sketch|hatch)\b/.test(n)) {
    tags.add('graffiti');
  }
  if (/\b(script|callig\w*|vibes|brush|parisienne|sacramento|tangerine|allura|italianno|pacifico|pinyon|alex brush|signature|cursive|la belle|herr von|mrs saint|monsieur|marck|courgette)\b/.test(n)) {
    tags.add('script');
  }
  if (/\b(retro|groovy|bubble\w*|shrikhand|modak|oi|fascinate|limelight|disco|psyched\w*|funky|righteous|titan|lobster|bungee|vintage|deco|plaster|faster)\b/.test(n)) {
    tags.add('retro');
  }
  if (/\b(orbitron|audiowide|cyber|tech\w*|oxanium|electrolize|chakra|rajdhani|iceland|aldrich|nova square|goldman|tektur|tourney|exo|space mono|space grotesk|futur\w*|matrix|turret|bruno|michroma)\b/.test(n)) {
    tags.add('techno');
  }
  if (/\b(pixel\w*|silkscreen|press start|vt323|dotgothic16|micro 5|jersey|8bit|bitmap|arcade|tiny5|workbench|coral pixels)\b/.test(n)) {
    tags.add('pixel');
  }
  if (category === 'serif' || /\b(serif|bodoni|playfair|fraunces|cormorant|garamond|baskerville|didot|italiana|gloock|prata|abril|yeseva|rozha)\b/.test(n)) {
    if (!tags.has('gothic')) tags.add('editorial');
  }

  return Array.from(tags);
}
