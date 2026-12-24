/**
 * StatCard.jsx – özet kartı.
 * PROPS: title, value, subtitle, icon, variant ('primary' | 'success' | 'danger' | 'warning'), children
 */
import React from 'react';
import Icon from './Icon.jsx';
import Money from './Money.jsx';

const StatCard = (props) => {
  return (
    <article className={`stat-card stat-${props.variant || 'primary'}`}>
      <div className="stat-title">
        {props.title}
        {props.icon && <span className="stat-icon"><Icon name={props.icon} /></span>}
      </div>
      <div className="stat-value"><Money value={props.value} /></div>
      {props.subtitle && <small className="text-muted">{props.subtitle}</small>}
      {props.children}
    </article>
  );
};

export default StatCard;
