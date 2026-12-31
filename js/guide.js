// Copy complete examples as plain text; never evaluate guide snippets.
for(const block of document.querySelectorAll('.music-doc pre')){
 const button=document.createElement('button');button.type='button';button.className='guide-copy';button.textContent='Copy example';button.setAttribute('aria-label','Copy code example');
 button.onclick=async()=>{try{await navigator.clipboard.writeText(block.textContent);button.textContent='Copied';setTimeout(()=>button.textContent='Copy example',1800)}catch{const range=document.createRange();range.selectNodeContents(block);const selection=getSelection();selection.removeAllRanges();selection.addRange(range);button.textContent='Selected · press Ctrl+C or ⌘C'}};
 block.before(button);
}
