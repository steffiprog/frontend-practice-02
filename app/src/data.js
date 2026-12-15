export const STORAGE_KEY = 'tracker-items';

export const CATEGORIES = [
  'Художественная литература',
  'Научно-популярная',
  'Программирование',
  'Саморазвитие',
  'История',
];

export const PRIORITIES = {
  low: 'Низкий',
  medium: 'Средний',
  high: 'Высокий',
};

// Исходные записи: используются, если в localStorage ещё ничего не сохранено
export const initialItems = [
  { id: '1', title: 'Мастер и Маргарита', category: 'Художественная литература', priority: 'medium', done: true },
  { id: '2', title: 'Чистый код', category: 'Программирование', priority: 'high', done: false },
  { id: '3', title: 'Sapiens: Краткая история человечества', category: 'История', priority: 'medium', done: true },
  { id: '4', title: 'Атомные привычки', category: 'Саморазвитие', priority: 'low', done: false },
  { id: '5', title: 'Краткая история времени', category: 'Научно-популярная', priority: 'low', done: false },
  { id: '6', title: 'Изучаем JavaScript', category: 'Программирование', priority: 'high', done: true },
  { id: '7', title: 'Преступление и наказание', category: 'Художественная литература', priority: 'high', done: false },
  { id: '8', title: 'Думай медленно... решай быстро', category: 'Научно-популярная', priority: 'medium', done: false },
];
