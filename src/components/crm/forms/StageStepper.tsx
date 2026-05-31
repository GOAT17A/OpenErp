import React from 'react';
import '../crmForms.css';

export interface StageOption { id: number; name: string; color?: string; }

interface StageStepperProps {
  stages: StageOption[];
  value?: number | null;
  onChange?: (stageId: number) => void;
  disabled?: boolean;
  compact?: boolean; // smaller height
  error?: boolean; // show error outline
}

// Simple horizontal stepper replicating Odoo style but aligned with project UI tokens.
// Active stage highlighted; future stages outlined; clickable to move forward/back.
const StageStepper: React.FC<StageStepperProps> = ({ stages, value, onChange, disabled, compact, error }) => {
  const activeId = value ?? null;
  return (
  <div className={"stage-stepper" + (compact ? ' compact' : '') + (error ? ' stage-stepper--error' : '')} role="radiogroup" aria-label="Stage">
      {stages.map((s, idx) => {
        const isActive = s.id === activeId;
        const passed = activeId !== null && stages.findIndex(st => st.id === activeId) > idx;
        return (
          <button
            key={s.id}
            type="button"
            role="radio"
            aria-checked={isActive}
            disabled={disabled}
            className={
              'stage-stepper__item' +
              (isActive ? ' active' : '') +
              (passed ? ' passed' : '')
            }
            onClick={() => !disabled && onChange && onChange(s.id)}
            style={{
              '--stage-color': s.color || 'var(--c-accent)',
            } as React.CSSProperties}
          >
            <span className="stage-stepper__label">{s.name}</span>
          </button>
        );
      })}
      <style>{`
        .stage-stepper { display:flex; gap:4px; flex-wrap:wrap; }
        .stage-stepper.compact { gap:2px; }
        .stage-stepper__item { position:relative; background:var(--c-bg-soft,#f8fafc); border:1px solid var(--c-border,#e2e8f0); color:var(--c-text,#222); padding:8px 14px; border-radius:18px; font-size:13px; line-height:1; cursor:pointer; font-weight:500; transition:all .18s; }
        .stage-stepper__item.passed { background:var(--stage-color,#6366f1); color:#fff; opacity:.55; }
        .stage-stepper__item.active { background:var(--stage-color,#6366f1); color:#fff; box-shadow:0 2px 6px rgba(0,0,0,.15); }
        .stage-stepper__item:not(.active):hover { border-color:var(--stage-color,#6366f1); color:var(--stage-color,#6366f1); }
        .stage-stepper__item:disabled { cursor:not-allowed; opacity:.5; }
        .stage-stepper__label { position:relative; z-index:1; }
        .stage-stepper--error { outline:2px solid var(--c-danger,#d93025); outline-offset:2px; border-radius:24px; padding:2px; }
      `}</style>
    </div>
  );
};

export default StageStepper;
