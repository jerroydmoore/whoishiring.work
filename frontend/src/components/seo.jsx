import React, { useEffect } from 'react';
import { useLocation } from 'react-router';

const SITE_TITLE = 'HN: Who is Hiring?';
const SITE_URL = 'https://whoishiring.jerroyd.com';

// The tags that are the same on every page are in index.html.
const SEO = ({ title }) => {
  const { pathname, search, hash } = useLocation();

  useEffect(() => {
    document.title = title ? `${title} | ${SITE_TITLE}` : SITE_TITLE;
  }, [title]);

  return (
    <>
      {title && <meta property="og:title" content={title} />}
      {title && <meta name="twitter:title" content={title} />}
      <link rel="canonical" href={`${SITE_URL}${pathname}${search}${hash}`} />
    </>
  );
};

export default SEO;
