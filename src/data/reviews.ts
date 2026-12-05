import type { ProductReview } from '@/types';

export const DEMO_REVIEWS: ProductReview[] = [
  {
    id: 'rev-101',
    productId: 'nx-elec-001',
    authorName: 'Marcus Vance',
    rating: 5,
    title: 'Unmatched noise cancellation on transatlantic flights',
    comment:
      'I wore these for a 10-hour flight from Seattle to London and the cabin drone virtually vanished. Battery was still at 68% when I landed.',
    verifiedPurchase: true,
    helpfulCount: 84,
    createdAt: '2026-11-18T14:22:00Z',
  },
  {
    id: 'rev-102',
    productId: 'nx-elec-001',
    authorName: 'Elena Rostova',
    rating: 5,
    title: 'Multipoint switching between MacBook and phone is instant',
    comment:
      'Zero lag when jumping from a Zoom call on my laptop to a call on my phone. Soundstage is balanced without muddy bass.',
    verifiedPurchase: true,
    helpfulCount: 41,
    createdAt: '2026-11-10T09:15:00Z',
  },
  {
    id: 'rev-103',
    productId: 'nx-lap-001',
    authorName: 'Devon Patel',
    rating: 5,
    title: 'Compiles massive Rust & TypeScript monorepos silently',
    comment:
      'The Mini-LED display is sharp even in sunlit cafes, and I regularly get 16+ hours of real IDE + Docker usage away from a wall outlet.',
    verifiedPurchase: true,
    helpfulCount: 112,
    createdAt: '2026-11-14T16:40:00Z',
  },
  {
    id: 'rev-104',
    productId: 'nx-phone-001',
    authorName: 'Hannah Kim',
    rating: 5,
    title: '5x telephoto lens is shockingly crisp',
    comment:
      'Upgraded from a 3-year-old flagship. The titanium rails feel lighter in the pocket and the 120Hz screen is effortless to read outdoors.',
    verifiedPurchase: true,
    helpfulCount: 67,
    createdAt: '2026-11-19T11:05:00Z',
  },
];
