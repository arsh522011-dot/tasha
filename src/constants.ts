/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Product {
  id: string;
  name: string;
  price: string;
  rating: number;
  image: string;
  description: string;
  category: string;
}

export const PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'Midnight Amber',
    price: '₹20,400',
    rating: 4.9,
    image: 'https://res.cloudinary.com/dpxoxrnrd/image/upload/v1779713040/samples/waves.jpg',
    description: 'A deep, mysterious blend of aged amber, smoky oud, and dark vanilla.',
    category: 'Orient'
  },
  {
    id: '2',
    name: 'Silver Mist',
    price: '₹16,500',
    rating: 4.8,
    image: 'https://res.cloudinary.com/dpxoxrnrd/image/upload/v1779713054/samples/paper.jpg',
    description: 'Clean, crisp bergamot meets cold metallic notes and white musk.',
    category: 'Fresh'
  },
  {
    id: '3',
    name: 'Velvet Rose',
    price: '₹17,800',
    rating: 5.0,
    image: 'https://res.cloudinary.com/dpxoxrnrd/image/upload/v1779713117/samples/canvas.jpg',
    description: 'Sultry Bulgarian rose wrapped in dark patchouli and black pepper.',
    category: 'Floral'
  },
  {
    id: '4',
    name: 'Golden Aura',
    price: '₹27,200',
    rating: 4.9,
    image: 'https://res.cloudinary.com/dpxoxrnrd/image/upload/v1779713209/samples/upscale-face-1.jpg',
    description: 'Sparkling saffron, rare jasmine, and liquid gold sandalwood.',
    category: 'Majestic'
  },
];

export const TESTIMONIALS = [
  {
    id: 1,
    name: 'Eleanor Vance',
    role: 'Fashion Designer',
    text: 'Tasha is not just a perfume; it is an identity. Midnight Amber has become my signature scent.',
    image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=400'
  },
  {
    id: 2,
    name: 'Arthur Sterling',
    role: 'Art Collector',
    text: 'The longevity and complexity of these fragrances are unmatched by any other maison I know.',
    image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=400'
  },
  {
    id: 3,
    name: 'Sienna Ross',
    role: 'Luxury Consultant',
    text: 'Every bottle feels like a piece of art. The packaging alone reflects the royal essence within.',
    image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400'
  }
];
