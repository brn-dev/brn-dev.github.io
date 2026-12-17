// The static track links also work offline and while the artist page is loading.
(async () => {
  const music = document.getElementById('z2-plus-c');
  const artist = music.querySelector('a.project');
  if (artist.origin !== location.origin) return;

  const page = document.createElement('template');
  try {
    const response = await fetch(artist.href, { mode: 'same-origin' });
    if (!response.ok) return;
    page.innerHTML = await response.text();
  } catch {
    return;
  }

  // Some releases are missing on individual services. Use the first available
  // track in the artist's order for each button.
  const tracks = [...page.content.querySelectorAll('.releases .track-links a[href]')];
  for (const button of music.querySelectorAll('.project-actions a')) {
    const track = tracks.find(link => link.origin === button.origin);
    const label = track?.getAttribute('aria-label');
    if (!label || (track.href === button.href && label === button.title)) continue;

    button.href = track.href;
    button.title = label;
    button.setAttribute('aria-label', `Listen to ${label}`);
    button.dispatchEvent(new Event('trackchange'));
  }
})();
