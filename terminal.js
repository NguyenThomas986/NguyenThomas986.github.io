
/* Lightweight, dependency-free terminal. No actual shell commands are executed. */
(() => {
  const root = document.getElementById('terminal-landing');
  if (!root) return;

  const input = root.querySelector('#terminal-input');
  const log = root.querySelector('#terminal-log');
  const screen = root.querySelector('.terminal-screen');

  const history = [];
  let historyPosition = 0;

  const read = (root, selector) => root.querySelector(selector).textContent.trim();
  const list = (root, selector) => Array.from(
    root.querySelectorAll(selector), element => element.textContent.trim()
  );

  const homerun = document.getElementById('homerun');

  const lines = {
    help: () => 'AVAILABLE COMMANDS\n\n' + commands.join(', ') +
      '\n\nTip: use ↑ / ↓ for history and Tab to autocomplete.',

    about: () => list(document, '#about .about-text p').join('\n\n'),

    experience: () => Array.from(document.querySelectorAll('.experience-entry'), entry =>
      [read(entry, 'h3'), read(entry, '.entry-meta'),
        ...list(entry, '.experience-details li').map(detail => '• ' + detail)].join('\n')
    ).join('\n\n'),

    research: 'Duttke Lab · Washington State University\n' +
      'My research focuses on reproducible csRNA-seq analysis with HOMERun. I presented at the 2026 WSU College of Veterinary Medicine Research Symposium. A manuscript is in preparation.\n\nType "homerun" for the project details.',

    certifications: () => Array.from(document.querySelectorAll('.credential'), credential =>
      read(credential, 'h3') + ' — ' + read(credential, '.entry-meta')
    ).join('\n'),

    education: 'Washington State University\nThird-year Computer Science student · Mathematics minor\n' +
      'Expected graduation: 2028\nVICEROY CySER Scholar',

    homerun: () => [
      read(homerun, 'h3') + ' — ' + read(homerun, '.project-date'),
      ...list(homerun, '.project-desc'),
      list(homerun, '.stack-chip').join(', '),
      ...Array.from(homerun.querySelectorAll('.featured-links a'), link =>
        link.textContent.trim() + ': ' + link.href)
    ].join('\n\n'),

    projects: () => 'PROJECTS\n\n' + list(document, '#projects .project-title').join('\n') +
      '\n\nType "homerun" for the featured research project.',

    skills: () => Array.from(document.querySelectorAll('.skills-group'), group =>
      read(group, 'h3') + ': ' + list(group, '.tag').join(', ')
    ).join('\n\n'),

    contact: `GitHub: github.com/NguyenThomas986
LinkedIn: linkedin.com/in/thomasmnguyen
Email: nguyenthomas986@gmail.com`,

    portfolio: 'Opening the main portfolio…',
    resume: 'Opening resume in a new tab…',
    github: 'Opening GitHub in a new tab…',
    linkedin: 'Opening LinkedIn in a new tab…'
  };

  const commands = [...Object.keys(lines), 'clear'];

  // Only the portfolio command automatically scrolls.
  const routes = {
    portfolio: '#home'
  };

  // External links
  const urls = {
    resume: 'Resume.pdf',
    github: 'https://github.com/NguyenThomas986',
    linkedin: 'https://linkedin.com/in/thomasmnguyen'
  };

  const scrollToTarget = target => {
    const el = document.querySelector(target);

    if (el) {
      el.scrollIntoView({
        behavior: window.matchMedia(
          '(prefers-reduced-motion: reduce)'
        ).matches ? 'auto' : 'smooth'
      });
    }
  };

  function output(value, cls = 'terminal-output') {
    const el = document.createElement('div');
    el.className = cls;
    el.textContent = value;

    log.appendChild(el);
    screen.scrollTop = screen.scrollHeight;
  }

  function run(raw) {
    const entered = raw.trim();
    if (!entered) return;

    output(
      'thomas@portfolio:~$ ' + entered,
      'terminal-entry'
    );

    history.push(entered);
    historyPosition = history.length;

    const command = entered.toLowerCase();

    // Clear terminal
    if (command === 'clear') {
      log.replaceChildren();
      return;
    }

    // Unknown commands
    if (!commands.includes(command)) {
      output(
        'Command not found: ' + entered +
        '. Type "help" to see commands.',
        'terminal-output terminal-error'
      );
      return;
    }

    // Display command output
    const response = lines[command];
    output(typeof response === 'function' ? response() : response);

    // Navigate only for commands with routes
    if (routes[command]) {
      setTimeout(() => {
        scrollToTarget(routes[command]);
      }, 350);
    }

    // Open external links
    if (urls[command]) {
      const link = document.createElement('a');
      link.href = urls[command];
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.click();
    }
  }

  // Terminal form submission
  root.querySelector('#terminal-form')
    .addEventListener('submit', event => {
      event.preventDefault();

      const value = input.value;
      input.value = '';

      run(value);
    });

  // Keyboard shortcuts
  input.addEventListener('keydown', event => {

    // Previous command
    if (event.key === 'ArrowUp' && history.length) {
      event.preventDefault();

      historyPosition = Math.max(
        0,
        historyPosition - 1
      );

      input.value = history[historyPosition];
    }

    // Next command
    if (event.key === 'ArrowDown' && history.length) {
      event.preventDefault();

      historyPosition = Math.min(
        history.length,
        historyPosition + 1
      );

      input.value = history[historyPosition] || '';
    }

    // Tab autocomplete
    if (event.key === 'Tab') {
      const matches = commands.filter(c =>
        c.startsWith(input.value.trim().toLowerCase())
      );

      if (matches.length === 1) {
        event.preventDefault();
        input.value = matches[0];
      }
    }
  });

  // Clickable terminal command buttons
  root.querySelectorAll('[data-terminal-command]')
    .forEach(button => {
      button.addEventListener('click', () => {
        run(button.dataset.terminalCommand);
        input.focus({ preventScroll: true });
      });
    });

  // Explore Portfolio button
  const exploreLink = root.querySelector(
    '.terminal-explore a'
  );

  if (exploreLink) {
    exploreLink.addEventListener('click', event => {
      event.preventDefault();
      scrollToTarget('#home');
    });
  }
})();
