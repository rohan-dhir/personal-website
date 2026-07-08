import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Nav, Navbar } from 'react-bootstrap';
import './styles/NavBar.css';
import { AiOutlineHome, AiOutlineUser, AiOutlineMail } from 'react-icons/ai'
import { BsBriefcase } from 'react-icons/bs';
import { HiCode } from 'react-icons/hi'
import ReactGA from 'react-ga4';

interface NavBarProps {
  scrollToSection: (sectionId: string) => void;
  isPortrait?: boolean;
}

// Section IDs in order
const SECTION_IDS = ['home', 'aboutMe', 'projects', 'experience', 'contact'];

const NavBar: React.FC<NavBarProps> = ({ scrollToSection, isPortrait = false }) => {
  const [activeSection, setActiveSection] = useState<string>('home');
  const [indicatorStyle, setIndicatorStyle] = useState<React.CSSProperties>({});
  const [isAnimating, setIsAnimating] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const buttonRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const isNavClickingRef = useRef(false);

  // Update indicator position based on active button
  const updateIndicatorPosition = useCallback((sectionId: string, animate = true) => {
    const button = buttonRefs.current.get(sectionId);
    const nav = navRef.current;

    if (button && nav) {
      const navRect = nav.getBoundingClientRect();
      const buttonRect = button.getBoundingClientRect();

      // Calculate position relative to nav
      const left = buttonRect.left - navRect.left + buttonRect.width / 2;
      const top = buttonRect.top - navRect.top + buttonRect.height / 2;

      if (animate) {
        setIsAnimating(true);
        setTimeout(() => setIsAnimating(false), 500);
      }

      setIndicatorStyle({
        left: `${left}px`,
        top: `${top}px`,
      });
    }
  }, []);

  // Update active section based on scroll position
  const handleScroll = useCallback(() => {
    // Skip scroll-based updates while a nav click is animating
    if (isNavClickingRef.current) return;

    let currentSectionId: string | null = null;

    if (isPortrait) {
      const scrollTop = window.scrollY;
      const viewportHeight = window.innerHeight;
      const viewportCenter = scrollTop + viewportHeight / 2;

      for (const sectionId of SECTION_IDS) {
        const section = document.getElementById(sectionId);
        if (section) {
          const rect = section.getBoundingClientRect();
          const sectionTop = scrollTop + rect.top;
          const sectionBottom = sectionTop + rect.height;

          if (viewportCenter >= sectionTop && viewportCenter < sectionBottom) {
            currentSectionId = sectionId;
            break;
          }
        }
      }

      if (!currentSectionId) {
        if (scrollTop < 100) {
          currentSectionId = SECTION_IDS[0];
        } else {
          currentSectionId = SECTION_IDS[SECTION_IDS.length - 1];
        }
      }
    } else {
      const container = document.querySelector('.horizontal-scroll-container');
      if (!container) return;

      const scrollLeft = container.scrollLeft;
      const sectionWidth = container.clientWidth;
      const currentIndex = Math.round(scrollLeft / sectionWidth);
      currentSectionId = SECTION_IDS[Math.min(currentIndex, SECTION_IDS.length - 1)];
    }

    if (currentSectionId && currentSectionId !== activeSection) {
      setActiveSection(currentSectionId);
      updateIndicatorPosition(currentSectionId);
    }
  }, [activeSection, isPortrait, updateIndicatorPosition]);

  useEffect(() => {
    if (isPortrait) {
      window.addEventListener('scroll', handleScroll);
      handleScroll();

      return () => {
        window.removeEventListener('scroll', handleScroll);
      };
    } else {
      const container = document.querySelector('.horizontal-scroll-container');
      if (!container) return;

      container.addEventListener('scroll', handleScroll);
      handleScroll();

      return () => {
        container.removeEventListener('scroll', handleScroll);
      };
    }
  }, [handleScroll, isPortrait]);

  // Initialize indicator position on mount and when active section changes
  useEffect(() => {
    const timer = setTimeout(() => {
      updateIndicatorPosition(activeSection, false);
    }, 50);
    return () => clearTimeout(timer);
  }, [activeSection, updateIndicatorPosition]);

  // Update indicator on resize
  useEffect(() => {
    const handleResize = () => {
      updateIndicatorPosition(activeSection, false);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [activeSection, updateIndicatorPosition]);

  const handleNavClick = (sectionId: string) => {
    ReactGA.event({ category: 'Navigation', action: 'nav_click', label: sectionId });
    // Immediately move indicator to target — block scroll-based updates
    // so it doesn't bounce through intermediate sections
    isNavClickingRef.current = true;
    setActiveSection(sectionId);
    updateIndicatorPosition(sectionId);
    scrollToSection(sectionId);
    // Re-enable scroll tracking after the scroll animation finishes
    setTimeout(() => {
      isNavClickingRef.current = false;
    }, 900);
  };

  const setButtonRef = (sectionId: string) => (el: HTMLButtonElement | null) => {
    if (el) {
      buttonRefs.current.set(sectionId, el);
    }
  };

  return (
    <Navbar
      ref={navRef}
      className={`navigation-bar ${isPortrait ? 'navigation-bar-portrait' : ''}`}
      role="navigation"
      aria-label="Main navigation"
    >
      {/* Liquid indicator */}
      <div
        className={`nav-indicator ${isAnimating ? 'animating' : ''}`}
        style={indicatorStyle}
      />

      <Nav.Item>
        <button
          ref={setButtonRef('home')}
          className={`nav-link ${activeSection === 'home' ? 'active' : ''}`}
          onClick={() => handleNavClick('home')}
          aria-label="Home"
          aria-current={activeSection === 'home' ? 'true' : undefined}
        >
          <AiOutlineHome />
        </button>
      </Nav.Item>
      <Nav.Item>
        <button
          ref={setButtonRef('aboutMe')}
          className={`nav-link ${activeSection === 'aboutMe' ? 'active' : ''}`}
          onClick={() => handleNavClick('aboutMe')}
          aria-label="About Me"
          aria-current={activeSection === 'aboutMe' ? 'true' : undefined}
        >
          <AiOutlineUser />
        </button>
      </Nav.Item>
      <Nav.Item>
        <button
          ref={setButtonRef('projects')}
          className={`nav-link ${activeSection === 'projects' ? 'active' : ''}`}
          onClick={() => handleNavClick('projects')}
          aria-label="Projects"
          aria-current={activeSection === 'projects' ? 'true' : undefined}
        >
          <HiCode />
        </button>
      </Nav.Item>
      <Nav.Item>
        <button
          ref={setButtonRef('experience')}
          className={`nav-link ${activeSection === 'experience' ? 'active' : ''}`}
          onClick={() => handleNavClick('experience')}
          aria-label="Experience"
          aria-current={activeSection === 'experience' ? 'true' : undefined}
        >
          <BsBriefcase />
        </button>
      </Nav.Item>
      <Nav.Item>
        <button
          ref={setButtonRef('contact')}
          className={`nav-link ${activeSection === 'contact' ? 'active' : ''}`}
          onClick={() => handleNavClick('contact')}
          aria-label="Contact"
          aria-current={activeSection === 'contact' ? 'true' : undefined}
        >
          <AiOutlineMail />
        </button>
      </Nav.Item>
    </Navbar>
  );
}

export default NavBar;
