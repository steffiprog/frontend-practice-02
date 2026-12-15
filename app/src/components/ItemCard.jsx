import { useState } from 'react';
import { PRIORITIES } from '../data.js';

export default function ItemCard({ item, onToggle, onEdit, onDelete }) {
  // Нужно ли показать подтверждение удаления
  const [confirming, setConfirming] = useState(false);

  return (
    <article className={`card ${item.done ? 'done' : ''}`}>
      <label className="check">
        <input type="checkbox" checked={item.done} onChange={() => onToggle(item.id)} />
        <span className="card-title">{item.title}</span>
      </label>

      <div className="meta">
        <span>{item.category}</span>
        <span className={`badge ${item.priority}`}>{PRIORITIES[item.priority]}</span>
        <span>{item.done ? 'Прочитано' : 'Не прочитано'}</span>
      </div>

      <div className="actions">
        {confirming ? (
          <>
            <span>Удалить запись?</span>
            <button type="button" className="btn btn-danger" onClick={() => onDelete(item.id)}>
              Да, удалить
            </button>
            <button type="button" className="btn" onClick={() => setConfirming(false)}>
              Нет
            </button>
          </>
        ) : (
          <>
            <button type="button" className="btn" onClick={() => onEdit(item.id)}>
              Изменить
            </button>
            <button type="button" className="btn btn-danger" onClick={() => setConfirming(true)}>
              Удалить
            </button>
          </>
        )}
      </div>
    </article>
  );
}
