// The lesson list, shared by the home page and by the "next case" button at the end of a lesson.
/** Replaced with the date and commit when the site is published; unchanged on a local copy. */
export const VERSION = '__VERSION__';

/** Sections of the home page: consecutive lessons that belong together. */
export const PARTS = [
  { title: 'Вопросы и глаголы', from: 1, to: 4 },
  { title: 'Вчера, сегодня, завтра', from: 5, to: 7 },
  { title: 'Маленькие слова', from: 8, to: 14 },
  { title: 'Полезные слова', from: 15, to: 19 },
  { title: 'Разговор', from: 20, to: 22 },
  { title: 'Числа, время, погода', from: 23, to: 26 },
  { title: 'Секреты языка', from: 27, to: 29 },
];

export const LESSONS = [
  { n: 1, title: 'Дело о пропавшем халлуми', topic: 'Вопросительные слова', gr: 'Τι; Πού; Πότε;', who: 'yiayia', bg: '#8fd3f4' },
  { n: 2, title: 'Праздник халлуми', topic: 'Окончания глаголов', gr: 'παίζω, παίζεις…', who: 'turtle', bg: '#8fbf5a' },
  { n: 3, title: 'Чья это сумка?', topic: 'Быть и иметь', gr: 'είμαι, έχω', who: 'donkey', bg: '#f6e3a1' },
  { n: 4, title: 'Поход на Олимбос', topic: 'Глаголы на -άω', gr: 'μιλάω, μιλάς…', who: 'mouflon', bg: '#a9bfe6' },
  { n: 5, title: 'Завтра на море!', topic: 'Будущее время', gr: 'θα πάω, θα φάω', who: 'turtle', bg: '#5fc6e8' },
  { n: 6, title: 'Кто съел арбуз?', topic: 'Прошедшее время', gr: 'έφαγα, πήγα', who: 'mouflon', bg: '#f7a35c' },
  { n: 7, title: 'Машина времени', topic: 'Три времени', gr: 'χτες, τώρα, αύριο', who: 'donkey', bg: '#c9b6f0' },
  { n: 8, title: 'Поход на рынок', topic: 'Род предметов', gr: 'ο, η, το', who: 'watermelon', bg: '#f6e3a1' },
  { n: 9, title: 'Гости едут!', topic: 'Один и много', gr: 'οι φίλοι, τα παιδιά', who: 'yiayiaHappy', bg: '#f7a35c' },
  { n: 10, title: 'Прятки', topic: 'Где и куда', gr: 'στον, στην, στο', who: 'turtle', bg: '#8fbf5a' },
  { n: 11, title: 'Фотоохота', topic: 'Кого? Что?', gr: 'τον, την, το', who: 'cat', bg: '#5fc6e8' },
  { n: 12, title: 'Бюро находок', topic: 'Мой, твой, его', gr: 'μου, σου, του', who: 'bag', bg: '#f6e3a1' },
  { n: 13, title: 'Упрямый Муфлон', topic: 'Не и нет', gr: 'δεν, μην, όχι', who: 'mouflon', bg: '#a9bfe6' },
  { n: 14, title: 'Словесный портрет', topic: 'Какой? Какая?', gr: 'καλός, καλή, καλό', who: 'yiayia', bg: '#8fd3f4' },
  { n: 15, title: 'Счёт на рынке', topic: 'Числа до 12', gr: 'ένα, δύο, τρία…', who: 'donkey', bg: '#f6e3a1' },
  { n: 16, title: 'Неделя Кота', topic: 'Дни недели', gr: 'Δευτέρα, Τρίτη…', who: 'ball', bg: '#5fc6e8' },
  { n: 17, title: 'Кот-тренер', topic: 'Просьбы и команды', gr: 'έλα, πάρε, δώσε', who: 'turtle', bg: '#8fbf5a' },
  { n: 18, title: 'Семейный альбом', topic: 'Семья', gr: 'μαμά, μπαμπάς…', who: 'yiayiaHappy', bg: '#f7a35c' },
  { n: 19, title: 'Что нужно Коту?', topic: 'Еда, одежда, дом', gr: 'ψωμί, καπέλο…', who: 'cheese', bg: '#c9b6f0' },
  { n: 20, title: 'Анкета детектива', topic: 'Знакомство', gr: 'Πώς σε λένε;', who: 'cat', bg: '#8fd3f4' },
  { n: 21, title: 'Меню для праздника', topic: 'Мне нравится', gr: 'μου αρέσει', who: 'cheese', bg: '#f7a35c' },
  { n: 22, title: 'Планы на субботу', topic: 'Хочу, могу, надо', gr: 'θέλω να, μπορώ να', who: 'turtle', bg: '#5fc6e8' },
  { n: 23, title: 'Сколько стоит?', topic: 'Числа до 100', gr: 'είκοσι, τριάντα…', who: 'donkey', bg: '#f6e3a1' },
  { n: 24, title: 'Который час?', topic: 'Время', gr: 'Τι ώρα είναι;', who: 'machine', bg: '#c9b6f0' },
  { n: 25, title: 'Календарь Кота', topic: 'Месяцы и времена года', gr: 'χειμώνας, καλοκαίρι', who: 'ball', bg: '#8fbf5a' },
  { n: 26, title: 'Прогноз погоды', topic: 'Погода', gr: 'βρέχει, κάνει ζέστη', who: 'yiayia', bg: '#a9bfe6' },
  { n: 27, title: 'Посылка для Кота', topic: 'От, с, для, без', gr: 'από, με, για, χωρίς', who: 'bag', bg: '#f6e3a1' },
  { n: 28, title: 'Чьи это вещи?', topic: 'Чей? Чья?', gr: 'του Γάτου, της γιαγιάς', who: 'watermelon', bg: '#8fd3f4' },
  { n: 29, title: 'Соня Муфлон', topic: 'Глаголы на -μαι', gr: 'έρχομαι, κοιμάμαι', who: 'mouflon', bg: '#a9bfe6' },
];
