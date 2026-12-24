/**
 * Büyük tutarlarda kuruş kısmını daha küçük gösterir ("₺1,250" + ".50").
 * Props: value (biçimlendirilmiş metin veya sayı)
 */
function Money({ value }) {
  // Metin ".00" gibi iki haneyle bitiyorsa baş ve kuruş diye ikiye ayır
  const match = typeof value === 'string' && value.match(/^(.*)(\.\d{2})$/);
  if (!match) return value;
  return (
    <>
      {match[1]}
      <span className="cents">{match[2]}</span>
    </>
  );
}

export default Money;
