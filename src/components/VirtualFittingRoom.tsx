import React, { useState } from 'react';

interface VirtualFittingRoomProps {
  clothingImage: string; // URL of image to show (now just the product image)
}

const VirtualFittingRoom: React.FC<VirtualFittingRoomProps> = ({ clothingImage }) => {

  return (
    <div style={{ margin: '32px 0', textAlign: 'center' }}>
      <div style={{ position: 'relative', width: 300, height: 400, margin: '24px auto', border: '1px solid #ccc', borderRadius: 12, background: 'linear-gradient(135deg, #f9a8d4 0%, #f0abfc 100%)', overflow: 'hidden' }}>
        {clothingImage ? (
          (typeof clothingImage === 'string' && (clothingImage.startsWith('http') || clothingImage.startsWith('data:image')) ?
            <img src={clothingImage} alt="Selected" style={{ width: '100%', height: '100%', position: 'absolute', zIndex: 1, objectFit: 'contain', left: 0, top: 0 }} />
            : <span style={{ fontSize: 96, position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', color: '#888' }}>{clothingImage}</span>
          )
        ) : (
          <span style={{ position: 'absolute', top: '45%', left: '50%', transform: 'translate(-50%, -50%)', color: '#888' }}>No image</span>
        )}
      </div>
    </div>
  );
};

export default VirtualFittingRoom;
