const compare = document.getElementById('compare');
compare.hidden = false;
compare.addEventListener('click', event => {
  event.preventDefault();
  document.getElementById('plans').showModal();
});

for (const card of document.querySelectorAll('.product')) {
  const name = card.querySelector('h2').textContent;
  const features = card.querySelector('.benefits');
  const options = document.getElementById('options').content.firstElementChild.cloneNode(true);
  options.setAttribute('aria-label', name + ' plan');
  features.before(options);
  features.setAttribute('aria-live', 'polite');
  const download = card.querySelector('.download');
  const inquiry = document.createElement('a');
  inquiry.className = 'download';
  inquiry.hidden = true;
  download.after(inquiry);

  const descriptions = {
    Free: [...features.children].map(item => item.textContent),
    Basic: ['Ask about availability', 'Request a feature list', 'Get pricing details'],
    Pro: ['Free features and multi-PC billing', 'More accounts and bill designs', 'Remove branding from bills'],
  };

  for (const button of options.children) {
    button.addEventListener('click', () => {
      const plan = button.textContent;
      for (const choice of options.children) choice.setAttribute('aria-pressed', choice === button);
      [...features.children].forEach((item, i) => item.textContent = descriptions[plan][i]);
      features.classList.toggle('questions', plan === 'Basic');
      download.hidden = plan !== 'Free';
      inquiry.hidden = plan === 'Free';
      inquiry.textContent = 'Ask about ' + plan + ' ↗';
      inquiry.setAttribute('aria-label', 'Ask about ' + name + ' ' + plan + ' on WhatsApp');
      inquiry.href = 'https://wa.me/917008825084?text=' + encodeURIComponent(
        'Hello, could you share availability, features and pricing for ' + name + ' ' + plan + '?');
    });
  }
}
