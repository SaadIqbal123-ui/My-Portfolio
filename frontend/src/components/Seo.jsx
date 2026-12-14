import { useEffect } from 'react';

const SITE_URL = 'https://msiportfolio.netlify.app';

const upsert = (selector, tag, attrs) => {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement(tag);
    document.head.appendChild(el);
  }
  Object.entries(attrs).forEach(([key, value]) => el.setAttribute(key, value));
};

export default function Seo({ title, description, path = '/', noindex = false }) {
  useEffect(() => {
    const url = SITE_URL + path;
    document.title = title;
    upsert('meta[name="description"]', 'meta', { name: 'description', content: description });
    upsert('link[rel="canonical"]', 'link', { rel: 'canonical', href: url });
    upsert('meta[property="og:title"]', 'meta', { property: 'og:title', content: title });
    upsert('meta[property="og:description"]', 'meta', { property: 'og:description', content: description });
    upsert('meta[property="og:url"]', 'meta', { property: 'og:url', content: url });

    const robots = document.head.querySelector('meta[name="robots"]');
    if (noindex) {
      upsert('meta[name="robots"]', 'meta', { name: 'robots', content: 'noindex' });
    } else if (robots) {
      robots.remove();
    }
  }, [title, description, path, noindex]);

  return null;
}
