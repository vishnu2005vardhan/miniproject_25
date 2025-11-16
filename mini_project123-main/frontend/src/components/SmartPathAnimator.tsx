import React, { useEffect, useRef } from 'react';

interface SmartPathAnimatorProps {
  section: 'A' | 'B' | 'C';
  row: number;
  column: number;
}

const SmartPathAnimator: React.FC<SmartPathAnimatorProps> = ({ section, row, column }) => {
  const dotRef = useRef<SVGGElement>(null);
  const pathRef = useRef<SVGPathElement>(null);

  const svgWidth = 500;
  const svgHeight = 350;
  const entranceX = svgWidth / 2;
  const entranceY = 20;
  const aisleY = 100;
  const sectionWidth = 100;
  const sectionHeight = 200;
  const rowHeight = sectionHeight / 4;
  const colWidth = sectionWidth / 12;
  const sectionX = section === 'A' ? 50 : section === 'B' ? 200 : 350;
  const slotX = sectionX + (column - 1) * colWidth + colWidth / 2;
  const slotY = aisleY + (row - 1) * rowHeight + rowHeight / 2;
  const pathD = `M${entranceX},${entranceY} L${entranceX},${aisleY} L${slotX},${aisleY} L${slotX},${slotY}`;

  useEffect(() => {
    const dot = dotRef.current;
    const path = pathRef.current;
    if (!dot || !path) return;

    const totalLength = path.getTotalLength();
    const duration = 4000;

    const animate = () => {
      const now = Date.now();
      const progress = (now % duration) / duration;
      const distance = progress * totalLength;
      const point = path.getPointAtLength(distance);
      dot.setAttribute('transform', `translate(${point.x - 8}, ${point.y - 8})`);

      const verticalLength1 = Math.abs(aisleY - entranceY);
      const horizontalLength = Math.abs(slotX - entranceX);
      const verticalLength2 = Math.abs(slotY - aisleY);
      const totalCalc = verticalLength1 + horizontalLength + verticalLength2;
      const progress1 = verticalLength1 / totalCalc;
      const progress2 = (verticalLength1 + horizontalLength) / totalCalc;

      let arrowText = '↓';
      if (progress < progress1) {
        arrowText = '↓';
      } else if (progress < progress2) {
        arrowText = slotX < entranceX ? '←' : '→';
      } else {
        arrowText = '↓';
      }

      const arrowElement = dot.querySelector('text');
      if (arrowElement) {
        arrowElement.textContent = arrowText;
      }

      requestAnimationFrame(animate);
    };

    animate();
  }, [section, row, column]);

  return (
    <div className="w-full h-64 bg-gray-100 rounded-lg border-2 border-gray-300 flex items-center justify-center">
      <svg
        width={svgWidth}
        height={svgHeight}
        viewBox={`0 0 ${svgWidth} ${svgHeight}`}
        className="border border-gray-200 rounded"
      >
        <rect x="0" y="0" width={svgWidth} height={svgHeight} fill="#f3f4f6" />
        <rect x={entranceX - 10} y={entranceY - 10} width="20" height="20" fill="#10b981" rx="4" />
        <text x={entranceX} y={entranceY + 5} textAnchor="middle" fontSize="10" fill="white" fontWeight="bold">ENTRANCE</text>
        <text x="75" y="60" textAnchor="middle" fontSize="12" fill="#374151">A</text>
        <text x="225" y="60" textAnchor="middle" fontSize="12" fill="#374151">B</text>
        <text x="375" y="60" textAnchor="middle" fontSize="12" fill="#374151">C</text>
        <circle cx={slotX} cy={slotY} r="10" fill="#fbbf24" stroke="#f59e0b" strokeWidth="2" />
        <text x={slotX} y={slotY + 5} textAnchor="middle" fontSize="10" fill="white" fontWeight="bold">{row * 12 + column}</text>
        <path ref={pathRef} d={pathD} stroke="#3b82f6" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <g ref={dotRef} className="transition-none">
          <circle cx="8" cy="8" r="8" fill="#f97316" stroke="#ea580c" strokeWidth="2" />
          <text x="8" y="12" textAnchor="middle" fontSize="12" fill="white" fontWeight="bold">↓</text>
        </g>
      </svg>
    </div>
  );
};

export default SmartPathAnimator;
