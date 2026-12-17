(() => {
  const panel = document.getElementById('qr');
  const target = document.getElementById('qr-target');
  const image = document.getElementById('qr-image');
  const download = document.getElementById('qr-download');
  const link = document.getElementById('qr-url');
  const highlights = document.getElementById('qr-highlights');
  const homepage = document.querySelector('link[rel="canonical"]').href;
  const owner = document.querySelector('h1').textContent;
  const selected = new Map();

  // highlights.js has already put any highlighted projects in URL order.
  for (const project of document.querySelectorAll('.projects > li[id]')) {
    const heading = project.querySelector('h2').cloneNode(true);
    heading.querySelector('[aria-hidden]')?.remove();
    const name = heading.textContent.trim();
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.value = project.id;
    checkbox.checked = project.classList.contains('is-highlighted');
    if (checkbox.checked) selected.set(project.id, name);
    checkbox.addEventListener('change', () => {
      if (checkbox.checked) selected.set(project.id, name);
      else selected.delete(project.id);
    });
    const label = document.createElement('label');
    label.append(checkbox, name);
    highlights.append(label);

    for (const link of project.querySelectorAll('a.project, h2 a, .project-actions a')) {
      const option = new Option();
      option.dataset.title = name;
      function updateOption() {
        const url = new URL(link.getAttribute('href'), homepage);
        const type = link.type === 'application/pdf' ? 'PDF' : url.hostname === 'github.com' ? 'GitHub' : link.title;
        option.text = type ? `${name} (${type})` : name;
        option.value = url.href;
        option.dataset.type = type;
        if (option.selected && panel.open) render();
      }
      updateOption();
      link.addEventListener('trackchange', updateOption);
      target.querySelector('optgroup').append(option);
    }
  }

  function destination() {
    highlights.hidden = Boolean(target.value);
    if (target.value) {
      const { title, type } = target.selectedOptions[0].dataset;
      return { title, subtitle: type ? `${owner} · ${type}` : owner, url: target.value };
    }
    const query = selected.size ? '?h=' + [...selected.keys()].join(',') : '';
    return {
      title: owner,
      subtitle: [...selected.values()].join(' · ') || 'Homepage',
      url: homepage + query
    };
  }

  function captionedPng(qr) {
    const card = document.createElement('canvas');
    const ctx = card.getContext('2d');
    // Lay out a full-width preview card, independent of the phone's screen size.
    const width = 360;
    const textWidth = width - 36;
    const qrSize = 216;
    const scale = qr.width / qrSize;
    let y = 24;

    function caption(element) {
      const style = getComputedStyle(element);
      const font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      const lineHeight = parseFloat(style.lineHeight);
      ctx.font = font;
      const lines = [];
      let line = '';
      for (const part of element.textContent.split(/(?=[ /?&,])/)) {
        if (line && ctx.measureText(line + part).width > textWidth) {
          lines.push(line);
          line = '';
        }
        line += line ? part : part.trimStart();
      }
      lines.push(line);

      const top = y;
      y += lines.length * lineHeight + 6;
      return () => {
        ctx.font = font;
        ctx.fillStyle = style.color;
        lines.forEach((text, i) => {
          ctx.fillText(text, width / 2, top + (i + 0.5) * lineHeight, textWidth);
        });
      };
    }

    const drawTitle = caption(document.getElementById('qr-title'));
    const drawSubtitle = caption(document.getElementById('qr-subtitle'));
    const qrTop = y;
    y += qrSize + 6;
    const drawUrl = caption(link);

    card.width = Math.round(width * scale);
    card.height = Math.ceil((y - 6 + 24) * scale);
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, card.width, card.height);
    // Copy the original pixels, including the white border, before scaling the text.
    ctx.drawImage(qr, (card.width - qr.width) / 2, Math.round(qrTop * scale));
    ctx.scale(scale, scale);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    drawTitle();
    drawSubtitle();
    drawUrl();
    return card.toDataURL();
  }

  function render() {
    const { title, subtitle, url } = destination();
    document.getElementById('qr-title').textContent = title;
    document.getElementById('qr-subtitle').textContent = subtitle;
    // Give long URLs natural line breaks without changing the copied text.
    link.href = url;
    link.replaceChildren();
    for (const part of url.split(/(?=[/?&,])/)) {
      link.append(document.createElement('wbr'), part);
    }
    if (!window.qrcode) return;

    const code = qrcode(0, 'M');
    code.addData(url);
    code.make();

    // Render whole pixels with a four-module white border on each side.
    const cell = 24;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = (code.getModuleCount() + 8) * cell;
    const context = canvas.getContext('2d');
    context.fillStyle = 'white';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.translate(4 * cell, 4 * cell);
    code.renderTo2dContext(context, cell);

    image.src = canvas.toDataURL();
    download.href = captionedPng(canvas);
    download.download = (title + '-' + subtitle).toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.png';
    download.hidden = false;
  }

  // Fetch the local encoder only when the panel is used.
  const encoder = document.createElement('script');
  encoder.src = 'assets/vendor/qrcode.js';
  encoder.onload = render;
  encoder.onerror = () => {
    image.alt = 'QR code unavailable. Use the link below.';
    encoder.remove();
  };
  panel.addEventListener('change', render);
  panel.addEventListener('toggle', () => {
    if (panel.open) {
      if (!encoder.isConnected) document.head.append(encoder);
      render();
      panel.scrollIntoView({ block: 'nearest' });
    } else if (location.hash === '#qr') {
      history.replaceState(history.state, '', location.pathname + location.search);
    }
  });

  function openFromHash() {
    if (location.hash === '#qr') panel.open = true;
  }
  panel.hidden = false;
  window.addEventListener('hashchange', openFromHash);
  openFromHash();
})();
