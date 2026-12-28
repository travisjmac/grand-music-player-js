function updateConfiguration() {
  byId('current-config-code').textContent = [
    'const player = GrandMusicPlayer({',
    '  target: document.querySelector("#music")',
    '});',
    'player.audio.volume = ' + Number(audio.volume.toFixed(2)) + ';',
    'player.audio.muted = ' + audio.muted + ';',
    'player.audio.loop = ' + audio.loop + ';'
  ].join('\n');
}

audio.addEventListener('volumechange', updateConfiguration);
byId('repeat').addEventListener('click', updateConfiguration);
updateConfiguration();

for (const button of document.querySelectorAll('#configuration [data-copy]')) {
  button.addEventListener('click', async () => {
    const code = byId(button.dataset.copy);
    try {
      await navigator.clipboard.writeText(code.textContent);
      byId('config-status').textContent = 'Copied to clipboard.';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(code);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      byId('config-status').textContent = 'Code selected. Press Ctrl+C or Command+C to copy.';
    }
  });
}
