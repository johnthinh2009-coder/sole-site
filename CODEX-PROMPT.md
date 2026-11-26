Generate photoreal images for a café website. Save every file into  _reference/gpt-images/  (create it). PNG, high resolution.

Brand context: read _reference/BRIEF.md (section 1) and look at _reference/interior/*.jpg and _reference/ig-posts/*.jpg.
- ŚOLE is a European-style café & bar in Adelaide.
- Real venue: deep burgundy plaster wall, arched alcoves with warm LED edge light, white fluted counter with a white/grey marble top, gold serif lettering, pleated glass pendants.
- Colours: burgundy #5B1220, ivory #F6F0E6, gold #B08D57.

HARD RULES for every image
- Must look like a real studio/food photograph: natural imperfections, real materials, true-to-life scale. No CGI/3D-render look, no plastic sheen, no over-saturated colours, no AI "glow".
- NO text, letters, logos, numbers or brand marks anywhere (lettering is added later in code). Print areas must be clean and blank.
- One consistent light setup across a set: soft key light from upper-left, warm-neutral (≈4500K), gentle contact shadow.
- Cut-outs: transparent background, clean anti-aliased edges, no white halo/fringe, no leftover background. Keep a soft, natural contact shadow under the object on its own (semi-transparent), so it sits on a surface.

SET A: packaging (the hero; most important). Transparent PNG, ~2000px tall, all at the same camera height (eye level, 3/4 front view, ~10° turn), same light, same scale family so they can stand side by side:
A1 pack-cup.png: a 12oz double-wall takeaway coffee cup with a matching lid. Matte deep burgundy body, ivory lid. The front of the cup faces the camera with a large blank print area. Subtle real paper texture and a slight seam.
A2 pack-brunch-box.png: a closed kraft-paper food clamshell box, natural kraft brown with a wide plain ivory band around the middle (blank). Slight creases at the folds.
A3 pack-deli-bag.png: a white/ivory greaseproof paper bag, top folded over, standing upright. A piece of rosemary focaccia peeks out of the top, golden crust and real crumb. Large flat blank front panel. Faint paper wrinkles.
A4 pack-spritz.png: a stemmed balloon wine glass with an orange spritz, ice, an orange slice and condensation, on a small square ivory cocktail napkin. Clear glass with true refraction; leave a clear flat area on the bowl where a gold decal could sit.

SET B: intro
B1 intro-bean.png: 2560×1440, NOT transparent. One single roasted coffee bean, macro, centred, rim-lit with warm gold light, on a near-black background that falls off into deep burgundy (#2A0710 → #5B1220 vignette). Shallow depth of field, rich detail in the bean's crease.

SET C: floating bits (transparent PNG, ~800px, each a separate file, same light as Set A)
C1 bit-bean-1.png, C2 bit-bean-2.png, C3 bit-bean-3.png: single roasted coffee beans at different angles.
C4 bit-rosemary-1.png, C5 bit-rosemary-2.png: small fresh rosemary sprigs.
C6 bit-acai.png: a small cluster of 3–4 açaí berries.

SET D: demo menu photos (NOT transparent, 1600×1280, same scene for all six)
Scene: on a white/grey veined marble counter top, the burgundy plaster wall softly out of focus behind, a hint of warm arch LED glow in the background bokeh, daylight from the left. Shot at a 30–40° angle, styled like a premium café's own photos (not a stock photo):
D1 demo-cappuccino.png: a cappuccino in a white ceramic cup and saucer, latte art.
D2 demo-iced-latte.png: an iced latte in a tall ribbed glass.
D3 demo-eggs-toast.png: soft scrambled eggs on toasted sourdough with roast cherry tomatoes.
D4 demo-focaccia.png: a mortadella, stracciatella and pistachio focaccia sandwich, cut in half.
D5 demo-acai.png: an açaí bowl with banana, berries and granola.
D6 demo-spritz.png: an orange spritz in a balloon glass with an orange slice.

After generating:
1. Open each image and check it against the hard rules (text present? halo? CGI look? wrong scale or light?). Regenerate any that fail. For cut-outs, check the edges at 200% zoom.
2. Save a contact sheet _reference/gpt-images/_contact.jpg showing all images on a mid-grey background.
3. Write _reference/gpt-images/MANIFEST.md: one line per file: filename, set, what it is, "AI-generated demo — replace with real photo when available".
Do not create any other files.
