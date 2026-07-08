import React from 'react';
import './styles/Projects.css';
import { ProjectList, Project } from '../data/DataLists';
import FadeInView from './FadeInView';
import { AiOutlineGithub } from 'react-icons/ai';
import ReactGA from 'react-ga4';
import bg3 from '../imgs/bg3-github.png';

const GITHUB_URL = process.env.NEXT_PUBLIC_GITHUB_URL || 'https://github.com/rohan-dhir';

interface ProjectsProps {
  isPortrait: boolean;
  onProjectClick: (project: Project) => void;
}

const Projects: React.FC<ProjectsProps> = ({ isPortrait, onProjectClick }) => {
  const handleCardClick = (project: Project) => {
    ReactGA.event({ category: 'Projects', action: 'project_click', label: project.title });
    onProjectClick(project);
  };

  return (
    <div className="projects-section">
      <img alt="" className="path3" src={bg3.src} />

      <div className="projects-content">
        <FadeInView>
          <div className="section-header">
            <h2 className="title">Featured Projects</h2>
             <p className="description">
              Some of these have taken more time than I'd like to admit.
            </p>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="github-btn"
              onClick={() => ReactGA.event({ category: 'Social', action: 'github_click', label: 'Projects Section' })}
              aria-label="View my GitHub profile"
            >
              <AiOutlineGithub size={20} />
              View GitHub
            </a>
          </div>
        </FadeInView>

        <div className="projects-grid">
          {ProjectList.map((project, index) => (
            <FadeInView key={project.id} delay={0.1 * index}>
              <div
                className="card-container"
                onClick={() => handleCardClick(project)}
                role="button"
                tabIndex={0}
                aria-label={`View details for ${project.title}`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleCardClick(project);
                  }
                }}
                style={{ cursor: 'pointer' }}
              >
                <img
                  className="card-image"
                  alt={project.title}
                  src={project.pic}
                />
                <h4 className="card-title">{project.title}</h4>
                {project.description && (
                  <p className="card-description">{project.description}</p>
                )}
              </div>
            </FadeInView>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Projects;
