import React from 'react';
import '../crmForms.css';

interface LostReason {
  id: number;
  name: string;
}

interface MarkLostModalProps {
  visible: boolean;
  onCancel: () => void;
  onSubmit: (lostReasonId: number, lostFeedback: string) => void;
  reasons: LostReason[];
  loading: boolean;
}

const MarkLostModal: React.FC<MarkLostModalProps> = ({ visible, onCancel, onSubmit, reasons, loading }) => {
  const [lostReasonId, setLostReasonId] = React.useState<number | ''>('');
  const [lostFeedback, setLostFeedback] = React.useState('');
  const [touched, setTouched] = React.useState(false);
  const reasonGridRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(()=>{
    if(!visible){ setLostReasonId(''); setLostFeedback(''); setTouched(false); }
    else {
      // focus first interactive element for accessibility
      setTimeout(()=>{ reasonGridRef.current?.querySelector('button')?.focus(); }, 50);
    }
  },[visible]);

  if(!visible) return null;
  const invalid = touched && !lostReasonId;

  return (
    <div className="app-modal-overlay" role="dialog" aria-modal="true">
      <div className="app-modal medium" style={{minWidth:480, maxWidth:560}}>
        <header className="app-modal__header" style={{padding:'18px 22px', borderBottom:'1px solid var(--c-border,#e2e8f0)'}}>
          <div style={{display:'flex', flexDirection:'column', gap:4}}>
            <h3 className="panel__title" style={{fontSize:20, margin:0, fontWeight:600}}>Mark Opportunity as Lost</h3>
            <p style={{margin:0, fontSize:12, color:'var(--c-sub)'}}>Select a reason and optionally add a closing note for reporting.</p>
          </div>
        </header>
        <div style={{padding:'18px 22px 8px', display:'flex', flexDirection:'column', gap:20}}>
          <div>
            <label style={{display:'block', fontSize:13, fontWeight:600, marginBottom:8}}>Lost Reason <span className="req">*</span></label>
            <div
              ref={reasonGridRef}
              className="lost-reason-grid"
              role="radiogroup"
              aria-label="Lost reason"
              style={{display:'grid', gap:10, gridTemplateColumns:'repeat(auto-fill,minmax(140px,1fr))'}}
            >
              {reasons.map(r => {
                const selected = lostReasonId === r.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={()=>{ setTouched(true); setLostReasonId(r.id); }}
                    className={'lost-reason-tile' + (selected ? ' selected':'')}
                    style={{
                      background:selected? 'var(--c-accent,#6366f1)':'var(--c-bg-soft,#f8fafc)',
                      color:selected? '#fff':'var(--c-text,#1f2937)',
                      border:'1px solid ' + (selected? 'var(--c-accent,#6366f1)':'var(--c-border,#e2e8f0)'),
                      borderRadius:10,
                      padding:'10px 12px',
                      fontSize:12,
                      fontWeight:500,
                      textAlign:'left',
                      cursor:'pointer',
                      boxShadow:selected? '0 2px 6px rgba(0,0,0,.18)':'0 1px 2px rgba(0,0,0,.06)',
                      transition:'background .18s, box-shadow .18s, color .18s'
                    }}
                  >{r.name}</button>
                );
              })}
              {reasons.length===0 && <div style={{fontSize:12, color:'var(--c-sub)'}}>No reasons configured.</div>}
            </div>
            {invalid && <div className="field-hint" style={{color:'var(--danger)', marginTop:6, fontSize:11}}>Please select a reason</div>}
          </div>
          <div>
            <label style={{display:'block', fontSize:13, fontWeight:600, marginBottom:6}}>Closing Note <span style={{fontWeight:400, color:'var(--c-sub)'}}>(optional)</span></label>
            <textarea
              value={lostFeedback}
              onChange={e=> setLostFeedback(e.target.value)}
              placeholder="e.g. Budget constraints, chose competitor, postponed project..."
              rows={4}
              style={{width:'100%', resize:'vertical', fontFamily:'inherit', fontSize:13, padding:'10px 12px', border:'1px solid var(--c-border,#e2e8f0)', borderRadius:10, background:'#fff'}}
            />
            <div style={{display:'flex', justifyContent:'space-between', marginTop:4}}>
              <span style={{fontSize:11, color:'var(--c-sub)'}}>{lostFeedback.length}/500</span>
              {lostFeedback.length>500 && <span style={{fontSize:11, color:'var(--danger)'}}>Too long</span>}
            </div>
          </div>
        </div>
        <div className="panel-footer" style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:16,padding:'14px 22px', borderTop:'1px solid var(--c-border,#e2e8f0)'}}>
          <div style={{fontSize:11, color:'var(--c-sub)'}}>This action will set the opportunity status to Lost.</div>
          <div style={{display:'flex', gap:8}}>
            <button className="btn ghost" type="button" onClick={onCancel} disabled={loading}>Cancel</button>
            <button
              className="btn primary" type="button"
              disabled={loading || !lostReasonId}
              onClick={()=> onSubmit(lostReasonId as number, lostFeedback.slice(0,500))}
            >{loading? 'Saving...':'Mark as Lost'}</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MarkLostModal;
