"use client";

import TractorScene from "@/components/TractorScene";

export default function Home() {
  return (
    <div className="content">
      <div className="loading">Loading</div>
      <div className="trigger"></div>

      <div className="section">
        <h1>Tractors.</h1>
        <h3>The farmer's best friend.</h3>
        <p>You may have forgotten what fields smell like.</p>
        <div className="scroll-cta">Scroll</div>
      </div>

      <div className="section right">
        <h2>They're kinda like horses...</h2>
      </div>

      <div className="ground-container">
        <div className="parallax ground"></div>

        <div className="section right">
          <h2>...except they run on diesel.</h2>
          <p>Say whaaat!?</p>
        </div>

        <div className="section">
          <h2>They churn through the earth.</h2>
          <p>For realsies!</p>
        </div>

        <div className="section right">
          <h2>Bending nature to human will.</h2>
          <p>Iron meets soil!</p>
        </div>

        <div className="parallax clouds"></div>
      </div>

      {/* SVG Blueprint */}
      <div className="blueprint">
        <svg viewBox="0 0 100 100">
          <line id="line-length" x1="10" y1="80" x2="90" y2="80" strokeWidth="0.5" />
          <path id="line-wingspan" d="M10 50 L40 35 M60 35 L90 50" strokeWidth="0.5" />
          <circle id="circle-phalange" cx="60" cy="60" r="15" strokeWidth="0.5" fill="transparent" />
        </svg>

        <div className="section dark">
          <h2>The specs and stats.</h2>
          <p>Let's get into the nitty gritty...</p>
        </div>

        <div className="section dark length">
          <h2>Length.</h2>
        </div>

        <div className="section dark wingspan">
          <h2>Wheel Base.</h2>
        </div>

        <div className="section dark phalange">
          <h2>The Big Wheel</h2>
        </div>
      </div>

      <div className="sunset">
        <div className="section end">
          <h2>Fin.</h2>
        </div>
      </div>

      {/* Three.js Canvas */}
      <TractorScene />
    </div>
  );
}
