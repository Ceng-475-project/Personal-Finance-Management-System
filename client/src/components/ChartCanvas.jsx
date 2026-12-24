/**
 * ChartCanvas.jsx – HTML5 <canvas> alanı. Çizimi utils/canvasCharts.js içindeki
 * düz JavaScript fonksiyonu yapar.
 * PROPS: draw(canvas, data) çizim fonksiyonu, data, height
 */
import React, { useEffect, useRef } from 'react';

const ChartCanvas = (props) => {
  const canvasRef = useRef(null); // ekrandaki <canvas> elemanına ulaşmak için
  const { draw, data } = props;

  useEffect(() => {
    const render = () => {
      if (canvasRef.current) draw(canvasRef.current, data);
    };
    render();
    window.addEventListener('resize', render); // pencere boyutu değişince yeniden çiz
    return () => window.removeEventListener('resize', render); // bileşen kapanınca dinlemeyi bırak
  }, [draw, data]);

  return <canvas ref={canvasRef} className="chart-canvas" style={{ height: props.height || 260 }} />;
};

export default ChartCanvas;
