# Reference inspection and implementation

## Reference observations

The live Corridor Advisors homepage was inspected through the browser and its publicly rendered page text. The desktop hero showed a narrow announcement strip, navigation over full-width moving landscape media, a large left-aligned serif headline, supporting copy and a rounded primary action. The navigation remained visible during scrolling and changed its background over light sections.

The page continued into a light introduction, rounded media, a customer story area with controls, service demonstrations, proactive support stories and a large closing action with a multi-column footer. The browser showed menu and cookie controls. The supplied recording could not be opened by the browser because local file URLs were blocked. Its motion was therefore not measured.

## Section mapping

| Reference area | Prabha Impex implementation |
| --- | --- |
| Announcement and navigation | Company tagline, section links, solutions menu and contact action |
| Cinematic hero | Full-width original laboratory illustration, serif heading and two actions |
| Introduction | Healthcare infrastructure introduction and planning-to-support sequence |
| Customer stories and logos | Manufacturer marks from the supplied advertisement |
| Service demonstrations | Six keyboard-accessible capability tabs and visual diagrams |
| Service detail sections | Alternating visual and text rows for hospital, laboratory, radiology, diagnostic integration, biomedical engineering and equipment supply |
| Proactive support | Installation, maintenance and application support sequence |
| Company standards | Vision, mission, T.R.U.S.T values and regulatory support areas |
| Closing action and footer | Project enquiry email, phone links and company contact information |

## Asset mapping

| File | Source and use |
| --- | --- |
| assets/prabha-lockup.png | Company advertisement, footer identity |
| assets/prabha-transparent.png | Transparent version of the advertisement logo, navigation |
| assets/logos/ | Fourteen individual brand marks extracted from the advertisement for the scrolling display |
| assets/diagnostic-equipment.png | Equipment portion of the advertisement, service visualization |
| assets/products/ | Model images cropped from the six supplied catalogue screenshots |
| catalogue.js | Model names and categories transcribed from those screenshots |
| laboratory.svg | Original illustration of a clinical laboratory, hero background |

The catalogue covers clinical chemistry, hematology, immunoassay, specialized diagnostics, coagulation and urinalysis, electrolytes and blood gas, and radiology. Model details link to an enquiry email. Specifications and availability are not independently verified.

The final screenshot gives a different address from the original company advertisement. The footer retains the original address pending confirmation.

The advertisement is the source of the displayed manufacturer marks. No customer endorsements or formal partnership claims were added. Regulatory names describe support areas and do not claim accreditation.

## Motion

The hero copy enters over 0.85 seconds. Pointer movement shifts the background a few pixels on devices with a fine pointer. Scrolling shifts the background and the curved transition. Sections enter when 13 percent of the element intersects the viewport, with a 0.75 second transition. The brand strip moves continuously over 31 seconds and pauses on hover. The service tabs replace the diagram and copy, and the support line expands when it enters view. Reduced motion preferences disable or shorten motion.

## Verification and limits

The implementation uses local image files and in-page navigation. JavaScript syntax, local file references and the local HTTP response were checked from the workspace. The local browser preview was unavailable in this chat, so desktop and mobile screenshot comparisons, console inspection and interaction checks remain unverified. No pixel-level equivalence is claimed.

The hero is a still illustration with parallax. It does not reproduce the reference video or its foreground object. The service visuals include diagrams and cropped advertisement imagery. Exact reference font files, animation easing, responsive breakpoints and video timing were not established. The original Prabha materials did not provide footage of a facility.
