/**
 * PANDA CREATIVE PHOTOGRAPHY - PHOTO ASSETS CONFIGURATION
 *
 * HOW TO ADD PHOTOS:
 * 1. Place local image files in the /public folder (e.g., /public/gallery/wedding-1.jpg)
 *    or use secure HTTPS image URLs.
 * 2. Update the 'src' field of the respective item below with the file path (e.g. '/gallery/wedding-1.jpg').
 * 3. If 'src' is an empty string (''), the PhotoSlot component automatically renders
 *    an artistic gradient placeholder equipped with a camera badge and descriptive label.
 */

export interface GalleryPhoto {
  id: string
  src: string
  category: 'Wedding' | 'Baby & Family' | 'Events'
  alt: string
  label: string
  aspectRatio: string // Tailwind aspect class or CSS ratio
}

export interface PolaroidPhoto {
  id: string
  src: string
  alt: string
  caption: string
  rotation: number
}

export interface HeroSlide {
  src: string
  alt: string
  category: string
  caption: string
}

export interface StudioSlide {
  cat: string
  title: string
  exif: string
  img: string
  histogram: string
}

// Studio RAW vs EDITED Slides (5 real photos from /public with custom tonal histograms)
export const heroStudioSlides: StudioSlide[] = [
  {
    cat: 'WEDDING',
    title: 'Muhurtham Bliss',
    exif: 'f/2.8 · 1/250 · ISO 100',
    img: '/wedding.jpg',
    histogram: 'M 4 52 L 4 48 Q 20 44, 32 30 T 56 16 T 76 22 T 92 12 T 100 46 L 100 52 Z',
  },
  {
    cat: 'BABY SHOWER',
    title: 'Valaikappu Glow',
    exif: 'f/1.8 · 1/400 · ISO 200',
    img: '/baby.jpg',
    histogram: 'M 4 52 L 4 46 Q 16 38, 28 20 T 48 8 T 68 24 T 84 38 T 100 50 L 100 52 Z',
  },
  {
    cat: 'ENGAGEMENT',
    title: 'Golden Promises',
    exif: 'f/2.0 · 1/500 · ISO 100',
    img: '/partner-akka.jpg',
    histogram: 'M 4 52 L 4 50 Q 24 32, 38 14 T 54 28 T 72 10 T 88 34 T 100 48 L 100 52 Z',
  },
  {
    cat: 'BIRTHDAY',
    title: 'First Joy & Confetti',
    exif: 'f/2.2 · 1/320 · ISO 400',
    img: '/bday.jpg',
    histogram: 'M 4 52 L 4 48 Q 18 26, 30 18 T 50 32 T 66 12 T 82 20 T 100 46 L 100 52 Z',
  },
  {
    cat: 'POLAROIDS',
    title: 'Cherished Memories',
    exif: 'f/2.8 · 1/200 · ISO 100',
    img: '/Ear.jpg',
    histogram: 'M 4 52 L 4 40 Q 20 36, 36 24 T 58 18 T 78 28 T 92 40 T 100 50 L 100 52 Z',
  },
]

export interface AlbumSlide {
  cat: string
  title: string
  sub: string
  meta: string
  img: string
}

// Redesigned Hero Album Slides (5 real photos from /public)
export const heroAlbumSlides: AlbumSlide[] = [
  {
    cat: 'WEDDING',
    title: 'Muhurtham Bliss',
    sub: 'Coimbatore · 40-page album',
    meta: 'f/2.8 · 1/250 · ISO 100',
    img: '/wedding.jpg',
  },
  {
    cat: 'BABY SHOWER',
    title: 'Valaikappu Radiance',
    sub: 'Coimbatore · 32-page album',
    meta: 'f/1.8 · 1/400 · ISO 200',
    img: '/baby.jpg',
  },
  {
    cat: 'ENGAGEMENT',
    title: 'Golden Promises',
    sub: 'Pollachi · 36-page album',
    meta: 'f/2.0 · 1/500 · ISO 100',
    img: '/partner-akka.jpg',
  },
  {
    cat: 'BIRTHDAY',
    title: 'First Joy & Confetti',
    sub: 'Coimbatore · 24-page album',
    meta: 'f/2.2 · 1/320 · ISO 400',
    img: '/bday.jpg',
  },
  {
    cat: 'POLAROIDS',
    title: 'Cherished Moments',
    sub: 'Coimbatore · Custom Box',
    meta: 'f/2.8 · 1/200 · ISO 100',
    img: '/Ear.jpg',
  },
]

// Featured Work Viewfinder Slideshow (5 photos from /public)
export const heroSlides: HeroSlide[] = [
  {
    src: '/wedding.jpg',
    alt: 'Traditional Muhurtham Wedding Ceremonies',
    category: 'WEDDING',
    caption: 'Muhurtham Bliss',
  },
  {
    src: '/baby.jpg',
    alt: 'Baby Shower & Family Celebrations',
    category: 'BABY & FAMILY',
    caption: 'First Smiles & Pure Joy',
  },
  {
    src: '/house.jpg',
    alt: 'Griha Pravesham Sacred Homam',
    category: 'EVENTS',
    caption: 'New Beginnings & Blessings',
  },
  {
    src: '/Ear.jpg',
    alt: 'Child Ear Piercing Candid Heritage',
    category: 'CEREMONY',
    caption: 'Sacred Traditions',
  },
  {
    src: '/partner-akka.jpg',
    alt: 'Outdoor Bridal Couple Portrait',
    category: 'PORTRAIT',
    caption: 'Timeless Elegance',
  },
]

// 1. Hero background photo
export const heroPhoto = {
  src: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=2000&q=80',
  alt: 'Panda Creative Cinematic Wedding Photography Coimbatore',
  label: 'Cinematic Wedding Couple Portrait',
}

// 2. Hero right-side floating stack (3 polaroid slots)
export const heroStackPhotos: PolaroidPhoto[] = [
  {
    id: 'hero-stack-1',
    src: '/partner-akka.jpg',
    alt: 'Traditional South Indian Bride',
    caption: 'Muhurtham Bliss',
    rotation: -8,
  },
  {
    id: 'hero-stack-2',
    src: '/partner-akka2.jpg',
    alt: 'Joyful Wedding Celebrations',
    caption: 'Pure Emotions',
    rotation: 7,
  },
  {
    id: 'hero-stack-3',
    src: '/partner-akka3.jpg',
    alt: 'Candid Portrait Celebration',
    caption: 'Forever Captured',
    rotation: -2,
  },
]

// 3. Service portfolio photo slots (6 services)
export const servicePhotos = [
  {
    serviceId: 'wedding',
    src: '/wed01.jpg',
    alt: 'Wedding Ceremony Moments',
    label: 'Wedding Ceremonies & Reception',
  },
  {
    serviceId: 'puberty',
    src: '/pub.jpg',
    alt: 'Puberty Function Traditional Attire',
    label: 'Manjal Neerattu Vizha / Puberty Function',
  },
  {
    serviceId: 'ear-piercing',
    src: '/Ear.jpg',
    alt: 'Ear Piercing Ceremony',
    label: 'Kadhani Vizha / Ear Piercing Milestone',
  },
  {
    serviceId: 'baby-shower',
    src: '/baby.jpg',
    alt: 'Valaikappu Baby Shower Celebration',
    label: 'Valaikappu / Baby Shower Ceremony',
  },
  {
    serviceId: 'house-warming',
    src: '/house.jpg',
    alt: 'Griha Pravesham House Warming Homam',
    label: 'Griha Pravesham House Warming Shoot',
  },
  {
    serviceId: 'birthday',
    src: '/bday.jpg',
    alt: 'Birthday Milestone Celebration',
    label: 'Birthday Party & Kids Candid Shoot',
  },
]

// 4. Gallery photo slots (12 items)
export const galleryPhotos: GalleryPhoto[] = [
  {
    id: 'gal-1',
    src: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=800&q=80',
    category: 'Wedding',
    alt: 'South Indian Bride Muhurtham Portrait',
    label: 'Temple Wedding Muhurtham',
    aspectRatio: 'aspect-[4/5]',
  },
  {
    id: 'gal-2',
    src: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=800&q=80',
    category: 'Events',
    alt: 'Puberty Function Traditional Golden Attire',
    label: 'Puberty Function Portraits',
    aspectRatio: 'aspect-[3/4]',
  },
  {
    id: 'gal-3',
    src: 'https://images.unsplash.com/photo-1555252333-9f8e92e65df9?auto=format&fit=crop&w=800&q=80',
    category: 'Baby & Family',
    alt: 'Maternity Radiance & Jasmine Blessings',
    label: 'Valaikappu Green Silk Glow',
    aspectRatio: 'aspect-[1/1]',
  },
  {
    id: 'gal-4',
    src: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=80',
    category: 'Wedding',
    alt: 'Outdoor Post-Wedding Golden Hour Couple',
    label: 'Sunset Romantic Couple Walk',
    aspectRatio: 'aspect-[4/5]',
  },
  {
    id: 'gal-5',
    src: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=800&q=80',
    category: 'Baby & Family',
    alt: 'Child Ear Piercing Candid Joy',
    label: 'Ear Piercing Family Moment',
    aspectRatio: 'aspect-[3/4]',
  },
  {
    id: 'gal-6',
    src: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80',
    category: 'Events',
    alt: 'Griha Pravesham Traditional Homam & Blessings',
    label: 'House Warming Sacred Homam',
    aspectRatio: 'aspect-[16/10]',
  },
  {
    id: 'gal-7',
    src: 'https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&w=800&q=80',
    category: 'Wedding',
    alt: 'Mangalasutra Tying Holy Moment',
    label: 'Sacred Mangalyam Moment',
    aspectRatio: 'aspect-[3/4]',
  },
  {
    id: 'gal-8',
    src: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=800&q=80',
    category: 'Events',
    alt: 'Grand 1st Birthday Celebration',
    label: 'Joyous Cake Smash',
    aspectRatio: 'aspect-[4/5]',
  },
  {
    id: 'gal-9',
    src: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=800&q=80',
    category: 'Wedding',
    alt: 'Cinematic Reception Stage Smiles',
    label: 'Coimbatore Reception Night',
    aspectRatio: 'aspect-[1/1]',
  },
  {
    id: 'gal-10',
    src: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=800&q=80',
    category: 'Events',
    alt: 'College Friendship Polaroid Shoot',
    label: 'College Farewell Polaroids',
    aspectRatio: 'aspect-[4/5]',
  },
  {
    id: 'gal-11',
    src: 'https://images.unsplash.com/photo-1502086223501-7ea6ecd79368?auto=format&fit=crop&w=800&q=80',
    category: 'Baby & Family',
    alt: 'Newborn Warm Embrace with Parents',
    label: 'Newborn Tender Smiles',
    aspectRatio: 'aspect-[3/4]',
  },
  {
    id: 'gal-12',
    src: '', // intentionally empty to demonstrate gradient placeholder fallback with camera icon!
    category: 'Wedding',
    alt: 'Future Couple Destination Shoot',
    label: 'Your Dream Destination Wedding',
    aspectRatio: 'aspect-[4/5]',
  },
]

// 5. Polaroids section hanging photos (6 items)
export const polaroidPhotos: PolaroidPhoto[] = [
  {
    id: 'pol-1',
    src: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
    alt: 'Campus Memories Polaroid',
    caption: 'Campus Days',
    rotation: -3,
  },
  {
    id: 'pol-2',
    src: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=600&q=80',
    alt: 'College Squad Polaroid',
    caption: 'Squad Goals',
    rotation: 4,
  },
  {
    id: 'pol-3',
    src: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=600&q=80',
    alt: 'Fest Smiles Polaroid',
    caption: 'Culturals 2026',
    rotation: -2,
  },
  {
    id: 'pol-4',
    src: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80',
    alt: 'Hostel Gang Polaroid',
    caption: 'Hostel Diaries',
    rotation: 3,
  },
  {
    id: 'pol-5',
    src: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=600&q=80',
    alt: 'Farewell Day Polaroid',
    caption: 'Farewell Vibe',
    rotation: -4,
  },
  {
    id: 'pol-6',
    src: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=600&q=80',
    alt: 'Best Friends Forever Polaroid',
    caption: 'BFFs Forever',
    rotation: 2,
  },
]
