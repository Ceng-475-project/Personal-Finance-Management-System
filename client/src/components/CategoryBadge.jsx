/**
 * CategoryBadge.jsx – kategori renginde küçük kare içinde kategori simgesi.
 * PROPS: icon, color (hex renk)
 */
import React from 'react';

const CategoryBadge = (props) => {
  // Rengin sonuna "22" eklemek onu açık (yarı saydam) yapar
  const style = props.color ? { background: `${props.color}22` } : undefined;

  return (
    <span className="cat-badge" style={style}>
      {props.icon || '🧾'}
    </span>
  );
};

export default CategoryBadge;
