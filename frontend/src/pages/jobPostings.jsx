import React from 'react';
import { useLocation } from 'react-router';

import JobPostingsPage from '../components/jobPostingsPage';

const JobPostings = () => {
  const { month, page, hitsPerPage, searchPattern, sort, onsite, remote, intern, visa } = Object.fromEntries(
    new URLSearchParams(useLocation().search)
  );

  return (
    <JobPostingsPage
      month={month || null}
      page={page}
      hitsPerPage={hitsPerPage}
      searchPattern={searchPattern}
      filterFlags={{ onsite, remote, intern, visa }}
      sort={sort}
    />
  );
};

export default JobPostings;
