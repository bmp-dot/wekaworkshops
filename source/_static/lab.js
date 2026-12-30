// Click (or press Enter on) a screenshot to view it full size in place.
document.addEventListener('DOMContentLoaded', function () {
  const images = document.querySelectorAll('article img');
  if (!images.length) return;

  const dialog = document.createElement('dialog');
  dialog.className = 'zoom-dialog';
  const full = document.createElement('img');
  dialog.appendChild(full);
  dialog.addEventListener('click', () => dialog.close());
  document.body.appendChild(dialog);

  images.forEach(function (img) {
    const open = function (event) {
      event.preventDefault();
      full.src = img.currentSrc || img.src;
      full.alt = img.alt;
      dialog.showModal();
    };
    img.classList.add('can-zoom');
    img.tabIndex = 0;
    img.setAttribute('role', 'button');
    img.addEventListener('click', open);
    img.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' || event.key === ' ') open(event);
    });
  });
});

// Click a step number to check it off. Progress is kept in this browser only.
document.addEventListener('DOMContentLoaded', function () {
  const key = 'lab-steps:' + location.pathname;
  let done = [];
  try { done = JSON.parse(localStorage.getItem(key)) || []; } catch (e) { /* storage blocked */ }

  let index = 0;
  document.querySelectorAll('article section:not(.landing) > ol').forEach(function (list) {
    list.classList.add('checkable');
    Array.from(list.children).forEach(function (step, position) {
      const id = index++;
      const number = position + 1;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'step-check';
      const render = function () {
        const isDone = done.includes(id);
        step.classList.toggle('done', isDone);
        button.textContent = isDone ? '\u2713' : number;
        button.setAttribute('aria-pressed', isDone);
        button.setAttribute('aria-label', 'Step ' + number + ' done');
      };
      button.title = 'Mark step done';
      button.addEventListener('click', function () {
        done = done.includes(id) ? done.filter((d) => d !== id) : done.concat(id);
        try { localStorage.setItem(key, JSON.stringify(done)); } catch (e) { /* storage blocked */ }
        render();
      });
      step.prepend(button);
      render();
    });
  });
});
