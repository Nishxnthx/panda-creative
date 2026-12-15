export const studioInfo = {
  name: 'Panda Creative Photography',
  shortName: 'Panda Creative',
  tagline: 'Capturing moments, creating memories.',
  subline: 'From weddings to baby showers, we make every event unforgettable.',
  location: 'Coimbatore, Tamil Nadu',
  phone: '+91 96293 58636',
  whatsapp: '+91 96293 58636',
  email: 'pandacreative007@gmail.com',
  instagram: '@panda_creative_007',
  instagramUrl: 'https://instagram.com/panda_creative_007',
  copyright: '© 2026 Panda Creative Photography. All rights reserved.',
}

export const navigationLinks = [
  { label: 'Services', href: '#services' },
  { label: 'Work', href: '#work' },
  { label: 'Packages', href: '#packages' },
  { label: 'Polaroids', href: '#polaroids' },
  { label: 'Frames', href: '#frames' },
  { label: 'Contact', href: '#contact' },
]

export const marqueeItems = [
  'Wedding',
  'Puberty',
  'Ear Piercing',
  'Baby Shower',
  'House Warming',
  'Birthday Function',
  'Polaroids',
  'Videography',
]

export interface ServiceItem {
  id: string
  title: string
  //emoji: string
  description: string
  photoLabel: string
}

export const servicesData: ServiceItem[] = [
  {
    id: 'wedding',
    title: 'Wedding',
    //emoji: '💍',
    description: 'Grand rituals, sacred mantras, emotional moments, and cinematic portraits celebrating eternal love in Coimbatore.',
    photoLabel: 'Traditional South Indian Wedding Photography',
  },
  {
    id: 'puberty',
    title: 'Puberty',
    //emoji: '🌸',
    description: 'Auspicious traditional ceremonies captured with graceful cultural authenticity, family blessings, and vibrant silk attire.',
    photoLabel: 'Traditional Puberty Function Rituals',
  },
  {
    id: 'ear-piercing',
    title: 'Ear Piercing',
    //emoji: '✨',
    description: 'Delicate childhood milestones, joyful uncle rituals, and tender family moments captured with gentle patience.',
    photoLabel: 'Traditional Ear Piercing Milestone',
  },
  {
    id: 'baby-shower',
    title: 'Baby Shower',
    //emoji: '🍼',
    description: 'Bangle ceremony radiance, blooming smiles, fragrant jasmine, and joyful blessings for the expectant mother.',
    photoLabel: 'Valaikappu & Baby Shower Moments',
  },
  {
    id: 'house-warming',
    title: 'House Warming',
    //emoji: '🏡',
    description: 'Griha Pravesham homams, auspicious milk boiling, sacred doorway rituals, and welcoming family celebrations.',
    photoLabel: 'Griha Pravesham House Warming Shoot',
  },
  {
    id: 'birthday',
    title: 'Birthday Function',
    //emoji: '🎂',
    description: 'Playful cake smashes, joyful first birthdays, grand milestones, and vibrant candid laughter of guests.',
    photoLabel: 'Birthday Milestone Celebration Photography',
  },
]

export const weddingPackageData = {
  heading: 'Everything for your big day',
  inclusions: [
    'Wedding shoot',
    'Outdoor shoot',
    'Videography',
    'Premium album',
    'Suitcase with padding + 5 special sheets',
  ],
  complementary: {
    tag: 'COMPLEMENTARY',
    title: '20×30 frame & Panda teddy in 6 feet',
    ctaText: 'Ask about packages',
  },
}

export const polaroidsData = {
  kicker: 'Premium',
  heading: 'Customized polaroids',
  subheading: 'For school & college students',
  discountBadge: '10% OFF',
  ctaText: 'Order polaroids',
}

export interface FrameCategory {
  name: 'Small' | 'Medium' | 'Large'
  sizes: { label: string; width: number; height: number }[]
}

export const frameCategories: FrameCategory[] = [
  {
    name: 'Small',
    sizes: [
      { label: '6×4', width: 6, height: 4 },
      { label: '5×7', width: 5, height: 7 },
      { label: '6×8', width: 6, height: 8 },
      { label: '6×9', width: 6, height: 9 },
    ],
  },
  {
    name: 'Medium',
    sizes: [
      { label: '10×8', width: 10, height: 8 },
      { label: '10×15', width: 10, height: 15 },
      { label: '12×8', width: 12, height: 8 },
      { label: '12×10', width: 12, height: 10 },
    ],
  },
  {
    name: 'Large',
    sizes: [
      { label: '12×15', width: 12, height: 15 },
      { label: '12×18', width: 12, height: 18 },
      { label: '13×19', width: 13, height: 19 },
      { label: '16×20', width: 16, height: 20 },
      { label: '20×24', width: 20, height: 24 },
      { label: '20×30', width: 20, height: 30 },
    ],
  },
]

export const eventTypeOptions = [
  'Wedding',
  'Puberty',
  'Ear Piercing',
  'Baby Shower',
  'House Warming',
  'Birthday Function',
  'Polaroids',
  'Other',
]

export interface HeroStoryPhoto {
  caption: string
  alt: string
}

export const heroStoryPhotos: HeroStoryPhoto[] = [
  {
    caption: 'Wedding',
    alt: 'Traditional South Indian wedding ceremony photography',
  },
  {
    caption: 'Baby shower',
    alt: 'Valaikappu and baby shower celebration photography',
  },
  {
    caption: 'Engagement',
    alt: 'Couple engagement portrait photography',
  },
  {
    caption: 'Birthday',
    alt: 'Birthday celebration photography',
  },
]

