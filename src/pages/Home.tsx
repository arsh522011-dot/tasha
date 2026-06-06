import { Suspense, lazy } from 'react';
import Hero from '../components/Hero';

const Collection = lazy(() => import('../components/Collection'));
const About = lazy(() => import('../components/About'));
const Experience = lazy(() => import('../components/Experience'));
const Cinematic = lazy(() => import('../components/Cinematic'));
const Testimonials = lazy(() => import('../components/Testimonials'));
const Contact = lazy(() => import('../components/Contact'));
const Newsletter = lazy(() => import('../components/Newsletter'));
const Footer = lazy(() => import('../components/Footer'));

export default function Home() {
  return (
    <main>
      <Hero />
      <Suspense fallback={<div className="h-screen bg-black" />}>
        <Collection />
        <About />
        <Experience />
        <Cinematic />
        <Testimonials />
        <Contact />
        <Newsletter />
        <Footer />
      </Suspense>
    </main>
  );
}
