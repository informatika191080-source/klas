'use strict';
(() => {
  const get = id => document.getElementById('python-' + id);
  const seed = get('value');
  if(!seed)return;
  const inlineHint=get('inline-hint');
  const list = get('list');
  const length = get('length');
  const output = get('output');
  const explanation = get('explanation');
  const next = get('next');
  const run = get('run');
  const lines = [...get('code').children];
  const dialog = document.getElementById('bip-dialog');
  const initialText = explanation.textContent;
  const format = values => '[' + values.join(', ') + ']';
  const hints = [
    'Значення в квадратних дужках утворюють список. Порахуй, скільки чисел між дужками.',
    'append додає одне значення в кінець. Спробуй уявити, де саме з’явиться нове число.',
    'У Python відлік індексів починається з 0. Знайди перший елемент. Чи додасться новий елемент, якщо замінити старий?',
    'len рахує елементи, а не додає їхні значення. На екран це число виведе print.',
    'Зміни число для append: 7 і 12 дадуть різні списки. Чи буде в них однакова кількість елементів?'
  ];
  let step, values, printed, message;
  // Models only the four displayed instructions. It never executes input text.
  const operations = [
    () => {
      values = [3, 5];
      return 'Створено список numbers із двома числами: ' + format(values) + '.';
    },
    () => {
      const n = Number(seed.value);
      values.push(n);
      return 'append(' + n + ') додав число ' + n + ' у кінець. Список: ' + format(values) + '. Довжина стала ' + values.length + '.';
    },
    () => {
      const old = values[0];
      values[0] = 4;
      return 'numbers[0] = 4 замінило перший елемент (' + old + ') на 4. Список: ' + format(values) + '. Довжина не змінилася.';
    },
    () => {
      printed = values.length;
      return 'len(numbers) порахувало елементи. print вивело ' + printed + '. Сам список не змінився.';
    }
  ];
  function render(all = false) {
    const done = step === operations.length;
    lines[1].firstElementChild.textContent = 'numbers.append(' + seed.value + ')';
    lines.forEach((line, i) => {
      const last = i === step - 1;
      line.dataset.lineState = last ? 'last' : i < step ? 'done' : i === step ? 'next' : 'waiting';
      if (last) line.setAttribute('aria-current', 'step');
      else line.removeAttribute('aria-current');
      line.lastElementChild.textContent = last ? 'Виконано' : i === step ? 'Наступний' : '';
    });
    list.textContent = values === null ? 'Ще не створено' : format(values);
    length.textContent = values === null ? 'Ще невідома' : String(values.length);
    output.textContent = printed === null ? 'Ще нічого' : String(printed);
    get('counter').textContent = 'Виконано ' + step + ' із ' + operations.length + ' рядків';
    if(inlineHint&&!inlineHint.hidden)inlineHint.textContent=hints[step];
    explanation.textContent = all ? 'Готово. Список: ' + format(values) + '. Його довжина й виведене число: ' + printed + '.' : message;
    next.setAttribute('aria-disabled', String(done));
    run.setAttribute('aria-disabled', String(done));
  }
  function reset() {
    step = 0;
    values = null;
    printed = null;
    message = initialText;
    render();
  }
  next.addEventListener('click', () => {
    if (step === operations.length) return;
    message = operations[step++]();
    render();
  });
  run.addEventListener('click', () => {
    if (step === operations.length) return;
    while (step < operations.length) message = operations[step++]();
    render(true);
  });
  get('reset').addEventListener('click', reset);
  seed.addEventListener('change', reset);
  if(inlineHint){
    const button=get('help');
    button.addEventListener('click',()=>{
      inlineHint.hidden=!inlineHint.hidden;
      inlineHint.textContent=hints[step];
      button.setAttribute('aria-expanded', String(!inlineHint.hidden));
    });
    reset();
    return;
  }
  const help = [get('help'), ...document.querySelectorAll('[data-header-help]')];
  help.forEach(button => button.addEventListener('click', () => {
    get('hint').textContent = hints[step];
    dialog.showModal();
    help.forEach(link => link.setAttribute('aria-expanded', 'true'));
  }));
  dialog.addEventListener('keydown', event => {
    if (event.key === 'Escape') event.stopPropagation();
  });
  dialog.addEventListener('close', () => help.forEach(link => link.setAttribute('aria-expanded', 'false')));
  reset();
})();
