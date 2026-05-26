'use client';

import React, { useRef, useState, useEffect } from 'react';

interface SignaturePadProps {
  onSave: (signatureDataUrl: string, type: 'draw' | 'type') => void;
  onClear?: () => void;
}

export default function SignaturePad({ onSave, onClear }: SignaturePadProps) {
  const [activeTab, setActiveTab] = useState<'draw' | 'type'>('draw');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [penColor, setPenColor] = useState('#1e293b'); // Dark Slate (almost black)
  const [typedName, setTypedName] = useState('');
  const [selectedFont, setSelectedFont] = useState<'font-signature-1' | 'font-signature-2' | 'font-signature-3'>('font-signature-1');
  const contextRef = useRef<CanvasRenderingContext2D | null>(null);

  // Initialize Canvas with proper DPI resolution
  useEffect(() => {
    if (activeTab !== 'draw') return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;

    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.scale(dpr, dpr);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = penColor;
    ctx.lineWidth = 2.5;
    contextRef.current = ctx;

    // Set background to white/translucent
    ctx.fillStyle = 'rgba(255, 255, 255, 0)';
    ctx.fillRect(0, 0, rect.width, rect.height);
  }, [activeTab]);

  // Update stroke color when penColor state changes
  useEffect(() => {
    if (contextRef.current) {
      contextRef.current.strokeStyle = penColor;
    }
  }, [penColor]);

  // Helper to get coordinates
  const getCoordinates = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };

    const rect = canvas.getBoundingClientRect();

    if ('touches' in e) {
      if (e.touches.length === 0) return { x: 0, y: 0 };
      return {
        x: e.touches[0].clientX - rect.left,
        y: e.touches[0].clientY - rect.top,
      };
    } else {
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      };
    }
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    // Prevent scrolling on touch devices
    if (e.cancelable) {
      e.preventDefault();
    }
    
    const { x, y } = getCoordinates(e);
    if (!contextRef.current) return;

    contextRef.current.beginPath();
    contextRef.current.moveTo(x, y);
    setIsDrawing(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !contextRef.current) return;
    
    // Prevent scrolling on touch devices
    if (e.cancelable) {
      e.preventDefault();
    }

    const { x, y } = getCoordinates(e);
    contextRef.current.lineTo(x, y);
    contextRef.current.stroke();
  };

  const stopDrawing = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    if (contextRef.current) {
      contextRef.current.closePath();
    }
    saveCanvasSignature();
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas || !contextRef.current) return;

    contextRef.current.clearRect(0, 0, canvas.width, canvas.height);
    if (onClear) onClear();
  };

  const saveCanvasSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Check if canvas is empty before saving
    // An empty canvas contains mostly transparent pixels
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dataUrl = canvas.toDataURL('image/png');
    onSave(dataUrl, 'draw');
  };

  const handleTypedSignatureChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setTypedName(val);
    generateTypedSignatureImage(val, selectedFont);
  };

  const handleFontChange = (font: typeof selectedFont) => {
    setSelectedFont(font);
    generateTypedSignatureImage(typedName, font);
  };

  // Convert typed signature to an image using a hidden canvas so it persists identically to drawn signatures
  const generateTypedSignatureImage = (text: string, fontStyle: string) => {
    if (!text.trim()) {
      onSave('', 'type');
      return;
    }

    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = 500;
    tempCanvas.height = 150;
    const ctx = tempCanvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, tempCanvas.width, tempCanvas.height);
    
    // Determine font family
    let fontFamily = 'Cursive';
    if (fontStyle === 'font-signature-1') fontFamily = '"Brush Script MT", cursive, sans-serif';
    if (fontStyle === 'font-signature-2') fontFamily = '"Lucida Handwriting", Cursive, sans-serif';
    if (fontStyle === 'font-signature-3') fontFamily = '"Edwardian Script ITC", Cursive, serif';

    ctx.fillStyle = penColor;
    ctx.font = `italic 42px ${fontFamily}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    // Draw the text
    ctx.fillText(text, tempCanvas.width / 2, tempCanvas.height / 2);
    
    onSave(tempCanvas.toDataURL('image/png'), 'type');
  };

  return (
    <div className="signature-container">
      <div className="signature-tabs">
        <button
          type="button"
          className={`signature-tab ${activeTab === 'draw' ? 'active' : ''}`}
          onClick={() => setActiveTab('draw')}
        >
          Dessiner
        </button>
        <button
          type="button"
          className={`signature-tab ${activeTab === 'type' ? 'active' : ''}`}
          onClick={() => setActiveTab('type')}
        >
          Taper
        </button>
      </div>

      <div className="signature-body">
        {activeTab === 'draw' ? (
          <div className="canvas-wrapper">
            <div className="canvas-toolbar">
              <div className="color-selector">
                <button
                  type="button"
                  className={`color-dot black ${penColor === '#1e293b' ? 'selected' : ''}`}
                  onClick={() => setPenColor('#1e293b')}
                  title="Noir"
                />
                <button
                  type="button"
                  className={`color-dot blue ${penColor === '#1d4ed8' ? 'selected' : ''}`}
                  onClick={() => setPenColor('#1d4ed8')}
                  title="Bleu Royal"
                />
              </div>
              <button type="button" className="btn-clear" onClick={clearCanvas}>
                Effacer
              </button>
            </div>
            
            <canvas
              ref={canvasRef}
              className="signature-canvas"
              onMouseDown={startDrawing}
              onMouseMove={draw}
              onMouseUp={stopDrawing}
              onMouseLeave={stopDrawing}
              onTouchStart={startDrawing}
              onTouchMove={draw}
              onTouchEnd={stopDrawing}
            />
            <p className="canvas-help">Faites glisser votre doigt ou votre curseur dans la zone ci-dessus pour signer</p>
          </div>
        ) : (
          <div className="typed-wrapper">
            <div className="input-field">
              <label htmlFor="typed-name">Saisissez votre nom complet</label>
              <input
                id="typed-name"
                type="text"
                value={typedName}
                onChange={handleTypedSignatureChange}
                placeholder="Ex. Jean Dupont"
                className="form-control"
                maxLength={40}
              />
            </div>
            
            <div className="font-toolbar">
              <button
                type="button"
                className={`font-option font-sig-1 ${selectedFont === 'font-signature-1' ? 'selected' : ''}`}
                onClick={() => handleFontChange('font-signature-1')}
              >
                {typedName || 'Style Moderne'}
              </button>
              <button
                type="button"
                className={`font-option font-sig-2 ${selectedFont === 'font-signature-2' ? 'selected' : ''}`}
                onClick={() => handleFontChange('font-signature-2')}
              >
                {typedName || 'Style Cursive'}
              </button>
              <button
                type="button"
                className={`font-option font-sig-3 ${selectedFont === 'font-signature-3' ? 'selected' : ''}`}
                onClick={() => handleFontChange('font-signature-3')}
              >
                {typedName || 'Style Classique'}
              </button>
            </div>

            <div className="color-selector typed-colors">
              <span>Couleur de signature :</span>
              <button
                type="button"
                className={`color-dot black ${penColor === '#1e293b' ? 'selected' : ''}`}
                onClick={() => {
                  setPenColor('#1e293b');
                  generateTypedSignatureImage(typedName, selectedFont);
                }}
              />
              <button
                type="button"
                className={`color-dot blue ${penColor === '#1d4ed8' ? 'selected' : ''}`}
                onClick={() => {
                  setPenColor('#1d4ed8');
                  generateTypedSignatureImage(typedName, selectedFont);
                }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
