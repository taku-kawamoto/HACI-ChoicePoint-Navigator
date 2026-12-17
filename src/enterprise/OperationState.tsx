import { useId, type ButtonHTMLAttributes, type ReactNode } from 'react';
import type { Translate } from '../circle/text';
import './operations.css';

const labels = {
  editable: ['編集可能', 'Editable'],
  readonly: ['閲覧専用', 'Read only'],
  blocked: ['前提条件不足', 'Prerequisite missing'],
  confirmed: ['確認済み', 'Confirmed'],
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
