(() => {
  const expressionEl = document.getElementById('expression');
  const resultEl = document.getElementById('result');
  const realtimeEl = document.getElementById('realtime');
  const buttons = document.getElementById('buttons');

  let expr = '';

  function updateScreen() {
    expressionEl.textContent = expr || '0';
    const live = safeEval(expr);
    realtimeEl.textContent = live === null ? '' : `→ ${live}`;
    resultEl.textContent = live === null ? (expr || '0') : formatNumber(live);
  }

  function formatNumber(n){
    if (Number.isFinite(n)){
      return (+n.toFixed(10)).toString();
    }
    return 'Error';
  }

  function sanitize(input){
    return input.replace(/[^0-9.+\-*/()%]/g,'');
  }

  function safeEval(input){
    if (!input) return null;
    try{
      const sanitized = sanitize(input);
      const withPercent = sanitized.replace(/(\d+(?:\.\d+)?)%/g, '($1/100)');
      if (/[^0-9)%.]\s*[*/+\-]{2,}/.test(withPercent)) return null;
      const val = Function('return ' + withPercent)();
      if (typeof val === 'number' && isFinite(val)) return val;
      return null;
    }catch(e){
      return null;
    }
  }

  function press(value){
    if (value === 'C') { expr = ''; updateScreen(); return }
    if (value === 'DEL' || value === '⌫') { expr = expr.slice(0,-1); updateScreen(); return }
    if (value === '=') { const r = safeEval(expr); expr = (r===null)? expr : String(r); updateScreen(); return }

    const last = expr.slice(-1);
    const ops = '+-*/';

    if (ops.includes(value)){
      if (!expr && value !== '-') return;
      if (ops.includes(last)){
        expr = expr.slice(0,-1) + value;
        updateScreen(); return;
      }
    }

    expr += value;
    updateScreen();
  }

  buttons.addEventListener('click', e => {
    const btn = e.target.closest('.btn');
    if(!btn) return;
    const val = btn.dataset.value;
    const action = btn.dataset.action;

    if (action === 'clear') { expr = ''; updateScreen(); return; }
    if (action === 'del') { expr = expr.slice(0,-1); updateScreen(); return; }
    if (action === 'equals') { const r = safeEval(expr); expr = (r===null)? expr : String(r); updateScreen(); return; }
    if (val) press(val);
  });

  window.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey) return;
    const key = e.key;

    if (/^[0-9]$/.test(key)) { press(key); e.preventDefault(); }
    else if (key === '.') { press('.'); e.preventDefault(); }
    else if (key === 'Enter' || key === '=') { press('='); e.preventDefault(); }
    else if (key === 'Backspace') { press('⌫'); e.preventDefault(); }
    else if (key === 'Escape') { press('C'); e.preventDefault(); }
    else if (['+','-','*','/'].includes(key)) { press(key); e.preventDefault(); }
    else if (key === '%') { press('%'); e.preventDefault(); }
    else if (key === '(' || key === ')') { press(key); e.preventDefault(); }
  });

  updateScreen();
})();
