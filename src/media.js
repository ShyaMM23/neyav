// Public-facing media config. NO Google Drive IDs or links live here.
// The real IDs are stored server-side (MEDIA_MAP env var) and served through /api/media/<key>.
const m = (key) => `/api/media/${key}`;

export const photos = {
  hero: m('photo-hero'),
  portrait: m('photo-portrait'),
  beauty: m('photo-beauty'),
  skincare: null, // not supplied yet
  fashion: m('photo-fashion'),
  lifestyle: m('photo-lifestyle'),
};

// Display order = fan order. The 3rd entry sits in the centre.
export const reels = [
  { title: 'Reel 03', tag: 'CREATOR DIARIES', src: m('reel-3'), instagramUrl: 'https://www.instagram.com/reel/DgoylEphBVF/',
    tip: 'Diary note', line: 'The best transitions start with a fresh face.', shades: ['#F0C9C0', '#D77F8E', '#A83E52'] },
  { title: 'Reel 02', tag: 'BEAUTY', src: m('reel-2'), instagramUrl: 'https://www.instagram.com/reel/DemH9Wwy4R4/',
    tip: 'Glow tip', line: 'Prep the skin first, shimmer comes last.', shades: ['#F3D3C7', '#E3A99B', '#B8676B'] },
  { title: 'Reel 01', tag: 'LIFESTYLE', src: m('reel-1'), instagramUrl: 'https://www.instagram.com/reel/DfrwBzVyW79/',
    tip: 'Little ritual', line: 'Slow mornings, soft light, a glossy lip.', shades: ['#E8A5A0', '#C4566B', '#8E2A44'] },
  { title: 'Reel 04', tag: 'FASHION', src: m('reel-4'), instagramUrl: 'https://www.instagram.com/reel/Df38B76hO8L/',
    tip: 'Style note', line: 'One statement piece, everything else soft.', shades: ['#EBCFC6', '#C98B93', '#7A2B41'] },
  { title: 'Reel 05', tag: 'LIFESTYLE', src: m('reel-5'), instagramUrl: 'https://www.instagram.com/reel/DfUd9nTStmo/',
    tip: 'Blush bonus', line: 'Cherry tones make any moment cinematic.', shades: ['#F2B8B8', '#D4586B', '#9C2F4A'] },
];
