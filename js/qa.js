import { scenarios, simulate, evaluateCase } from './refunds.js';

const en = document.documentElement.lang === 'en';
const button = document.querySelector('[data-retry]');
const note = document.querySelector('[data-note]');
const status = document.querySelector('[data-screen]');
const builds = ['A', 'B'];
const labels = en
  ? ['Retry the refund', 'Reset the demo', 'Waiting for a reply', 'Refund successful',
     'Both builds recorded $25. The app missed the reply. What happens if you retry?',
     'Same success message. A credited an extra $25. B kept one refund.']
  : ['Reintentar el reintegro', 'Reiniciar la demo', 'Esperando respuesta', 'Reintegro exitoso',
     'Ambas versiones acreditaron $25. La app perdió la respuesta. ¿Qué pasa si reintentás?',
     'Mismo mensaje de éxito. A acreditó $25 de más. B mantuvo un solo reintegro.'];

function render(retried) {
  const steps = retried ? ['lost', 'retry'] : ['lost'];
  const results = builds.map(build => simulate(steps, build));
  status.textContent = labels[results[0].screen === 'credited' ? 3 : 2];
  note.textContent = labels[retried ? 5 : 4];
  button.textContent = labels[retried ? 1 : 0];
  results.forEach(({ credits }, i) => {
    const target = document.querySelector('[data-build="' + builds[i] + '"]');
    target.querySelector('strong').textContent = '$' + credits.length * 25;
    target.querySelector('small').textContent = en
      ? (credits.length === 1 ? '1 credit' : '2 credits')
      : (credits.length === 1 ? '1 acreditación' : '2 acreditaciones');
    target.classList.toggle('qa-failed', credits.length !== 1);
  });
}

let retried = false;
render(retried);
button.hidden = false;
button.addEventListener('click', () => { retried = !retried; render(retried); });

for (const build of builds) {
  const checks = scenarios.map(scenario => evaluateCase(scenario, build));
  const cells = document.querySelectorAll('[data-check="' + build + '"]');
  checks.forEach((passed, index) => {
    cells[index].textContent = passed ? (en ? 'Pass' : 'Pasa') : (en ? 'Fail' : 'Falla');
    cells[index].classList.add(passed ? 'qa-passed' : 'qa-failed');
  });
  document.querySelector('[data-sum="' + build + '"]').textContent =
    checks.filter(Boolean).length + ' / ' + checks.length;
}
