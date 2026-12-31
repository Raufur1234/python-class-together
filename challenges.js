// Tricky "write it yourself" problems, and the order of the class. No solutions here: this file ships to the student.
const nums = (label, input, list) => ({ label, input, nums: list });
const says = (label, input, yes, say) => ({ label, input, text: yes, not: /(?!)/, say });
const WRITES = [
  { id: 'swap', part: 'values', title: 'The swap',
    text: `<p>Two cups: one holds coffee, the other holds tea. Swap what is in them.</p>
      <p><b>Your job:</b> write the missing lines so <code>a</code> ends up with what <code>b</code> had, and <code>b</code> with what <code>a</code> had. Don't touch the input lines or the print line.</p>
      <p>Your first idea may lose one of the drinks. If so, use the timeline to see where it went.</p>`,
    hints: ['Watch both boxes as your first line runs. Which drink is gone after it?', 'How would you do it with real cups? You would not pour one into the other.'],
    keep: [/^print\(a, b\)\s*$/m, 'Keep the last line exactly as it was: print(a, b)'],
    code: `a = input("First cup? ")
b = input("Second cup? ")

# your lines here

print(a, b)`,
    tests: [says('coffee and tea', ['coffee', 'tea'], /^tea coffee$/m, 'tea coffee'), says('milk and juice', ['milk', 'juice'], /^juice milk$/m, 'juice milk')],
    wonder: 'Python can swap two variables in a single line, with no extra help. Can you find out how, and guess why it doesn\'t lose anything?' },

  { id: 'change', part: 'values', title: 'The change machine',
    text: `<p>A machine gives back coins. It always uses the biggest coins it can: quarters (25), dimes (10), nickels (5), pennies (1).</p>
      <p><b>Your job:</b> read a number of cents and print four numbers on one line: quarters, dimes, nickels, pennies. For 87 cents that is <code>3 1 0 2</code>.</p>
      <p>No <code>if</code> and no loop needed.</p>`,
    hints: ['How many whole times does 25 fit into 87? One of the two new division signs answers that.', 'After you take out the quarters, how many cents are left? The other sign answers that. Store it, then do the same with 10.'],
    code: `cents = int(input("How many cents? "))

`,
    tests: [nums('87 cents', [87], [3, 1, 0, 2]), nums('41 cents', [41], [1, 1, 1, 1]), nums('4 cents', [4], [0, 0, 0, 4]), nums('100 cents', [100], [4, 0, 0, 0])],
    wonder: 'Imagine a country with coins of 1, 3 and 4, and you need 6. Does "biggest coin first" still give the fewest coins?' },

  { id: 'leap', part: 'branching', title: 'The leap year puzzle',
    text: `<p>Most people think every fourth year is a leap year. The real rule has a twist:</p>
      <ul><li>a year that divides by 4 is a leap year</li><li>but if it divides by 100, it is not</li><li>but if it divides by 400, it is after all</li></ul>
      <p><b>Your job:</b> read a year and print <code>Leap year</code> or <code>Normal year</code>.</p>
      <p>Before you write anything, work out 2024, 1900 and 2000 by hand.</p>`,
    hints: ['"Divides by 4" means the remainder is 0. Which sign gives the remainder?', 'Think of the unfair discount. Which of the three rules is the hardest to pass? What happens if you ask it first?'],
    code: `year = int(input("Year? "))

`,
    tests: [says('2024', [2024], /^leap year$/im, 'Leap year'), says('2023', [2023], /^normal year$/im, 'Normal year'), says('1900', [1900], /^normal year$/im, 'Normal year'), says('2000', [2000], /^leap year$/im, 'Leap year')],
    wonder: 'Why would anyone make such a strange rule? Look up how long a year really is, down to the hour.' },

  { id: 'mystery', part: 'loops', title: 'The 3n + 1 mystery',
    text: `<p>Pick any whole number. If it is even, halve it. If it is odd, multiply by 3 and add 1. Keep going until you reach 1.</p>
      <p>Starting at 6: 3, 10, 5, 16, 8, 4, 2, 1. That took 8 steps.</p>
      <p>It has reached 1 for every number anyone has tried. <b>No one has ever proved that it always will.</b></p>
      <p><b>Your job:</b> read a starting number and print how many steps it takes. Make the number of steps the last thing you print.</p>`,
    hints: ['Do you know how many times the loop will run? That tells you for or while.', 'You need two things inside the loop: a branch that changes n, and something that counts.', 'Use // to halve, so n stays a whole number.'],
    code: `n = int(input("Start at? "))

`,
    tests: [{ label: 'Start at 6', input: [6], want: 8 }, { label: 'Start at 1', input: [1], want: 0 }, { label: 'Start at 7', input: [7], want: 16 }, { label: 'Start at 27', input: [27], want: 111 }],
    wonder: 'Run it with 27 and look at the history of n. How high does it climb? Which start below 100 takes the most steps? Could a program find out for you?' },

  { id: 'pyramid', part: 'pictures', title: 'The pyramid',
    text: `<p><b>Your job:</b> paint a pyramid, 6 rows tall.</p>
      <ul><li>row 0 has 2 squares, at columns 5 and 6</li><li>every row below is one square wider on each side</li><li>row 5 fills the whole width</li><li>rows 6 and 7 stay empty</li></ul>
      <p>Any color is fine. Don't write a line for each row: find the pattern.</p>`,
    hints: ['Make a small table on paper: row, first column, last column. Fill in rows 0, 1 and 2.', 'The first column goes 5, 4, 3. How do you get that from the row number?', 'Now do the same for the last column: 6, 7, 8.'],
    code: `from stage import paint

`,
    tests: [{ label: 'A pyramid of 6 rows', wall: 'pyramid' }],
    wonder: 'Can you turn it upside down by changing only one small thing?' },

  { id: 'mistakes', part: 'learning', title: 'Be the machine',
    text: `<p>The learning program needs a way to judge a rule. Build that piece yourself.</p>
      <p>The rule says: "they buy if it is this hot or hotter". This time the data is messy, so no rule gets everything right.</p>
      <p><b>Your job:</b> finish the loop, so the program prints how many of the 7 days the rule gets wrong.</p>`,
    hints: ['For each day there are two things to compare: what the rule says, and what really happened.', 'There are two ways to be wrong: the rule says yes but they didn\'t buy, or it says no but they did.'],
    code: `temps  = [50, 55, 61, 68, 75, 82, 90]
bought = ["no", "yes", "no", "yes", "yes", "no", "yes"]

rule = int(input("Buy at how many degrees? "))
mistakes = 0

for i in range(7):
    # temps[i] is how hot day i was, bought[i] is what happened
    pass

print("Mistakes:", mistakes)`,
    tests: [{ label: 'Rule 62', input: [62], want: 2 }, { label: 'Rule 50', input: [50], want: 3 }, { label: 'Rule 95', input: [95], want: 4 }],
    wonder: 'If the best rule still makes mistakes, is the rule bad, or is the data missing something? What else could decide whether someone buys ice cream?' }
].map(w => ({ ...w, kind: 'Write' }));

// One puzzle opens each theory page. Guess first, then find out.
const PUZZLES = {
  'read-values': { q: 'What does this print?', code: 'x = "3"\nprint(x * 4)', options: ['12', '3333', 'An error'], a: 1,
    why: 'The quotes make x a piece of text, not a number. Multiplying text repeats it. The type of a value decides what a sign like * means.' },
  'read-branching': { q: 'The color is green. What does this print?', code: 'color = "green"\n\nif color == "red" or "blue":\n    print("I like it")\nelse:\n    print("No thanks")', options: ['I like it', 'No thanks', 'An error'], a: 0,
    why: 'Python reads it as: (color == "red") or ("blue"). A piece of text that isn\'t empty counts as True, so this if always passes. You must write the whole question twice: color == "red" or color == "blue".' },
  'read-loops': { q: 'How many lines does this print?', code: 'for i in range(5):\n    print(i)\n    i = 10', options: ['1', '5', 'It never stops'], a: 1,
    why: 'Setting i to 10 does nothing lasting. On every trip, for hands i the next number from range and overwrites yours. In a while loop, changing the variable would matter a lot.' },
  'read-pictures': { q: 'How many lines does this print?', code: 'for a in range(3):\n    for b in range(a):\n        print(a, b)', options: ['3', '6', '9'], a: 0,
    why: 'The inner loop is a different length each time: 0 trips, then 1, then 2. That makes 3. An inner loop that depends on the outer one is how you draw shapes that aren\'t boxes.' },
  'read-learning': { q: 'At 50 and 61 degrees nobody bought ice cream. At 68 and 90 they did. What happens at 64?', options: ['They buy', 'They don\'t', 'Nobody can be sure'], a: 2,
    why: 'The examples don\'t say. The real cut-off could be anywhere between 61 and 68. A program that learns has to make its best guess there too, and more data makes that guess better.' }
};

const WONDERS = {
  order: 'One customer spends $49 and another spends $50. Work out what each one pays after the discount. Is there something odd about this shop?',
  boss: 'Is it ever cheaper to add one more item to your cart? Find two totals that prove it.',
  stairs: 'How many squares are painted in total? Can you work it out without counting them one by one?',
  guess: 'What is the smartest way to guess? How many guesses do you need at most for 1 to 100?'
};

// The order of the class. Things he probably knows sit in Extra.
PARTS.splice(PARTS.findIndex(p => p.id === 'homework'), 0, { id: 'extra', name: 'Extra' });
{
  const all = Object.fromEntries([...STEPS, ...WRITES].map(s => [s.id, s]));
  const extra = ['glue', 'both', 'scan', 'frame', 'free', 'mistakes'];
  const order = ['vscode', 'terminal', 'read-values', 'receipt', 'yours', 'swap', 'change', 'read-branching', 'fork', 'order', 'leap', 'read-loops', 'remember', 'mystery',
    'read-pictures', 'line', 'checks', 'pyramid', 'read-learning', 'learn', 'recap', ...extra, 'boss', 'stairs', 'guess'];
  for (const id of extra) { all[id].from = all[id].part; all[id].part = 'extra'; }
  for (const id in WONDERS) all[id].wonder = WONDERS[id];
  for (const id in PUZZLES) all[id].puzzle = PUZZLES[id];
  STEPS.splice(0, STEPS.length, ...order.map(id => all[id]));
}
