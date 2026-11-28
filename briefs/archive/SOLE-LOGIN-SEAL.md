# ŚOLE — Login: the wax-sealed Society invitation (replace the name-on-cup)

Live: /login. The current cup writes the typed email on a sticker label. Long input overflows ("LUONG NGUYNY" gets cut), the tilted sticker covers the printed ŚOLE, and it looks cheap. Showing the email on screen is also bad for privacy. Replace the cup with a **big** sealed invitation. Draw everything yourself (SVG/CSS), no new raster images.

## Remove
- The cup visual, its label/handwriting code, and related CSS/assets that nothing else uses. Delete them, don't hide them.

## The invitation (make it BIG)
- Desktop: a two-column layout, the envelope on the left at ~50% of the viewport width (envelope about 620×420px at 1440, scaling with the viewport), the form on the right, vertically centred together under the nav. The spotlight from the current page stays, falling on the envelope.
- Phone: the envelope on top at ~92vw wide, the form below. No horizontal scroll at 360px.
- Envelope: cream heavy paper with a subtle fibre texture (SVG noise), a soft shadow on the burgundy background, the back flap closed (a V shape). Small letterpress line on the front: "The ŚOLE Society · St Clair".
- **Wax seal** at the flap point, large (~150px at desktop): burgundy wax with an irregular drippy edge, inner ring, glossy highlight.

## Seal monogram (never overflows)
- The seal shows only **2 initials**, derived from the email's local part (before @): split on . _ - digits or spaces, take the first letter of the first two parts, uppercase; if only one part, use its first letter. Empty → the ŚOLE "Ś" mark.
- The initials are pressed into the wax (embossed: inner shadow + highlight), the site's display font. When they change, cross-fade with a tiny press (scale 1.04 → 1, 180ms).
- Never render the email or any part of it beyond those 2 letters anywhere on the visual. Never show anything from the password.

## Interactions
- Focus on password: the seal warms (a soft red/amber glow pulses gently behind the wax, opacity only).
- Create account tab: the envelope front text changes to "You're invited" and the seal shows "+" until initials exist.
- Submit success: the seal cracks into 2–3 pieces (SVG paths, drop with rotation), the flap opens (rotateX on the flap), and the member card slides up out of the envelope (translateY). The card colour follows the user's tier exactly like the Society page (Member burgundy / Gold brushed gold / Noir black + gold foil), showing "Welcome back, {first name}" (first part of the local part, capitalised, max 14 chars with an ellipsis) and the tier name. Then continue the existing redirect after ~1.2s.
- Submit error: the envelope shakes once (translateX ±6px, 300ms), the error message shows under the field as now.
- Reduced motion: no crack/slide; show the card state directly.

## Form
- Keep the current form logic and validation exactly. Slightly larger: inputs 18px text, 56px tall, button 60px. Keep the demo note under the button.

## Check, then ship
- Screenshot 1920, 1440, 390, 360: empty state, typed "luong.nguyen46@example.com" (seal shows LN), the success state with the card out. Look at each yourself: big, nothing cut off, no overflow, no email text visible. Fix and re-shoot until clean.
- Build + existing tests. Commit "Login: wax-sealed Society invitation", deploy to the `sole` Vercel project, push origin main (fast-forward only).
- Archive this brief after use. Report in 5 lines + the 1440 typed-state screenshot path.
