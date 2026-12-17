import { useId, type ButtonHTMLAttributes, type ReactNode } from 'react';
import type { Translate } from '../circle/text';
import './operations.css';

const labels = {
  editable: ['編集できます', 'Available to edit'],
  readonly: ['確認用の表示', 'View only'],
  blocked: ['確認が必要です', 'Review needed'],
  confirmed: ['この版で確認済み', 'Confirmed for this version'],
} as const;
type State = keyof typeof labels;

export function OperationStatus({ t, state, children, id }: {
  t: Translate; state: State; children?: ReactNode; id?: string;
}) {
  const [ja, en] = labels[state];
  return <span className="pb-operation-status" data-operation-state={state} id={id}>
    <strong>{t(ja, en)}</strong>{children && <span>{children}</span>}
  </span>;
}

type ActionProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  t: Translate; reason: string; confirmed?: boolean;
};

export function OperationButton({ t, disabled, confirmed = false, reason, ...props }: ActionProps) {
  const description = useId();
  const state = disabled ? (confirmed ? 'confirmed' : 'blocked') : 'editable';
  return <span className="pb-operation-control">
    <button {...props} disabled={disabled} data-operation-state={state} aria-describedby={disabled ? description : undefined} />
    {disabled && <OperationStatus t={t} state={state} id={description}>{reason}</OperationStatus>}
  </span>;
}
