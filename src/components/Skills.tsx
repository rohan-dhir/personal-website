import React from 'react';
import './styles/Projects.css';
import { SkillList } from '../data/DataLists';
import FadeInView from './FadeInView';
import bg4 from '../imgs/bg4.png';

const Skills: React.FC = () => {
  const rows: typeof SkillList[] = [];
  for (let i = 0; i < SkillList.length; i += 2) {
    rows.push(SkillList.slice(i, i + 2));
  }

  return (
    <div className="info-section">
      <img alt="" className="path-bg path4" src={bg4.src} />

      <div className="info-section-inner">
        <FadeInView>
          <div className="info-section-header">
            <h2 className="title">About Me</h2>
            <p className="description">
              I have a bucket list of new activities I'd like to try at some point.
            </p>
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

export default Skills;
