// Everything the student sees. No solutions live here: this file ships to the student.
const PARTS = [
  { id: 'values', name: 'Values' }, { id: 'branching', name: 'Branching' }, { id: 'loops', name: 'Loops' },
  { id: 'pictures', name: 'Pictures' }, { id: 'learning', name: 'Learning' }, { id: 'homework', name: 'Take home' }
];
const num = (label, input, want) => ({ label, input, want });

const STEPS = [
  { id: 'receipt', part: 'values', kind: 'Watch', title: 'What does the computer remember?',
    text: `<p>You know what a variable is now. Here you get to look inside a program while it uses them.</p>
      <p>Read this code, but don't run it yet. Make a guess first.</p>`,
    guess: { q: 'What does the last line print?', options: ['total is still 12', 'total is still 20'], a: 0,
      why: '<code>total</code> was worked out once, when quantity was 3. It stored the answer, 12, and forgot the recipe. Changing quantity later does not reach back and change it.' },
    after: `<p><b>Try it:</b> add one line so the last print shows 20.</p>`,
    code: `item = "notebook"
price = 4
quantity = 3
total = price * quantity
print(item, "costs", total)

quantity = 5
print("total is still", total)` },

  { id: 'glue', part: 'values', kind: 'Solve', title: 'The checkout that can\'t add',
    text: `<p>Run this and type <b>5</b>, then <b>5</b> again. The total is not what a shop would charge.</p>
      <p>Look at the boxes under Memory. Each one says what <b>type</b> of value it holds.</p>
      <p><b>Your job:</b> fix the program so it adds the prices.</p>`,
    hints: ['Look at the quote marks around "5" in Memory. Is it a number or a piece of text?', 'input() always gives back text. Which function turns text into a whole number?'],
    code: `first = input("First price? ")
second = input("Second price? ")
total = first + second
print("Total:", total)`,
    tests: [num('Prices 5 and 5', [5, 5], 10), num('Prices 12 and 30', [12, 30], 42)] },

  { id: 'yours', part: 'values', kind: 'Explore', title: 'Now look inside your own program',
    text: `<p>Paste your shopping cart program here and run it. Drag the timeline and watch your own code think.</p>
      <p>While you drag, look for:</p>
      <ul><li>a variable that changes many times</li><li>a line that runs more than once (see the counts beside the line numbers)</li><li>a line that never runs</li></ul>
      <p>If you don't have it with you, use the small cart that is already here.</p>`,
    code: `# Paste your own shopping cart over this one
cart_total = 0
shopping = True

while shopping:
    item = input("Item (or done): ")
    if item == "done":
        shopping = False
    else:
        price = int(input("Price: "))
        cart_total = cart_total + price
        print("Added", item)

print("You owe", cart_total)` },

  { id: 'fork', part: 'branching', kind: 'Watch', title: 'This has a name: branching',
    text: `<p>You already use <code>if</code> and <code>else</code>. Here is the "one of many" pattern from the last page with real values in it.</p>
      <p>Watch the Decision panel when you run it. It shows each condition, and whether Python even looked at it.</p>`,
    guess: { q: 'With total = 62, how many of the three "discount =" lines run?', options: ['One', 'Two', 'All three'], a: 0,
      why: '62 is at least 50, and it is also at least 20. But Python takes the first path that is True and skips the rest of the fork without checking it.' },
    after: `<p><b>Try it:</b> change total to 50, then 20, then 19. Guess the discount each time before you run it.</p>`,
    code: `total = 62

if total >= 50:
    discount = 10
elif total >= 20:
    discount = 5
else:
    discount = 0

print("You save", discount, "dollars")` },

  { id: 'order', part: 'branching', kind: 'Solve', title: 'The unfair discount',
    text: `<p>The shop promises <b>$10 off</b> at $50 or more, and <b>$5 off</b> at $20 or more. A customer who spent $62 got only $5 off and is not happy.</p>
      <p>There is no error message. The code runs fine and gives the wrong answer. That is called a <b>logic bug</b>.</p>
      <p><b>Your job:</b> find it with the timeline, then fix it.</p>`,
    hints: ['Run it with 62 and step to the first condition. Is it True? What happens to the rest of the fork?', 'Which question should be asked first: the hard one to pass or the easy one?'],
    code: `total = int(input("Cart total? "))

if total >= 20:
    discount = 5
elif total >= 50:
    discount = 10
else:
    discount = 0

print("You save", discount)`,
    tests: [num('Cart total 62', [62], 10), num('Cart total 50', [50], 10), num('Cart total 20', [20], 5), num('Cart total 19', [19], 0)] },

  { id: 'both', part: 'branching', kind: 'Solve', title: 'Free delivery',
    text: `<p>Two conditions can be joined with <code>and</code> or <code>or</code>.</p>
      <ul><li><code>and</code> is True when both sides are True</li><li><code>or</code> is True when at least one side is True</li></ul>
      <p><b>Your job:</b> print <code>Free delivery</code> if the total is $35 or more, or if the customer is a member. Everyone else sees <code>Delivery is 5 dollars</code>.</p>`,
    hints: ['You need one if, one else, and one joined condition.', 'Write both comparisons in full: total against 35, and member against "yes".'],
    code: `total = int(input("Cart total? "))
member = input("Member? (yes/no) ")

# Write your branch here
`,
    tests: [
      { label: 'Total 40, not a member', input: [40, 'no'], text: /free delivery/i, not: /5 dollars/i, say: 'Free delivery' },
      { label: 'Total 10, member', input: [10, 'yes'], text: /free delivery/i, not: /5 dollars/i, say: 'Free delivery' },
      { label: 'Total 35, not a member', input: [35, 'no'], text: /free delivery/i, not: /5 dollars/i, say: 'Free delivery' },
      { label: 'Total 10, not a member', input: [10, 'no'], text: /5 dollars/i, not: /free/i, say: 'Delivery is 5 dollars' }] },

  { id: 'remember', part: 'loops', kind: 'Watch', title: 'A loop that remembers',
    text: `<p>This is the running total pattern. <code>saved</code> is the <b>accumulator</b>: it carries something from one iteration to the next. Your cart total is one too.</p>`,
    guess: { q: 'What number is on the last line it prints?', options: ['5', '6', '15'], a: 2,
      why: 'saved goes 0, 1, 3, 6, 10, 15. Look at its history under Memory. Also notice that range(1, 6) stops before 6.' },
    after: `<p><b>Try it:</b> move <code>saved = 0</code> inside the loop. Guess what breaks, then run it.</p>`,
    code: `saved = 0

for day in range(1, 6):
    saved = saved + day
    print("Day", day, "saved", saved)` },

  { id: 'scan', part: 'loops', kind: 'Solve', title: 'Scan until the cart is empty',
    text: `<p>A <code>for</code> loop is good when you know how many times to go around. At a checkout you don't, so use <code>while</code>.</p>
      <p><b>Your job:</b> keep asking for prices until the cashier types 0, then print the total. Replace all three lines inside the loop. The <code>break</code> is only there to stop this unfinished version from running forever.</p>
      <p>If your loop never ends, press Stop. It happens to everyone.</p>`,
    hints: ['Inside the loop, two things must happen: the total grows, and a new price is asked for.', 'If nothing inside the loop changes price, the condition can never become False.'],
    code: `total = 0
price = int(input("Price (0 to finish): "))

while price != 0:
    # add this price to the total
    # ask for the next price
    break

print("Total:", total)`,
    tests: [num('Prices 5, 10, 3', [5, 10, 3, 0], 18), num('One price, 7', [7, 0], 7), num('Empty cart', [0], 0)] },

  { id: 'line', part: 'pictures', kind: 'Watch', title: 'Loops can draw',
    text: `<p>This wall has 12 columns and 8 rows. <code>paint(col, row, color)</code> fills one square. Counting starts at 0, in the top left corner.</p>
      <p>Point at a square on the wall to see its column and row.</p>
      <p><b>Try it:</b></p>
      <ul><li>move the line to the bottom row</li><li>make it go down the wall, not across</li><li>make it go diagonally</li></ul>`,
    code: `from stage import paint

for col in range(12):
    paint(col, 3, "tomato")` },

  { id: 'checks', part: 'pictures', kind: 'Watch', title: 'A loop, a loop and a branch',
    text: `<p>Put a loop inside a loop and you visit every square. Put a branch in the middle and the code decides each square's color.</p>
      <p>You used <code>%</code> for the leftover cents. Here it answers a different question: is this number even?</p>`,
    guess: { q: 'What color is the square at column 3, row 2?', options: ['Gold', 'Teal'], a: 1,
      why: '3 + 2 is 5, and 5 % 2 is 1, not 0. The condition is False, so the else path paints it teal.' },
    after: `<p><b>Try it:</b> change the 2 to a 3. Then try <code>col % 2</code> or <code>row &gt; col</code> as the whole condition.</p>`,
    code: `from stage import paint

for row in range(8):
    for col in range(12):
        if (row + col) % 2 == 0:
            paint(col, row, "gold")
        else:
            paint(col, row, "teal")` },

  { id: 'frame', part: 'pictures', kind: 'Solve', title: 'Frame the wall',
    text: `<p><b>Your job:</b> paint every square on the outside edge one color, and every square inside another color.</p>
      <p>The loops are ready. You only need the right condition.</p>`,
    hints: ['A square is on the edge if it is in the top row, the bottom row, the first column or the last column.', 'Four small conditions, joined with the word you used for free delivery.', 'The last column is 11, not 12, and the last row is 7.'],
    code: `from stage import paint

for row in range(8):
    for col in range(12):
        # Is this square on the edge?
        paint(col, row, "gold")`,
    tests: [{ label: 'The wall has a frame', wall: 'frame' }] },

  { id: 'free', part: 'pictures', kind: 'Explore', title: 'Make the wall yours',
    text: `<p>No task here. Make something you like: a flag, a sunset, a creeper, your initials.</p>
      <p>Colors you can use: tomato, gold, teal, orange, hotpink, skyblue, navy, white, black, limegreen, purple, and many more. <code>clear()</code> wipes the wall.</p>`,
    code: `from stage import paint, clear

for row in range(8):
    for col in range(12):
        if row < 3:
            paint(col, row, "orange")
        elif row < 5:
            paint(col, row, "hotpink")
        else:
            paint(col, row, "navy")

# the sun
paint(5, 3, "gold")
paint(6, 3, "gold")` },

  { id: 'learn', part: 'learning', kind: 'Watch', title: 'What if the program found the rule?',
    text: `<p>All class, <b>you</b> picked the numbers in the conditions, like 50 and 20 for the discounts. Here nobody does.</p>
      <p>The program has seven days of records: how hot it was, and whether a customer bought ice cream. It tries every rule from 45 to 94 degrees, counts the mistakes each one makes, and keeps the best.</p>
      <p>Finding a rule from examples is the basic idea of <b>machine learning</b>. It is built from the same things you used today: loops, branches and an accumulator. Lists, the square brackets, come next class.</p>
      <p><b>Try it:</b> change some records and see what it learns.</p>`,
    code: `temps  = [50, 55, 61, 68, 75, 82, 90]
bought = ["no", "no", "no", "yes", "yes", "yes", "yes"]

best_rule = 0
fewest_mistakes = 99

for rule in range(45, 95):
    mistakes = 0
    for i in range(7):
        if temps[i] >= rule:
            guess = "yes"
        else:
            guess = "no"
        if guess != bought[i]:
            mistakes = mistakes + 1

    if mistakes < fewest_mistakes:
        fewest_mistakes = mistakes
        best_rule = rule

print("I learned: they buy at", best_rule, "degrees or more")
print("Mistakes:", fewest_mistakes)` },

  { id: 'recap', part: 'learning', kind: 'Recap', title: 'Explain it back', recap: true,
    text: `<p>Say each answer out loud before you pick one.</p>`,
    quiz: [
      { q: 'Choosing one path out of several is called…', options: ['branching', 'iterating', 'casting'], a: 0 },
      { q: 'A variable that grows on each trip around a loop is…', options: ['a condition', 'an accumulator', 'a type'], a: 1 },
      { q: 'What does input() always give you?', options: ['a number', 'text', 'whatever was typed, as its own type'], a: 1 },
      { q: 'In an if / elif / else fork, how many paths run?', options: ['every one that is True', 'only the first that is True', 'the last one that is True'], a: 1 }],
    code: `# Write one small program that uses a loop AND a branch.
# Anything you like.
` },

  { id: 'boss', part: 'homework', kind: 'Solve', title: 'The smart checkout',
    text: `<p>Everything from today in one program. Write it in VS Code and run it from the terminal. When it works, paste it here to check it.</p>
      <ol><li>Ask for prices until someone types 0, and add them up.</li><li>If the total is 50 or more, take 10% off.</li><li>If not, but it is 20 or more, take 5% off.</li><li>Print what the customer pays.</li></ol>`,
    hints: ['Get step 1 working and run it before you start step 2.', '10% off is the same as paying 0.90 of the price: total * 0.90', 'Remember the unfair discount. Which condition goes first?'],
    code: `# The smart checkout
total = 0
`,
    tests: [num('Prices 30, 40', [30, 40, 0], 63), num('Price 50', [50, 0], 45), num('Price 20', [20, 0], 19), num('Price 10', [10, 0], 10)] },

  { id: 'stairs', part: 'homework', kind: 'Solve', title: 'Build the stairs',
    text: `<p><b>Your job:</b> paint a staircase, going down to the right. Row 0 has 1 square, row 1 has 2, and so on until row 7 has 8.</p>
      <p>Leave the other squares empty. Any color is fine.</p>`,
    hints: ['Write down which columns are painted in row 0, row 1 and row 2. What is the link between the row number and the last column?', 'You can check every square with a branch, or make the inner range depend on row.'],
    code: `from stage import paint

`,
    tests: [{ label: 'A staircase of 8 steps', wall: 'stairs' }] },

  { id: 'guess', part: 'homework', kind: 'Solve', title: 'Guess the number',
    text: `<p><b>Your job:</b> make a guessing game. Keep asking until the player finds the secret number. After each guess print <code>Too high</code>, <code>Too low</code> or <code>Got it</code>.</p>
      <p>When it works, swap the 37 for <code>random.randint(1, 100)</code>, put <code>import random</code> at the top and play against it. (Check your answer while it is still 37.)</p>`,
    hints: ['You don\'t know how many guesses there will be. Which kind of loop fits?', 'Three possible replies means three paths.'],
    code: `secret = 37

`,
    tests: [
      { label: 'Guesses 50, 20, 37', input: [50, 20, 37], seq: ['too high', 'too low', 'got it'] },
      { label: 'Right the first time', input: [37], seq: ['got it'] }] }
];

const CLASSES = [
  ['How programs think', 'Values, branching, loops, pictures'],
  ['Lists', 'Give your cart a memory for every item'],
  ['Working with text', 'Take words apart and build secret codes'],
  ['Functions', 'Teach Python new words of your own'],
  ['Dictionaries', 'Look up any price by its name'],
  ['Catching bugs', 'Read errors and handle bad input'],
  ['Project: Cart 2.0', 'Rebuild your shopping cart from scratch'],
  ['Files', 'Save your work and load it tomorrow'],
  ['Chance and simulation', 'Roll a million dice in a second'],
  ['Search and sort', 'Why some programs are fast'],
  ['Objects', 'Design your own kinds of things'],
  ['Pictures as numbers', 'Edit a photo with a loop'],
  ['Data and charts', 'Ask questions of real data'],
  ['Project: a program that learns', 'Your bridge to machine learning']
];
