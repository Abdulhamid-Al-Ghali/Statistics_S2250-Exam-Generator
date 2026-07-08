// ---------- S2250 question bank + generators ----------
"use strict";

const CHAPTERS = {
  c1: { name: "Probability Basics", color: "blue" },
  c2: { name: "Random Variables", color: "purple" },
  c3: { name: "Mathematical Expectation", color: "green" },
  c4: { name: "Discrete Distributions", color: "orange" },
  c5: { name: "Continuous Distributions", color: "red" }
};

// Build labeled options: correct value + [{v, why}] mistakes. Returns {opts, ans, why}
function buildOptsL(correct, correctWhy, labeled, formatter) {
  const f = formatter || (v => fmt(v));
  const cs = f(correct);
  const seen = new Set([cs]);
  const list = [];
  for (const it of labeled) {
    const s = f(it.v);
    if (!seen.has(s)) { seen.add(s); list.push({ s, why: it.why }); }
    if (list.length === 3) break;
  }
  let bump = 1;
  while (list.length < 3) {
    const s = f(typeof correct === "number" ? correct * (1 + 0.4 * bump) + 0.013 * bump : correct);
    if (!seen.has(s)) { seen.add(s); list.push({ s, why: "A calculation slip \u2014 redo the computation with the formula shown." }); }
    bump++; if (bump > 40) break;
  }
  const all = shuffle([{ s: cs, why: correctWhy }].concat(list));
  return { opts: all.map(o => o.s), ans: all.findIndex(o => o.s === cs), why: all.map(o => o.why) };
}

const JOINT_TABLE = "<table><tr><th>Y \\ X</th><th>0</th><th>1</th><th>2</th></tr>" +
  "<tr><td><b>0</b></td><td>0.10</td><td>0.08</td><td>0.14</td></tr>" +
  "<tr><td><b>1</b></td><td>0.04</td><td>0.20</td><td>0.06</td></tr>" +
  "<tr><td><b>2</b></td><td>0.02</td><td>0.06</td><td>0.30</td></tr></table>";

const SEEDS = [
// ===================== Chapter 1: Probability Basics =====================
{ id:"s101", ch:"c1", top:"Counting \u2014 product rule", dif:"easy", sty:"td", tmpl:"menu",
  q:"How many different menus can you compose with 3 starters, 2 main courses and 4 desserts?",
  opts:["9","24","12","14"], ans:1,
  steps:["Each menu = one starter AND one main AND one dessert.","Independent successive choices \u2192 multiplication rule.","Total = 3 \u00d7 2 \u00d7 4 = 24."],
  why:["9 adds 3 + 2 + 4 \u2014 addition is for OR choices, not AND choices.","Correct: multiply the number of options at each stage.","12 multiplies only 3 \u00d7 4 and forgets the main courses.","14 has no counting meaning here \u2014 it mixes addition and multiplication."],
  tip:"When choices are made together (AND), multiply. When they are alternatives (OR), add.",
  form:"n\u2081 \u00d7 n\u2082 \u00d7 \u2026 \u00d7 n\u2096" },
{ id:"s102", ch:"c1", top:"Permutations", dif:"easy", sty:"exam", tmpl:"prizes",
  q:"In how many ways can three different prizes be awarded among 9 contestants if no person receives more than one prize?",
  opts:["504","84","27","no answer"], ans:0,
  steps:["Prizes are different \u2192 order matters \u2192 permutation.","P(9,3) = 9 \u00d7 8 \u00d7 7.","= 504."],
  why:["Correct: arrangement of 3 people out of 9 where order matters.","84 = C(9,3) treats the prizes as identical \u2014 but gold, silver, bronze are different.","27 = 3\u00b3 counts prizes to people with repetition and in the wrong direction.","There is a valid answer (504)."],
  tip:"Different prizes / positions / ranks \u21d2 order matters \u21d2 permutations, not combinations.",
  form:"P(n,r) = n!/(n\u2212r)!" },
{ id:"s103", ch:"c1", top:"Arrangements with constraints", dif:"medium", sty:"exam",
  q:"How many ways can the letters of the word <i>triangle</i> be arranged if <b>ran</b> must be next to each other in any order?",
  opts:["8!","3 \u00d7 6!","6 \u00d7 6!","no answer"], ans:2,
  steps:["Glue r, a, n into one block \u2192 the block + 5 remaining letters = 6 units.","The 6 units arrange in 6! ways.","Inside the block, r, a, n arrange in 3! = 6 ways.","Total = 3! \u00d7 6! = 6 \u00d7 6!."],
  why:["8! ignores the constraint \u2014 that counts all arrangements of 8 letters.","3 \u00d7 6! uses 3 instead of 3! = 6 for the arrangements inside the block.","Correct: block trick \u2192 3! \u00d7 6!.","There is a valid answer (6 \u00d7 6!)."],
  tip:"\u201cMust stay together\u201d \u21d2 treat the group as ONE block, then multiply by the arrangements inside the block.",
  form:"(units)! \u00d7 (block size)!" },
{ id:"s104", ch:"c1", top:"Arrangements with constraints", dif:"hard", sty:"exam",
  q:"Four couples are to be seated in a row. The probability that each husband sits next to his wife is:",
  opts:["2/3","4!/8!","1/105","1/2"], ans:2,
  steps:["Favourable: glue each couple \u2192 4 blocks arrange in 4! ways; each couple internally in 2 ways \u2192 4! \u00d7 2\u2074 = 384.","Total: 8 people in a row \u2192 8! = 40320.","P = 384/40320 = 1/105."],
  why:["2/3 is not derived from any correct count here.","4!/8! forgets the 2\u2074 internal arrangements of the couples.","Correct: (4! \u00d7 2\u2074)/8! = 1/105.","1/2 ignores the counting entirely."],
  tip:"With couple-together problems, never forget the 2 ways each couple can sit inside its block.",
  form:"P = (k! \u00d7 2\u1d4f)/n!" },
{ id:"s105", ch:"c1", top:"Sampling without replacement", dif:"easy", sty:"td",
  q:"A fuse box contains 20 fuses, of which 5 are defective. If 2 fuses are selected at random and removed in succession without replacement, what is the probability that both fuses are defective?",
  opts:["1/19","1/16","5/76","1/20"], ans:0,
  steps:["P(1st defective) = 5/20.","After removing one defective: 4 defective remain out of 19.","P = (5/20) \u00d7 (4/19) = 20/380 = 1/19."],
  why:["Correct: multiply and update the counts after the first draw.","1/16 = (5/20)\u00b2 wrongly assumes replacement.","5/76 = (5/20)(5/19) forgets that one defective was already removed.","1/20 is just a guess from the numbers given."],
  tip:"\u201cWithout replacement\u201d \u21d2 both the favourable count AND the total shrink on the next draw.",
  form:"P(A\u2229B) = P(A) \u00d7 P(B|A)" },
{ id:"s106", ch:"c1", top:"Conditional probability", dif:"medium", sty:"td", tmpl:"condprob",
  q:"The probability that a flight departs on time is 0.83, that it arrives on time is 0.82, and that it departs and arrives on time is 0.78. Find the probability that the plane arrives on time given that it departed on time.",
  opts:["0.9398","0.9512","0.6806","0.78"], ans:0,
  steps:["We need P(A|D) where A = arrives on time, D = departs on time.","P(A|D) = P(A\u2229D)/P(D).","= 0.78/0.83 \u2248 0.9398."],
  why:["Correct: divide the joint probability by the probability of the GIVEN event.","0.9512 = 0.78/0.82 divides by P(A) \u2014 that is P(D|A), the reversed condition.","0.6806 = 0.83 \u00d7 0.82 assumes independence, which is not given.","0.78 is the joint probability, not the conditional one."],
  tip:"In P(A|B), always divide by the probability of what comes AFTER the bar.",
  form:"P(A|B) = P(A\u2229B)/P(B)" },
{ id:"s107", ch:"c1", top:"Reliability of systems", dif:"hard", sty:"td",
  q:"An electrical system works if components A and B work and at least one of C or D works. Reliabilities: A = 0.9, B = 0.9, C = 0.8, D = 0.8, all independent. The probability that the entire system works is:",
  opts:["0.7776","0.5184","0.81","0.96"], ans:0,
  steps:["Series part: P(A\u2229B) = 0.9 \u00d7 0.9 = 0.81.","Parallel part: P(C\u222aD) = 1 \u2212 (1\u22120.8)(1\u22120.8) = 1 \u2212 0.04 = 0.96.","System = 0.81 \u00d7 0.96 = 0.7776."],
  why:["Correct: series parts multiply; parallel parts use the complement of all failing.","0.5184 multiplies all four \u2014 that would require C AND D, but only one is needed.","0.81 is only the A\u2013B part; the C/D branch was ignored.","0.96 is only the C/D part; A and B were ignored."],
  tip:"Parallel components: compute 1 \u2212 P(all fail). Never multiply reliabilities of parallel branches directly.",
  form:"P(C\u222aD) = 1 \u2212 P(C\u2032)P(D\u2032)" },
{ id:"s108", ch:"c1", top:"Bayes theorem", dif:"medium", sty:"td", tmpl:"bayes2",
  q:"Three machines A, B and C produce 50%, 30% and 20% of the products in a factory. The percentages of defective products are 3%, 4% and 5% respectively. A product is selected at random and found defective. What is the probability that it was made by machine A?",
  opts:["0.4054","0.03","0.015","0.3243"], ans:0,
  steps:["P(D) = 0.5(0.03) + 0.3(0.04) + 0.2(0.05) = 0.015 + 0.012 + 0.010 = 0.037.","Bayes: P(A|D) = P(A)P(D|A)/P(D) = 0.015/0.037.","\u2248 0.4054."],
  why:["Correct: numerator = branch through A; denominator = total probability of defective.","0.03 is P(D|A) \u2014 the reversed conditional, not P(A|D).","0.015 is only the numerator P(A\u2229D); you must divide by P(D).","0.3243 = 0.012/0.037 is the answer for machine B, not A."],
  tip:"Bayes problems: build a tree, compute every branch, divide the wanted branch by the total.",
  form:"P(A|D) = P(A)P(D|A) / \u03a3 P(A\u1d62)P(D|A\u1d62)" },
{ id:"s109", ch:"c1", top:"Bayes \u2014 medical test", dif:"hard", sty:"td",
  q:"3% of a population has hepatitis. If a person is sick, the test is positive with probability 95%. If healthy, the test is positive with probability 10%. What is the probability that a person is sick given that the test is positive?",
  opts:["0.2271","0.95","0.0285","0.7729"], ans:0,
  steps:["P(+) = 0.03(0.95) + 0.97(0.10) = 0.0285 + 0.097 = 0.1255.","P(sick|+) = 0.0285/0.1255.","\u2248 0.2271."],
  why:["Correct: even a good test gives a small P(sick|+) when the disease is rare.","0.95 is P(+|sick) \u2014 the famous reversed-conditional trap.","0.0285 is the joint probability P(sick \u2229 +); it still must be divided by P(+).","0.7729 is P(healthy|+), the complement of the wanted answer."],
  tip:"Never confuse P(+|sick) with P(sick|+). Bayes flips the condition using the total probability of +.",
  form:"P(S|+) = P(S)P(+|S)/P(+)" },
// ===================== Chapter 2: Random Variables =====================
{ id:"s201", ch:"c2", top:"Normalizing a PMF", dif:"easy", sty:"td",
  q:"Determine the value of c so that f(x) = c(x\u00b2 + 4) for x = 0, 1, 2, 3 is a probability distribution function.",
  opts:["1/30","1/25","1/16","1/13"], ans:0,
  steps:["Values of x\u00b2 + 4: x=0 \u2192 4, x=1 \u2192 5, x=2 \u2192 8, x=3 \u2192 13.","Sum = 4 + 5 + 8 + 13 = 30.","c \u00d7 30 = 1 \u2192 c = 1/30."],
  why:["Correct: total probability must equal 1, so c = 1/sum.","1/25 misses the x = 3 term partially (wrong sum).","1/16 sums only 4 + 4 + 8 (arithmetic slip).","1/13 uses only the largest term instead of the sum."],
  tip:"For \u201cfind c\u201d questions: sum (discrete) or integrate (continuous) and set the result equal to 1.",
  form:"\u03a3 f(x) = 1" },
{ id:"s202", ch:"c2", top:"CDF of a continuous r.v.", dif:"medium", sty:"td",
  q:"A continuous random variable X (hours in units of 100) has density f(x) = x for 0 < x < 1 and f(x) = 2 \u2212 x for 1 \u2264 x < 2. The probability that a family runs their vacuum cleaner less than 120 hours (X < 1.2) is:",
  opts:["0.68","0.32","0.5","0.72"], ans:0,
  steps:["P(X < 1.2) = \u222b\u2080\u00b9 x dx + \u222b\u2081\u00b9\u02d9\u00b2 (2\u2212x) dx.","First part = 1/2. Second part = [2x \u2212 x\u00b2/2] from 1 to 1.2 = 0.18.","Total = 0.5 + 0.18 = 0.68."],
  why:["Correct: split the integral at x = 1 where the density changes formula.","0.32 is P(X > 1.2), the complement.","0.5 integrates only up to 1 and forgets the piece from 1 to 1.2.","0.72 uses the wrong antiderivative on the second piece."],
  tip:"Piecewise densities: always split the integral exactly at the break points.",
  form:"P(a<X<b) = \u222b\u2090\u1d47 f(x)dx" },
{ id:"s203", ch:"c2", top:"Distribution of trials", dif:"medium", sty:"td",
  q:"A woman has 15 keys and only one opens her door. She tries keys at random, discarding those that fail. If X is the number of trials needed, then P(X = 4) is:",
  opts:["1/15","0.0813","1/12","4/15"], ans:0,
  steps:["X = 4 means: fail, fail, fail, then success.","P = (14/15)(13/14)(12/13)(1/12).","Everything cancels \u2192 1/15."],
  why:["Correct: without replacement each trial updates the counts; the product telescopes to 1/15.","0.0813 = (14/15)\u00b3(1/15) treats trials as with replacement (geometric), but failed keys are discarded.","1/12 is only the last factor \u2014 the three failures must also happen.","4/15 has no probabilistic meaning here."],
  tip:"Keys discarded \u21d2 NOT geometric. Each position is equally likely: P(X = k) = 1/n.",
  form:"P(X=k) = 1/n (random order, no replacement)" },
{ id:"s204", ch:"c2", top:"CDF with jumps", dif:"medium", sty:"exam",
  q:"T has CDF F(x) = 0 for x < 1, 1/4 for 1 \u2264 x < 3, 1/2 for 3 \u2264 x < 5, 3/4 for 5 \u2264 x < 7 and 1 for x \u2265 7. Then P(T = 5) equals:",
  opts:["1/4","1/2","3/4","0"], ans:0,
  steps:["For a discrete r.v., P(T = a) = jump of F at a.","P(T = 5) = F(5) \u2212 F(5\u207b) = 3/4 \u2212 1/2.","= 1/4."],
  why:["Correct: the probability at a point equals the size of the CDF jump there.","1/2 is F(5\u207b), the value just before the jump.","3/4 is F(5), the value at 5 \u2014 not the jump.","0 would be true for a continuous r.v., but this CDF has jumps."],
  tip:"Step CDF \u21d2 discrete r.v. \u21d2 point probabilities = jumps. Smooth CDF \u21d2 P(X=a) = 0.",
  form:"P(X=a) = F(a) \u2212 F(a\u207b)" },
{ id:"s205", ch:"c2", top:"Joint distribution table", dif:"medium", sty:"exam",
  q:"Let X and Y be discrete random variables with joint distribution:" + JOINT_TABLE + "P(X \u2264 1, Y = 1) is equal to:",
  opts:["0.04","0.30","0.20","0.24"], ans:3,
  steps:["X \u2264 1 and Y = 1 selects cells (X=0,Y=1) and (X=1,Y=1).","= 0.04 + 0.20.","= 0.24."],
  why:["0.04 takes only the cell (0,1) and forgets (1,1).","0.30 sums the whole Y = 1 row (that is P(Y=1)).","0.20 takes only the cell (1,1).","Correct: add exactly the cells satisfying both conditions."],
  tip:"With joint tables, mark exactly which cells satisfy ALL the conditions, then add them.",
  form:"P((X,Y)\u2208A) = \u03a3 cells in A" },
{ id:"s206", ch:"c2", top:"Conditional from joint table", dif:"hard", sty:"exam",
  q:"Using the same joint distribution:" + JOINT_TABLE + "P(X \u2265 1 | Y = 0) is equal to:",
  opts:["0.5","0.6875","0.28","0.30"], ans:1,
  steps:["P(Y = 0) = 0.10 + 0.08 + 0.14 = 0.32.","P(X \u2265 1, Y = 0) = 0.08 + 0.14 = 0.22.","P(X\u22651|Y=0) = 0.22/0.32 = 0.6875."],
  why:["0.5 guesses without computing the row total.","Correct: conditional = joint cells / marginal of the given row.","0.28 is close to 0.22 + rounding confusion \u2014 the joint, not the conditional.","0.30 is P(Y=1), an unrelated marginal."],
  tip:"Conditioning on Y = y \u21d2 divide by the row total P(Y = y), not by the grand total 1.",
  form:"P(X\u2208A|Y=y) = P(X\u2208A, Y=y)/P(Y=y)" },
{ id:"s207", ch:"c2", top:"Hypergeometric-type distribution", dif:"easy", sty:"td",
  q:"A shipment of 7 television sets contains 2 defective sets. A hotel purchases 3 sets at random. If X is the number of defective sets purchased, P(X = 1) is:",
  opts:["4/7","2/7","1/7","3/7"], ans:0,
  steps:["Choose 1 defective from 2 and 2 good from 5: C(2,1)C(5,2) = 2 \u00d7 10 = 20.","Total: C(7,3) = 35.","P = 20/35 = 4/7."],
  why:["Correct: hypergeometric counting \u2014 favourable combinations over total combinations.","2/7 forgets to choose the 2 good sets.","1/7 = C(2,2)C(5,1)/35 is P(X = 2).","3/7 is not a valid count here."],
  tip:"Sampling without replacement from two groups \u21d2 hypergeometric: choose from each group separately.",
  form:"P(X=k) = C(K,k)C(N\u2212K,n\u2212k)/C(N,n)" },
{ id:"s208", ch:"c2", top:"CDF of waiting time", dif:"easy", sty:"td", tmpl:"expcdf",
  q:"The waiting time in hours between successive speeders has CDF F(x) = 1 \u2212 e^(\u22128x) for x \u2265 0. The probability of waiting less than 12 minutes (0.2 h) is:",
  opts:["0.7981","0.2019","0.8647","0.5"], ans:0,
  steps:["Convert: 12 min = 0.2 hours.","P(X < 0.2) = F(0.2) = 1 \u2212 e^(\u22128\u00d70.2) = 1 \u2212 e^(\u22121.6).","\u2248 1 \u2212 0.2019 = 0.7981."],
  why:["Correct: plug into the CDF after converting minutes to hours.","0.2019 is e^(\u22121.6), the complement P(X > 0.2).","0.8647 uses x = 0.25 h (15 min) \u2014 wrong unit conversion.","0.5 ignores the exponential model."],
  tip:"Always convert time units so they match the rate in the exponent before substituting.",
  form:"F(x) = 1 \u2212 e^(\u2212\u03bbx)" },
{ id:"s209", ch:"c2", top:"Piecewise PDF \u2192 probability", dif:"hard", sty:"exam",
  q:"X has density f(x) = x + 1 for \u22121 \u2264 x < 0, f(x) = 1 \u2212 x for 0 \u2264 x < 1, and 0 elsewhere. Then P(\u22120.5 < X < 0.5) equals:",
  opts:["0.75","0.5","0.25","0.875"], ans:0,
  steps:["By symmetry, P(\u22120.5<X<0.5) = 2 \u00d7 \u222b\u2080\u2070\u02d9\u2075 (1\u2212x)dx.","\u222b\u2080\u2070\u02d9\u2075 (1\u2212x)dx = [x \u2212 x\u00b2/2]\u2080\u2070\u02d9\u2075 = 0.5 \u2212 0.125 = 0.375.","Total = 2 \u00d7 0.375 = 0.75."],
  why:["Correct: split (or use symmetry of the triangular density) and integrate.","0.5 integrates only one side of the triangle.","0.25 computes the complement of one tail only.","0.875 integrates up to 0.5 from \u22121 (wrong lower bound)."],
  tip:"Sketch piecewise densities \u2014 the triangle picture makes bounds and symmetry obvious.",
  form:"P(a<X<b) = \u222b\u2090\u1d47 f(x)dx" },
// ===================== Chapter 3: Mathematical Expectation =====================
{ id:"s301", ch:"c3", top:"Variance via E(X\u00b2)", dif:"hard", sty:"exam",
  q:"Let X be a random variable with E(X + 1/2) = 1 and E[(X \u2212 3)\u00b2] = 9. Then V(2X + 1) is:",
  opts:["11/12","7/10","14/3","11"], ans:3,
  steps:["E(X) + 1/2 = 1 \u2192 E(X) = 1/2.","E[(X\u22123)\u00b2] = E(X\u00b2) \u2212 6E(X) + 9 = 9 \u2192 E(X\u00b2) = 6E(X) = 3.","V(X) = 3 \u2212 (1/2)\u00b2 = 2.75.","V(2X+1) = 4 \u00d7 2.75 = 11."],
  why:["11/12 divides instead of multiplying by a\u00b2 = 4.","7/10 comes from using E(X)\u00b2 in place of E(X\u00b2).","14/3 uses V(2X+1) = 2V(X) + 1 \u2014 the classic linearity error.","Correct: expand, find E(X) and E(X\u00b2), then V(aX+b) = a\u00b2V(X)."],
  tip:"Adding a constant never changes variance; multiplying by a multiplies variance by a\u00b2.",
  form:"V(aX+b) = a\u00b2V(X); V(X) = E(X\u00b2) \u2212 [E(X)]\u00b2" },
{ id:"s302", ch:"c3", top:"Variance of a linear combination", dif:"medium", sty:"exam", tmpl:"linvar",
  q:"Let X and Y be two independent variables with Var(X) = 0.2 and Var(Y) = 0.5. Then Var(5X \u2212 2Y) is:",
  opts:["7","5","4","3"], ans:0,
  steps:["Var(aX + bY) = a\u00b2Var(X) + b\u00b2Var(Y) for independent X, Y.","= 25(0.2) + 4(0.5).","= 5 + 2 = 7."],
  why:["Correct: coefficients get squared; the minus sign disappears because (\u22122)\u00b2 = 4.","5 keeps only the X part.","4 subtracts the variances \u2014 variances of independent variables always ADD.","3 = 25(0.2) \u2212 4(0.5) subtracts because of the minus sign; squaring kills the sign."],
  tip:"Even for aX \u2212 bY, the variances add: the coefficient is squared, so the sign vanishes.",
  form:"V(aX+bY) = a\u00b2V(X) + b\u00b2V(Y) (indep.)" },
{ id:"s303", ch:"c3", top:"Mean and variance from moments", dif:"medium", sty:"td",
  q:"Given E(X + 4) = 10 and E[(X + 4)\u00b2] = 116, the variance of X is:",
  opts:["16","52","10","25"], ans:0,
  steps:["E(X) = 10 \u2212 4 = 6.","E[(X+4)\u00b2] = E(X\u00b2) + 8E(X) + 16 = 116 \u2192 E(X\u00b2) = 116 \u2212 48 \u2212 16 = 52.","V(X) = 52 \u2212 36 = 16."],
  why:["Correct: expand the square, isolate E(X\u00b2), then apply the variance shortcut.","52 is E(X\u00b2), not the variance \u2014 you still must subtract [E(X)]\u00b2.","10 is E(X + 4), not related to the variance.","25 would be V(X) if E(X\u00b2) were 61; it is an expansion slip."],
  tip:"V(X) = E(X\u00b2) \u2212 [E(X)]\u00b2 \u2014 memorize this shortcut, it appears in every exam.",
  form:"V(X) = E(X\u00b2) \u2212 [E(X)]\u00b2" },
{ id:"s304", ch:"c3", top:"Chebyshev's theorem", dif:"medium", sty:"td", tmpl:"cheb",
  q:"X is a random variable with mean 13 and variance 25 (distribution unknown). An approximation (lower bound) for P(5 < X < 21) is:",
  opts:["at least 0.609","at most 0.609","exactly 0.609","at least 0.391"], ans:0,
  steps:["\u03c3 = 5 and the interval is 13 \u00b1 8, so k = 8/5 = 1.6.","Chebyshev: P(|X\u2212\u03bc| < k\u03c3) \u2265 1 \u2212 1/k\u00b2 = 1 \u2212 1/2.56.","= 0.609\u2026 \u2192 the probability is AT LEAST 0.609."],
  why:["Correct: Chebyshev gives a lower bound valid for ANY distribution.","Chebyshev bounds from below, not above.","It is an inequality \u2014 the exact value is unknown without the distribution.","0.391 is 1/k\u00b2, the bound on the TAILS, not the centre."],
  tip:"Chebyshev = guaranteed minimum for P(\u03bc\u2212k\u03c3 < X < \u03bc+k\u03c3). Use it when the distribution is NOT given.",
  form:"P(|X\u2212\u03bc| < k\u03c3) \u2265 1 \u2212 1/k\u00b2" },
{ id:"s305", ch:"c3", top:"Variance with covariance", dif:"hard", sty:"td",
  q:"X and Y have variances \u03c3\u00b2X = 5 and \u03c3\u00b2Y = 3, and cov(X,Y) = 1. The variance of Z = \u22122X + 4Y \u2212 3 is:",
  opts:["52","68","84","23"], ans:0,
  steps:["V(aX + bY + c) = a\u00b2V(X) + b\u00b2V(Y) + 2ab\u00b7cov(X,Y).","a = \u22122, b = 4: 4(5) + 16(3) + 2(\u22122)(4)(1).","= 20 + 48 \u2212 16 = 52."],
  why:["Correct: keep the SIGN of a and b in the covariance term 2ab\u00b7cov.","68 forgets the covariance term entirely.","84 uses +16 instead of \u221216 \u2014 sign error in 2ab.","23 forgets to square the coefficients."],
  tip:"The constant c never matters; the covariance term keeps the sign of a\u00d7b.",
  form:"V(aX+bY) = a\u00b2V(X)+b\u00b2V(Y)+2ab\u00b7cov(X,Y)" },
{ id:"s306", ch:"c3", top:"Linear combination \u2014 solve for coefficients", dif:"hard", sty:"exam",
  q:"X and Y are independent with means \u03bcX = 1, \u03bcY = 2 and standard deviations \u03c3X = 2, \u03c3Y = 3. Let Z = aX + bY + 1. If \u03bcZ = 1 and \u03c3Z = 2, possible values of a and b are:",
  opts:["a = 4/5 and b = \u22122/5","a = 4/5 and b = 2/5","a = \u22124/5 and b = \u22124/5","no answer"], ans:0,
  steps:["Mean: a + 2b + 1 = 1 \u2192 a = \u22122b.","Variance: 4a\u00b2 + 9b\u00b2 = 4. Substitute a = \u22122b: 16b\u00b2 + 9b\u00b2 = 25b\u00b2 = 4.","b = \u00b12/5 and a = \u22132b \u2192 (a,b) = (4/5, \u22122/5) works."],
  why:["Correct: both the mean equation and the variance equation are satisfied.","(4/5, 2/5) breaks the mean equation: a + 2b = 8/5 \u2260 0.","(\u22124/5, \u22124/5) satisfies neither equation.","A valid pair exists."],
  tip:"Two conditions (mean and variance) \u2192 two equations. Always check BOTH before choosing.",
  form:"E(aX+bY+c) = a\u03bcX+b\u03bcY+c; V = a\u00b2\u03c3X\u00b2+b\u00b2\u03c3Y\u00b2" },
{ id:"s307", ch:"c3", top:"Expected value of a signed count", dif:"medium", sty:"td",
  q:"A biased coin gives heads with probability 2/3. Let W = (number of heads) \u2212 (number of tails) in 3 tosses. Then E(W) is:",
  opts:["1","0","2","3/2"], ans:0,
  steps:["If H = number of heads, then W = H \u2212 (3 \u2212 H) = 2H \u2212 3.","H ~ B(3, 2/3) so E(H) = 2.","E(W) = 2(2) \u2212 3 = 1."],
  why:["Correct: write W as a linear function of H and use linearity.","0 would hold for a fair coin (p = 1/2), but the coin is biased.","2 is E(H), not E(W).","3/2 has no supporting computation."],
  tip:"Rewrite complicated variables in terms of a standard one (here binomial H) before computing.",
  form:"E(aX+b) = aE(X)+b; E(H) = np" },
{ id:"s308", ch:"c3", top:"Correlation coefficient", dif:"easy", sty:"td",
  q:"If Y = 3X + 2 (a > 0 linear function of X), the correlation coefficient \u03c1(X, Y) equals:",
  opts:["1","3","0","cannot be determined"], ans:0,
  steps:["Correlation measures the strength of LINEAR association, scaled to [\u22121, 1].","Y is an exact linear function of X with positive slope.","Hence \u03c1 = +1 (it would be \u22121 for a negative slope)."],
  why:["Correct: perfect increasing linear relation \u21d2 \u03c1 = 1.","3 is the slope \u2014 but \u03c1 is always between \u22121 and 1.","0 means no linear relation, the opposite of this case.","It IS determined: exact linearity forces \u03c1 = \u00b11."],
  tip:"\u03c1 \u2208 [\u22121, 1] always. Any answer outside this range is automatically wrong.",
  form:"\u03c1 = cov(X,Y)/(\u03c3X \u03c3Y)" },
];

SEEDS.push(
// ===================== Chapter 4: Discrete Distributions =====================
{ id:"s401", ch:"c4", top:"Binomial \u2014 exact value", dif:"easy", sty:"td", tmpl:"binExact",
  q:"In a certain city district, 75% of burglaries are due to the need for money to buy drugs. Find the probability that exactly 2 of the next 5 burglaries are for this reason.",
  opts:["0.0879","0.2637","0.0088","0.1035"], ans:0,
  steps:["X = number of such burglaries in n = 5 independent cases \u2192 X ~ B(5, 0.75).","P(X = 2) = C(5,2)(0.75)\u00b2(0.25)\u00b3.","= 10 \u00d7 0.5625 \u00d7 0.015625 \u2248 0.0879."],
  why:["Correct: binomial with n = 5, p = 0.75, k = 2.","0.2637 swaps p and 1\u2212p (uses p = 0.25 for success).","0.0088 forgets the binomial coefficient C(5,2) = 10.","0.1035 uses C(5,3) \u2014 a coefficient slip."],
  tip:"Write the distribution and its parameters BEFORE computing: X ~ B(n, p), success = the event asked about.",
  form:"P(X=k) = C(n,k)p\u1d4f(1\u2212p)\u207f\u207b\u1d4f" },
{ id:"s402", ch:"c4", top:"Binomial \u2014 all successes", dif:"easy", sty:"td",
  q:"An inoculation protects 60% of mice from a disease. If 5 inoculated mice are exposed, the probability that none of them contracts the disease is:",
  opts:["0.0778","0.0102","0.6","0.3370"], ans:0,
  steps:["Each mouse avoids the disease with probability 0.6, independently.","None contracts it \u21d4 all 5 are protected.","P = (0.6)\u2075 = 0.0778."],
  why:["Correct: independence lets you multiply 0.6 five times.","0.0102 = (0.4)\u2075 computes all UNprotected \u2014 the wrong event.","0.6 is for a single mouse only.","0.3370 is P(X = 3), a different count."],
  tip:"Translate the words first: \u201cnone contracts\u201d = \u201call protected\u201d. Then pick the right p.",
  form:"P(all) = p\u207f" },
{ id:"s403", ch:"c4", top:"Multinomial", dif:"hard", sty:"td",
  q:"Delegates arrive by air, bus, automobile or train with probabilities 0.4, 0.2, 0.3, 0.1. The probability that among 9 delegates, 3 arrive by air, 3 by bus, 1 by automobile and 2 by train is:",
  opts:["0.0077","0.0154","0.0026","0.0512"], ans:0,
  steps:["Multinomial: more than two categories with fixed probabilities.","Coefficient: 9!/(3!\u00d73!\u00d71!\u00d72!) = 5040.","P = 5040 \u00d7 (0.4)\u00b3(0.2)\u00b3(0.3)\u00b9(0.1)\u00b2 \u2248 0.0077."],
  why:["Correct: multinomial coefficient times each probability to its count.","0.0154 doubles the coefficient (arithmetic slip in the factorials).","0.0026 forgets one of the factorials in the denominator.","0.0512 is just (0.4)\u00b3(0.2)\u00b3\u2026 without the coefficient."],
  tip:"More than two categories \u21d2 multinomial. The counts must add to n and probabilities to 1.",
  form:"P = n!/(x\u2081!\u2026x\u2096!) \u00d7 p\u2081^x\u2081 \u2026 p\u2096^x\u2096" },
{ id:"s404", ch:"c4", top:"Hypergeometric", dif:"medium", sty:"td", tmpl:"hyper",
  q:"From a lot of 10 missiles, 4 are selected at random and fired. The lot contains 3 defective missiles that will not fire. What is the probability that all 4 selected missiles will fire?",
  opts:["1/6","7/10","1/3","0.24"], ans:0,
  steps:["Sampling without replacement \u2192 hypergeometric.","All fire \u21d4 all 4 chosen among the 7 good ones: C(7,4)/C(10,4).","= 35/210 = 1/6."],
  why:["Correct: choose all 4 from the 7 working missiles.","7/10 is the fraction of good missiles \u2014 that ignores sampling without replacement.","1/3 has no matching count.","0.24 \u2248 (0.7)\u2074 wrongly uses a binomial with replacement."],
  tip:"Small lot, no replacement \u21d2 hypergeometric, NOT binomial. Binomial needs constant p each trial.",
  form:"P = C(K,k)C(N\u2212K,n\u2212k)/C(N,n)" },
{ id:"s405", ch:"c4", top:"Geometric", dif:"easy", sty:"td", tmpl:"geom",
  q:"The probability that a student pilot passes the written test for a private pilot's licence is 0.7. Find the probability that the student passes the test on the third try.",
  opts:["0.063","0.147","0.7","0.027"], ans:0,
  steps:["First success on trial 3 \u2192 geometric distribution.","P(X = 3) = (0.3)\u00b2(0.7).","= 0.09 \u00d7 0.7 = 0.063."],
  why:["Correct: two failures then one success.","0.147 = (0.7)\u00b2(0.3) swaps the roles of pass and fail.","0.7 is the single-trial probability, ignoring the first two failures.","0.027 = (0.3)\u00b3 forgets the success on the third try."],
  tip:"\u201cFirst success on the k-th trial\u201d \u21d2 geometric: (k\u22121) failures THEN a success.",
  form:"P(X=k) = (1\u2212p)^(k\u22121) p" },
{ id:"s406", ch:"c4", top:"Negative binomial", dif:"medium", sty:"td", tmpl:"negbin",
  q:"A fair coin is flipped repeatedly. Find the probability that the third head occurs on the seventh flip.",
  opts:["15/128","1/128","21/128","35/128"], ans:0,
  steps:["Third success (head) on trial 7 \u2192 negative binomial with r = 3, k = 7.","P = C(6,2)(1/2)\u00b3(1/2)\u2074 = C(6,2)(1/2)\u2077.","= 15/128."],
  why:["Correct: exactly 2 heads in the first 6 flips, then a head on flip 7.","1/128 forgets the coefficient C(6,2) = 15.","21/128 uses C(7,2) \u2014 but the last flip is FIXED as a head, choose among the first 6 only.","35/128 uses C(7,3), counting the final head as free."],
  tip:"Negative binomial: the r-th success is pinned to the last trial \u2014 choose the other r\u22121 successes among the first k\u22121 trials.",
  form:"P(X=k) = C(k\u22121,r\u22121)p\u02b3(1\u2212p)^(k\u2212r)" },
{ id:"s407", ch:"c4", top:"Poisson process", dif:"medium", sty:"exam", tmpl:"poisson",
  q:"Rita receives on average 3 emails per hour. What is the probability that she receives more than 2 emails in the next 2 hours?",
  opts:["0.67","0.94","0.32","no answer"], ans:1,
  steps:["Over 2 hours the mean is \u03bb = 3 \u00d7 2 = 6.","P(X > 2) = 1 \u2212 P(X\u22642) = 1 \u2212 e\u207b\u2076(1 + 6 + 18).","= 1 \u2212 25e\u207b\u2076 \u2248 1 \u2212 0.062 = 0.94."],
  why:["0.67 uses \u03bb = 3 \u2014 forgetting to scale the rate to the 2-hour interval.","Correct: scale \u03bb to the interval, then use the complement of P(X \u2264 2).","0.32 is only e\u207b\u2076 \u00d7 18-ish \u2014 a partial sum.","There is a valid answer (0.94)."],
  tip:"Poisson: ALWAYS multiply the rate by the length of the interval before anything else.",
  form:"P(X=k) = e^(\u2212\u03bb)\u03bb\u1d4f/k!, \u03bb = rate \u00d7 time" },
{ id:"s408", ch:"c4", top:"Poisson approximation to binomial", dif:"hard", sty:"td",
  q:"In a school of 1875 students, the probability that a student has scoliosis is 0.004. Using the Poisson approximation, the probability that fewer than 5 students have scoliosis is:",
  opts:["0.1321","0.2650","0.0591","0.3782"], ans:0,
  steps:["n large, p small \u2192 Poisson with \u03bb = np = 1875 \u00d7 0.004 = 7.5.","P(X < 5) = P(X \u2264 4) = e\u207b\u2077\u02d9\u2075 \u03a3 7.5\u1d4f/k! for k = 0\u21924.","\u2248 0.1321."],
  why:["Correct: \u03bb = np, and \u201cfewer than 5\u201d means k = 0, 1, 2, 3, 4.","0.2650 includes k = 5 \u2014 that is P(X \u2264 5), i.e. \u201cat most 5\u201d.","0.0591 sums only up to k = 3.","0.3782 uses \u03bb = 5 instead of np = 7.5."],
  tip:"\u201cFewer than k\u201d excludes k; \u201cat most k\u201d includes it. Underline these words in the exam.",
  form:"B(n,p) \u2248 Poisson(np) for large n, small p" },
{ id:"s409", ch:"c4", top:"Bayes with Poisson", dif:"hard", sty:"td",
  q:"Two typists work equally often. Rania makes on average 5 errors per paper, Asma makes 3. A paper is found with exactly 1 error. Using Poisson models, the probability it was typed by Rania is approximately:",
  opts:["0.1841","0.5","0.8159","0.4"], ans:0,
  steps:["P(1 error | Rania) = e\u207b\u2075\u00d75 \u2248 0.0337; P(1 error | Asma) = e\u207b\u00b3\u00d73 \u2248 0.1494.","Equal priors \u2192 P(Rania | 1 error) = 0.0337/(0.0337 + 0.1494).","\u2248 0.1841."],
  why:["Correct: Bayes with Poisson likelihoods and equal priors.","0.5 is the prior \u2014 it must be updated with the evidence (1 error).","0.8159 is P(Asma | 1 error), the complement.","0.4 has no supporting computation."],
  tip:"Fewer errors observed \u2192 more likely the careful typist. Sanity-check the direction of your Bayes answer.",
  form:"P(R|E) = P(E|R)P(R)/[P(E|R)P(R)+P(E|A)P(A)]" },
// ===================== Chapter 5: Continuous Distributions =====================
{ id:"s501", ch:"c5", top:"Uniform \u2014 conditional", dif:"medium", sty:"td", tmpl:"unif",
  q:"X ~ U(1, 5). Find P(X > 2.5 | X \u2264 4).",
  opts:["0.5","0.375","0.625","0.75"], ans:0,
  steps:["P(X \u2264 4) = (4\u22121)/4 = 3/4.","P(2.5 < X \u2264 4) = (4\u22122.5)/4 = 1.5/4.","Conditional = (1.5/4)/(3/4) = 0.5."],
  why:["Correct: for uniform, probabilities are proportional to lengths; then divide by the given event.","0.375 is the joint P(2.5<X\u22644), not the conditional.","0.625 is P(X > 2.5) alone, ignoring the condition.","0.75 is P(X \u2264 4), the conditioning event itself."],
  tip:"Uniform = lengths. For conditionals, both numerator and denominator are just interval lengths.",
  form:"P(c<X<d) = (d\u2212c)/(b\u2212a)" },
{ id:"s502", ch:"c5", top:"Uniform", dif:"easy", sty:"td",
  q:"The daily coffee consumption of a machine is uniformly distributed between 7 and 10 litres. The probability that at most 8.8 litres are dispensed on a given day is:",
  opts:["0.6","0.4","0.73","0.5"], ans:0,
  steps:["X ~ U(7, 10), interval length = 3.","P(X \u2264 8.8) = (8.8 \u2212 7)/3 = 1.8/3.","= 0.6."],
  why:["Correct: favourable length over total length.","0.4 is the complement P(X > 8.8).","0.73 divides by 10 instead of the interval length 3.","0.5 ignores the actual bounds."],
  tip:"For uniform probabilities, divide by (b \u2212 a), never by b.",
  form:"P(X\u2264x) = (x\u2212a)/(b\u2212a)" },
{ id:"s503", ch:"c5", top:"Standard normal \u2014 table reading", dif:"easy", sty:"td", tmpl:"normP",
  q:"Z is standard normal. Using the Z-table, P(Z < \u22121.39) is:",
  opts:["0.0823","0.9177","0.0838","0.1"], ans:0,
  steps:["Negative z \u2192 use symmetry: \u03a6(\u22121.39) = 1 \u2212 \u03a6(1.39).","Table: \u03a6(1.39) = 0.9177.","P = 1 \u2212 0.9177 = 0.0823."],
  why:["Correct: symmetry of the normal curve about 0.","0.9177 is \u03a6(+1.39) \u2014 forgetting the negative sign.","0.0838 reads the wrong row/column of the table (1.38).","0.1 is a rounded guess, not a table value."],
  tip:"For negative z, compute 1 \u2212 \u03a6(|z|). Sketch the curve to see which tail you need.",
  form:"\u03a6(\u2212z) = 1 \u2212 \u03a6(z)" },
{ id:"s504", ch:"c5", top:"Find z from an area", dif:"medium", sty:"td", tmpl:"normK",
  q:"Z is standard normal and P(Z > k) = 0.2946. The value of k is:",
  opts:["0.54","0.2946","0.86","\u22120.54"], ans:0,
  steps:["P(Z > k) = 0.2946 \u2192 \u03a6(k) = 1 \u2212 0.2946 = 0.7054.","Search the body of the table for 0.7054.","k = 0.54."],
  why:["Correct: convert to a left-tail area first, then read the table inside-out.","0.2946 is the area itself, not the z-value.","0.86 misreads the table body.","\u22120.54 gives P(Z > k) = 0.7054, the complement."],
  tip:"Inverse problems: ALWAYS convert to \u03a6(k) = left area before searching the table.",
  form:"\u03a6(k) = 1 \u2212 P(Z>k)" },
{ id:"s505", ch:"c5", top:"Normal word problem", dif:"medium", sty:"td", tmpl:"normX",
  q:"A soft-drink machine dispenses drinks with mean 200 ml and standard deviation 15 ml (normal). The fraction of cups containing more than 224 ml is:",
  opts:["0.0548","0.9452","0.0668","0.1151"], ans:0,
  steps:["z = (224 \u2212 200)/15 = 1.6.","P(X > 224) = 1 \u2212 \u03a6(1.6) = 1 \u2212 0.9452.","= 0.0548."],
  why:["Correct: standardize, then take the right tail.","0.9452 is \u03a6(1.6) \u2014 the LEFT tail, wrong side.","0.0668 uses z = 1.5 \u2014 arithmetic slip in standardizing.","0.1151 uses z = 1.2, dividing by \u03c3 = 20 by mistake."],
  tip:"After computing z, ask: do I need the area to the LEFT or RIGHT? Sketch it.",
  form:"z = (x\u2212\u03bc)/\u03c3" },
{ id:"s506", ch:"c5", top:"Find x from a normal probability", dif:"hard", sty:"exam",
  q:"X ~ N(12, 4) (variance 4). Find k such that P(X > k) = 0.10.",
  opts:["14.56","\u221214.56","0.9","1.28"], ans:0,
  steps:["\u03c3 = \u221a4 = 2. P(X > k) = 0.10 \u2192 \u03a6((k\u221212)/2) = 0.90.","Table: z = 1.28.","k = 12 + 1.28 \u00d7 2 = 14.56."],
  why:["Correct: find the z for area 0.90, then un-standardize.","\u221214.56 flips the sign \u2014 k must be ABOVE the mean since only 10% exceed it.","0.9 is the area used, not the answer.","1.28 is the z-value; you still must convert back to x."],
  tip:"\u201cVariance 4\u201d means \u03c3 = 2. Read carefully whether \u03c3 or \u03c3\u00b2 is given!",
  form:"x = \u03bc + z\u03c3" },
{ id:"s507", ch:"c5", top:"Find \u03c3 from a percentage", dif:"hard", sty:"exam",
  q:"Scores are normally distributed with mean 70. If 15.87% of scores are above 85, the variance of the scores is:",
  opts:["225","15","1","no answer"], ans:0,
  steps:["P(X > 85) = 0.1587 \u2192 \u03a6((85\u221270)/\u03c3) = 0.8413.","Table: z = 1. So 15/\u03c3 = 1 \u2192 \u03c3 = 15.","Variance = \u03c3\u00b2 = 225."],
  why:["Correct: the question asks for the VARIANCE, so square \u03c3 = 15.","15 is \u03c3, the standard deviation \u2014 read the question again.","1 is the z-value, an intermediate step.","A valid answer exists (225)."],
  tip:"Last step check: does the question want \u03c3 or \u03c3\u00b2? This trap appears in nearly every exam.",
  form:"z = (x\u2212\u03bc)/\u03c3, V(X) = \u03c3\u00b2" },
{ id:"s508", ch:"c5", top:"Normal approximation to binomial", dif:"hard", sty:"td", tmpl:"napprox",
  q:"A fair coin is tossed 400 times. Using the normal approximation with continuity correction, the probability of getting fewer than 176 heads is approximately:",
  opts:["0.0071","0.0082","0.9929","0.05"], ans:0,
  steps:["\u03bc = np = 200, \u03c3 = \u221a(npq) = \u221a100 = 10.","Fewer than 176 \u2192 P(X \u2264 175) \u2192 continuity: P(Y < 175.5).","z = (175.5 \u2212 200)/10 = \u22122.45 \u2192 \u03a6(\u22122.45) \u2248 0.0071."],
  why:["Correct: \u201cfewer than 176\u201d = \u201cat most 175\u201d \u2192 use 175.5.","0.0082 skips the continuity correction (uses 176 directly \u2192 z = \u22122.4).","0.9929 is the complement \u2014 wrong tail.","0.05 is a guess, not a computed value."],
  tip:"Translate the inequality FIRST (fewer than 176 = \u2264 175), then apply \u00b10.5.",
  form:"Y ~ N(np, npq), continuity \u00b1 0.5" },
{ id:"s509", ch:"c5", top:"Find a constant in a density", dif:"medium", sty:"exam",
  q:"X has density f(x) = a\u00b7e^(\u2212x) for x > 0 and f(x) = \u2212e^(x) for x \u2264 0 \u2026 wait, only the total area matters! Given \u222b f(x)dx over x \u2264 0 equals \u22121, the value of a so that f is a valid density is:",
  opts:["2","1","1/5","3/2"], ans:0,
  steps:["Total area under a density must equal 1.","Area for x \u2264 0 is given as \u22121; area for x > 0 is \u222b\u2080\u221e a\u00b7e^(\u2212x)dx = a.","a + (\u22121) = 1 \u2192 a = 2."],
  why:["Correct: force the TOTAL integral to equal 1.","1 forgets the negative contribution from the left part.","1/5 has no supporting computation.","3/2 halves the correction \u2014 arithmetic slip."],
  tip:"For \u201cfind the constant\u201d questions, integrate over the WHOLE domain, including pieces you don't like.",
  form:"\u222b f(x)dx = 1" },
{ id:"s510", ch:"c5", top:"Linear combination of normals", dif:"hard", sty:"td",
  q:"A product goes through 3 independent machining operations with normal durations: means 15, 30, 20 minutes and standard deviations 1, 2, 1.5 minutes. The probability the total time is at most 60 minutes is about:",
  opts:["0.0316","0.9684","0.0668","0.5"], ans:0,
  steps:["T = sum \u2192 normal with \u03bc = 15+30+20 = 65.","Variance = 1 + 4 + 2.25 = 7.25 \u2192 \u03c3 \u2248 2.69.","z = (60\u221265)/2.69 \u2248 \u22121.86 \u2192 \u03a6(\u22121.86) \u2248 0.0316."],
  why:["Correct: VARIANCES add (not the standard deviations), then standardize.","0.9684 is the wrong tail.","0.0668 adds the standard deviations (\u03c3 = 4.5) instead of the variances.","0.5 ignores the standardization."],
  tip:"For sums of independent normals: add means, add VARIANCES, then \u221a for \u03c3.",
  form:"T ~ N(\u03a3\u03bc\u1d62, \u03a3\u03c3\u1d62\u00b2)" },
{ id:"s511", ch:"c5", top:"Exponential waiting time", dif:"easy", sty:"td",
  q:"The lifetime of a component is exponential with mean 5 years. The probability it fails within the first 5 years is:",
  opts:["1 \u2212 e\u207b\u00b9 \u2248 0.632","e\u207b\u00b9 \u2248 0.368","0.5","1 \u2212 e\u207b\u2075"], ans:0,
  steps:["Mean 1/\u03bb = 5 \u2192 \u03bb = 1/5.","P(X \u2264 5) = 1 \u2212 e^(\u2212\u03bb\u00d75) = 1 \u2212 e\u207b\u00b9.","\u2248 0.632."],
  why:["Correct: F(x) = 1 \u2212 e^(\u2212\u03bbx) with \u03bbx = 1.","e\u207b\u00b9 is the survival probability P(X > 5).","0.5 confuses the mean with the median.","1 \u2212 e\u207b\u2075 uses \u03bb = 1 \u2014 forgetting \u03bb = 1/mean."],
  tip:"For exponential: \u03bb = 1/mean. The mean is NOT the median (\u2248 0.69/\u03bb).",
  form:"F(x) = 1 \u2212 e^(\u2212\u03bbx), \u03bb = 1/E(X)" }
);

// ===================== Random question templates =====================
let GEN_COUNTER = 0;
function gid() { return "g" + (++GEN_COUNTER); }

const TEMPLATES = {
  menu: function () {
    const s = ri(2, 5), m = ri(2, 4), d = ri(3, 6);
    const v = s * m * d;
    const o = buildOptsL(v, "Correct: multiply the options of each independent choice.", [
      { v: s + m + d, why: "This adds the counts \u2014 addition is for alternative (OR) choices." },
      { v: s * d, why: "This forgets one of the three courses." },
      { v: s * m * d * 2, why: "This double-counts one stage." }
    ], x => String(Math.round(x)));
    return { id: gid(), ch: "c1", top: "Counting \u2014 product rule", dif: "easy", sty: "td", tmpl: "menu",
      q: "A restaurant offers " + s + " starters, " + m + " main courses and " + d + " desserts. How many different three-course menus can be composed?",
      opts: o.opts, ans: o.ans, why: o.why,
      steps: ["One starter AND one main AND one dessert \u2192 multiplication rule.", "Total = " + s + " \u00d7 " + m + " \u00d7 " + d + " = " + v + "."],
      tip: "AND \u21d2 multiply; OR \u21d2 add.", form: "n\u2081 \u00d7 n\u2082 \u00d7 n\u2083" };
  },
  prizes: function () {
    const n = ri(7, 12), r = ri(3, 4);
    let v = 1; for (let i = 0; i < r; i++) v *= (n - i);
    const o = buildOptsL(v, "Correct: distinct prizes \u2192 order matters \u2192 permutation.", [
      { v: comb(n, r), why: "This is C(n,r) \u2014 it treats the different prizes as identical." },
      { v: Math.pow(r, n) > 1e9 ? v + 6 : Math.pow(n, r), why: "This allows one person to win several prizes (with repetition)." },
      { v: n * r, why: "This multiplies n by r, which counts nothing meaningful." }
    ], x => String(Math.round(x)));
    return { id: gid(), ch: "c1", top: "Permutations", dif: "easy", sty: "exam", tmpl: "prizes",
      q: "In how many ways can " + r + " different prizes be awarded among " + n + " contestants if nobody can receive more than one prize?",
      opts: o.opts, ans: o.ans, why: o.why,
      steps: ["Prizes are different \u2192 order matters.", "P(" + n + "," + r + ") = " + Array.from({length:r},(_,i)=>n-i).join(" \u00d7 ") + " = " + v + "."],
      tip: "Different prizes/ranks \u21d2 permutations.", form: "P(n,r) = n!/(n\u2212r)!" };
  },
  condprob: function () {
    const pd = ri(75, 92) / 100, pboth = Math.round(pd * ri(85, 96)) / 100;
    const pa = Math.min(0.99, pboth + ri(2, 8) / 100);
    const v = pboth / pd;
    const o = buildOptsL(v, "Correct: divide the joint probability by the probability of the given event.", [
      { v: pboth / pa, why: "This divides by the wrong marginal \u2014 it computes the reversed conditional." },
      { v: pd * pa, why: "This multiplies the marginals, assuming independence that was never stated." },
      { v: pboth, why: "This is the joint probability, not the conditional one." }
    ]);
    return { id: gid(), ch: "c1", top: "Conditional probability", dif: "medium", sty: "td", tmpl: "condprob",
      q: "The probability that a bus departs on time is " + fmt(pd,2) + ", that it arrives on time is " + fmt(pa,2) + ", and that it departs AND arrives on time is " + fmt(pboth,2) + ". Find the probability that it arrives on time given that it departed on time.",
      opts: o.opts, ans: o.ans, why: o.why,
      steps: ["P(A|D) = P(A\u2229D)/P(D).", "= " + fmt(pboth,2) + "/" + fmt(pd,2) + " \u2248 " + fmt(v) + "."],
      tip: "Divide by the probability of the event AFTER the bar.", form: "P(A|B) = P(A\u2229B)/P(B)" };
  },
  bayes2: function () {
    const w1 = ri(4, 7) / 10, w2 = Math.round((1 - w1) * 10) / 10;
    const d1 = ri(2, 5) / 100, d2 = ri(2, 6) / 100;
    const num = w1 * d1, den = w1 * d1 + w2 * d2, v = num / den;
    const o = buildOptsL(v, "Correct: Bayes \u2014 branch through machine A divided by the total probability of defective.", [
      { v: d1, why: "This is P(D|A), the reversed conditional." },
      { v: num, why: "This is only the numerator P(A\u2229D); it must be divided by P(D)." },
      { v: (w2 * d2) / den, why: "This is the posterior for machine B, not A." }
    ]);
    return { id: gid(), ch: "c1", top: "Bayes theorem", dif: "hard", sty: "td", tmpl: "bayes2",
      q: "Two machines A and B produce " + fmt(w1*100,0) + "% and " + fmt(w2*100,0) + "% of a factory's items. " + fmt(d1*100,0) + "% of A's items and " + fmt(d2*100,0) + "% of B's items are defective. An item picked at random is defective. What is the probability it came from machine A?",
      opts: o.opts, ans: o.ans, why: o.why,
      steps: ["P(D) = " + fmt(w1,1) + "(" + fmt(d1,2) + ") + " + fmt(w2,1) + "(" + fmt(d2,2) + ") = " + fmt(den) + ".", "P(A|D) = " + fmt(num) + "/" + fmt(den) + " \u2248 " + fmt(v) + "."],
      tip: "Draw the tree, compute every branch, divide the wanted branch by the total.", form: "P(A|D) = P(A)P(D|A)/P(D)" };
  },
  binExact: function () {
    const n = ri(4, 8), p = ri(3, 8) / 10, k = ri(1, n - 1);
    const v = binomPmf(n, p, k);
    const o = buildOptsL(v, "Correct: binomial formula with n = " + n + ", p = " + p + ", k = " + k + ".", [
      { v: binomPmf(n, 1 - p, k), why: "This swaps p and 1\u2212p." },
      { v: Math.pow(p, k) * Math.pow(1 - p, n - k), why: "This forgets the binomial coefficient C(n,k)." },
      { v: binomCdf(n, p, k), why: "This is P(X \u2264 " + k + ") \u2014 cumulative, not exact." }
    ]);
    return { id: gid(), ch: "c4", top: "Binomial \u2014 exact value", dif: "easy", sty: "td", tmpl: "binExact",
      q: "A machine produces defective items with probability " + p + ", independently. In a sample of " + n + " items, what is the probability of finding exactly " + k + " defective items?",
      opts: o.opts, ans: o.ans, why: o.why,
      steps: ["X ~ B(" + n + ", " + p + ").", "P(X = " + k + ") = C(" + n + "," + k + ")(" + p + ")^" + k + "(" + (1 - p).toFixed(1) + ")^" + (n - k) + ".", "\u2248 " + fmt(v) + "."],
      tip: "Fixed n, independent trials, constant p \u21d2 binomial.", form: "P(X=k) = C(n,k)p\u1d4f(1\u2212p)\u207f\u207b\u1d4f" };
  },
  geom: function () {
    const p = ri(2, 7) / 10, k = ri(2, 5);
    const v = Math.pow(1 - p, k - 1) * p;
    const o = buildOptsL(v, "Correct: " + (k - 1) + " failures then one success.", [
      { v: Math.pow(p, k - 1) * (1 - p), why: "This swaps success and failure probabilities." },
      { v: Math.pow(1 - p, k), why: "This forgets the final success factor p." },
      { v: p, why: "This is the single-trial probability, ignoring the earlier failures." }
    ]);
    return { id: gid(), ch: "c4", top: "Geometric", dif: "easy", sty: "td", tmpl: "geom",
      q: "An archer hits the target with probability " + p + " on each independent shot. What is the probability that the FIRST hit occurs on shot number " + k + "?",
      opts: o.opts, ans: o.ans, why: o.why,
      steps: ["Geometric: first success on trial " + k + ".", "P = (" + (1 - p).toFixed(1) + ")^" + (k - 1) + " \u00d7 " + p + " \u2248 " + fmt(v) + "."],
      tip: "\u201cFirst success on trial k\u201d \u21d2 geometric.", form: "P(X=k) = (1\u2212p)^(k\u22121)p" };
  },
  negbin: function () {
    const p = ri(3, 6) / 10, r = ri(2, 3), k = r + ri(2, 4);
    const v = comb(k - 1, r - 1) * Math.pow(p, r) * Math.pow(1 - p, k - r);
    const o = buildOptsL(v, "Correct: choose the earlier successes among the first k\u22121 trials.", [
      { v: comb(k, r) * Math.pow(p, r) * Math.pow(1 - p, k - r), why: "This uses C(k,r), treating the final success as free \u2014 it is pinned to trial " + k + "." },
      { v: Math.pow(p, r) * Math.pow(1 - p, k - r), why: "This forgets the coefficient." },
      { v: binomPmf(k, p, r), why: "This is the binomial probability of r successes in k trials \u2014 a different question." }
    ]);
    return { id: gid(), ch: "c4", top: "Negative binomial", dif: "medium", sty: "td", tmpl: "negbin",
      q: "A basketball player scores a free throw with probability " + p + ". What is the probability that her " + (r === 2 ? "second" : "third") + " successful shot occurs on attempt number " + k + "?",
      opts: o.opts, ans: o.ans, why: o.why,
      steps: ["Negative binomial: r = " + r + ", k = " + k + ".", "P = C(" + (k - 1) + "," + (r - 1) + ")(" + p + ")^" + r + "(" + (1 - p).toFixed(1) + ")^" + (k - r) + " \u2248 " + fmt(v) + "."],
      tip: "The r-th success is pinned to the last trial.", form: "P(X=k) = C(k\u22121,r\u22121)p\u02b3(1\u2212p)^(k\u2212r)" };
  },
  hyper: function () {
    const N = ri(8, 14), K = ri(3, 4), n = ri(3, 4), k = ri(1, Math.min(K, n));
    const v = comb(K, k) * comb(N - K, n - k) / comb(N, n);
    const o = buildOptsL(v, "Correct: hypergeometric \u2014 choose from each group separately.", [
      { v: binomPmf(n, K / N, k), why: "This uses a binomial with p = K/N, wrongly assuming replacement." },
      { v: comb(K, k) / comb(N, n), why: "This forgets to choose the non-defective items." },
      { v: k / n, why: "This is just a ratio of the numbers in the question." }
    ]);
    return { id: gid(), ch: "c4", top: "Hypergeometric", dif: "medium", sty: "td", tmpl: "hyper",
      q: "A box contains " + N + " fuses, " + K + " of which are defective. If " + n + " fuses are drawn at random without replacement, what is the probability of getting exactly " + k + " defective fuse" + (k > 1 ? "s" : "") + "?",
      opts: o.opts, ans: o.ans, why: o.why,
      steps: ["Without replacement from two groups \u2192 hypergeometric.", "P = C(" + K + "," + k + ")C(" + (N - K) + "," + (n - k) + ")/C(" + N + "," + n + ") \u2248 " + fmt(v) + "."],
      tip: "No replacement + two groups \u21d2 hypergeometric, not binomial.", form: "C(K,k)C(N\u2212K,n\u2212k)/C(N,n)" };
  },
  poisson: function () {
    const rate = ri(2, 5), t = ri(1, 3), k = ri(1, 3);
    const lam = rate * t;
    const v = 1 - poissonCdf(lam, k);
    const o = buildOptsL(v, "Correct: scale \u03bb to the interval, then take the complement of P(X \u2264 " + k + ").", [
      { v: 1 - poissonCdf(rate, k), why: "This forgets to multiply the rate by the " + t + "-hour interval." },
      { v: 1 - poissonCdf(lam, k - 1), why: "This is P(X \u2265 " + k + ") = P(X > " + (k - 1) + ") \u2014 boundary slip." },
      { v: poissonCdf(lam, k), why: "This is P(X \u2264 " + k + "), the complement of the answer." }
    ]);
    return { id: gid(), ch: "c4", top: "Poisson process", dif: "medium", sty: "exam", tmpl: "poisson",
      q: "A call centre receives on average " + rate + " calls per hour. What is the probability of receiving MORE than " + k + " call" + (k > 1 ? "s" : "") + " in " + (t === 1 ? "one hour" : t + " hours") + "?",
      opts: o.opts, ans: o.ans, why: o.why,
      steps: ["\u03bb = " + rate + " \u00d7 " + t + " = " + lam + ".", "P(X > " + k + ") = 1 \u2212 \u03a3 P(X = i), i = 0\u2026" + k + ".", "\u2248 " + fmt(v) + "."],
      tip: "Multiply the rate by the interval FIRST.", form: "P(X=k) = e^(\u2212\u03bb)\u03bb\u1d4f/k!" };
  },
  unif: function () {
    const a = ri(0, 4), b = a + ri(4, 8);
    const c = a + ri(1, 2), d = b - ri(1, 2);
    const v = (d - c) / (b - a);
    const o = buildOptsL(v, "Correct: favourable length over total length.", [
      { v: (d - c) / b, why: "This divides by b instead of the interval length b \u2212 a." },
      { v: 1 - (d - c) / (b - a), why: "This is the complement \u2014 the probability of being OUTSIDE the interval." },
      { v: (d - a) / (b - a), why: "This uses the wrong lower bound." }
    ]);
    return { id: gid(), ch: "c5", top: "Uniform", dif: "easy", sty: "td", tmpl: "unif",
      q: "A bus arrives at a stop at a time uniformly distributed between " + a + " and " + b + " minutes past the hour. What is the probability it arrives between minute " + c + " and minute " + d + "?",
      opts: o.opts, ans: o.ans, why: o.why,
      steps: ["X ~ U(" + a + ", " + b + ").", "P(" + c + " < X < " + d + ") = (" + d + " \u2212 " + c + ")/(" + b + " \u2212 " + a + ") = " + fmt(v) + "."],
      tip: "Uniform probabilities are just interval lengths over the total length.", form: "P(c<X<d) = (d\u2212c)/(b\u2212a)" };
  },
  normP: function () {
    const z = ri(50, 250) / 100;
    const v = 1 - phi(z);
    const o = buildOptsL(v, "Correct: right tail = 1 \u2212 \u03a6(z).", [
      { v: phi(z), why: "This is \u03a6(" + fmt(z, 2) + "), the LEFT tail." },
      { v: 1 - phi(z - 0.1), why: "This reads the wrong row of the table." },
      { v: 0.5 - (1 - phi(z)), why: "This is the area between 0 and z, not the tail." }
    ]);
    return { id: gid(), ch: "c5", top: "Standard normal \u2014 table reading", dif: "easy", sty: "td", tmpl: "normP", tbl: true,
      q: "Z is standard normal. Using the Z-table, P(Z > " + fmt(z, 2) + ") equals:",
      opts: o.opts, ans: o.ans, why: o.why,
      steps: ["P(Z > z) = 1 \u2212 \u03a6(z).", "\u03a6(" + fmt(z, 2) + ") \u2248 " + fmt(phi(z)) + ".", "Answer \u2248 " + fmt(v) + "."],
      tip: "Sketch the curve and shade the region before touching the table.", form: "P(Z>z) = 1 \u2212 \u03a6(z)" };
  },
  normK: function () {
    const k = ri(30, 200) / 100;
    const area = 1 - phi(k);
    const o = buildOptsL(k, "Correct: \u03a6(k) = 1 \u2212 " + fmt(area) + ", then read the table inside-out.", [
      { v: -k, why: "Wrong sign \u2014 the right-tail area is less than 0.5, so k is positive." },
      { v: area, why: "This is the area itself, not the z-value." },
      { v: k + 0.32, why: "This misreads the table body." }
    ], x => fmt(x, 2));
    return { id: gid(), ch: "c5", top: "Find z from an area", dif: "medium", sty: "td", tmpl: "normK", tbl: true,
      q: "Z is standard normal and P(Z > k) = " + fmt(area) + ". Find k.",
      opts: o.opts, ans: o.ans, why: o.why,
      steps: ["\u03a6(k) = 1 \u2212 " + fmt(area) + " = " + fmt(phi(k)) + ".", "Table (inside-out): k \u2248 " + fmt(k, 2) + "."],
      tip: "Convert to a LEFT-tail area before searching the table body.", form: "\u03a6(k) = 1 \u2212 P(Z>k)" };
  },
  normX: function () {
    const mu = ri(50, 300), sd = ri(5, 25);
    const z = ri(60, 220) / 100;
    const x = Math.round(mu + z * sd);
    const zr = (x - mu) / sd;
    const v = 1 - phi(zr);
    const o = buildOptsL(v, "Correct: standardize, then take the right tail.", [
      { v: phi(zr), why: "This is the LEFT tail \u2014 wrong side of the curve." },
      { v: 1 - phi((x - mu) / (sd * sd)), why: "This divides by \u03c3\u00b2 instead of \u03c3." },
      { v: 1 - phi(zr + 0.2), why: "An arithmetic slip while standardizing." }
    ]);
    return { id: gid(), ch: "c5", top: "Normal word problem", dif: "medium", sty: "td", tmpl: "normX", tbl: true,
      q: "The weight of packages is normal with mean " + mu + " g and standard deviation " + sd + " g. What proportion of packages weighs more than " + x + " g?",
      opts: o.opts, ans: o.ans, why: o.why,
      steps: ["z = (" + x + " \u2212 " + mu + ")/" + sd + " = " + fmt(zr, 2) + ".", "P(X > " + x + ") = 1 \u2212 \u03a6(" + fmt(zr, 2) + ") \u2248 " + fmt(v) + "."],
      tip: "Standardize with \u03c3 (not \u03c3\u00b2), then pick the correct tail.", form: "z = (x\u2212\u03bc)/\u03c3" };
  },
  napprox: function () {
    const n = pick([100, 200, 400]), p = 0.5;
    const mu = n * p, sd = Math.sqrt(n * p * (1 - p));
    const kk = Math.round(mu - ri(15, 25) / 10 * sd);
    const v = phi((kk - 0.5 - mu) / sd);
    const o = buildOptsL(v, "Correct: \u201cfewer than " + kk + "\u201d = \u201cat most " + (kk - 1) + "\u201d \u2192 use " + (kk - 0.5) + ".", [
      { v: phi((kk - mu) / sd), why: "This skips the continuity correction." },
      { v: 1 - phi((kk - 0.5 - mu) / sd), why: "This takes the wrong tail." },
      { v: phi((kk + 0.5 - mu) / sd), why: "This corrects in the wrong direction (+0.5 instead of \u22120.5)." }
    ]);
    return { id: gid(), ch: "c5", top: "Normal approximation to binomial", dif: "hard", sty: "td", tmpl: "napprox", tbl: true,
      q: "A fair coin is tossed " + n + " times. Using the normal approximation with continuity correction, the probability of getting fewer than " + kk + " heads is approximately:",
      opts: o.opts, ans: o.ans, why: o.why,
      steps: ["\u03bc = np = " + mu + ", \u03c3 = \u221a(npq) = " + fmt(sd, 2) + ".", "Fewer than " + kk + " \u2192 P(Y < " + (kk - 0.5) + ").", "z = " + fmt((kk - 0.5 - mu) / sd, 2) + " \u2192 \u2248 " + fmt(v) + "."],
      tip: "Translate the inequality first, then apply \u00b10.5.", form: "Y ~ N(np, npq)" };
  },
  linvar: function () {
    const a = ri(2, 6), b = ri(2, 4), vx = ri(1, 6) / 2, vy = ri(1, 6) / 2;
    const v = a * a * vx + b * b * vy;
    const o = buildOptsL(v, "Correct: square the coefficients; variances of independent variables add.", [
      { v: a * a * vx - b * b * vy, why: "This subtracts because of the minus sign \u2014 but (\u2212b)\u00b2 is positive." },
      { v: a * vx + b * vy, why: "This forgets to square the coefficients." },
      { v: a * a * vx, why: "This keeps only the X term." }
    ]);
    return { id: gid(), ch: "c3", top: "Variance of a linear combination", dif: "medium", sty: "exam", tmpl: "linvar",
      q: "X and Y are independent with Var(X) = " + fmt(vx) + " and Var(Y) = " + fmt(vy) + ". Then Var(" + a + "X \u2212 " + b + "Y) equals:",
      opts: o.opts, ans: o.ans, why: o.why,
      steps: ["Var(aX + bY) = a\u00b2Var(X) + b\u00b2Var(Y).", "= " + (a * a) + "(" + fmt(vx) + ") + " + (b * b) + "(" + fmt(vy) + ") = " + fmt(v) + "."],
      tip: "The minus sign disappears when squared \u2014 variances always add for independent variables.", form: "V(aX+bY) = a\u00b2V(X)+b\u00b2V(Y)" };
  },
  elin: function () {
    const a = ri(2, 5), b = ri(1, 8), ex = ri(2, 6), vx = ri(2, 9);
    const v = a * a * vx;
    const o = buildOptsL(v, "Correct: the constant b does not affect the variance; a is squared.", [
      { v: a * vx + b, why: "This applies the MEAN rule to the variance." },
      { v: a * vx, why: "This forgets to square a." },
      { v: a * a * vx + b, why: "This wrongly adds the constant b." }
    ]);
    return { id: gid(), ch: "c3", top: "Variance of aX + b", dif: "easy", sty: "td", tmpl: "elin",
      q: "X has mean " + ex + " and variance " + vx + ". The variance of Y = " + a + "X + " + b + " is:",
      opts: o.opts, ans: o.ans, why: o.why,
      steps: ["V(aX + b) = a\u00b2V(X).", "= " + (a * a) + " \u00d7 " + vx + " = " + v + "."],
      tip: "Shifting by a constant never changes spread.", form: "V(aX+b) = a\u00b2V(X)" };
  },
  cheb: function () {
    const mu = ri(10, 60), sd = ri(2, 8), k = pick([1.5, 2, 2.5, 3]);
    const v = 1 - 1 / (k * k);
    const lo = fmt(mu - k * sd), hiV = fmt(mu + k * sd);
    const o = buildOptsL(v, "Correct: Chebyshev guarantees at least 1 \u2212 1/k\u00b2 inside \u03bc \u00b1 k\u03c3.", [
      { v: 1 / (k * k), why: "This is the bound for the TAILS, not the centre." },
      { v: 1 - 1 / k, why: "This forgets to square k." },
      { v: phi(k) - phi(-k), why: "This assumes a normal distribution \u2014 but the distribution is unknown." }
    ]);
    return { id: gid(), ch: "c3", top: "Chebyshev's theorem", dif: "medium", sty: "td", tmpl: "cheb",
      q: "A random variable has mean " + mu + " and standard deviation " + sd + " (distribution unknown). By Chebyshev's theorem, P(" + lo + " < X < " + hiV + ") is at least:",
      opts: o.opts, ans: o.ans, why: o.why,
      steps: ["The interval is \u03bc \u00b1 k\u03c3 with k = " + k + ".", "Bound = 1 \u2212 1/k\u00b2 = 1 \u2212 1/" + (k * k) + " = " + fmt(v) + "."],
      tip: "Chebyshev applies to ANY distribution \u2014 use it when the distribution is not given.", form: "P(|X\u2212\u03bc|<k\u03c3) \u2265 1\u22121/k\u00b2" };
  },
  expcdf: function () {
    const mean = ri(2, 10), t = ri(1, mean);
    const lam = 1 / mean;
    const v = 1 - Math.exp(-lam * t);
    const o = buildOptsL(v, "Correct: F(t) = 1 \u2212 e^(\u2212t/mean).", [
      { v: Math.exp(-lam * t), why: "This is the survival probability P(X > " + t + ")." },
      { v: 1 - Math.exp(-t), why: "This uses \u03bb = 1 \u2014 forgetting \u03bb = 1/mean." },
      { v: t / mean, why: "This treats the exponential like a uniform distribution." }
    ]);
    return { id: gid(), ch: "c5", top: "Exponential waiting time", dif: "easy", sty: "td", tmpl: "expcdf",
      q: "The time between customer arrivals is exponential with mean " + mean + " minutes. What is the probability the next customer arrives within " + t + " minute" + (t > 1 ? "s" : "") + "?",
      opts: o.opts, ans: o.ans, why: o.why,
      steps: ["\u03bb = 1/" + mean + ".", "P(X \u2264 " + t + ") = 1 \u2212 e^(\u2212" + t + "/" + mean + ") \u2248 " + fmt(v) + "."],
      tip: "\u03bb = 1/mean for exponential questions.", form: "F(x) = 1 \u2212 e^(\u2212\u03bbx)" };
  }
};

const TPL_BY_CH = {
  c1: ["menu", "prizes", "condprob", "bayes2"],
  c2: ["expcdf", "condprob"],
  c3: ["linvar", "elin", "cheb"],
  c4: ["binExact", "geom", "negbin", "hyper", "poisson"],
  c5: ["unif", "normP", "normK", "normX", "napprox", "expcdf"]
};

function generateFromTemplate(tmplId, chOverride) {
  const g = TEMPLATES[tmplId]();
  if (chOverride) g.ch = chOverride;
  return g;
}

function needsTable(q) {
  return q.tbl === true || (q.ch === "c5" && /normal|z-table|\u03a6/i.test(q.top + " " + q.q));
}

// Build a quiz from settings {chapters:[], count, difficulty, style}
function buildQuiz(s) {
  const chapters = s.chapters && s.chapters.length ? s.chapters : Object.keys(CHAPTERS);
  let pool = SEEDS.filter(q => chapters.includes(q.ch));
  if (s.style === "td") { const f = pool.filter(q => q.sty === "td"); if (f.length >= Math.min(s.count, 5)) pool = f; }
  if (s.style === "exam") { const f = pool.filter(q => q.sty === "exam"); if (f.length >= Math.min(s.count, 5)) pool = f; }
  if (s.difficulty && s.difficulty !== "mixed") {
    const f = pool.filter(q => q.dif === s.difficulty);
    if (f.length >= Math.min(s.count, 3)) pool = f;
  }
  let quiz = shuffle(pool).slice(0, s.count);
  // Fill up with template-generated questions
  let guard = 0;
  while (quiz.length < s.count && guard < 400) {
    guard++;
    const ch = chapters[quiz.length % chapters.length];
    const tpls = TPL_BY_CH[ch] || [];
    if (!tpls.length) continue;
    const g = generateFromTemplate(pick(tpls));
    if (s.difficulty && s.difficulty !== "mixed" && g.dif !== s.difficulty && guard < 200) continue;
    if (quiz.some(q => q.q === g.q)) continue;
    quiz.push(g);
  }
  // Last resort: repeat seeds if templates could not fill (tiny chapter selections)
  let i = 0;
  while (quiz.length < s.count && i < SEEDS.length) {
    const q = SEEDS[i++];
    if (chapters.includes(q.ch) && !quiz.includes(q)) quiz.push(q);
  }
  return shuffle(quiz).slice(0, s.count);
}
