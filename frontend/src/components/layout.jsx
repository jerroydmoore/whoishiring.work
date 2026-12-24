import React from 'react';
import { Link } from 'react-router';

import githubIcon from '../images/GitHub-icon.png';

import './bootstrap.css';
import './layout.css';

const Layout = ({ children }) => (
  <>
    <header>
      <nav className="navbar">
        <Link className="navbar-brand" to="/">
          <div className="icon">HN:</div>
          <h1>Who is Hiring?</h1>
        </Link>
      </nav>
    </header>
    <main>{children}</main>
    <footer>
      <div className="footer">
        <a className="githubLink" href="https://github.com/jerroydmoore/whoishiring.work" rel="nofollow">
          <img src={githubIcon} width="20" height="20" alt="GitHub" />
          <div>View the source code</div>
        </a>
      </div>
    </footer>
  </>
);

export default Layout;
