import React from 'react';
import './styles/Home.css';
import Particles from './Particles';
import profile from '../imgs/profile.png';
import bg1 from '../imgs/bg1.png';

interface HomeProps {
  isPortrait: boolean;
}

const Home: React.FC<HomeProps> = ({ isPortrait }) => {
  return (
    <div className="home-section">
      <Particles isPortrait={isPortrait} />

      <div className="home-content">
        <div className="home-image">
          <img className="profile" src={profile.src} alt="Profile" />
        </div>
        <h1>Rohan Dhir</h1>
      </div>
    </div>
  );
};

export default Home;
