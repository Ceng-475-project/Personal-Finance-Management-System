/**
 * Özet kartlarının içindeki küçük sütun grafik (sadece CSS ile).
 * Props: values (sayı dizisi, en sondaki bu ay)
 */
function MiniBars({ values }) {
  // En büyük değer %100 yükseklik olur; 1 ile karşılaştırma sıfıra bölmeyi önler
  const max = Math.max(1, ...values.map(Math.abs));
  return (
    <div className="mini-bars" aria-hidden="true">
      {values.map((v, i) => (
        <span key={i} style={{ height: `${(Math.abs(v) / max) * 100}%` }} />
      ))}
    </div>
  );
}

export default MiniBars;
