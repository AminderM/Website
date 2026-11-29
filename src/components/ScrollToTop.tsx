import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/** Scrolls to the top on page change, or to the #anchor when the URL has one. */
const ScrollToTop: React.FC = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
      return;
    }
    const id = decodeURIComponent(hash.slice(1));
    // Wait for the page to render, then jump to the anchor (or a tab panel named after it).
    const t = setTimeout(() => {
      const el = document.getElementById(id) || document.getElementById(`panel-${id}`);
      if (el) el.scrollIntoView({ block: 'start' });
      else window.scrollTo(0, 0);
    }, 60);
    return () => clearTimeout(t);
  }, [pathname, hash]);

  return null;
};

export default ScrollToTop;
