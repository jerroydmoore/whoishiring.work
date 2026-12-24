import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';

import { getJobPostings, getMonths } from '../services/jobPostings';

import FilterControls from './filterControls';
import JobPost from './jobPost';
import Layout from '../components/layout';
import MonthPicker from '../components/monthPicker';
import Pagination from './pagination';
import PostPlaceholder from './postPlaceholder';
import SEO from '../components/seo';

const defaultValue = {
  page: '1',
  hitsPerPage: '20',
  sort: 'postedDate',
};
const encodeUriParam = (param) => encodeURIComponent(param).replace(/%20/g, '+');
function getJobPostingsUri(month, params = '') {
  params = params.toString();
  if (params.length > 0) {
    params = '&' + params;
  }
  return `/jobPostings/?month=${encodeUriParam(month)}${params}`;
}

function validateOptionalDigitParam(value, defaultValue) {
  value = typeof value === 'undefined' ? defaultValue : value;
  if (value && /[1-9][0-9]*/.test(value)) {
    return parseInt(value, 10);
  }
}
function validateStringOfList(value, list, defaultValue) {
  value = typeof value === 'undefined' ? defaultValue : value;
  if (list.includes(value)) {
    return value;
  }
}

const JobPostingsPage = ({
  month: initialMonth,
  page: initialPageValue,
  hitsPerPage: initialHitsPerPage,
  sort: initialSortValue,
  filterFlags = {},
  searchPattern,
}) => {
  const navigate = useNavigate();
  const gotoJobPostingsPage = (month, params) => navigate(getJobPostingsUri(month, params));

  // month can be null. If month is null, it will be set to latest month
  // However, when the user changes month, the change propagates in initialMonth
  // We detect this with initialMonth !== month
  // while guarding against month being null and being updated programmatically.
  const [month, setMonth] = useState(initialMonth);
  if (initialMonth !== null && initialMonth !== month) {
    setMonth(initialMonth);
  }

  function updateJobPostingsPage(opts) {
    opts = {
      page: initialPageValue,
      hitsPerPage: initialHitsPerPage,
      sort: initialSortValue,
      ...filterFlags,
      searchPattern,
      ...opts,
    };
    delete opts.months;
    for (const [name, value] of Object.entries(opts)) {
      if (typeof value === 'undefined' || value === defaultValue[name]) {
        delete opts[name];
      }
    }
    if (opts.page && !opts.hitsPerPage) {
      opts.hitsPerPage = defaultValue.hitsPerPage; // always include hitsPerPage when page is present
    }
    gotoJobPostingsPage(month, new URLSearchParams(opts));
  }
  console.log(
    `render JobPostingsPage(${JSON.stringify({
      month: initialMonth,
      page: initialPageValue,
      searchPattern,
      sort: initialSortValue,
      filterFlags,
    })})`
  );

  const page = validateOptionalDigitParam(initialPageValue, defaultValue.page);
  const hitsPerPage = validateOptionalDigitParam(initialHitsPerPage, defaultValue.hitsPerPage);
  const sort = validateStringOfList(
    initialSortValue,
    ['postedDate', '-postedDate', 'title', '-title'],
    defaultValue.sort
  );

  const areParamsOk = page && hitsPerPage && sort;

  const [errMsg, setErrMsg] = useState(areParamsOk ? null : 'Invalid parameters. Check your query string parameters.');
  const [monthList, setMonthList] = useState([]);
  const [jobPostings, setJobPostings] = useState(null);
  const [jobCount, setJobCount] = useState(0);
  const [maxPage, setMaxPage] = useState(1);

  // useEffect's second arg cannot accept Objects
  const { onsite, remote, intern, visa } = filterFlags;

  useEffect(() => {
    const filterFlags = { onsite, remote, intern, visa };
    console.log(
      `Update jobs: ${JSON.stringify({ areParamsOk, month, page, hitsPerPage, searchPattern, filterFlags, sort })}`
    );
    if (!areParamsOk) {
      console.warn('params are bad');
      return;
    }
    // Deferred to a microtask so the reset isn't a synchronous setState call
    // within the effect body, while still flushing before the setTimeout below.
    queueMicrotask(() => {
      setJobPostings(null);
      setErrMsg(null);
      setJobCount(0);
    });

    // month can be null. Set it to the latest month
    if (!month) {
      getMonths().then((months) => setMonth(months[0]));
      return;
    }
    setTimeout(() => {
      // setTimeout allows the placeholders to render
      // while the large datasets render for large datasets.
      getJobPostings({ month, page, hitsPerPage, searchPattern, filterFlags, sort })
        .then(({ posts, postsTotal, numberOfPages }) => {
          setJobPostings(posts);
          setJobCount(postsTotal);
          setMaxPage(numberOfPages);
        })
        .catch((err) => {
          console.error(err);
          setErrMsg(err.message);
        });
    }, 1);
  }, [areParamsOk, month, page, hitsPerPage, searchPattern, onsite, remote, intern, visa, sort]);
  useEffect(() => {
    getMonths()
      .then(setMonthList)
      .catch((err) => {
        console.error(err);
        setErrMsg(err.message);
      });
  }, []);

  const gotoPage = (page) => {
    updateJobPostingsPage({ page, hitsPerPage: hitsPerPage });
  };

  const pagination = !errMsg && jobPostings && jobPostings.length > 0 && (
    <Pagination active={page} max={maxPage} onChange={gotoPage} />
  );

  const onFilterChange = (field, value) => {
    if (value === '') {
      value = undefined;
    }
    // when filters change, reset the user back to the first page.
    updateJobPostingsPage({ [field]: value, page: undefined });
  };

  return (
    <Layout>
      <SEO title={month} />

      <FilterControls onChange={onFilterChange} searchPattern={searchPattern} filterFlags={filterFlags} sort={sort} />
      <div className="postings-header">
        <MonthPicker
          selected={month || 'Loading...'}
          jobCount={jobCount}
          items={monthList}
          onChange={gotoJobPostingsPage}
        />
        {pagination}
      </div>
      {errMsg && <div>Error: {errMsg}</div>}
      {!errMsg && !jobPostings && (
        <>
          <PostPlaceholder />
          <PostPlaceholder />
          <PostPlaceholder />
        </>
      )}
      {jobPostings && jobCount === 0 && (
        <div>
          Jobs are not available for this month. Try picking a different month. Jobs are typically posted on the first
          of each month approximately 11AM PST.
        </div>
      )}
      {jobPostings && jobCount > 0 && jobPostings.length === 0 && (
        <div>No results match your search criteria. Try adjusting your filters.</div>
      )}
      {jobPostings && jobPostings.length > 0 && jobPostings.map((job) => <JobPost key={job.id} job={job} />)}

      <div className="postings-footer">{pagination}</div>
    </Layout>
  );
};

export default JobPostingsPage;
