import React from 'react';
import './styles/Projects.css';
import { ExperienceList } from '../data/DataLists';
import FadeInView from './FadeInView';
import bg5 from '../imgs/bg5-breifcase.png';

const Experience: React.FC = () => {
  const rows: typeof ExperienceList[] = [];
  for (let i = 0; i < ExperienceList.length; i += 2) {
    rows.push(ExperienceList.slice(i, i + 2));
  }

  return (
    <div className="info-section">
      <img alt="" className="path-bg path6" src={bg5.src} />

      <div className="info-section-inner">
        <FadeInView>
          <div className="info-section-header">
            <h2 className="title">Experience</h2>
          </div>
        </FadeInView>

        {rows.map((row, rowIndex) => (
          <FadeInView key={rowIndex} delay={0.15 * (rowIndex + 1)}>
            <div className="info-row">
              {row.map(({ id, title, description, icon }) => (
                <div key={id} className="info-col">
                  <div className="info info-horizontal">
                    <div className="icon">
                      <img src={icon} alt="" />
                    </div>
                    <div className="descrBlock">
                      <h4 className="info-title">{title}</h4>
                      <p>{description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </FadeInView>
        ))}
      </div>
    </div>
  );
};

export default Experience;
