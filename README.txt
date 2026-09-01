CAPTAIN DARWIN ADVENTURES — WEBSITE V3
========================================

This build uses the 12 real photos you uploaded and contains no external
JavaScript libraries. It will run locally by opening index.html.

FILES
-----
index.html
styles.css
script.js
images/
README.txt

WHAT IS INCLUDED
----------------
- Fixed / locked glass navigation bar
- Nav shrinks and changes when you scroll
- Scroll progress indicator
- Animated water/sparkle canvas in hero
- Hero image parallax
- Scroll reveal animations
- Active navigation section tracking
- Magnetic button effects on desktop
- 3D tilt tour cards
- Interactive "add to my day" tour cards
- Full trip-builder modal
- Live trip summary
- Copy-to-clipboard trip request
- Direct link to Captain Darwin's Facebook page
- Full-screen gallery lightbox
- Keyboard gallery navigation
- Reef and fishing parallax sections
- Responsive fullscreen mobile menu
- Moving tour ticker
- Touch/drag friendly catch strip
- Responsive phone/tablet/desktop layouts
- Reduced-motion accessibility support

PHOTOS USED
-----------
All 12 photos in /images are optimized WEBP copies of the uploaded pictures.

HOW TO ADD MORE PHOTOS LATER
----------------------------
1. Put the new photo inside /images.
2. In script.js, find:
      const gallery = [
3. Add another line such as:
      ["images/my-new-photo.webp","My caption"],

The gallery will create the new tile automatically.

IMPORTANT BEFORE LAUNCH
-----------------------
The Facebook link currently uses:
https://www.facebook.com/profile.php?id=61581084912817

When you have Captain Darwin's WhatsApp number, email, exact meeting/pickup
instructions, tour prices, and cancellation policy, those should be added.

No fake phone number, fake price, or fake review was inserted.

OPENING THE WEBSITE
-------------------
Double click index.html.

For best testing, open the folder in VS Code and use Live Server, or upload
the full folder to your web host.
