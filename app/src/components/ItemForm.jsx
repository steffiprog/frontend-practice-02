import { useState } from 'react';
import { CATEGORIES, PRIORITIES } from '../data.js';

// Форма добавления (без initial) и редактирования (с initial)
export default function ItemForm({ initial, submitText = 'Добавить', onSubmit, onCancel }) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [category, setCategory] = useState(initial?.category ?? CATEGORIES[0]);
  const [priority, setPriority] = useState(initial?.priority ?? 'medium');
  const [done, setDone] = useState(initial?.done ?? false);
  const [error, setError] = useState('');

  function handleSubmit(event) {
    event.preventDefault();

    if (title.trim() === '') {
      setError('Название не может быть пустым.');
      return;
    }

    onSubmit({ title: title.trim(), category, priority, done });

    // После добавления очищаем форму
    if (!initial) {
      setTitle('');
      setPriority('medium');
      setDone(false);
    }
  }

  function handleKeyDown(event) {
    if (event.key === 'Escape' && onCancel) onCancel();
  }

  return (
    <form className="box form" onSubmit={handleSubmit} onKeyDown={handleKeyDown} noValidate>
      <div className="form-row">
        <label>
          Название
          <input
            type="text"
            value={title}
            autoFocus={Boolean(initial)}
            onChange={(e) => {
              setTitle(e.target.value);
              setError('');
            }}
          />
        </label>

        <label>
          Категория
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </label>

        <label>
          Приоритет
          <select value={priority} onChange={(e) => setPriority(e.target.value)}>
            {Object.entries(PRIORITIES).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </label>
      </div>

      <label className="check">
        <input type="checkbox" checked={done} onChange={(e) => setDone(e.target.checked)} />
        Прочитано
      </label>

      {error && <p className="error" role="alert">{error}</p>}

      <div className="actions">
        <button type="submit" className="btn btn-primary">{submitText}</button>
        {onCancel && (
          <button type="button" className="btn" onClick={onCancel}>Отмена</button>
        )}
      </div>
    </form>
  );
}
