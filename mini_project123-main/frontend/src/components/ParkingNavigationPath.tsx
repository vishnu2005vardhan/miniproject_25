import React, { useEffect, useRef } from 'react';

const ParkingNavigationPath: React.FC = () => {
  const dotRef = useRef<SVGGElement>(null);
  const pathRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    const dot = dotRef.current;
    const path = pathRef.current;
    if (!dot || !path) return;

    const totalLength = path.getTotalLength();
    const duration = 4000; // 4 seconds

    const animate = () => {
      const now = Date.now();
      const progress = (now % duration) / duration;
      const distance = progress * totalLength;

      const point = path.getPointAtLength(distance);

      // Update dot position
      dot.setAttribute('transform', `translate(${point.x - 8}, ${point.y - 8})`);

      // Determine arrow direction based on progress
      // Vertical segment: 0 to ~0.444 (80/180), arrow up
      // Horizontal segment: ~0.444 to 1, arrow left
      const verticalProgress = 80 / 180; // ~0.444
      const arrowText = progress < verticalProgress ? '↑' : '←';
      const arrowElement = dot.querySelector('text');
      if (arrowElement) {
        arrowElement.textContent = arrowText;
      }

      requestAnimationFrame(animate);
    };

    animate();
  }, []);

  return (
    <div className="w-full h-64 bg-gray-100 rounded-lg border-2 border-gray-300 flex items-center justify-center">
      <svg
        width="400"
        height="300"
        viewBox="0 0 400 300"
        className="border border-gray-200 rounded"
      >
        {/* Parking map background (simplified) */}
        <rect x="0" y="0" width="400" height="300" fill="#f3f4f6" />

        {/* Entrance marker */}
        <text x="200" y="290" textAnchor="middle" fontSize="12" fill="#374151">
          ENTRANCE
        </text>

        {/* Slot markers */}
        <text x="50" y="210" textAnchor="middle" fontSize="10" fill="#374151">
          A-02
        </text>

        {/* Path */}
        <path
          ref={pathRef}
          d="M200,280 L200,200 L50,200"
          stroke="#3b82f6"
          strokeWidth="4"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Animated dot with arrow */}
        <g ref={dotRef} className="transition-none">
          <circle
            cx="8"
            cy="8"
            r="8"
            fill="#f97316"
            stroke="#ea580c"
            strokeWidth="2"
          />
          <text
            x="8"
            y="12"
            textAnchor="middle"
            fontSize="12"
            fill="white"
            fontWeight="bold"
          >
            ↑
          </text>
        </g>
      </svg>
    </div>
  );
};

export default ParkingNavigationPath;
