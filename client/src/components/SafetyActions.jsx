import React from 'react';
import { Check, ShieldAlert } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const ACTION_KEYS = ['neverShare', 'useOfficialApp', 'reportFraud', 'reportSender'];

export default function SafetyActions({ actions = [], actionIds = [] }) {
  const { t } = useTranslation();
  if (!actions || actions.length === 0) return null;

  return (
    <div className="console-action-list">
      <div className="console-panel-heading">
        <h2><ShieldAlert size={15} aria-hidden="true" /> {t('safety.title')}</h2>
      </div>
      <ol>
        {actions.map((action, index) => {
          const actionKey = actionIds[index] || ACTION_KEYS[index];
          const localizedAction = actionKey
            ? t(`dynamic.actions.${actionKey}`, { defaultValue: t('safety.title') })
            : t('safety.title');
          return (
          <li key={`${actionKey || index}-${index}`}>
            <span className="console-action-index"><Check size={13} aria-hidden="true" /></span>
            <div>
              <strong>{t('safety.action', { number: String(index + 1).padStart(2, '0') })}</strong>
              <p>{localizedAction}</p>
            </div>
          </li>
          );
        })}
      </ol>
    </div>
  );
}
