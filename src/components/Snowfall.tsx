
import React from "react";

const flakes = Array.from({ length: 24 }, (_, index) => ({
  id: index,
  left: `${(index * 47 + 13) % 100}%`,
  delay: `${(index * 1.7) % 12}s`,
  duration: `${12 + ((index * 3) % 10)}s`,
  size: `${10 + ((index * 7) % 9)}px`,
  opacity: 0.25 + ((index * 3) % 5) * 0.08,
}));

const Snowfall = () => {
  return (
    <div
      aria-hidden="true"
      className="snowfall-container"
    >
      {flakes.map((flake) => (
        <span
          key={flake.id}
          className="snowflake"
          style={{
            left: flake.left,
            animationDelay: flake.delay,
            animationDuration: flake.duration,
            fontSize: flake.size,
            opacity: flake.opacity,
          }}
        >
          ❄
        </span>
      ))}
    </div>
  );
};

export default Snowfall;
