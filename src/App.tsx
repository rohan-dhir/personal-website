import React, { useEffect } from 'react';
import ReactGA from 'react-ga4';
import Main from './pages/Main';

const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || '';

const App: React.FC = () => {
  useEffect(() => {
    if (GA_MEASUREMENT_ID) {
      ReactGA.initialize(GA_MEASUREMENT_ID);
      ReactGA.send('pageview');
    }
  }, []);

  return <Main />;
};

export default App;
