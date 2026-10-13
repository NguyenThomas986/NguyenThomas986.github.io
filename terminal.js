
/* Lightweight, dependency-free terminal. No actual shell commands are executed. */
(() => {
  const root = document.getElementById('terminal-landing');
  if (!root) return;

  const input = root.querySelector('#terminal-input');
  const log = root.querySelector('#terminal-log');
  const screen = root.querySelector('.terminal-screen');

  const history = [];
  let historyPosition = 0;

  const commands = [
    'help',
    'about',
    'skills',
    'projects',
    'experience',
    'education',
    'contact',
    'portfolio',
    'resume',
    'github',
    'linkedin',
    'clear'
  ];

  const lines = {
help: `AVAILABLE COMMANDS

about, skills, projects, experience, education, contact, portfolio, resume, github, linkedin, clear

Tip: use ↑ / ↓ for history and Tab to autocomplete.`,

    about: `Computer Science student at Washington State University.
Undergraduate researcher building HomeRun, a csRNA-seq analysis pipeline.
VICEROY CySER Scholar interested in secure systems and software engineering.`,

    skills: `Languages: Python, C/C++, JavaScript, TypeScript, SQL, Bash
Frameworks: FastAPI, React, Next.js, PostgreSQL
Tools: Linux, Git, Docker, SLURM, HPC
Interests: Cybersecurity, software engineering, bioinformatics`,

  projects: `FEATURED PROJECTS

AI Learning Management System — AI-powered learning platform
PostScript Interpreter — Custom language interpreter
Spreadsheet Application — Spreadsheet software
Cascade Crust — Website and catering system
Personal Portfolio — Interactive personal website

More information about my projects can be found in the Projects section below.`,

    experience: `Duttke Lab — Undergraduate Research Assistant
ESTEEMED MIRA — Python Instructor`,

    education: `Washington State University — Computer Science, Mathematics minor
    GPA: 3.40
VICEROY CySER Scholar`,

    contact: `GitHub: github.com/NguyenThomas986
LinkedIn: linkedin.com/in/thomasmnguyen
Email: nguyenthomas986@gmail.com`,

    portfolio: 'Opening the main portfolio…',
    resume: 'Opening resume in a new tab…',
    github: 'Opening GitHub in a new tab…',
    linkedin: 'Opening LinkedIn in a new tab…'
  };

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
    output(lines[command]);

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
