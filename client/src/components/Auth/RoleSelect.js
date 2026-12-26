/**
 * RoleSelect.js – ilk giriş ekranı: Admin / Moderator / User girişlerinden biri seçilir.
 * PROPS: onSelect(rol) seçilen rolün giriş formunu açtırır
 */
import React from 'react';

import Icon from '../UI/Icon';
import './RoleSelect.css';

const ROLES = [
  { key: 'admin', title: 'Admin Login', info: 'Manage users, roles and settings', icon: 'shield' },
  { key: 'moderator', title: 'Moderator Login', info: 'View and deactivate users', icon: 'users' },
  { key: 'user', title: 'User Login', info: 'Track your income, expenses and budgets', icon: 'user' },
];

const RoleSelect = (props) => {
  return (
    <div className="role-select">
      {ROLES.map((role) => (
        <button key={role.key} type="button" className="role-select__item" onClick={() => props.onSelect(role.key)}>
          <span className="role-select__icon"><Icon name={role.icon} size={22} /></span>
          <span>
            <strong>{role.title}</strong>
            <small>{role.info}</small>
          </span>
        </button>
      ))}
    </div>
  );
};

export default RoleSelect;
