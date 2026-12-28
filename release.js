// Fills in the version details from release.json, which deploy.js writes on every release, and lists the versions
// that can be downloaded. The download buttons always point at the latest release, so they still work if this file
// can't be read.
//
// The home page offers the three products, each in its own card (<li class="product" data-product="...">), and lists
// every installer of each version. A product's own page (<body data-product="restaurant"> or "medical") shows only
// its installer, and leaves out releases without it.
(async () => {
  let release;
  try {
    const response = await fetch('release.json', { cache: 'no-store' });
    if (!response.ok) return;
    release = await response.json();
  } catch {
    return;
  }

  // Counter Billing's installer is at the top level of a release, as before the other products; theirs are under
  // their key, or null in a release from before them.
  const PRODUCTS = [
    { key: 'retail', name: 'Counter Billing' },
    { key: 'medical', name: 'Medical Billing' },
    { key: 'restaurant', name: 'Restaurant Billing' },
  ];
  const installerOf = (r, key) => (key === 'retail' ? r : r[key] ? { ...r, ...r[key] } : null);

  const cards = [...document.querySelectorAll('.product[data-product]')];
  const pageProduct = document.body.dataset.product;
  const retailCard = cards.find(card => card.dataset.product === 'retail');
  const latestExe = (retailCard ?? document.querySelector('.hero')).querySelector('.download').href;
  // A release.json from before the list of versions holds only the latest one.
  const all = Array.isArray(release.releases) && release.releases.length
    ? release.releases
    : [{ ...release, url: latestExe }];

  const date = (r) => {
    const published = new Date(r.published);
    return Number.isNaN(published.getTime())
      ? null
      : published.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
  };
  const size = (r) => (r.size ? `${Math.round(r.size / (1024 * 1024))} MB` : null);
  const details = (r) => [date(r), size(r)].filter(Boolean);

  const element = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  };

  const checksum = (label, sha256) => {
    const line = element('p', 'version-checksum', `${label}SHA-256: `);
    line.append(element('code', null, sha256));
    return line;
  };

  // One entry under Versions: its heading, download button(s), details, notes and checksum(s).
  const versionItem = (r, index, downloads, info, checksums) => {
    const item = element('li', 'version');
    const head = element('div', 'version-head');
    const title = element('h3', null, `Version ${r.version}`);
    if (index === 0) title.append(' ', element('span', 'version-tag', 'Latest'));
    head.append(title);
    item.append(head);
    if (downloads.length === 1) {
      head.append(downloads[0]);
    } else {
      const row = element('div', 'version-downloads');
      row.append(...downloads);
      item.append(row);
    }
    if (info.length) item.append(element('p', 'version-details', info.join(' · ')));
    if (r.notes) item.append(element('p', 'version-notes', r.notes));
    item.append(...checksums);
    return item;
  };

  const downloadLink = (text, url, label) => {
    const link = element('a', 'version-download', text);
    link.href = url;
    if (label) link.setAttribute('aria-label', label);
    return link;
  };

  const list = document.getElementById('version-list');

  if (pageProduct === 'restaurant' || pageProduct === 'medical') {
    const releases = all.map(r => installerOf(r, pageProduct)).filter(Boolean);
    if (!releases.length) return;
    const latestDetails = document.getElementById('release-details');
    latestDetails.textContent = [`Version ${releases[0].version}`, ...details(releases[0])].join(' · ');
    latestDetails.removeAttribute('hidden');
    releases.forEach((r, index) => {
      list.append(versionItem(r, index, [downloadLink(`Download ${r.version}`, r.url || latestExe)], details(r),
        r.sha256 ? [checksum('', r.sha256)] : []));
    });
  } else {
    // Each card shows the latest version that has its installer.
    for (const card of cards) {
      const installer = all.map(r => installerOf(r, card.dataset.product)).find(Boolean);
      if (!installer) continue;
      const text = card.querySelector('.details');
      text.textContent = [`Version ${installer.version}`, ...details(installer)].join(' · ');
      text.removeAttribute('hidden');
    }
    all.forEach((r, index) => {
      const installers = PRODUCTS.map(p => ({ ...p, installer: installerOf(r, p.key) })).filter(p => p.installer);
      const downloads = installers.map(({ key, name, installer }) =>
        downloadLink(name, installer.url || (key === 'retail' ? latestExe : ''), `Download ${name} ${r.version}`));
      const checksums = installers.filter(p => p.installer.sha256)
        .map(({ name, installer }) => checksum([name, size(installer)].filter(Boolean).join(' · ') + ' · ', installer.sha256));
      list.append(versionItem(r, index, downloads, [date(r)].filter(Boolean), checksums));
    });
  }
  document.getElementById('versions').removeAttribute('hidden');
})();
