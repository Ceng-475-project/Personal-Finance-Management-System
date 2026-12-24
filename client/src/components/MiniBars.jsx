/**
 * MiniBars.jsx – özet kartlarının içindeki küçük sütun grafik (sadece CSS).
 * PROPS: values (sayı dizisi, sonuncusu bu ay)
 */
import React from 'react';

const MiniBars = (props) => {
  // En büyük değer %100 yükseklik olur; 1 eklemek sıfıra bölmeyi önler
  const maxValue = Math.max(1, ...props.values.map(Math.abs));

  return (
    <div className="mini-bars" aria-hidden="true">
      {props.values.map((value, index) => (
        <span key={index} style={{ height: `${(Math.abs(value) / maxValue) * 100}%` }} />
      ))}
    </div>
  );
};

export default MiniBars;
