// The Club House: everything you will need to change before and after launch.
// Leave a value as '' and the site shows a placeholder, or leaves that line out.
window.CLUB_HOUSE = {
  // Stripe Payment Link for the founding membership, e.g. 'https://buy.stripe.com/...'
  stripeFoundingLink: '',

  // Hero background. Use a video, a still render, or both (the still shows while the video loads).
  heroVideo: '',   // e.g. 'assets/hero.mp4'
  heroImage: 'assets/hero.webp',

  // Facility renders. To replace one, put the new file in assets/ and change its path here.
  // Use 16:9 images, ideally 2880 x 1620 so they stay sharp in the full-screen viewer.
  renders: {
    green: 'assets/green.webp',
    simulators: 'assets/simulators.webp',
    entry: 'assets/entry.webp',
    lounge: 'assets/lounge.webp',
    logoWall: 'assets/logo-wall.webp',
    twoLevels: 'assets/two-levels.webp',
  },

  // Shown in the reservation section and the FAQ once filled in
  foundingRate: '',  // e.g. '$199 per month'
  standardRate: '',
  openingDate: '',   // e.g. 'June 2027'
};
