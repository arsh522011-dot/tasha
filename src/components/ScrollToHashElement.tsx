import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export default function ScrollToHashElement() {
  const { hash, pathname } = useLocation();

  useEffect(() => {
    if (hash) {
      const element = document.getElementById(hash.replace('#', ''));
      if (element) {
        // Handle scrolling after current queue finishes to ensure element is rendered
        const timer = setTimeout(() => {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 120);
        return () => clearTimeout(timer);
      }
    } else {
      // If we change pages, reset scroll to top
      window.scrollTo({ top: 0, behavior: 'instant' as any });
    }
  }, [hash, pathname]);

  return null;
}
