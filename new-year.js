(() => {
  const start = Date.parse('2026-12-31T00:00:00+05:30');
  const end = Date.parse('2027-01-04T00:00:00+05:30');
  const greeting = document.createElement('div');
  greeting.className = 'new-year-greeting';
  greeting.textContent = 'Happy New Year 2027';

  function update() {
    const now = Date.now();
    if (now >= end) {
      greeting.remove();
      document.body.classList.remove('new-year');
      return;
    }
    if (now >= start) {
      document.body.classList.add('new-year');
      (document.querySelector('.intro') || document.body).prepend(greeting);
    }
    // Keep open tabs in sync without scheduling timers months in advance.
    const delay = (now < start ? start : end) - now;
    if (delay <= 2147483647) setTimeout(update, delay);
  }
  update();
})();
