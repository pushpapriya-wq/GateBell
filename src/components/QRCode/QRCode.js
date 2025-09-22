import React from 'react';
import './QRCode.css';

const QRCode = ({ value, size = 200 }) => {
  // Simple QR code representation using CSS
  const generateQRPattern = (text) => {
    // This is a simplified QR representation
    // In a real app, you'd use a proper QR library like qrcode.js
    const hash = text.split('').reduce((a, b) => {
      a = ((a << 5) - a) + b.charCodeAt(0);
      return a & a;
    }, 0);
    
    return Math.abs(hash).toString(2).slice(0, 64).padEnd(64, '0');
  };

  const pattern = generateQRPattern(value);

  return (
    <div className="qr-code-container">
      <div className="qr-code" style={{ width: size, height: size }}>
        <div className="qr-pattern">
          {pattern.split('').map((bit, index) => (
            <div
              key={index}
              className={`qr-cell ${bit === '1' ? 'filled' : 'empty'}`}
              style={{
                width: `${100 / 8}%`,
                height: `${100 / 8}%`
              }}
            />
          ))}
        </div>
        <div className="qr-corners">
          <div className="qr-corner top-left"></div>
          <div className="qr-corner top-right"></div>
          <div className="qr-corner bottom-left"></div>
        </div>
      </div>
      <div className="qr-value">{value}</div>
    </div>
  );
};

export default QRCode;
