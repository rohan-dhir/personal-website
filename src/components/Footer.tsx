import React from 'react';
import './styles/Footer.css';

interface FooterProps {
  scrollToSection: (sectionId: string) => void;
}

const navLinks = [
  { id: 'home', label: 'Home' },
  { id: 'aboutMe', label: 'About Me' },
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'contact', label: 'Contact' },
];

const Footer: React.FC<FooterProps> = ({ scrollToSection }) => {
  return (
    <footer className="footer-section">
      <ul className="footer-nav">
        {navLinks.map(({ id, label }) => (
          <li key={id}>
            <button
              className="footer-link"
              onClick={() => scrollToSection(id)}
            >
              {label}
            </button>
          </li>
        ))}
      </ul>
      <p className="footer-copy">
        &copy; {new Date().getFullYear()} Rohan Dhir. All trademarks are properties of their respective owners.
      </p>
    </footer>
  );
};

export default Footer;
