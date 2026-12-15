import { useEffect, useState } from 'react';
import ItemForm from './components/ItemForm.jsx';
import FilterBar from './components/FilterBar.jsx';
import ItemCard from './components/ItemCard.jsx';
import { CATEGORIES, STORAGE_KEY, initialItems } from './data.js';

const DEFAULT_FILTERS = { search: '', category: 'all', status: 'all', sortBy: 'title' };
const PRIORITY_RANK = { high: 0, medium: 1, low: 2 };

// Читаем записи из localStorage. Если там пусто или данные повреждены, берём исходные
function loadItems() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved !== null) return JSON.parse(saved);
  } catch (error) {
    console.warn('Не удалось прочитать localStorage:', error);
  }
  return initialItems;
}

export default function App() {
  const [items, setItems] = useState(loadItems);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [tab, setTab] = useState('list');
  const [editingId, setEditingId] = useState(null);

  // Каждое изменение записей сохраняем в localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  // Список после поиска, фильтров и сортировки вычисляем из данных
  const query = filters.search.trim().toLowerCase();
  const visible = items
    .filter((item) => item.title.toLowerCase().includes(query))
    .filter((item) => filters.category === 'all' || item.category === filters.category)
    .filter((item) => {
      if (filters.status === 'all') return true;
      return filters.status === 'done' ? item.done : !item.done;
    })
    .sort((a, b) => {
      if (filters.sortBy === 'priority') {
        const diff = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
        if (diff !== 0) return diff;
      }
      return a.title.localeCompare(b.title, 'ru');
    });

  // Статистика тоже вычисляется из данных
  const total = items.length;
  const doneCount = items.filter((item) => item.done).length;
  const percent = total ? Math.round((doneCount / total) * 100) : 0;

  function addItem(data) {
    setItems((prev) => [...prev, { id: crypto.randomUUID(), ...data }]);
  }

  function saveItem(id, data) {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...data } : item)));
    setEditingId(null);
  }

  function toggleItem(id) {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, done: !item.done } : item))
    );
  }

  function deleteItem(id) {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }

  function changeFilters(patch) {
    setFilters((prev) => ({ ...prev, ...patch }));
  }

  return (
    <main className="app">
      <h1>Трекер книг</h1>

      <div className="tabs" role="tablist">
        <button
          role="tab"
          aria-selected={tab === 'list'}
          className={`tab ${tab === 'list' ? 'active' : ''}`}
          onClick={() => setTab('list')}
        >
          Список
        </button>
        <button
          role="tab"
          aria-selected={tab === 'stats'}
          className={`tab ${tab === 'stats' ? 'active' : ''}`}
          onClick={() => setTab('stats')}
        >
          Статистика
        </button>
      </div>

      {tab === 'list' ? (
        <>
          <ItemForm onSubmit={addItem} />

          <FilterBar
            filters={filters}
            onChange={changeFilters}
            onReset={() => setFilters(DEFAULT_FILTERS)}
          />

          <p className="muted">Найдено: {visible.length} из {total}</p>

          <div className="list">
            {visible.length === 0 && (
              <p className="empty">
                {total === 0
                  ? 'Записей пока нет. Добавьте первую книгу.'
                  : 'Ничего не найдено. Измените фильтры или нажмите «Сбросить фильтры».'}
              </p>
            )}

            {visible.map((item) =>
              item.id === editingId ? (
                <ItemForm
                  key={item.id}
                  initial={item}
                  submitText="Сохранить"
                  onSubmit={(data) => saveItem(item.id, data)}
                  onCancel={() => setEditingId(null)}
                />
              ) : (
                <ItemCard
                  key={item.id}
                  item={item}
                  onToggle={toggleItem}
                  onEdit={setEditingId}
                  onDelete={deleteItem}
                />
              )
            )}
          </div>
        </>
      ) : (
        <section className="box">
          {total === 0 ? (
            <p className="empty">Статистика появится, когда добавите хотя бы одну книгу.</p>
          ) : (
            <>
              <p>Всего: <b>{total}</b></p>
              <p>Выполнено: <b>{doneCount}</b></p>
              <p>Процент выполнения: <b>{percent}%</b></p>
              <h2>По категориям</h2>
              <ul>
                {CATEGORIES.map((category) => (
                  <li key={category}>
                    {category}: <b>{items.filter((item) => item.category === category).length}</b>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      )}
    </main>
  );
}
