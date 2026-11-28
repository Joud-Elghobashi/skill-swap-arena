/* =====================================================
   questions.js - question banks for verify.html (Member 3: Maria)
   This file is only DATA. verify.js picks the questions,
   shows them and marks them.

   Drafted with AI assistance and reviewed by the team.
   Every Python answer was checked by running the code.

   Each attempt draws: 4 knowledge + 4 practice + 2 teaching
   (1 multiple-choice scenario + 1 written explanation).

   Question fields:
     id       unique name, e.g. "py-k1"
     part     "knowledge" | "practice" | "teaching"
     type     "choice"  - pick one option; answer = index of the right option (0 = first)
              "text"    - type a short answer; accept = list of right answers
                          (capitals, extra spaces and the final full stop are ignored)
              "number"  - type a number; answer = the number, tolerance = how far off is still right
              "compare" - two small designs (A and B) drawn from HTML; answer = 0 for A, 1 for B
              "staff"   - notes drawn on a music staff (SVG); notes = e.g. ["C4", "E4"]
              "listen"  - two notes played with the Web Audio API; notes = e.g. ["C4", "G4"]
              "written" - a short explanation, checked by key ideas + AI similarity
     prompt   the question
     code     (optional) lines of code shown under the question
     explain  shown after the attempt, so every question teaches something
   ===================================================== */

var QUESTION_BANKS = {

  python: {
    name: "Python Programming",
    about: "Python basics, reading code, finding bugs, and explaining ideas to a beginner.",
    questions: [

      /* ---------- KNOWLEDGE (6) ---------- */
      {
        id: "py-k1", part: "knowledge", type: "choice",
        prompt: "What does this return?",
        code: ["type(3.0)"],
        options: ["<class 'int'>", "<class 'float'>", "<class 'str'>", "<class 'number'>"],
        answer: 1,
        explain: "3.0 has a decimal point, so Python stores it as a float, even though its value is a whole number."
      },
      {
        id: "py-k2", part: "knowledge", type: "choice",
        prompt: "Which of these types can be changed after it is created (is mutable)?",
        options: ["tuple", "string", "list", "int"],
        answer: 2,
        explain: "Lists are mutable: you can add, remove or change items. Tuples, strings and ints cannot be changed in place."
      },
      {
        id: "py-k3", part: "knowledge", type: "choice",
        prompt: "What does this return?",
        code: ["len([1, [2, 3], 4])"],
        options: ["3", "4", "2", "An error"],
        answer: 0,
        explain: "The outer list has three items: 1, the inner list [2, 3], and 4. The inner list counts as one item."
      },
      {
        id: "py-k4", part: "knowledge", type: "choice",
        prompt: "Which keyword starts a function definition in Python?",
        options: ["func", "function", "define", "def"],
        answer: 3,
        explain: "Functions are defined with def, for example: def greet(name):"
      },
      {
        id: "py-k5", part: "knowledge", type: "choice",
        prompt: "What is the result of this expression?",
        code: ["7 // 2"],
        options: ["3.5", "3", "4", "1"],
        answer: 1,
        explain: "// is floor division: it divides and drops the decimal part, so 7 // 2 is 3. (7 / 2 would give 3.5.)"
      },
      {
        id: "py-k6", part: "knowledge", type: "choice",
        prompt: "How do you get the LAST item of a list called nums?",
        options: ["nums[-1]", "nums[len(nums)]", "nums.last()", "nums[0]"],
        answer: 0,
        explain: "Negative indexes count from the end, so nums[-1] is the last item. nums[len(nums)] is one past the end and raises an IndexError."
      },

      /* ---------- PRACTICE (6) ---------- */
      {
        id: "py-p1", part: "practice", type: "text",
        prompt: "What does this code print? Type the exact output.",
        code: ["x = 5", "x += 3", "print(x * 2)"],
        accept: ["16"],
        explain: "x starts at 5, x += 3 makes it 8, and 8 * 2 is 16."
      },
      {
        id: "py-p2", part: "practice", type: "choice",
        prompt: "What does this code print?",
        code: ["for i in range(1, 4):", "    print(i, end=\" \")"],
        options: ["1 2 3", "0 1 2 3", "1 2 3 4", "0 1 2"],
        answer: 0,
        explain: "range(1, 4) starts at 1 and stops BEFORE 4, so it gives 1, 2, 3. end=\" \" puts a space instead of a new line."
      },
      {
        id: "py-p3", part: "practice", type: "choice",
        prompt: "What does this code print?",
        code: ["words = [\"hi\", \"hello\", \"hey\"]", "print(words[1].upper())"],
        options: ["HI", "HELLO", "hello", "An error"],
        answer: 1,
        explain: "Indexes start at 0, so words[1] is \"hello\". .upper() turns it into \"HELLO\"."
      },
      {
        id: "py-p4", part: "practice", type: "choice",
        prompt: "What happens when this code runs?",
        code: [
          "def average(nums):",
          "    total = 0",
          "    for n in nums:",
          "        total = total + n",
          "    return total / len(nums)",
          "",
          "print(average([]))"
        ],
        options: ["It prints 0", "It prints None", "It raises a ZeroDivisionError", "It raises an IndexError"],
        answer: 2,
        explain: "The list is empty, so len(nums) is 0 and total / 0 raises ZeroDivisionError. A careful version checks for an empty list first."
      },
      {
        id: "py-p5", part: "practice", type: "choice",
        prompt: "This code does not run. Which line has the mistake?",
        code: ["numbers = [4, 8, 15]", "total = 0", "for n in numbers", "    total += n", "print(total)"],
        options: ["Line 1", "Line 2", "Line 3", "Line 4"],
        answer: 2,
        explain: "Line 3 is missing the colon at the end: for n in numbers:"
      },
      {
        id: "py-p6", part: "practice", type: "text",
        prompt: "What does this code print? Type the exact output.",
        code: ["d = {\"a\": 1, \"b\": 2}", "d[\"c\"] = d[\"a\"] + d[\"b\"]", "print(len(d))"],
        accept: ["3"],
        explain: "Line 2 adds a new key \"c\", so the dictionary now has three keys: a, b and c."
      },

      /* ---------- TEACHING READINESS: scenarios (4) ---------- */
      {
        id: "py-t1", part: "teaching", type: "choice",
        prompt: "A beginner thinks = and == mean the same thing. What is the best way to explain it?",
        options: [
          "Tell them == is just the newer way of writing =",
          "Explain that = stores a value in a variable, while == asks whether two values are equal and gives True or False, then show one short example of each",
          "Tell them to memorise the rule and move on",
          "Send them a link to the official Python documentation"
        ],
        answer: 1,
        explain: "Good teaching names the difference in plain words and backs it with a tiny example the learner can try."
      },
      {
        id: "py-t2", part: "teaching", type: "choice",
        prompt: "A learner's loop never stops: while x < 10: print(x). What is the best FIRST thing to do?",
        options: [
          "Rewrite the code for them",
          "Tell them while loops are bad and to always use for",
          "Ask them what changes the value of x each time the loop runs",
          "Tell them to restart the program"
        ],
        answer: 2,
        explain: "A guiding question lets the learner find the missing x += 1 themselves, which they will remember far better than a fix handed to them."
      },
      {
        id: "py-t3", part: "teaching", type: "choice",
        prompt: "Which order makes most sense for a complete beginner?",
        options: [
          "Functions, loops, variables, if statements",
          "Variables, if statements, loops, functions",
          "Loops, functions, if statements, variables",
          "If statements, functions, variables, loops"
        ],
        answer: 1,
        explain: "Each topic builds on the one before: you need variables to write conditions, conditions to control loops, and all three inside functions."
      },
      {
        id: "py-t4", part: "teaching", type: "choice",
        prompt: "A learner gets an IndentationError and is frustrated. What is the most helpful response?",
        options: [
          "Explain that Python uses indentation to group lines, and show the wrong and correct versions side by side",
          "Tell them the error message is not important",
          "Fix the spaces for them without saying anything",
          "Tell them to switch to another language"
        ],
        answer: 0,
        explain: "Explaining WHY Python cares about indentation, with a side-by-side example, turns the error into something they understand."
      },

      /* ---------- TEACHING READINESS: written (2) ----------
         keyIdeas: each inner list is ONE idea; mentioning any word in it counts.
         modelAnswer: used by the AI check to compare meaning. */
      {
        id: "py-w1", part: "teaching", type: "written",
        prompt: "In 2 to 4 sentences, explain to a complete beginner what a for loop does. Include a small example.",
        minWords: 20,
        keyIdeas: [
          ["repeat", "repeats", "again", "each", "every", "one by one", "one at a time"],
          ["list", "range", "items", "item", "sequence", "collection", "string"],
          ["for ", "example", "e.g.", "print("]
        ],
        modelAnswer: "A for loop repeats the same lines of code once for each item in a sequence, such as a list or a range of numbers. For example, for name in [\"Ali\", \"Sara\"]: print(name) prints each name one after the other.",
        explain: "A strong answer says the loop repeats code once per item, names what it loops over (a list or range), and gives a tiny example."
      },
      {
        id: "py-w2", part: "teaching", type: "written",
        prompt: "In 2 to 4 sentences, explain to a beginner the difference between a list and a tuple.",
        minWords: 20,
        keyIdeas: [
          ["change", "changed", "mutable", "modify", "add", "remove"],
          ["cannot", "can't", "immutable", "fixed", "not be changed"],
          ["[", "square", "(", "round", "bracket", "parenthes"]
        ],
        modelAnswer: "A list and a tuple both hold several items in order. A list can be changed after you create it, so you can add or remove items, while a tuple is fixed and cannot be changed. Lists use square brackets like [1, 2] and tuples use round brackets like (1, 2).",
        explain: "A strong answer says lists can change and tuples cannot, and shows the different brackets."
      }
    ]
  },


  /* =====================================================
     GRAPHIC DESIGN
     ===================================================== */
  design: {
    name: "Graphic Design",
    about: "Colour, typography, alignment, contrast and hierarchy, and judging real layouts.",
    questions: [

      /* ---------- KNOWLEDGE (6) ---------- */
      {
        id: "de-k1", part: "knowledge", type: "choice",
        prompt: "Complementary colours are colours that sit...",
        options: ["next to each other on the colour wheel", "opposite each other on the colour wheel",
                  "in the same hue at different lightness", "only in black and white"],
        answer: 1,
        explain: "Complementary colours are opposite on the colour wheel, so they create the strongest contrast."
      },
      {
        id: "de-k2", part: "knowledge", type: "choice",
        prompt: "Which pair is complementary?",
        options: ["Blue and green", "Red and pink", "Blue and orange", "Yellow and lime"],
        answer: 2,
        explain: "Blue and orange sit opposite each other on the colour wheel. The other pairs are neighbours (analogous)."
      },
      {
        id: "de-k3", part: "knowledge", type: "choice",
        prompt: "In typography, what is \"leading\"?",
        options: ["The space between letters", "The space between lines of text",
                  "How thick the letters are", "The first letter of a paragraph"],
        answer: 1,
        explain: "Leading (line spacing) is the vertical space between lines. The space between letters is called tracking."
      },
      {
        id: "de-k4", part: "knowledge", type: "choice",
        prompt: "What makes a font a serif font?",
        options: ["It is always bold", "It has small strokes at the ends of the letters",
                  "It looks handwritten", "Every letter has the same width"],
        answer: 1,
        explain: "Serifs are the small strokes (\"feet\") at the ends of letters, as in Times New Roman. Sans-serif means without them."
      },
      {
        id: "de-k5", part: "knowledge", type: "choice",
        prompt: "What does visual hierarchy mean?",
        options: ["Using as many colours as possible", "Putting everything the same size so it looks fair",
                  "Arranging elements so the most important one is noticed first", "Always centring every element"],
        answer: 2,
        explain: "Hierarchy guides the eye in order of importance, using size, weight, colour, contrast and position."
      },
      {
        id: "de-k6", part: "knowledge", type: "choice",
        prompt: "What is whitespace (negative space) in a design?",
        options: ["Wasted space that should be filled", "Only the white parts of an image",
                  "The empty space around and between elements, which helps the design breathe and read clearly",
                  "Space reserved for a logo"],
        answer: 2,
        explain: "Whitespace does not have to be white. It separates groups and gives important content room, which makes a design easier to read."
      },

      /* ---------- PRACTICE (6) ---------- */
      {
        id: "de-p1", part: "practice", type: "compare",
        prompt: "Which button is easier to read?",
        designs: [
          "<div style='padding:28px;background:#FFFFFF;text-align:center'><span style='display:inline-block;padding:12px 22px;border-radius:10px;background:#F1F1F1;color:#B5B5B5;font-weight:700'>Start a swap</span></div>",
          "<div style='padding:28px;background:#FFFFFF;text-align:center'><span style='display:inline-block;padding:12px 22px;border-radius:10px;background:#1C2D99;color:#FFFFFF;font-weight:700'>Start a swap</span></div>"
        ],
        answer: 1,
        explain: "B has strong contrast between the text and its background. A's light grey on near-white is hard to read, especially for people with low vision."
      },
      {
        id: "de-p2", part: "practice", type: "compare",
        prompt: "Which layout has the clearer visual hierarchy?",
        designs: [
          "<div style='padding:22px;background:#FFFFFF'><p style='margin:0 0 6px;font-size:15px'>Summer Coding Camp</p><p style='margin:0 0 6px;font-size:15px'>Learn Python in 5 days with friendly mentors.</p><p style='margin:0;font-size:15px'>Register by 1 June</p></div>",
          "<div style='padding:22px;background:#FFFFFF'><p style='margin:0 0 6px;font-size:26px;font-weight:800'>Summer Coding Camp</p><p style='margin:0 0 10px;font-size:14px;color:#59618A'>Learn Python in 5 days with friendly mentors.</p><p style='margin:0;font-size:14px;font-weight:700;color:#FF6B14'>Register by 1 June</p></div>"
        ],
        answer: 1,
        explain: "In B the title is clearly the most important line, the details are quieter, and the deadline stands out in colour. In A everything has the same weight, so nothing leads the eye."
      },
      {
        id: "de-p3", part: "practice", type: "compare",
        prompt: "Which card is better aligned?",
        designs: [
          "<div style='padding:22px;background:#FFFFFF;text-align:left'><p style='margin:0 0 6px;font-weight:800;font-size:18px'>Guitar Basics</p><p style='margin:0 0 12px;font-size:14px;color:#59618A'>With Omar · Saturdays</p><span style='display:inline-block;padding:8px 14px;border-radius:8px;background:#2F4BFF;color:#fff;font-size:13px;font-weight:700'>Request</span></div>",
          "<div style='padding:22px;background:#FFFFFF'><p style='margin:0 0 6px;font-weight:800;font-size:18px;text-align:center'>Guitar Basics</p><p style='margin:0 0 12px;font-size:14px;color:#59618A;text-align:right'>With Omar · Saturdays</p><span style='display:inline-block;margin-left:30px;padding:8px 14px;border-radius:8px;background:#2F4BFF;color:#fff;font-size:13px;font-weight:700'>Request</span></div>"
        ],
        answer: 0,
        explain: "A lines everything up on one left edge, so it looks organised. B mixes centre, right and an indented button, so the eye has no edge to follow."
      },
      {
        id: "de-p4", part: "practice", type: "compare",
        prompt: "Which design uses fonts better?",
        designs: [
          "<div style='padding:22px;background:#FFFFFF'><p style='margin:0 0 6px;font-family:Georgia,serif;font-style:italic;font-size:22px'>Bake Sale</p><p style='margin:0 0 6px;font-family:\"Courier New\",monospace;font-size:14px'>Friday, 2 pm, Main Hall</p><p style='margin:0;font-family:\"Comic Sans MS\",cursive;font-size:14px'>All money goes to charity</p></div>",
          "<div style='padding:22px;background:#FFFFFF'><p style='margin:0 0 6px;font-weight:800;font-size:22px'>Bake Sale</p><p style='margin:0 0 6px;font-size:14px'>Friday, 2 pm, Main Hall</p><p style='margin:0;font-size:14px;color:#59618A'>All money goes to charity</p></div>"
        ],
        answer: 1,
        explain: "B uses one font family with different weights and colours, which looks calm and consistent. A mixes three unrelated fonts, which looks messy and competes for attention."
      },
      {
        id: "de-p5", part: "practice", type: "choice",
        prompt: "A poster puts bright red text on a bright green background. What is the biggest problem?",
        options: ["The poster will print too slowly",
                  "Many people with red-green colour blindness will struggle to read it, and the colours seem to vibrate",
                  "Red and green are never allowed in design",
                  "There is no problem; bright colours always attract attention"],
        answer: 1,
        explain: "Red and green have similar lightness, so the text has weak contrast, and red-green colour blindness is common. Check designs in greyscale to test contrast."
      },
      {
        id: "de-p6", part: "practice", type: "compare",
        prompt: "Which form makes it clearer which label belongs to which box?",
        designs: [
          "<div style='padding:20px;background:#FFFFFF;font-size:14px'><p style='margin:0 0 4px;font-weight:700'>Name</p><div style='height:30px;border:2px solid #DCE0EE;border-radius:8px;margin-bottom:22px'></div><p style='margin:0 0 4px;font-weight:700'>Email</p><div style='height:30px;border:2px solid #DCE0EE;border-radius:8px'></div></div>",
          "<div style='padding:20px;background:#FFFFFF;font-size:14px'><p style='margin:0 0 14px;font-weight:700'>Name</p><div style='height:30px;border:2px solid #DCE0EE;border-radius:8px;margin-bottom:14px'></div><p style='margin:0 0 14px;font-weight:700'>Email</p><div style='height:30px;border:2px solid #DCE0EE;border-radius:8px'></div></div>"
        ],
        answer: 0,
        explain: "This is the principle of proximity. In A each label sits close to its own box and the two pairs are separated. In B every gap is the same, so a label could belong to the box above or below."
      },

      /* ---------- TEACHING READINESS: scenarios (4) ---------- */
      {
        id: "de-t1", part: "teaching", type: "choice",
        prompt: "A beginner's poster uses six bright colours and looks chaotic. What is the best advice?",
        options: ["Add even more colours to balance it",
                  "Pick 2 or 3 colours with one accent for the most important item, and show a before-and-after",
                  "Tell them colour does not matter",
                  "Redo the poster for them"],
        answer: 1,
        explain: "A small palette with one accent is an easy rule to apply, and a before-and-after shows why it works."
      },
      {
        id: "de-t2", part: "teaching", type: "choice",
        prompt: "A learner's text is hard to read on top of a busy photo. How do you help?",
        options: ["Tell them to never use photos",
                  "Explain contrast, then show two fixes: a dark see-through layer over the photo, or a solid box behind the text",
                  "Make the text smaller",
                  "Tell them to use a different photo without explaining"],
        answer: 1,
        explain: "Naming the problem (contrast) and showing practical fixes lets them solve it again next time."
      },
      {
        id: "de-t3", part: "teaching", type: "choice",
        prompt: "What is the most useful way to give feedback on a learner's design?",
        options: ["List every mistake you can find",
                  "Say it looks fine so they stay motivated",
                  "Start with what works, then suggest one or two specific changes and explain why",
                  "Compare it with a professional's work"],
        answer: 2,
        explain: "Specific, reasoned feedback on a few points is easier to act on than a long list or empty praise."
      },
      {
        id: "de-t4", part: "teaching", type: "choice",
        prompt: "How would you teach a beginner to align elements?",
        options: ["Tell them to trust their eye",
                  "Turn on a grid or guides and have them line every element up to the same edges",
                  "Centre everything, always",
                  "Skip alignment; it is an advanced topic"],
        answer: 1,
        explain: "Grids and guides make alignment visible and repeatable, so beginners can see the invisible lines designers use."
      },

      /* ---------- TEACHING READINESS: written (2) ---------- */
      {
        id: "de-w1", part: "teaching", type: "written",
        prompt: "In 2 to 4 sentences, explain visual hierarchy to a beginner and give one example.",
        minWords: 20,
        keyIdeas: [
          ["important", "first", "main", "priority", "notice", "attention", "order"],
          ["size", "bigger", "larger", "bold", "colour", "color", "contrast", "position", "weight"],
          ["example", "e.g.", "title", "heading", "poster", "button", "headline"]
        ],
        modelAnswer: "Visual hierarchy means arranging a design so people notice the most important thing first and then move through the rest in order. You create it with size, boldness, colour, contrast and position. For example, on a poster the event name is big and bold, the details are smaller, and the date is in an accent colour.",
        explain: "A strong answer says hierarchy controls what is seen first, names the tools (size, weight, colour, position), and gives an example."
      },
      {
        id: "de-w2", part: "teaching", type: "written",
        prompt: "In 2 to 4 sentences, explain to a beginner what contrast is and why it matters.",
        minWords: 20,
        keyIdeas: [
          ["difference", "different", "light", "dark", "opposite"],
          ["read", "readable", "see", "notice", "stand out", "accessib", "visible"],
          ["example", "e.g.", "text", "background", "button", "white", "black"]
        ],
        modelAnswer: "Contrast is the difference between elements, such as light against dark or big against small. It matters because strong contrast makes text easy to read and makes important things stand out. For example, dark text on a white background is easy to read, while light grey text on white is not.",
        explain: "A strong answer defines contrast as a difference, explains its effect on readability and emphasis, and gives a text-and-background example."
      }
    ]
  },


  /* =====================================================
     ENGLISH LANGUAGE
     ===================================================== */
  english: {
    name: "English Language",
    about: "Grammar, vocabulary, reading, correcting sentences and explaining rules clearly.",
    questions: [

      /* ---------- KNOWLEDGE (6) ---------- */
      {
        id: "en-k1", part: "knowledge", type: "choice",
        prompt: "Which sentence is correct?",
        options: ["She don't like coffee.", "She doesn't likes coffee.", "She doesn't like coffee.", "She not like coffee."],
        answer: 2,
        explain: "With he, she or it, use doesn't + the base verb: She doesn't like coffee."
      },
      {
        id: "en-k2", part: "knowledge", type: "choice",
        prompt: "Fill the gap: \"The company changed ___ logo last year.\"",
        options: ["it's", "its", "its'", "it is"],
        answer: 1,
        explain: "its (no apostrophe) shows possession. it's always means \"it is\" or \"it has\"."
      },
      {
        id: "en-k3", part: "knowledge", type: "choice",
        prompt: "Fill the gap: \"If I ___ you, I would apologise.\"",
        options: ["am", "were", "be", "will be"],
        answer: 1,
        explain: "Imaginary conditions use the past form, and formal English uses were for every person: If I were you..."
      },
      {
        id: "en-k4", part: "knowledge", type: "choice",
        prompt: "Which word means the same as \"reluctant\"?",
        options: ["eager", "unwilling", "confused", "careful"],
        answer: 1,
        explain: "Reluctant means unwilling or hesitant to do something."
      },
      {
        id: "en-k5", part: "knowledge", type: "choice",
        prompt: "Which word is an adverb?",
        options: ["quick", "quickness", "quickly", "quicker"],
        answer: 2,
        explain: "Adverbs describe how an action is done, and many end in -ly: she ran quickly."
      },
      {
        id: "en-k6", part: "knowledge", type: "choice",
        prompt: "Fill the gap: \"She has ___ three emails this morning.\"",
        options: ["wrote", "writed", "written", "writing"],
        answer: 2,
        explain: "The present perfect uses has/have + the past participle. The past participle of write is written."
      },

      /* ---------- PRACTICE (6) ---------- */
      {
        id: "en-p1", part: "practice", type: "text",
        prompt: "Rewrite the sentence correctly:",
        code: ["He go to school every day."],
        accept: ["He goes to school every day."],
        explain: "With he, she or it in the present simple, the verb takes -s: He goes."
      },
      {
        id: "en-p2", part: "practice", type: "text",
        prompt: "Rewrite the sentence correctly:",
        code: ["There is many reasons to learn English."],
        accept: ["There are many reasons to learn English."],
        explain: "\"Reasons\" is plural, so the verb must be plural: There are."
      },
      {
        id: "en-p3", part: "practice", type: "text",
        prompt: "Rewrite the sentence correctly:",
        code: ["I have seen him yesterday."],
        accept: ["I saw him yesterday."],
        explain: "\"Yesterday\" is a finished time, so use the past simple (saw), not the present perfect (have seen)."
      },
      {
        id: "en-p4", part: "practice", type: "text",
        prompt: "Rewrite the sentence correctly:",
        code: ["She is more taller than her brother."],
        accept: ["She is taller than her brother."],
        explain: "Short adjectives already add -er, so \"more\" is not needed: taller, not more taller."
      },
      {
        id: "en-p5", part: "practice", type: "choice",
        prompt: "Read the text, then answer.",
        code: ["Mona planned to study at the library, but it closed early for",
               "maintenance. She went to a café instead, where she finished her",
               "essay before dinner."],
        options: ["She prefers cafés to libraries", "The library closed early",
                  "Her friends were at the café", "She wanted to eat dinner there"],
        answer: 1,
        explain: "The text says the library closed early for maintenance, so she went to the café instead."
      },
      {
        id: "en-p6", part: "practice", type: "choice",
        prompt: "Which sentence uses the comma correctly?",
        options: ["After the lecture, we went home.", "After, the lecture we went home.",
                  "After the lecture we, went home.", "After the, lecture we went home."],
        answer: 0,
        explain: "A comma goes after an introductory phrase (After the lecture), before the main clause."
      },

      /* ---------- TEACHING READINESS: scenarios (4) ---------- */
      {
        id: "en-t1", part: "teaching", type: "choice",
        prompt: "A learner keeps saying \"I am agree.\" What is the best way to correct it?",
        options: ["Say \"wrong\" and move on",
                  "Explain that agree is already a verb, so it does not need am, then practise \"I agree\" and \"I don't agree\" in a few sentences",
                  "Ignore it; people will understand",
                  "Give them a long list of verbs to memorise"],
        answer: 1,
        explain: "Explaining the reason (agree is a verb) plus quick practice fixes the pattern, not just one sentence."
      },
      {
        id: "en-t2", part: "teaching", type: "choice",
        prompt: "A learner is too nervous to speak in case they make mistakes. What helps most?",
        options: ["Correct every single mistake immediately",
                  "Start with short, low-pressure speaking tasks and correct only the important mistakes afterwards",
                  "Let them only write, never speak",
                  "Tell them mistakes are embarrassing so they try harder"],
        answer: 1,
        explain: "Confidence grows with safe practice. Interrupting every error makes nervous learners stop talking."
      },
      {
        id: "en-t3", part: "teaching", type: "choice",
        prompt: "How would you explain the difference between \"I lost my keys\" and \"I have lost my keys\"?",
        options: ["They are exactly the same",
                  "Use a timeline: the first is a finished past event; the second focuses on the result now (the keys are still missing)",
                  "Tell them to always use the first one",
                  "Say the second one is only American English"],
        answer: 1,
        explain: "A timeline shows the key idea of the present perfect: a past action connected to now."
      },
      {
        id: "en-t4", part: "teaching", type: "choice",
        prompt: "A learner repeats the same grammar mistake in every essay. What is the best next step?",
        options: ["Mark it wrong again each time",
                  "Show them the pattern in their own sentences, explain the rule once, and give three short practice sentences",
                  "Stop checking their grammar",
                  "Rewrite their essays for them"],
        answer: 1,
        explain: "Pointing to their own examples and practising the rule on purpose breaks a habit faster than repeated red marks."
      },

      /* ---------- TEACHING READINESS: written (2) ---------- */
      {
        id: "en-w1", part: "teaching", type: "written",
        prompt: "In 2 to 4 sentences, explain to a learner the difference between \"their\", \"there\" and \"they're\", with examples.",
        minWords: 20,
        keyIdeas: [
          ["belong", "belongs", "own", "owns", "possess", "possession"],
          ["place", "location", "there is", "there are", "over there"],
          ["they are", "contraction", "short for", "shortened"]
        ],
        modelAnswer: "Their shows that something belongs to a group of people, as in \"their car\". There talks about a place or says that something exists, as in \"over there\" or \"there are two books\". They're is short for \"they are\", as in \"they're late\".",
        explain: "A strong answer gives the meaning of each word (belonging, place, they are) with a short example of each."
      },
      {
        id: "en-w2", part: "teaching", type: "written",
        prompt: "In 2 to 4 sentences, explain to a learner when to use \"a\" and when to use \"an\".",
        minWords: 20,
        keyIdeas: [
          ["vowel"],
          ["consonant"],
          ["sound", "sounds", "hour", "university", "an apple", "a book", "an egg", "an umbrella"]
        ],
        modelAnswer: "Use \"an\" before a word that starts with a vowel sound and \"a\" before a word that starts with a consonant sound, as in \"an apple\" and \"a book\". It depends on the sound, not the letter, so we say \"an hour\" and \"a university\".",
        explain: "A strong answer mentions vowel and consonant SOUNDS, with examples like an hour and a university."
      }
    ]
  },


  /* =====================================================
     MATHEMATICS
     ===================================================== */
  math: {
    name: "Mathematics",
    about: "Algebra, equations, percentages, spotting mistakes in solutions and explaining methods.",
    questions: [

      /* ---------- KNOWLEDGE (6) ---------- */
      {
        id: "ma-k1", part: "knowledge", type: "choice",
        prompt: "What is the slope of the line y = 3x − 2?",
        options: ["−2", "3", "2", "−3"],
        answer: 1,
        explain: "In y = mx + c, m is the slope. Here m = 3 (and −2 is where the line crosses the y-axis)."
      },
      {
        id: "ma-k2", part: "knowledge", type: "choice",
        prompt: "What are the solutions of x² = 9?",
        options: ["x = 3 only", "x = −3 only", "x = 3 or x = −3", "x = 4.5"],
        answer: 2,
        explain: "Both 3 × 3 and (−3) × (−3) equal 9, so there are two solutions."
      },
      {
        id: "ma-k3", part: "knowledge", type: "choice",
        prompt: "Which is equal to (a + b)²?",
        options: ["a² + b²", "a² + 2ab + b²", "2a + 2b", "a² + ab + b²"],
        answer: 1,
        explain: "(a + b)(a + b) = a² + ab + ba + b² = a² + 2ab + b². Forgetting the 2ab is a very common mistake."
      },
      {
        id: "ma-k4", part: "knowledge", type: "choice",
        prompt: "What is 2⁻³?",
        options: ["−8", "−6", "1/8", "1/6"],
        answer: 2,
        explain: "A negative power means 1 divided by the positive power: 2⁻³ = 1 / 2³ = 1/8."
      },
      {
        id: "ma-k5", part: "knowledge", type: "choice",
        prompt: "Which of these numbers is prime?",
        options: ["21", "27", "17", "39"],
        answer: 2,
        explain: "17 can only be divided by 1 and itself. 21 = 3 × 7, 27 = 3 × 9 and 39 = 3 × 13."
      },
      {
        id: "ma-k6", part: "knowledge", type: "choice",
        prompt: "What is 2 + 3 × 4?",
        options: ["20", "14", "24", "9"],
        answer: 1,
        explain: "Multiplication comes before addition: 3 × 4 = 12, then 2 + 12 = 14."
      },

      /* ---------- PRACTICE (6) ---------- */
      {
        id: "ma-p1", part: "practice", type: "number",
        prompt: "Solve for x: 3x + 7 = 22",
        answer: 5, tolerance: 0,
        explain: "Subtract 7 from both sides: 3x = 15. Divide by 3: x = 5."
      },
      {
        id: "ma-p2", part: "practice", type: "number",
        prompt: "What is 20% of 85?",
        answer: 17, tolerance: 0,
        explain: "20% = 0.2, and 0.2 × 85 = 17."
      },
      {
        id: "ma-p3", part: "practice", type: "number",
        prompt: "What is the mean (average) of 4, 8, 15, 16 and 23?",
        answer: 13.2, tolerance: 0.01,
        explain: "Add them: 4 + 8 + 15 + 16 + 23 = 66. Divide by how many there are: 66 ÷ 5 = 13.2."
      },
      {
        id: "ma-p4", part: "practice", type: "number",
        prompt: "x + y = 10 and x − y = 4. What is x?",
        answer: 7, tolerance: 0,
        explain: "Add the two equations: 2x = 14, so x = 7 (and then y = 3)."
      },
      {
        id: "ma-p5", part: "practice", type: "choice",
        prompt: "A student solved 2(x − 3) = 10 like this. Which step is wrong?",
        code: ["Step 1:  2x − 3 = 10", "Step 2:  2x = 13", "Step 3:  x = 6.5"],
        options: ["Step 1", "Step 2", "Step 3", "No step is wrong"],
        answer: 0,
        explain: "The 2 must multiply BOTH terms in the bracket: 2(x − 3) = 2x − 6. The right answer is x = 8."
      },
      {
        id: "ma-p6", part: "practice", type: "number",
        prompt: "After a 25% discount, a shirt costs 120 AED. What was the original price in AED?",
        answer: 160, tolerance: 0,
        explain: "After 25% off you pay 75% of the price: 0.75 × price = 120, so price = 120 ÷ 0.75 = 160 AED."
      },

      /* ---------- TEACHING READINESS: scenarios (4) ---------- */
      {
        id: "ma-t1", part: "teaching", type: "choice",
        prompt: "A learner says 0.45 is bigger than 0.5 \"because 45 is bigger than 5\". What is the best response?",
        options: ["Tell them they are wrong and give the answer",
                  "Write 0.5 as 0.50 so both have two decimal places, or compare them as 45 fils and 50 fils",
                  "Tell them decimals are too advanced for now",
                  "Ask them to use a calculator"],
        answer: 1,
        explain: "Making the place values match (or using money) shows WHY 0.50 is bigger, which fixes the misunderstanding."
      },
      {
        id: "ma-t2", part: "teaching", type: "choice",
        prompt: "A learner can follow steps to solve equations but does not understand why we \"do the same to both sides\". How do you explain it?",
        options: ["Say it is just the rule",
                  "Use a balance scale: an equation is balanced, and it stays balanced only if both sides change in the same way",
                  "Show a harder equation",
                  "Tell them understanding is not needed for exams"],
        answer: 1,
        explain: "The balance picture gives meaning to the rule, so learners can apply it to new types of equations."
      },
      {
        id: "ma-t3", part: "teaching", type: "choice",
        prompt: "A learner's answer is wrong because of a sign mistake. What is the best way to help?",
        options: ["Point to the exact line and fix it for them",
                  "Ask them to put their answer back into the original equation to check it, so they find the error themselves",
                  "Tell them to be more careful",
                  "Give them the full worked solution"],
        answer: 1,
        explain: "Checking by substitution is a habit they can use on every problem, not just this one."
      },
      {
        id: "ma-t4", part: "teaching", type: "choice",
        prompt: "What is the best way to introduce fractions to a young beginner?",
        options: ["Start with the rules for adding fractions",
                  "Start with real objects, such as sharing a pizza or a chocolate bar, before writing symbols",
                  "Start with the definition of a rational number",
                  "Skip to decimals instead"],
        answer: 1,
        explain: "Concrete examples first, then pictures, then symbols: learners understand what 3/4 MEANS before using rules."
      },

      /* ---------- TEACHING READINESS: written (2) ---------- */
      {
        id: "ma-w1", part: "teaching", type: "written",
        prompt: "In 2 to 4 sentences, explain to a beginner why we cannot divide by zero.",
        minWords: 20,
        keyIdeas: [
          ["multiply", "multiplied", "times", "multiplication", "undo", "opposite", "check"],
          ["no number", "no answer", "impossible", "cannot", "can't", "undefined", "not defined", "does not work"],
          ["example", "e.g.", "share", "groups", "6", "10"]
        ],
        modelAnswer: "Division asks which number, multiplied by the divisor, gives the starting number. For 6 ÷ 0 we would need a number that times 0 equals 6, but anything times 0 is 0, so there is no answer. That is why dividing by zero is undefined.",
        explain: "A strong answer links division to multiplication, shows no number can work, and uses a small example."
      },
      {
        id: "ma-w2", part: "teaching", type: "written",
        prompt: "In 2 to 4 sentences, explain to a beginner what a letter like x means in algebra.",
        minWords: 20,
        keyIdeas: [
          ["unknown", "missing", "don't know", "do not know", "stands for", "represents", "placeholder", "mystery"],
          ["find", "solve", "value", "work out", "figure out"],
          ["example", "e.g.", "x +", "x =", "="]
        ],
        modelAnswer: "In algebra, a letter like x stands for a number we do not know yet. Solving the equation means working out which value makes it true. For example, in x + 3 = 10 the value of x is 7, because 7 + 3 = 10.",
        explain: "A strong answer says x stands for an unknown number, that solving finds its value, and gives an example."
      }
    ]
  },


  /* =====================================================
     MUSIC (theory and listening)
     This checks music THEORY and ear training, not how well
     someone plays an instrument.
     ===================================================== */
  music: {
    name: "Music",
    about: "Music theory: notes, scales, chords, rhythm, reading notation and recognising intervals by ear. It does not test playing an instrument.",
    questions: [

      /* ---------- KNOWLEDGE (6) ---------- */
      {
        id: "mu-k1", part: "knowledge", type: "choice",
        prompt: "In 4/4 time, how many beats does a whole note last?",
        options: ["1", "2", "3", "4"],
        answer: 3,
        explain: "A whole note lasts 4 beats, a half note 2, and a quarter note 1."
      },
      {
        id: "mu-k2", part: "knowledge", type: "choice",
        prompt: "In 3/4 time, how many beats are in each bar?",
        options: ["3", "4", "2", "6"],
        answer: 0,
        explain: "The top number gives the beats per bar (3), and the bottom number 4 means each beat is a quarter note."
      },
      {
        id: "mu-k3", part: "knowledge", type: "choice",
        prompt: "How many sharps or flats are in the C major scale?",
        options: ["None", "One sharp", "One flat", "Two sharps"],
        answer: 0,
        explain: "C major uses only the white keys on a piano: C D E F G A B."
      },
      {
        id: "mu-k4", part: "knowledge", type: "choice",
        prompt: "Which notes make a C major chord?",
        options: ["C – E♭ – G", "C – E – G", "C – F – A", "C – D – E"],
        answer: 1,
        explain: "A major chord is the root, the major third and the fifth: C, E and G. C – E♭ – G is C minor."
      },
      {
        id: "mu-k5", part: "knowledge", type: "choice",
        prompt: "What does a sharp (♯) do to a note?",
        options: ["Makes it louder", "Raises it by a semitone (half step)",
                  "Lowers it by a semitone", "Makes it shorter"],
        answer: 1,
        explain: "A sharp raises a note by one semitone. A flat (♭) lowers it by one semitone."
      },
      {
        id: "mu-k6", part: "knowledge", type: "choice",
        prompt: "A4 has a frequency of 440 Hz. What is the frequency of A5, one octave higher?",
        options: ["450 Hz", "660 Hz", "880 Hz", "220 Hz"],
        answer: 2,
        explain: "Going up an octave doubles the frequency: 440 × 2 = 880 Hz."
      },

      /* ---------- PRACTICE (6) ---------- */
      {
        id: "mu-p1", part: "practice", type: "staff",
        prompt: "Which note is shown on the treble staff?",
        notes: ["G4"],
        options: ["E", "G", "B", "D"],
        answer: 1,
        explain: "The second line from the bottom of the treble staff is G. The lines from the bottom are E, G, B, D, F."
      },
      {
        id: "mu-p2", part: "practice", type: "staff",
        prompt: "Which chord is shown?",
        notes: ["C4", "E4", "G4"],
        options: ["C major", "A minor", "G major", "F major"],
        answer: 0,
        explain: "The notes are C (on the ledger line below the staff), E and G, which make a C major chord."
      },
      {
        id: "mu-p3", part: "practice", type: "listen",
        prompt: "Press play and listen to the two notes. What is the interval between them?",
        notes: ["C4", "G4"],
        options: ["Major third", "Perfect fourth", "Perfect fifth", "Octave"],
        answer: 2,
        explain: "C up to G is a perfect fifth (7 semitones). It sounds open and stable, like the start of \"Twinkle, Twinkle, Little Star\"."
      },
      {
        id: "mu-p4", part: "practice", type: "listen",
        prompt: "Press play and listen to the two notes. What is the interval between them?",
        notes: ["C4", "C5"],
        options: ["Major third", "Perfect fifth", "Octave", "Perfect fourth"],
        answer: 2,
        explain: "C4 to C5 is an octave (12 semitones): the same note name, higher. The two notes blend almost into one."
      },
      {
        id: "mu-p5", part: "practice", type: "listen",
        prompt: "Press play and listen to the two notes. What is the interval between them?",
        notes: ["C4", "E4"],
        options: ["Major third", "Perfect fifth", "Octave", "Minor second"],
        answer: 0,
        explain: "C up to E is a major third (4 semitones), the bright first step of a major chord."
      },
      {
        id: "mu-p6", part: "practice", type: "choice",
        prompt: "In 4/4 time, a bar has a half note and a quarter note. Which ONE note completes the bar?",
        options: ["A whole note", "A half note", "A quarter note", "An eighth note"],
        answer: 2,
        explain: "Half (2 beats) + quarter (1 beat) = 3 beats, so one more quarter note (1 beat) makes 4."
      },

      /* ---------- TEACHING READINESS: scenarios (4) ---------- */
      {
        id: "mu-t1", part: "teaching", type: "choice",
        prompt: "A beginner cannot hear the difference between major and minor chords. What helps most?",
        options: ["Tell them some people just cannot hear it",
                  "Play the same chord in major then minor many times, describe them as brighter and darker as a starting hint, and practise with short pairs",
                  "Give them a written definition of a minor third",
                  "Skip chords and move on"],
        answer: 1,
        explain: "Repeated side-by-side listening with a simple description trains the ear far better than definitions alone."
      },
      {
        id: "mu-t2", part: "teaching", type: "choice",
        prompt: "A learner keeps speeding up while playing. What is the best advice?",
        options: ["Play faster so it sounds exciting",
                  "Practise slowly with a metronome, then raise the speed a little at a time",
                  "Ignore tempo until they are advanced",
                  "Only practise the easy parts"],
        answer: 1,
        explain: "A metronome gives steady feedback, and building speed gradually keeps the timing accurate."
      },
      {
        id: "mu-t3", part: "teaching", type: "choice",
        prompt: "How would you start teaching a beginner to read notes on the treble staff?",
        options: ["Teach all the notes, ledger lines and clefs in one lesson",
                  "Start with a few notes and a memory aid such as \"Every Good Boy Does Fine\" for the lines, then add more",
                  "Tell them to learn by ear and skip reading",
                  "Give them a full piece of music to work out"],
        answer: 1,
        explain: "Small steps with a memory aid (E G B D F for the lines) make note reading manageable."
      },
      {
        id: "mu-t4", part: "teaching", type: "choice",
        prompt: "A learner finds music theory boring and wants to quit. What is the best approach?",
        options: ["Tell them theory is required, so they must continue",
                  "Connect each theory idea to a song they already like, so they hear why it matters",
                  "Stop teaching theory completely",
                  "Give them more exercises"],
        answer: 1,
        explain: "Linking theory to music they love shows its purpose and keeps them motivated."
      },

      /* ---------- TEACHING READINESS: written (2) ---------- */
      {
        id: "mu-w1", part: "teaching", type: "written",
        prompt: "In 2 to 4 sentences, explain to a beginner what the time signature 4/4 means.",
        minWords: 20,
        keyIdeas: [
          ["beat", "beats", "count", "counts", "pulse"],
          ["bar", "bars", "measure", "measures"],
          ["quarter", "crotchet", "top", "bottom", "number"]
        ],
        modelAnswer: "The time signature 4/4 tells you how the beats are grouped. The top number means there are four beats in each bar, and the bottom number means each beat is a quarter note. So you count 1, 2, 3, 4 in every bar.",
        explain: "A strong answer explains both numbers: beats per bar (top) and the note value of one beat (bottom)."
      },
      {
        id: "mu-w2", part: "teaching", type: "written",
        prompt: "In 2 to 4 sentences, explain to a beginner the difference between a major and a minor chord.",
        minWords: 20,
        keyIdeas: [
          ["third", "middle note", "middle", "semitone", "half step", "lower", "flat"],
          ["happy", "bright", "sad", "dark", "mood", "feel", "sound"],
          ["example", "e.g.", "c major", "c minor", "e flat", "e♭"]
        ],
        modelAnswer: "Both chords use three notes: a root, a third and a fifth. In a minor chord the middle note, the third, is one semitone lower than in a major chord. This makes major chords sound bright and minor chords sound darker. For example, C major is C E G and C minor is C E flat G.",
        explain: "A strong answer says the third is lowered by a semitone, describes the change in mood, and gives an example."
      }
    ]
  }
};
