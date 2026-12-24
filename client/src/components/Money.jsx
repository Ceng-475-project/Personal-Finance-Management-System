/**
 * Money.jsx – tutarın kuruş kısmını daha küçük gösterir ("₺1,250" + ".50").
 * PROPS: value (biçimlendirilmiş metin veya sayı)
 */
import React from 'react';

const Money = (props) => {
  const value = props.value;
  // Metin ".00" gibi bitiyorsa iki parçaya ayrılır
  const match = typeof value === 'string' && value.match(/^(.*)(\.\d{2})$/);
  if (!match) return value;

  return (
    <>
      {match[1]}
      <span className="cents">{match[2]}</span>
    </>
  );
};

export default Money;
