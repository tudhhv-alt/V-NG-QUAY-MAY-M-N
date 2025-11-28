
import React, { useMemo } from 'react';

interface WheelItem {
  id: string;
  label: string;
}

interface SpinningWheelProps {
  items: WheelItem[];
  colors: string[];
  rotation: number;
  isSpinning: boolean;
  spinDuration: number;
}

const polarToCartesian = (centerX: number, centerY: number, radius: number, angleInDegrees: number) => {
  const angleInRadians = (angleInDegrees - 90) * Math.PI / 180.0;
  return {
    x: centerX + (radius * Math.cos(angleInRadians)),
    y: centerY + (radius * Math.sin(angleInRadians))
  };
};

const WheelSegment: React.FC<{
  item: WheelItem;
  index: number;
  total: number;
  color: string;
}> = ({ item, index, total, color }) => {
  const angle = 360 / total;
  const startAngle = index * angle;
  const endAngle = startAngle + angle;

  const radius = 100;
  
  const start = polarToCartesian(0, 0, radius, endAngle);
  const end = polarToCartesian(0, 0, radius, startAngle);

  const largeArcFlag = angle <= 180 ? "0" : "1";

  const pathData = [
    "M", 0, 0,
    "L", start.x, start.y,
    "A", radius, radius, 0, largeArcFlag, 0, end.x, end.y,
    "Z"
  ].join(" ");
  
  const midAngle = startAngle + angle / 2;
  const textRadius = 60; // Position text inside the segment
  const textPos = polarToCartesian(0, 0, textRadius, midAngle);

  // Determine text rotation. Add 90 because 0deg is top in polar but right in SVG rotate.
  let textRotation = midAngle + 90;
  
  // Flip text on the bottom half to make it readable
  if (midAngle > 90 && midAngle < 270) {
    textRotation += 180;
  }
  
  const calculateFontSize = () => {
    if (total === 0 || !item.label) return 0;

    // Base font size depends on number of items. More items = smaller base font.
    const baseFontSize = Math.max(8, 20 - total);

    // Constraints
    const availableWidth = 2 * textRadius * Math.sin((angle / 2) * Math.PI / 180) * 0.95; // 5% padding
    const availableHeight = 35;

    // Estimate width based on a base size and chars.
    const estimatedWidth = item.label.length * baseFontSize * 0.55; // avg char width factor

    let finalFontSize = baseFontSize;

    // If estimated width is too large, scale down the font size.
    if (estimatedWidth > availableWidth) {
        finalFontSize = baseFontSize * (availableWidth / estimatedWidth);
    }

    // Font size cannot be larger than the segment's height.
    finalFontSize = Math.min(finalFontSize, availableHeight);

    // Set an absolute minimum font size for readability.
    finalFontSize = Math.max(finalFontSize, 7);

    return finalFontSize;
  };
  
  const fontSize = calculateFontSize();

  return (
    <g>
      <path d={pathData} fill={color} stroke="#fff" strokeWidth="2" />
      <text
        x={textPos.x}
        y={textPos.y}
        transform={`rotate(${textRotation}, ${textPos.x}, ${textPos.y})`}
        className="wheel-text"
        textAnchor="middle"
        dominantBaseline="central"
        style={{ fontSize: `${fontSize}px` }}
      >
        {item.label}
      </text>
    </g>
  );
};


export const SpinningWheel: React.FC<SpinningWheelProps> = ({ items, colors, rotation, isSpinning, spinDuration }) => {
  const segments = useMemo(() => {
    if (items.length === 0) return null;
    return items.map((item, index) => (
      <WheelSegment
        key={`${item.id}-${index}`}
        item={item}
        index={index}
        total={items.length}
        color={colors[index % colors.length]}
      />
    ));
  }, [items, colors]);
  
  return (
    <div className="w-[300px] h-[300px] sm:w-[450px] sm:h-[450px] md:w-[500px] md:h-[500px] relative">
      <svg
        viewBox="-110 -110 220 220"
        style={{
          transform: `rotate(${rotation}deg)`,
          transition: isSpinning ? `transform ${spinDuration}s cubic-bezier(0.25, 1, 0.5, 1)` : 'none',
        }}
        className="w-full h-full drop-shadow-2xl"
      >
        <defs>
            <filter id="shadow" x="-50%" y="-50%" width="200%" height="200%">
                <feDropShadow dx="0" dy="5" stdDeviation="5" floodColor="#000" floodOpacity="0.3"/>
            </filter>
        </defs>
        <g filter="url(#shadow)">
          {segments}
        </g>
      </svg>
    </div>
  );
};
