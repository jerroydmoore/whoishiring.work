import React from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, Outlet, ScrollRestoration } from 'react-router';
import { RouterProvider } from 'react-router/dom';

import IndexPage from './pages/index';
import JobPostings from './pages/jobPostings';
import NotFoundPage from './pages/404';

const Root = () => (
  <>
    <Outlet />
    <ScrollRestoration />
  </>
);

const router = createBrowserRouter([
  {
    element: <Root />,
    children: [
      { path: '/', element: <IndexPage /> },
      { path: '/jobPostings', element: <JobPostings /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);

createRoot(document.getElementById('root')).render(<RouterProvider router={router} />);
