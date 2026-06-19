import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/projects', label: 'Projects' },
  { to: '/contact', label: 'Contact' },
];

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);

  // Lock body scroll when menu is open
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [menuOpen]);

  // Close menu on route change
  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <nav className="fixed top-0 w-full z-50 glass-nav shadow-[0_40px_40px_-15px_rgba(73,75,214,0.06)] transition-colors duration-300">
        <div className="flex justify-between items-center px-4 md:px-8 py-4 md:py-6 max-w-7xl mx-auto">
          {/* Logo */}
          <NavLink to="/" onClick={closeMenu} className="text-xl md:text-2xl font-bold tracking-tighter text-on-surface font-headline z-50 relative">
            MSI
          </NavLink>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-8 lg:gap-12 font-headline tracking-tight">
            {navLinks.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                end
                className={({ isActive }) =>
                  isActive
                    ? 'text-primary border-b-2 border-primary pb-1'
                    : 'text-on-surface hover:text-primary transition-colors'
                }
              >
                {label}
              </NavLink>
            ))}
          </div>

          {/* Desktop Admin Login */}
          <div className="hidden md:flex items-center gap-6">
            <NavLink
              to="/login"
              className="text-on-surface hover:opacity-80 transition-opacity text-sm font-label uppercase tracking-widest"
            >
              Admin Login
            </NavLink>
          </div>

          {/* Mobile: hamburger */}
          <button
            className="md:hidden z-50 relative flex flex-col justify-center items-center w-10 h-10 gap-[5px] focus:outline-none"
            onClick={() => setMenuOpen(prev => !prev)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            id="hamburger-btn"
          >
            <span
              className={`block w-6 h-0.5 bg-on-surface transition-all duration-300 origin-center ${
                menuOpen ? 'rotate-45 translate-y-[7px]' : ''
              }`}
            />
            <span
              className={`block w-6 h-0.5 bg-on-surface transition-all duration-300 ${
                menuOpen ? 'opacity-0 scale-x-0' : ''
              }`}
            />
            <span
              className={`block w-6 h-0.5 bg-on-surface transition-all duration-300 origin-center ${
                menuOpen ? '-rotate-45 -translate-y-[7px]' : ''
              }`}
            />
          </button>
        </div>
      </nav>

      {/* Mobile Full-Screen Drawer */}
      <div
        className={`fixed inset-0 z-40 flex flex-col glass-nav transition-all duration-300 md:hidden ${
          menuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div className={`flex flex-col items-center justify-center flex-1 gap-10 transition-all duration-300 ${
          menuOpen ? 'translate-y-0 opacity-100' : '-translate-y-8 opacity-0'
        }`}>
          {navLinks.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              end
              onClick={closeMenu}
              className={({ isActive }) =>
                `text-3xl font-headline font-bold tracking-tight transition-colors ${
                  isActive ? 'text-primary' : 'text-on-surface hover:text-primary'
                }`
              }
            >
              {label}
            </NavLink>
          ))}
          <NavLink
            to="/login"
            onClick={closeMenu}
            className="text-on-surface-variant hover:text-primary transition-colors text-sm font-label uppercase tracking-widest mt-4"
          >
            Admin Login
          </NavLink>
        </div>
      </div>
    </>
  );
};

export default Navbar;
