import React, { useState, useEffect, useRef } from 'react';

const banners = [
  'https://rukminim2.flixcart.com/fk-p-flap/1010/170/image/87d6fd1776f5ad7a.jpg?q=90',
  'https://rukminim2.flixcart.com/fk-p-flap/1010/170/image/1b2e3c4d5e6f7g8h.jpg?q=90', // Replace with real banner URLs
  'https://rukminim2.flixcart.com/fk-p-flap/1010/170/image/2c3d4e5f6g7h8i9j.jpg?q=90', // Replace with real banner URLs
];

const BannerSlider: React.FC = () => {
  const [index, setIndex] = useState(0);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    timeoutRef.current = setTimeout(() => {
      setIndex((prev) => (prev + 1) % banners.length);
    }, 3500);
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [index]);

  return (
    <div style={{ width: '100vw', maxWidth: '100%', margin: 0, padding: '18px 0', overflow: 'hidden', boxSizing: 'border-box', position: 'relative' }}>
      <img
        src={banners[index]}
        alt={`Banner ${index + 1}`}
        style={{
          width: 'calc(100% - 48px)',
          margin: 'auto',
          display: 'block',
          objectFit: 'cover',
          aspectRatio: '211 / 35',
          maxHeight: 180,
          borderBottom: '1.5px solid var(--border)',
          borderRadius: 18,
          boxShadow: '0 2px 12px #0001',
          transition: 'opacity 0.5s',
          padding: 0,
        }}
        loading="lazy"
        fetchPriority="auto"
      />
      {/* Dots */}
      <div style={{ position: 'absolute', left: '50%', bottom: 18, transform: 'translateX(-50%)', display: 'flex', gap: 8 }}>
        {banners.map((_, i) => (
          <span
            key={i}
            style={{
              width: 10,
              height: 10,
              borderRadius: '50%',
              background: i === index ? 'var(--primary)' : '#e0e0e0',
              display: 'inline-block',
              transition: 'background 0.2s',
              cursor: 'pointer',
            }}
            onClick={() => setIndex(i)}
          />
        ))}
      </div>
    </div>
  );
};

export default BannerSlider;
