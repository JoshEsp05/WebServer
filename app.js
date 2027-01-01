// Mostrar hostname (nombre con el que accedes)
document.getElementById('hostname').textContent = window.location.hostname;

// Reloj en vivo
function updateClock() {
  const now = new Date();
  const opts = {
    weekday: 'short', year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit', second: '2-digit'
  };
  document.getElementById('clock').textContent = now.toLocaleString('es-MX', opts);
}
updateClock();
setInterval(updateClock, 1000);

// Panel de estado
async function loadStatus() {
  try {
      const res = await fetch('/status.json?t=' + Date.now());
          const data = await res.json();
              const grid = document.getElementById('status-grid');
                  const nombres = {
                        nginx: 'Nginx',
                              darkstat: 'Darkstat',
                                    beszel: 'Beszel',
                                      samba: 'Samba (archivos)'
                                        };
                                            grid.innerHTML = '';
                                                let i = 0;
                                                    for (const [key, val] of Object.entries(data.services)) {
                                                          const ok = val === 'ok';
                                                                const card = document.createElement('div');
                                                                      card.className = 'status-card ' + (ok ? 'ok' : 'down');
                                                                            card.style.animationDelay = (0.05 * i) + 's';
                                                                                  card.innerHTML = `
                                                                                          <div class="status-indicator"></div>
                                                                                                  <div class="status-name">${nombres[key] || key}</div>
                                                                                                          <div class="status-label">${ok ? 'En línea' : 'Caído'}</div>
                                                                                                                `;
                                                                                                                      grid.appendChild(card);
                                                                                                                            i++;
                                                                                                                                }
                                                                                                                                    const ts = document.createElement('p');
                                                                                                                                        ts.className = 'status-timestamp';
                                                                                                                                            ts.style.gridColumn = '1 / -1';
                                                                                                                                                ts.textContent = 'Última comprobación: ' + new Date(data.timestamp).toLocaleString('es-MX');
                                                                                                                                                    grid.appendChild(ts);
                                                                                                                                                      } catch (e) {
                                                                                                                                                          console.error('Error cargando status:', e);
                                                                                                                                                              const grid = document.getElementById('status-grid');
                                                                                                                                                                  grid.innerHTML = '<div class="status-card down"><div class="status-indicator"></div><div class="status-name">No se pudo leer status.json</div></div>';
                                                                                                                                                                    }
                                                                                                                                                                    }
                                                                                                                                                                    loadStatus();
                                                                                                                                                                    setInterval(loadStatus, 60000);
