/**
 * Kategori rengiyle boyanmış küçük kare içinde kategori simgesi.
 * Props: icon (kullanıcının seçtiği simge), color (hex renk)
 */
function CategoryBadge({ icon, color }) {
  // Rengin sonuna "22" eklemek onu saydam (açık tonlu) yapar
  return (
    <span className="cat-badge" style={color ? { background: `${color}22` } : undefined}>
      {icon || '🧾'}
    </span>
  );
}

export default CategoryBadge;
