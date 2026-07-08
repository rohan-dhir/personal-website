import React, { useEffect, useRef, useCallback, useState } from 'react';
import { Project, LeafBlock } from '../data/DataLists';
import './styles/ProjectOverlay.css';
import { AiOutlineClose, AiOutlineGithub} from 'react-icons/ai';
import { BiLinkExternal } from 'react-icons/bi';
import ReactGA from 'react-ga4';

interface ProjectOverlayProps {
  project: Project | null;
  isOpen: boolean;
  onClose: () => void;
  isPortrait?: boolean;
}

const ProjectOverlay: React.FC<ProjectOverlayProps> = ({ project, isOpen, onClose, isPortrait = false }) => {
  const overlayRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  // Delay adding the open class to allow the initial state to render first
  useEffect(() => {
    if (isOpen && project) {
      const frameId = requestAnimationFrame(() => {
        setIsVisible(true);
      });
      return () => cancelAnimationFrame(frameId);
    } else {
      setIsVisible(false);
    }
  }, [isOpen, project]);

  // Store the previously focused element when opening
  useEffect(() => {
    if (isOpen) {
      previousFocusRef.current = document.activeElement as HTMLElement;
      setTimeout(() => {
        closeButtonRef.current?.focus();
      }, 100);
    } else {
      previousFocusRef.current?.focus();
    }
  }, [isOpen]);

  // Handle escape key to close overlay
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    }

    // Focus trap
    if (e.key === 'Tab' && overlayRef.current) {
      const focusableElements = overlayRef.current.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      const firstElement = focusableElements[0] as HTMLElement;
      const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;

      if (e.shiftKey) {
        if (document.activeElement === firstElement) {
          e.preventDefault();
          lastElement?.focus();
        }
      } else {
        if (document.activeElement === lastElement) {
          e.preventDefault();
          firstElement?.focus();
        }
      }
    }
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;

    document.addEventListener('keydown', handleKeyDown);
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';

    const preventTouchMove = (e: TouchEvent) => {
      if (overlayRef.current && overlayRef.current.contains(e.target as Node)) return;
      e.preventDefault();
    };
    document.addEventListener('touchmove', preventTouchMove, { passive: false });

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('touchmove', preventTouchMove);
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    };
  }, [isOpen, handleKeyDown]);

  // Swipe-to-dismiss for portrait mode
  useEffect(() => {
    if (!isOpen || !isPortrait || !overlayRef.current) return;

    const overlay = overlayRef.current;
    let startY = 0;
    let currentOffset = 0;
    let swiping = false;

    const handleTouchStart = (e: TouchEvent) => {
      startY = e.touches[0].clientY;
      currentOffset = 0;
      swiping = false;
    };

    const handleTouchMove = (e: TouchEvent) => {
      const deltaY = e.touches[0].clientY - startY;
      const content = overlay.querySelector('.overlay-content') as HTMLElement;
      const atTop = !content || content.scrollTop <= 0;

      if (deltaY > 0 && atTop) {
        e.preventDefault();
        currentOffset = deltaY;
        swiping = true;
        overlay.style.transform = `translateY(${currentOffset}px)`;
        overlay.style.transition = 'none';
      } else if (!swiping) {
        startY = e.touches[0].clientY;
      }
    };

    const handleTouchEnd = () => {
      if (!swiping) return;

      const DISMISS_THRESHOLD = 100;
      if (currentOffset > DISMISS_THRESHOLD) {
        overlay.style.transition = 'transform 0.3s ease-out';
        overlay.style.transform = 'translateY(100%)';
        const cleanup = () => {
          clearTimeout(safetyTimeout);
          overlay.removeEventListener('transitionend', cleanup);
          overlay.style.transform = '';
          overlay.style.transition = '';
          onClose();
        };
        overlay.addEventListener('transitionend', cleanup);
        const safetyTimeout = setTimeout(cleanup, 400);
      } else {
        overlay.style.transition = 'transform 0.3s ease-out';
        overlay.style.transform = 'translateY(0)';
        const cleanup = () => {
          clearTimeout(safetyTimeout);
          overlay.removeEventListener('transitionend', cleanup);
          overlay.style.transform = '';
          overlay.style.transition = '';
        };
        overlay.addEventListener('transitionend', cleanup);
        const safetyTimeout = setTimeout(cleanup, 400);
      }

      swiping = false;
      currentOffset = 0;
    };

    overlay.addEventListener('touchstart', handleTouchStart, { passive: true });
    overlay.addEventListener('touchmove', handleTouchMove, { passive: false });
    overlay.addEventListener('touchend', handleTouchEnd, { passive: true });

    return () => {
      overlay.removeEventListener('touchstart', handleTouchStart);
      overlay.removeEventListener('touchmove', handleTouchMove);
      overlay.removeEventListener('touchend', handleTouchEnd);
      overlay.style.transform = '';
      overlay.style.transition = '';
    };
  }, [isOpen, isPortrait, onClose]);

  // Handle backdrop click
  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const isPortraitRef = useRef(isPortrait);
  useEffect(() => {
    isPortraitRef.current = isPortrait;
  }, [isPortrait]);

  // Intercept all wheel events when overlay is open
  useEffect(() => {
    if (!isOpen) return;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopImmediatePropagation();

      if (!contentRef.current) return;

      if (isPortraitRef.current) {
        contentRef.current.scrollTop += e.deltaY;
      } else {
        contentRef.current.scrollLeft += e.deltaY + e.deltaX;
      }
    };

    document.addEventListener('wheel', onWheel, { passive: false, capture: true });
    return () => document.removeEventListener('wheel', onWheel, { capture: true });
  }, [isOpen]);

  if (!project) return null;

  return (
    <div
      className={`project-overlay-backdrop ${isVisible ? 'open' : ''} ${isPortrait ? 'portrait-mode' : ''}`}
      onClick={handleBackdropClick}
      role="presentation"
    >
      <div
        ref={overlayRef}
        className={`project-overlay ${isVisible ? 'open' : ''} ${isPortrait ? 'portrait-mode' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="overlay-title"
      >
        <button
          ref={closeButtonRef}
          className="overlay-close-btn"
          onClick={onClose}
          aria-label="Close project details"
        >
          <AiOutlineClose />
        </button>

        <div ref={contentRef} className="overlay-content">
          {/* Hero - Thumbnail, Title, Buttons */}
          <div className="overlay-hero">
            <img
              src={project.images[0]}
              alt={`${project.title} thumbnail`}
              className="overlay-thumbnail"
            />
            <h2 id="overlay-title" className="overlay-title">{project.title}</h2>
            <div className="overlay-buttons">
              {project.gitHub && (
                <a
                  href={project.gitHub}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="overlay-btn overlay-btn-github"
                  onClick={() => ReactGA.event({ category: 'Projects', action: 'project_github_click', label: project.title })}
                >
                  <AiOutlineGithub />
                  View on GitHub
                </a>
              )}
              {project.demo && (
                <a
                  href={project.demo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="overlay-btn overlay-btn-demo"
                  onClick={() => ReactGA.event({ category: 'Projects', action: 'project_demo_click', label: project.title })}
                >
                  <BiLinkExternal />
                  View Demo
                </a>
              )}
            </div>
          </div>

          {/* Content blocks - timeline */}
          {project.content.map((block, index) => {
            if (block.type === 'subheading') {
              const children = block.children ?? [];
              return (
                <div
                  key={index}
                  className="overlay-subheading-group"
                  style={{ '--child-count': children.length } as React.CSSProperties}
                >
                  <h3 className="overlay-subheading">{block.value}</h3>
                  <div className="overlay-subheading-children">
                    {children.map((child: LeafBlock, ci: number) => (
                      <div key={ci} className="overlay-subheading-child">
                        {child.type === 'text' ? (
                          <p className="overlay-description">{child.value}</p>
                        ) : (
                          <img
                            src={child.src}
                            alt={child.alt || `${project.title} image`}
                            className="overlay-content-image"
                          />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              );
            }
            if (block.type === 'text') {
              return (
                <div key={index} className="overlay-text-block">
                  <p className="overlay-description">{block.value}</p>
                </div>
              );
            }
            return (
              <div key={index} className="overlay-image-block">
                <img
                  src={block.src}
                  alt={block.alt || `${project.title} image`}
                  className="overlay-content-image"
                />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ProjectOverlay;
