// The "learn it first" pages. Each one comes before the visual steps of its part.
const READS = [
  { id: 'vscode', part: 'setup', title: 'Your tools: Python, VS Code and the terminal', tool: 'tour',
    intro: 'This website is for learning. Real programs live in files on your own computer. Three tools work together there, and people often mix them up.',
    terms: [
      ['Python', 'The language you write, and also the program that reads your file and does what it says. Without Python installed, your code is just text.'],
      ['VS Code', 'A free editor for code, made by Microsoft. It colors your code, points at mistakes and keeps your files together. It does not run Python by itself: it asks Python to do it.'],
      ['Terminal', 'A window where you control the computer by typing commands, not by clicking. VS Code has one built in at the bottom.'],
      ['.py file', 'A plain text file with Python code in it, such as cart.py. The ending .py tells the computer what is inside.'],
      ['Extension', 'An add-on for VS Code. The one called Python, by Microsoft, adds the run button and helpful hints.']],
    toolTitle: 'What is on the screen', toolText: 'This is a drawing of VS Code. Click a part to see what it does.',
    steps: { title: 'Check your own setup', list: [
      'Open VS Code. Choose <b>File</b>, then <b>Open Folder</b>, and pick the folder where you keep your programs.',
      'Choose <b>Terminal</b>, then <b>New Terminal</b>. You can also press <b>Ctrl + `</b>, the key {{under Esc on most keyboards|under Esc on most keyboards. It is Ctrl on a Mac too, not Cmd}}.',
      'Type <b>{{python|python3}} --version</b> and press Enter. If you see Python 3 and some more numbers, you are ready.',
      'If you get an error, Python is missing or hidden. Get it from <b>python.org</b>{{, and if the installer offers to add Python to PATH, say yes|}}. Then close VS Code, open it again and repeat step 3.',
      'No ▷ button at the top right? Click the Extensions icon, search for <b>Python</b> and install the one by Microsoft.'] } },

  { id: 'terminal', part: 'setup', title: 'Run a program from the terminal', tool: 'live',
    intro: 'Running a file always takes the same three moves: write it, save it, then tell Python its name.',
    shapes: [
      { name: 'The general command', when: 'Use it every time you want to run a file.', lines: [['{{python|python3}} file_name.py', 'on {{Windows|a Mac. The 3 matters}}']] },
      { name: 'Look around', when: 'Use these when the terminal can\'t find your file.', lines: [['ls', 'list the files in this folder'], ['cd folder_name', 'go into a folder'], ['cd ..', 'go back out of it']] }],
    toolTitle: 'Practice here first', toolText: 'This small copy really runs the file. Click in the terminal, type the command and press Enter.',
    steps: { title: 'Now try these', list: [
      'Run <b>hello.py</b> and answer its question.',
      'Change <b>Hello</b> to something else, but don\'t save. Run it again. What happened? The dot next to the file name means "not saved yet".',
      'Save it, press the <b>up arrow</b> in the terminal to bring back your last command, and run it again.',
      'Type <b>cd ..</b> and run it once more. Read the error, then use <b>cd class-1</b> to get back.',
      'Now break it on purpose. How many <b>different</b> kinds of error can you cause? Aim for three, and read the last line of each.'] },
    asks: [
      { code: 'cd ..\n{{python|python3}} hello.py', q: 'hello.py is inside the class-1 folder, and we just went out of it. Would this still run?', yes: false, why: 'You get "No such file or directory". The terminal only looks in the folder it is in. Go back with cd class-1, then type ls to check that your file is there.' },
      { code: '{{py|python}} hello.py', q: '{{On Windows, we type py in place of python. Would this work?|On a Mac, we leave out the 3. Would this work?}}', yes: () => !isMac(), why: '{{py is a small helper that comes with Python on Windows. If the terminal says "Python was not found", try py.|Most Macs answer "command not found: python". The command is python3, with the 3.}}' },
      { code: '{{python|python3}} hello.py', q: 'We change Hello to Hi in the file, but we forget to save. Then we run it. Would it say Hi?', yes: false, why: 'It still says Hello. Python reads the saved file, not what is on your screen. Press {{Ctrl|Cmd}} + S, then run it again.' },
      { code: 'while True:\n    print("Hi")', q: 'This program never ends. Would pressing Ctrl + C in the terminal stop it?', yes: true, why: 'Click in the terminal first, then press Ctrl + C.{{| It is Ctrl on a Mac too, not Cmd.}}' },
      { code: 'Traceback (most recent call last):\n  File "hello.py", line 2, in <module>\n    print("Hello,", nme)\nNameError: name \'nme\' is not defined', q: 'We get this long error. Is the first line the best one to read first?', yes: false, why: 'Read the last line first. It says what went wrong: there is no variable called nme. The line number is just above it.' }],
    note: 'In VS Code you can also press the ▷ button at the top right. It types this same command for you. One thing works only on this website: <code>from stage import paint</code>, which you will use for drawing.' },

  { id: 'read-values', part: 'values', title: 'Variables, values and types',
    intro: 'A program has to remember things: a price, a name, a score. It keeps each one in a variable.',
    terms: [
      ['Variable', 'A name that holds a value, like a labeled box. You choose the name.'],
      ['Value', 'What is inside the box, such as 4 or "notebook".'],
      ['Assignment', 'Putting a value in a variable with one = sign. Python works out the right side first, then stores the answer under the name on the left.'],
      ['Type', 'What kind of value it is. The type decides what Python can do with it.'],
      ['Function', 'A ready-made action with a name. You use it by writing round brackets after it: print(...), input(...), int(...).']],
    pairs: { title: 'Types, and two signs you may not have met', list: [['17 // 5', '3. How many whole times does 5 fit into 17?'], ['17 % 5', '2. What is left over after that?'], ['12', 'int, a whole number'], ['4.5', 'float, a decimal number'], ['"notebook"', 'str, text. Always in quotes'], ['True', 'bool, either True or False']] },
    shapes: [
      { name: 'Store a value', when: 'Use it to remember something.', lines: [['name = value', 'make a variable, or change it']] },
      { name: 'Show something', when: 'Use it to put words on the screen.', lines: [['print(value)', 'one thing'], ['print("text", name)', 'several things, with commas between']] },
      { name: 'Ask the person', when: 'Use it when you don\'t know the value yet.', lines: [['name = input("Question ")', 'the answer is always text'], ['name = int(input("Question "))', 'the answer becomes a whole number']] }],
    asks: [
      { code: '5 = price', q: 'If we write this, would it work?', yes: false, why: 'The name goes on the left and the value on the right: price = 5' },
      { code: 'price = 5\nprice = price + 1\nprint(price)', q: 'Can we use price to change price? Would this work?', yes: true, why: 'Python works out the right side first: 5 + 1. Then it stores 6 back under the name price.' },
      { code: 'print(Hello)', q: 'We want to see the word Hello. Would this work?', yes: false, why: 'Without quotes, Python looks for a variable called Hello. Text needs quotes: print("Hello")' }] },

  { id: 'read-branching', part: 'branching', title: 'Conditions and branches',
    intro: 'So far, every line runs once, from top to bottom. A branch lets the program choose which lines to run.',
    terms: [
      ['Condition', 'A question with only two possible answers: True or False. For example, total >= 50.'],
      ['Branch', 'One of the paths a program can take. Choosing between them is called branching.'],
      ['Block', 'The lines that belong to a branch. They are pushed in by 4 spaces, and that is how Python knows they belong.'],
      ['elif', 'Short for "else if". Python only checks it when everything above it was False.']],
    pairs: { title: 'Ways to ask a question', list: [['a == b', 'are they equal? (two = signs)'], ['a != b', 'are they different?'], ['a > b, a < b', 'is a bigger? smaller?'], ['a >= b, a <= b', 'bigger or equal? smaller or equal?'], ['x and y', 'are both true?'], ['x or y', 'is at least one true?'], ['not x', 'the opposite of x']] },
    shapes: [
      { name: 'Do it or skip it', when: 'One thing that only happens sometimes.', lines: [['if condition:', 'ask, and end with a colon'], ['    do_this', 'runs only when it is True']] },
      { name: 'One or the other', when: 'Exactly two paths.', lines: [['if condition:', ''], ['    do_this', 'when True'], ['else:', 'no condition here'], ['    do_that', 'when False']] },
      { name: 'One of many', when: 'Three paths or more.', lines: [['if condition_1:', 'checked first'], ['    path_1', ''], ['elif condition_2:', 'only if the first was False'], ['    path_2', ''], ['else:', 'if nothing was True'], ['    path_3', '']] }],
    asks: [
      { code: 'age = 18\nif age = 18:\n    print("Just turned 18")', q: 'If we write this, would it work?', yes: false, why: 'One = stores a value. To compare, you need two: if age == 18:' },
      { code: 'age = 20\nif age >= 18\n    print("Come in")', q: 'What about this one? Would it work?', yes: false, why: 'The colon is missing at the end of the if line: if age >= 18:' },
      { code: 'age = 20\nif age >= 18:\n    print("Come in")', q: 'There is no else here. Would it still work?', yes: true, why: 'An if can stand alone. When the condition is False, Python just skips the block.' }] },

  { id: 'read-loops', part: 'loops', title: 'Loops: doing it again',
    intro: 'A loop repeats a block of lines, so you write them once. Python has two kinds. The question is always: do I know how many times?',
    terms: [
      ['Loop', 'Code that runs the same block again and again.'],
      ['Iteration', 'One trip around the loop.'],
      ['Loop variable', 'The name after for. It gets a new value on every iteration.'],
      ['Accumulator', 'A variable that starts at 0 before the loop and grows inside it, like a running total.'],
      ['Infinite loop', 'A loop whose condition never becomes False, so it never stops by itself.']],
    pairs: { title: 'What range() gives you', list: [['range(5)', '0, 1, 2, 3, 4'], ['range(1, 6)', '1, 2, 3, 4, 5'], ['The rule', 'It starts at the first number and stops before the last one']] },
    shapes: [
      { name: 'for', when: 'You know how many times.', lines: [['for name in range(count):', 'name gets 0, 1, 2 and so on'], ['    do_this', 'runs once for each number']] },
      { name: 'while', when: 'You don\'t know how many times.', lines: [['while condition:', 'checked before every trip'], ['    do_this', ''], ['    change_something', 'so the condition can become False']] },
      { name: 'A running total', when: 'You need to add things up.', lines: [['total = 0', 'before the loop'], ['for name in range(count):', ''], ['    total = total + name', 'old total plus the new amount']] }],
    asks: [
      { code: 'for n in range(3):\n    print("Hi")', q: 'We never use n inside the loop. Would this still work?', yes: true, why: 'It prints Hi three times. The loop needs a name to count with, but you don\'t have to use it.' },
      { code: 'for n in range(1, 4):\n    total = 0\n    total = total + n\nprint(total)', q: 'We want to add 1 + 2 + 3 and get 6. Would this work?', yes: false, why: 'It prints 3. The total goes back to 0 on every trip, so only the last number is left. Put total = 0 above the loop.' },
      { code: 'count = 1\nwhile count < 5:\n    print(count)', q: 'Would this loop ever stop by itself?', yes: false, why: 'It prints 1 forever. Nothing inside changes count, so the condition never becomes False. Add count = count + 1 inside the loop.' }] },

  { id: 'read-pictures', part: 'pictures', title: 'Drawing with a grid',
    intro: 'A picture on a screen is a grid of small squares, and each square has a color. If you can visit every square and choose its color, you can draw anything.',
    terms: [
      ['Import', 'Bringing in tools that someone else wrote. Here you borrow paint from a file called stage.'],
      ['Argument', 'A value you give a function inside its brackets. paint needs three: column, row, color. The order matters.'],
      ['Coordinates', 'The address of a square: its column (across), then its row (down). Both start at 0.'],
      ['Nested loop', 'A loop inside another loop. The inner loop runs all the way through for each single trip of the outer one.']],
    pairs: { title: 'The remainder sign, %', list: [['7 % 2', '1, because 7 is 3 twos with 1 left over'], ['8 % 2', '0, nothing left over, so 8 is even'], ['n % 2 == 0', 'asks: is n even?']] },
    shapes: [
      { name: 'Paint one square', when: '', lines: [['from stage import paint', 'once, at the top'], ['paint(col, row, "color")', 'across, down, color']] },
      { name: 'Visit every square', when: '', lines: [['for row in range(8):', 'go down the rows'], ['    for col in range(12):', 'go across this row'], ['        do_this', 'runs 8 × 12 = 96 times']] },
      { name: 'Choose each color', when: '', lines: [['        if condition:', 'inside both loops'], ['            paint(col, row, "gold")', ''], ['        else:', ''], ['            paint(col, row, "teal")', '']] }] },

  { id: 'read-learning', part: 'learning', title: 'From your rules to learned rules',
    intro: 'Until now you wrote the rule and the computer followed it. In machine learning you show the computer examples, and it finds the rule.',
    terms: [
      ['Data', 'The examples you learn from. For instance: how hot each day was, and whether someone bought ice cream.'],
      ['Mistake', 'A time when the rule\'s guess does not match what really happened.'],
      ['Training', 'Trying different rules and keeping the one with the fewest mistakes.'],
      ['Model', 'The rule you end up with. It can now guess about a day it has never seen.']],
    shapes: [
      { name: 'You write the rule', when: 'Normal programming.', lines: [['if temp >= 70:', 'you picked 70'], ['    guess = "yes"', '']] },
      { name: 'The program finds it', when: 'Machine learning.', lines: [['for rule in range(low, high):', 'try many numbers'], ['    count the mistakes', ''], ['    keep the best rule', 'the data picked it']] },
      { name: 'New: a list', when: 'Many values under one name. Next class is all about these.', lines: [['temps = [50, 55, 61]', 'three values'], ['temps[0]', 'the first one, 50']] }],
    example: { code: 'temps = [50, 55, 61]\n\nprint(temps[0])\nprint(temps[2])', say: 'Counting starts at 0, so temps[2] is the third value.' } }
].map(r => ({ ...r, read: true, kind: 'Learn' }));

PARTS.unshift({ id: 'setup', name: 'Your tools' });
for (const p of PARTS) { const own = READS.filter(r => r.part === p.id), i = STEPS.findIndex(s => s.part === p.id); if (own.length) STEPS.splice(p.id === 'setup' ? 0 : i, 0, ...own); }

// ---------- Drawing a theory page ----------
const HELLO = 'name = input("What is your name? ")\nprint("Hello,", name)\n';
const isMac = () => (S.os || (/Mac|iPhone|iPad/.test(navigator.platform) ? 'mac' : 'win')) === 'mac';
const forOS = h => h.replace(/\{\{(.*?)\|(.*?)\}\}/g, (_, w, m) => isMac() ? m : w); // {{Windows words|Mac words}}
const TOUR = {
  files: ['Explorer', 'The files in the folder you opened. Click one to open it. The icon with a plus sign makes a new file: give it a name that ends in .py.'],
  ext: ['Extensions', 'Where you search for add-ons. Install the one called Python, by Microsoft.'],
  tab: ['File tab', 'The file you are editing. A dot in place of the X means you have changes that are not saved.'],
  code: ['Editor', 'Where you write your code. A wavy red line under a word means something looks wrong there.'],
  play: ['Run button', 'Runs the file that is open. It types the python command into the terminal for you.'],
  term: ['Terminal', 'Where you type commands, see what your program prints and answer its questions. Open it from the menu: Terminal, then New Terminal.']
};
const hl = c => { const m = []; let r = ''; CodeMirror.runMode?.(c, 'python', (t, k) => { r += k ? `<span class="cm-${k.split(' ')[0]}">${esc(t)}</span>` : esc(t); }); return r || esc(c); };
function readPage(s) {
  const i = STEPS.indexOf(s), nxt = STEPS[i + 1];
  $('read').innerHTML = forOS(`<article><span class="kind">Learn</span><h1>${s.title}</h1><p class="lead">${esc(s.intro)}</p>${s.tool ? `<div class="row os" role="group" aria-label="Your computer"><button data-os="win" aria-pressed="${!isMac()}">Windows</button><button data-os="mac" aria-pressed="${isMac()}">Mac</button></div>` : ''}
    ${s.puzzle ? puzzleBox(s) : ''}
    ${s.terms ? s.puzzle ? `<h2>Can you explain these words?</h2><p>Say it in your own words first. Then open the card and compare.</p><dl>${s.terms.map(([a, b]) => `<div><details data-card="${s.id}~${s.terms.findIndex(t => t[0] === a)}" ${S.cards?.[s.id + '~' + s.terms.findIndex(t => t[0] === a)] ? 'open' : ''}><summary>${esc(a)}</summary><p>${esc(b)}</p></details></div>`).join('')}</dl><button id="openAll" style="margin-top:10px">Open all cards</button>`
      : `<h2>Words you need</h2><dl>${s.terms.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>` : ''}
    ${s.pairs ? `<h2>${esc(s.pairs.title)}</h2><ul class="pairs">${s.pairs.list.map(([a, b]) => `<li><code>${esc(a)}</code><span>${esc(b)}</span></li>`).join('')}</ul>` : ''}
    ${s.shapes ? `<h2>What it looks like in general</h2>${s.tool ? '' : '<p>These are patterns, not real programs. Swap the made-up names for your own.</p>'}<div class="shapes">${s.shapes.map(x => `<section><h3>${esc(x.name)}</h3>${x.when ? `<p>${esc(x.when)}</p>` : ''}<div class="pat">${x.lines.map(([c, n]) => `<div><code>${s.tool ? esc(c) : hl(c)}</code>${n ? `<small style="padding-left:${c.match(/^ */)[0].length}ch">${esc(n)}</small>` : ''}</div>`).join('')}</div></section>`).join('')}</div>` : ''}
    ${s.example ? `<h2>A small real example</h2><div class="ex"><pre class="cm-s-shop">${hl(s.example.code)}</pre><div><p><b>What do you think it prints?</b></p><button class="go" id="exRun">Run it</button><pre class="out" id="exOut" hidden></pre><p id="exSay" hidden>${esc(s.example.say)}</p></div></div>` : ''}
    ${s.tool ? `<h2>${s.toolTitle}</h2><p>${s.toolText}</p>${codeWindow(s.tool)}` : ''}
    ${s.steps ? `<h2>${s.steps.title}</h2><ol class="todo">${s.steps.list.map(x => `<li>${x}</li>`).join('')}</ol>` : ''}
    ${s.asks ? askBox(s) : ''}
    ${s.note ? `<p class="hint">${s.note}</p>` : ''}
    <div class="pager"><button id="prev">Back</button><span>${i + 1} of ${STEPS.length}</span><button id="next" class="go">${nxt.read ? 'Next' : 'Now see it run'}</button></div></article>`);
  $('read').querySelectorAll('details').forEach(d => d.ontoggle = () => { const c = S.cards ||= {}, k = d.dataset.card; if (!!c[k] === d.open) return; if (d.open) c[k] = 1; else delete c[k]; save(); });
  if (s.asks) { $('asks').onclick = e => { const b = e.target.closest('[data-yes]'); if (!b || b.disabled) return; (S.asks ||= {})[b.closest('li').dataset.ask] = b.dataset.yes; save(); showAsks(s); }; showAsks(s); }
  if (s.puzzle) { solvePuzzle(s); $('openAll').onclick = () => $('read').querySelectorAll('details').forEach(d => d.open = true); }
  if (s.example) { $('exRun').onclick = () => { (S.ex ||= {})[s.id] = 1; save(); showExample(s); }; if (S.ex?.[s.id]) showExample(s); }
  if (s.tool === 'live') liveTerminal();
}
async function showExample(s) { if (busy) return; busy = true; const r = await Engine.run(s.example.code, { trace: false, input: () => '' }); busy = false; if (cur !== s) return; $('exOut').hidden = $('exSay').hidden = false; $('exOut').textContent = r.out;
}
// Another person changed something on this page: update only that part
function readRefresh(keys) {
  const s = cur, has = p => keys.some(k => k === p || k.startsWith(p + '.'));
  if (has('os') || has('init')) { const y = $('read').scrollTop, w = scrollY; halt(); readPage(s); $('read').scrollTop = y; scrollTo(0, w); return; }
  if (has('cards')) $('read').querySelectorAll('details').forEach(d => d.open = !!S.cards?.[d.dataset.card]);
  if (has('asks') && s.asks) showAsks(s);
  if (has('puz') && s.puzzle) showPuzzle(s);
  if (has('ex') && s.example && S.ex?.[s.id]) showExample(s);
  if (s.tool === 'live') window.termText?.();
}
// Common slips as yes or no questions. The answer shows once you choose.
function askBox(s) {
  return `<h2>Common slips: would it work?</h2><p>Read the code and decide. Say why out loud, then press Yes or No to see the answer.</p><ol class="asks" id="asks">${s.asks.map((x, i) => `<li data-ask="${s.id}~${i}"><pre class="cm-s-shop">${s.tool ? esc(x.code) : hl(x.code)}</pre><p class="q" id="askQ${i}">${esc(x.q)}</p><div class="opts" role="group" aria-labelledby="askQ${i}"><button data-yes="yes">Yes</button><button data-yes="no">No</button></div><div class="why" aria-live="polite"></div></li>`).join('')}</ol>`;
}
function showAsks(s) {
  $('asks').querySelectorAll('li').forEach((li, i) => {
    const x = s.asks[i], pick = S.asks?.[li.dataset.ask], right = (typeof x.yes === 'function' ? x.yes() : x.yes) ? 'yes' : 'no', why = li.querySelector('.why'); if (!pick || why.dataset.pick === pick) return;
    li.querySelectorAll('[data-yes]').forEach(b => { b.disabled = true; b.className = b.dataset.yes === right ? 'right' : b.dataset.yes === pick ? 'wrong' : ''; b.setAttribute('aria-pressed', b.dataset.yes === pick); });
    why.dataset.pick = pick; why.innerHTML = forOS(`<p><b>${pick === right ? 'You got it.' : 'Not quite.'} The answer is ${right}.</b> ${esc(x.why)}</p>`);
  });
}
function puzzleBox(s) {
  const z = s.puzzle;
  return `<section class="puzzle"><h2>Puzzle first</h2><div>${z.code ? `<pre class="cm-s-shop">${hl(z.code)}</pre>` : ''}<div><p><b>${esc(z.q)}</b></p><div class="opts" id="pz">${z.options.map((o, i) => `<button data-pz="${i}">${esc(o)}</button>`).join('')}</div></div></div><div id="pzWhy" aria-live="polite"></div></section>`;
}
function solvePuzzle(s) {
  $('pz').onclick = e => { const b = e.target.closest('[data-pz]'); if (!b || b.disabled) return; (S.puz ||= {})[s.id] = +b.dataset.pz; save(); showPuzzle(s); };
  showPuzzle(s);
}
async function showPuzzle(s) {
    const z = s.puzzle;
    const pick = (S.puz ||= {})[s.id]; if (pick == null) return;
    $('pz').querySelectorAll('button').forEach((b, i) => { b.disabled = true; b.className = i === z.a ? 'right' : i === pick ? 'wrong' : ''; b.setAttribute('aria-pressed', i === pick); });
    let out = ''; if (z.code && !busy) { busy = true; const r = await Engine.run(z.code, { trace: false, input: () => '' }); busy = false; if (cur !== s || !$('pzWhy')) return; out = `<pre class="out">${esc(r.out)}</pre>`; }
    $('pzWhy').innerHTML = `${out}<p><b>${pick === z.a ? 'You got it.' : 'It fools a lot of people.'}</b> ${esc(z.why)}</p>`;
}
function codeWindow(kind) {
  const live = kind === 'live', spot = (k, body, c = '') => live ? `<div class="${c}">${body}</div>` : `<button class="${c}" data-tour="${k}" aria-label="${TOUR[k][0]}">${body}</button>`;
  return `<div class="vs ${live ? 'live' : ''}"><div class="vs-side">${spot('files', '<svg viewBox="0 0 24 24"><path d="M8 3h8l4 4v10H8zM4 7v14h11" /></svg>')}${spot('ext', '<svg viewBox="0 0 24 24"><path d="M4 10h7v10H4zM11 13h7v7h-7M14 3h7v7h-7z" /></svg>')}</div>
    ${spot('files', '<b>CLASS-1</b><span>hello.py</span>', 'vs-files')}
    <div class="vs-main"><div class="vs-tabs">${spot('tab', `hello.py <i id="dot">${live ? '×' : '●'}</i>`, 'vs-tab')}<span></span>${live ? '<button id="vsReset">Start over</button><button id="vsSave">Save</button><button id="vsPlay" aria-label="Run Python file">▷</button>' : spot('play', '▷', 'vs-play')}</div>
    ${live ? `<textarea id="vsCode" spellcheck="false" autocapitalize="off" aria-label="hello.py" rows="4">${esc(S.draft ?? S.hello ?? HELLO)}</textarea>` : spot('code', `<pre class="cm-s-shop">${hl(HELLO.trim())}</pre>`, 'vs-code')}
    ${live ? '<div class="vs-term"><b>TERMINAL</b><div id="termLog" role="log"></div></div>' : spot('term', `<b>TERMINAL</b><pre>${esc(promptText(true))} ${isMac() ? 'python3' : 'python'} hello.py\nWhat is your name? Sam\nHello, Sam\n${esc(promptText(true))} ▮</pre>`, 'vs-term')}</div></div>
    ${live ? '' : '<p class="tour" id="tour" aria-live="polite">Click any part of the window.</p>'}`;
}
const promptText = inside => isMac() ? `you@mac ${inside ? 'class-1' : '~'} %` : `PS C:\\Users\\you${inside ? '\\class-1' : ''}>`;
function tour(k) { document.querySelectorAll('[data-tour]').forEach(b => b.classList.toggle('lit', b.dataset.tour === k)); $('tour').innerHTML = `<b>${TOUR[k][0]}</b> ${esc(TOUR[k][1])}`; }

function liveTerminal() {
  const log = $('termLog'), area = $('vsCode'), past = [], queue = []; let inside = true, back = 0, form = null;
  const file = () => S.hello ?? HELLO;
  const dirty = () => { const d = area.value !== file(); $('dot').textContent = d ? '●' : '×'; $('dot').title = d ? 'Not saved' : 'Saved'; };
  const keep = () => { S.hello = S.draft = area.value; save(); dirty(); };
  window.termText = () => { const t = S.draft ?? file(); if (area.value !== t) { const p = area.selectionStart; area.value = t; area.selectionStart = area.selectionEnd = Math.min(p, t.length); } dirty(); };
  window.termLine = v => { if (!log.isConnected) return; if (form) { const f = form; form = null; f(v); } else queue.push(v); };
  window.termStop = () => { if (!busy) return; Engine.stop(); const f = log.querySelector('form'); if (f) f.replaceWith(`${f.dataset.label} ^C\n`); form = null; queue.length = 0; pending?.(''); };
  const put = t => { log.append(document.createTextNode(t)); log.scrollTop = 1e6; };
  function line(label, done, isCmd) {
    const f = document.createElement('form'), i = document.createElement('input'); f.append(label + ' ', i); i.autocomplete = 'off'; i.autocapitalize = 'off'; i.spellcheck = false; i.id = 'termIn'; i.setAttribute('aria-label', isCmd ? 'Terminal command' : 'Answer the program');
    log.append(f); log.scrollTop = 1e6;
    f.dataset.label = label; form = v => { f.replaceWith(`${label} ${v}\n`); done(v); };
    f.onsubmit = e => { e.preventDefault(); act('term', { v: i.value }); };
    if (queue.length) setTimeout(() => { if (form && queue.length) window.termLine(queue.shift()); });
    i.onkeydown = e => {
      if (isCmd && e.key === 'ArrowUp' && past.length) { e.preventDefault(); back = Math.min(back + 1, past.length); i.value = past[past.length - back]; }
      else if (isCmd && e.key === 'ArrowDown') { e.preventDefault(); back = Math.max(back - 1, 0); i.value = back ? past[past.length - back] : ''; }
      else if (e.key === 'c' && e.ctrlKey && !isCmd) { e.preventDefault(); act('stop'); }
    };
    return i;
  }
  const ready = focus => { back = 0; const i = line(promptText(inside), command, true); if (focus) i.focus(); };
  async function command(raw) {
    const c = raw.trim(), [cmd, ...rest] = c.split(/\s+/), arg = rest.join(' ').replace(/^\.[\\/]/, '').replace(/^["']|["']$/g, ''); if (c) past.push(c);
    const mac = isMac(), run = mac ? cmd === 'python3' : /^(python|py)$/.test(cmd);
    if (!c) ;
    else if (cmd === 'clear' || cmd === 'cls') log.textContent = '';
    else if (cmd === 'ls' || (cmd === 'dir' && !mac)) put(inside ? 'hello.py\n' : 'class-1\n');
    else if (cmd === 'cd') {
      const to = arg.replace(/[\\/]$/, '');
      if (to === '..' && inside) inside = false; else if (to === 'class-1' && !inside) inside = true;
      else if (to === '..') put('(practice terminal: this is as far out as it goes)\n'); else put(`cd: there is no folder called ${arg || '(nothing typed)'} here\n`);
    }
    else if (run && arg === '--version') put('(practice terminal: here you would see your Python version)\n');
    else if (run && !arg) put('(practice terminal: add the name of a file, such as hello.py)\n');
    else if (run && (arg !== 'hello.py' || !inside)) put(`${cmd}: can't open file '${arg}': [Errno 2] No such file or directory\n`);
    else if (run) await exec();
    else if (mac && cmd === 'python') put('zsh: command not found: python\n');
    else if (!mac && cmd === 'python3') put('(practice terminal: on Windows, type python)\n');
    else put(mac ? `zsh: command not found: ${cmd}\n` : `${cmd} : The term '${cmd}' is not recognized as the name of a command.\n`);
    if (cur?.tool === 'live' && log.isConnected) ready(true);
  }
  async function exec() {
    if (busy) return; busy = true; let shown = 0; window.__seed = 1 + past.length;
    const flush = out => { put(out.slice(shown)); shown = out.length; };
    const r = await Engine.run(file(), { onWait: w => { const cut = w.out.lastIndexOf('\n') + 1; flush(w.out.slice(0, cut)); shown = w.out.length; exec.label = w.out.slice(cut).trimEnd(); },
      input: () => new Promise(ok => { pending = v => { pending = null; shown += String(v).length + 1; ok(v); }; line(exec.label, v => pending?.(v)).focus(); }) });
    busy = false; pending = null; if (!log.isConnected) return; flush(r.out);
    if (r.error) put(`Traceback (most recent call last):\n  File "hello.py", line ${r.error.line}\n${r.error.type}: ${r.error.msg || r.error.hint}\n`);
    else if (r.status === 'limit') put('(practice terminal: stopped, this loop may never end)\n'); else if (r.status === 'stopped') put('KeyboardInterrupt\n');
  }
  area.oninput = () => { S.draft = area.value; save(); dirty(); }; area.onkeydown = e => { if (e.key === 's' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); keep(); } };
  $('vsSave').onclick = keep; $('vsReset').onclick = () => { area.value = HELLO; keep(); };
  $('vsPlay').onclick = () => { if (busy) return; keep(); act('play'); };
  window.termPlay = () => { if (busy || !log.isConnected) return; inside = true; log.querySelector('form')?.remove(); form = null; const c = `${isMac() ? 'python3' : 'python'} hello.py`; put(`${promptText(true)} ${c}\n`); command(c); };
  log.onclick = () => { if (!String(getSelection())) $('termIn')?.focus({ preventScroll: true }); };
  dirty(); ready(false);
}
