import { useState } from 'react';
import { STATUSES } from './api.js';

const EMPTY = { company: '', role: '', status: 'Applied', deadline: '', notes: '' };

export default function Form({ initial, onSave, onCancel }) {
  const [values, setValues] = useState(
    initial ? { ...initial, deadline: initial.deadline?.slice(0, 10) ?? '' } : EMPTY
  );
  const [saving, setSaving] = useState(false);
  const bind = (name) => ({
    value: values[name],
    onChange: (e) => setValues({ ...values, [name]: e.target.value }),
  });

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    const ok = await onSave({ ...values, deadline: values.deadline || null });
    setSaving(false);
    if (ok && !initial) setValues(EMPTY);
  }

  return (
    <form onSubmit={submit} className="card">
      <h2>{initial ? 'Edit application' : 'Add application'}</h2>
      <label>Company<input required maxLength={100} {...bind('company')} /></label>
      <label>Role<input required maxLength={100} {...bind('role')} /></label>
      <label>Status
        <select {...bind('status')}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
      </label>
      <label>Deadline<input type="date" {...bind('deadline')} /></label>
      <label>Notes<textarea maxLength={500} rows={3} {...bind('notes')} /></label>
      <button disabled={saving}>{saving ? 'Saving…' : 'Save application'}</button>
      {initial && <button type="button" onClick={onCancel}>Cancel</button>}
    </form>
  );
}
