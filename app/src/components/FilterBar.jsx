import { CATEGORIES } from '../data.js';

export default function FilterBar({ filters, onChange, onReset }) {
  return (
    <section className="box filters" aria-label="Поиск и фильтры">
      <label>
        Поиск по названию
        <input
          type="search"
          value={filters.search}
          onChange={(e) => onChange({ search: e.target.value })}
        />
      </label>

      <label>
        Категория
        <select value={filters.category} onChange={(e) => onChange({ category: e.target.value })}>
          <option value="all">Все категории</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </label>

      <label>
        Статус
        <select value={filters.status} onChange={(e) => onChange({ status: e.target.value })}>
          <option value="all">Все</option>
          <option value="done">Прочитано</option>
          <option value="todo">Не прочитано</option>
        </select>
      </label>

      <label>
        Сортировка
        <select value={filters.sortBy} onChange={(e) => onChange({ sortBy: e.target.value })}>
          <option value="title">По названию</option>
          <option value="priority">По приоритету</option>
        </select>
      </label>

      <button type="button" className="btn" onClick={onReset}>
        Сбросить фильтры
      </button>
    </section>
  );
}
