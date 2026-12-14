import React from 'react';
import Seo from '../components/Seo';
import Hero from '../components/Hero';
import Projects from '../components/Projects';
import CTA from '../components/CTA';

const Home = () => {
  return (
    <main>
      <Seo title="M Saad Iqbal | Digital Architect & Full-Stack Developer" description="Official portfolio of M Saad Iqbal. A multidisciplinary developer and designer crafting high-fidelity digital experiences with React, Node.js, and Flutter." path="/" />
      <Hero />
      <Projects />
      <CTA />
    </main>
  );
};

export default Home;
