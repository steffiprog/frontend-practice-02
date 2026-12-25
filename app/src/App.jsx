import { useEffect, useMemo, useState } from 'react';
import ItemForm from './components/ItemForm.jsx';
import FilterBar from './components/FilterBar.jsx';
import ItemCard from './components/ItemCard.jsx';
import { CATEGORIES, STORAGE_KEY, initialItems } from './data.js';
import { booksApi } from './api.js';

const DEFAULT_FILTERS = { search: '', category: 'all', status: 'all', sortBy: 'title' };
const PRIORITY_RANK = { high: 0, medium: 1, low: 2 };

async function loadBooksAndMigrate() {
  const serverBooks = await booksApi.getAll();
  if (serverBooks.length > 0) return serverBooks;

  // One-time migration: preserve existing browser data when the new database is empty.
  let oldItems = null;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved !== null) oldItems = JSON.parse(saved);
  } catch (error) {
    console.warn('Не удалось прочитать старые данные localStorage:', error);
  }

  const sourceItems = Array.isArray(oldItems) ? oldItems : initialItems;
  if (sourceItems.length === 0) return [];

  const migrated = [];
  for (const item of sourceItems) {
    const created = await booksApi.create({
      title: item.title,
      category: item.category,
      priority: item.priority,
      done: Boolean(item.done),
    });
    migrated.push(created);
  }
  return migrated;
}

export default function App() {
  const [items, setItems] = useState([]);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [tab, setTab] = useState('list');
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function refreshBooks() {
    const books = await booksApi.getAll();
    setItems(books);
  }

  useEffect(() => {
    let active = true;
    loadBooksAndMigrate()
      .then((books) => { if (active) { setItems(books); setError(''); } })
      .catch((err) => { if (active) setError(err.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const visible = useMemo(() => {
    const query = filters.search.trim().toLowerCase();
    return items
      .filter((item) => item.title.toLowerCase().includes(query))
      .filter((item) => filters.category === 'all' || item.category === filters.category)
      .filter((item) => filters.status === 'all' || (filters.status === 'done' ? item.done : !item.done))
      .sort((a, b) => {
        if (filters.sortBy === 'priority') {
          const diff = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
          if (diff !== 0) return diff;
        }
        return a.title.localeCompare(b.title, 'ru');
      });
  }, [items, filters]);

  const total = items.length;
  const doneCount = items.filter((item) => item.done).length;
  const percent = total ? Math.round((doneCount / total) * 100) : 0;

  async function addItem(data) {
    setSaving(true); setError('');
    try {
      const created = await booksApi.create(data);
      setItems((prev) => [...prev, created]);
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }

  async function saveItem(id, data) {
    setSaving(true); setError('');
    try {
      const updated = await booksApi.update(id, data);
      setItems((prev) => prev.map((item) => item.id === id ? updated : item));
      setEditingId(null);
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }

  async function toggleItem(id) {
    const item = items.find((entry) => entry.id === id);
    if (!item) return;
    setError('');
    try {
      const updated = await booksApi.update(id, { done: !item.done });
      setItems((prev) => prev.map((entry) => entry.id === id ? updated : entry));
    } catch (err) { setError(err.message); }
  }

  async function deleteItem(id) {
    setError('');
    try {
      await booksApi.remove(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
      if (editingId === id) setEditingId(null);
    } catch (err) { setError(err.message); }
  }

  function changeFilters(patch) {
    setFilters((prev) => ({ ...prev, ...patch }));
  }

  return (
    <main className="app">
      <h1>Трекер книг</h1>
      {loading && <p className="muted" role="status">Загрузка книг...</p>}
      {error && <div className="error" role="alert">
        {error}{' '}
        <button type="button" className="btn" onClick={() => {
          setLoading(true); setError('');
          refreshBooks().catch((err) => setError(err.message)).finally(() => setLoading(false));
        }}>Повторить</button>
      </div>}
      <div className="tabs" role="tablist">
        <button role="tab" aria-selected={tab === 'list'} className={`tab ${tab === 'list' ? 'active' : ''}`} onClick={() => setTab('list')}>Список</button>
        <button role="tab" aria-selected={tab === 'stats'} className={`tab ${tab === 'stats' ? 'active' : ''}`} onClick={() => setTab('stats')}>Статистика</button>
      </div>
      {tab === 'list' ? (
        <>
          <ItemForm onSubmit={addItem} />
          {saving && <p className="muted" role="status">Сохранение...</p>}
          <FilterBar filters={filters} onChange={changeFilters} onReset={() => setFilters(DEFAULT_FILTERS)} />
          <p className="muted">Найдено: {visible.length} из {total}</p>
          <div className="list">
            {!loading && visible.length === 0 && <p className="empty">{total === 0 ? 'Записей пока нет. Добавьте первую книгу.' : 'Ничего не найдено. Измените фильтры или нажмите «Сбросить фильтры».'}</p>}
            {visible.map((item) => item.id === editingId ? (
              <ItemForm key={item.id} initial={item} submitText="Сохранить" onSubmit={(data) => saveItem(item.id, data)} onCancel={() => setEditingId(null)} />
            ) : (
              <ItemCard key={item.id} item={item} onToggle={toggleItem} onEdit={setEditingId} onDelete={deleteItem} />
            ))}
          </div>
        </>
      ) : (
        <section className="box">
          {total === 0 ? <p className="empty">Статистика появится, когда добавите хотя бы одну книгу.</p> : <>
            <p>Всего: <b>{total}</b></p>
            <p>Выполнено: <b>{doneCount}</b></p>
            <p>Процент выполнения: <b>{percent}%</b></p>
            <h2>По категориям</h2>
            <ul>{CATEGORIES.map((category) => <li key={category}>{category}: <b>{items.filter((item) => item.category === category).length}</b></li>)}</ul>
          </>}
        </section>
      )}
    </main>
  );
}
