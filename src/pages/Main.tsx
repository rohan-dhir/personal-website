import React, { useRef, useEffect, useCallback, useState } from 'react'
import NavBar from '../components/NavBar';
import Home from '../components/Home';
import Projects from '../components/Projects';
import Skills from '../components/Skills';
import Contact from '../components/Contact';
import Experience from '../components/Experience'
import Footer from '../components/Footer';
import ProjectOverlay from '../components/ProjectOverlay';
import { useIsPortrait } from '../hooks/useMediaQuery';
import { Project } from '../data/DataLists';
import ReactGA from 'react-ga4';
import './Main.css';

interface MainProps {
  // No props for this component
}

// Section IDs in order for navigation
const SECTION_IDS = ['home', 'aboutMe', 'projects', 'experience', 'contact', 'footer'];

// Scroll threshold - accumulate this much delta before triggering navigation
const SCROLL_THRESHOLD = 150;

const Main: React.FC<MainProps> = () => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const isPortrait = useIsPortrait();
  const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
  const isScrollingRef = useRef(false);
  const scrollAccumulatorRef = useRef(0);
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Project overlay state - managed here so it renders outside the transformed container
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [isOverlayOpen, setIsOverlayOpen] = useState(false);

  // Track section views when navigation changes
  useEffect(() => {
    ReactGA.event({ category: 'Engagement', action: 'section_view', label: SECTION_IDS[currentSectionIndex] });
  }, [currentSectionIndex]);

  const handleProjectClick = useCallback((project: Project) => {
    setSelectedProject(project);
    setIsOverlayOpen(true);
  }, []);

  const handleCloseOverlay = useCallback(() => {
    setIsOverlayOpen(false);
    setTimeout(() => {
      setSelectedProject(null);
    }, 300);
  }, []);

  // Get current section index based on actual scroll position
  const getCurrentSectionFromScroll = useCallback((): number => {
    if (isPortrait) {
      const scrollTop = window.scrollY;
      const viewportHeight = window.innerHeight;
      const viewportCenter = scrollTop + viewportHeight / 2;

      for (let i = 0; i < SECTION_IDS.length; i++) {
        const section = document.getElementById(SECTION_IDS[i]);
        if (section) {
          let sectionTop = 0;
          let element: HTMLElement | null = section;
          while (element) {
            sectionTop += element.offsetTop;
            element = element.offsetParent as HTMLElement | null;
          }
          const sectionBottom = sectionTop + section.offsetHeight;

          if (viewportCenter >= sectionTop && viewportCenter < sectionBottom) {
            return i;
          }
        }
      }
      return scrollTop < 100 ? 0 : SECTION_IDS.length - 1;
    } else {
      const container = scrollContainerRef.current;
      if (!container) return 0;
      const scrollLeft = container.scrollLeft;
      const sectionWidth = container.clientWidth;
      return Math.round(scrollLeft / sectionWidth);
    }
  }, [isPortrait]);

  // Custom smooth scroll with easing — longer duration than browser default
  const animateScroll = useCallback((container: HTMLElement, target: number, axis: 'x' | 'y', duration = 600) => {
    const start = axis === 'x' ? container.scrollLeft : container.scrollTop;
    const distance = target - start;
    const startTime = performance.now();

    // Ease-in-out cubic for natural feel
    const easeInOutCubic = (t: number) =>
      t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = easeInOutCubic(progress);
      const value = start + distance * eased;

      if (axis === 'x') {
        container.scrollLeft = value;
      } else {
        container.scrollTop = value;
      }

      if (progress < 1) {
        requestAnimationFrame(step);
      }
    };

    requestAnimationFrame(step);
  }, []);

  // Scroll to a specific section by ID
  const scrollToSection = useCallback((sectionId: string) => {
    const section = document.getElementById(sectionId);
    if (!section) return;

    if (isPortrait) {
      let scrollTop = 0;
      let element: HTMLElement | null = section;
      while (element) {
        scrollTop += element.offsetTop;
        element = element.offsetParent as HTMLElement | null;
      }
      animateScroll(document.documentElement, scrollTop, 'y');
    } else {
      const container = scrollContainerRef.current;
      if (!container) return;
      animateScroll(container, section.offsetLeft, 'x');
    }
  }, [isPortrait, animateScroll]);

  // Navigate to a section by index
  const navigateToSection = useCallback((index: number) => {
    const clampedIndex = Math.max(0, Math.min(index, SECTION_IDS.length - 1));
    if (clampedIndex !== currentSectionIndex && !isScrollingRef.current) {
      isScrollingRef.current = true;
      setCurrentSectionIndex(clampedIndex);
      scrollToSection(SECTION_IDS[clampedIndex]);

      setTimeout(() => {
        isScrollingRef.current = false;
      }, 900);
    }
  }, [currentSectionIndex, scrollToSection]);

  // Handle wheel events - snap to next/previous section
  const handleWheel = useCallback((e: WheelEvent) => {
    // For landscape: if user is scrolling horizontally (trackpad gesture), let it happen naturally
    if (!isPortrait && Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
      return;
    }

    if (e.deltaY !== 0) {
      e.preventDefault();

      // Don't accumulate while already scrolling
      if (isScrollingRef.current) return;

      // Reset accumulator timeout
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
      scrollTimeoutRef.current = setTimeout(() => {
        scrollAccumulatorRef.current = 0;
      }, 200);

      // Accumulate scroll delta
      scrollAccumulatorRef.current += e.deltaY;

      // Check if threshold is reached
      if (Math.abs(scrollAccumulatorRef.current) >= SCROLL_THRESHOLD) {
        const direction = scrollAccumulatorRef.current > 0 ? 1 : -1;

        // Sync current section index with actual scroll position
        const actualCurrentIndex = getCurrentSectionFromScroll();
        if (actualCurrentIndex !== currentSectionIndex) {
          setCurrentSectionIndex(actualCurrentIndex);
        }

        const nextIndex = actualCurrentIndex + direction;
        if (nextIndex >= 0 && nextIndex < SECTION_IDS.length) {
          if (scrollTimeoutRef.current) {
            clearTimeout(scrollTimeoutRef.current);
          }
          scrollAccumulatorRef.current = 0;

          setCurrentSectionIndex(nextIndex);
          scrollToSection(SECTION_IDS[nextIndex]);
          isScrollingRef.current = true;
          setTimeout(() => {
            isScrollingRef.current = false;
          }, 800);
        } else {
          scrollAccumulatorRef.current = 0;
        }
      }
    }
  }, [isPortrait, currentSectionIndex, getCurrentSectionFromScroll, scrollToSection]);

  // Handle keyboard navigation
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      navigateToSection(currentSectionIndex + 1);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      navigateToSection(currentSectionIndex - 1);
    }
  }, [currentSectionIndex, navigateToSection]);

  // Wrapper for NavBar to keep section index in sync
  const handleNavClick = useCallback((sectionId: string) => {
    const index = SECTION_IDS.indexOf(sectionId);
    if (index !== -1) {
      setCurrentSectionIndex(index);
    }
    scrollToSection(sectionId);
  }, [scrollToSection]);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const wheelTarget = isPortrait ? window : container;

    wheelTarget.addEventListener('wheel', handleWheel as EventListener, { passive: false });
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      wheelTarget.removeEventListener('wheel', handleWheel as EventListener);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleWheel, handleKeyDown, isPortrait]);

  // Toggle body scroll class for native mobile browser behavior
  useEffect(() => {
    if (isPortrait) {
      document.documentElement.classList.add('portrait-scroll');
      document.body.classList.add('portrait-scroll');
    } else {
      document.documentElement.classList.remove('portrait-scroll');
      document.body.classList.remove('portrait-scroll');
    }

    return () => {
      document.documentElement.classList.remove('portrait-scroll');
      document.body.classList.remove('portrait-scroll');
    };
  }, [isPortrait]);

  // Sync currentSectionIndex with scroll position (for touch scrolling in portrait mode)
  useEffect(() => {
    if (!isPortrait) return;

    let scrollTimeout: NodeJS.Timeout | null = null;

    const handleScroll = () => {
      if (scrollTimeout) clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
        if (!isScrollingRef.current) {
          const actualIndex = getCurrentSectionFromScroll();
          if (actualIndex !== currentSectionIndex) {
            setCurrentSectionIndex(actualIndex);
          }
        }
      }, 100);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (scrollTimeout) clearTimeout(scrollTimeout);
    };
  }, [isPortrait, currentSectionIndex, getCurrentSectionFromScroll]);

  // Determine container class based on mode
  const containerClass = isPortrait
    ? 'vertical-scroll-container'
    : 'horizontal-scroll-container';

  const sectionClass = isPortrait
    ? 'scroll-section scroll-section-vertical'
    : 'scroll-section';

  return (
    <div className={`App ${isPortrait ? 'portrait-mode' : 'landscape-mode'}`}>
      <a href="#main-content" className="skip-to-content">
        Skip to main content
      </a>
      <NavBar scrollToSection={handleNavClick} isPortrait={isPortrait} />

      <main
        id="main-content"
        className={containerClass}
        ref={scrollContainerRef}
      >
        <section id="home" className={sectionClass} aria-label="Home">
          <Home isPortrait={isPortrait} />
        </section>
        <section id="aboutMe" className={sectionClass} aria-label="About Me">
          <Skills />
        </section>
        <section id="projects" className={sectionClass} aria-label="Projects">
          <Projects isPortrait={isPortrait} onProjectClick={handleProjectClick} />
        </section>
        <section id="experience" className={sectionClass} aria-label="Experience">
          <Experience />
        </section>
        <section id="contact" className={sectionClass} aria-label="Contact">
          <Contact />
        </section>
        <section id="footer" className={`${sectionClass} scroll-section-footer`} aria-label="Footer">
          <Footer scrollToSection={scrollToSection} />
        </section>
      </main>

      {/* Overlay rendered outside transformed container for correct fixed positioning */}
      <ProjectOverlay
        project={selectedProject}
        isOpen={isOverlayOpen}
        onClose={handleCloseOverlay}
        isPortrait={isPortrait}
      />
    </div>
  )
}

export default Main
