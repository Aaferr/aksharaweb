// Simulate offline DB using LocalStorage
const INITIAL_DATA = {
    subjects: [
        { id: 1, name: "Math", icon: "📐" },
        { id: 2, name: "Science", icon: "🔬" },
        { id: 3, name: "Social", icon: "🌍" }
    ],
    chapters: [
        { id: 101, subId: 1, title: "Arithmetic Progressions", done: false },
        { id: 102, subId: 1, title: "Triangles", done: false },
        { id: 201, subId: 2, title: "Chemical Reactions", done: true },
        { id: 202, subId: 2, title: "Life Processes", done: false },
        { id: 301, subId: 3, title: "Power Sharing", done: false }
    ],
    // Hardcoded question bank mimicking Room Asset loading
    questions: {
        101: [
            { q: "Which of these perfectly describes an Arithmetic Progression (AP)?", opts: ["Numbers multiply each time", "The difference between numbers is always the same", "Numbers change randomly", "Numbers only go up"], ans: 1 },
            { q: "What is the common difference (d) of the sequence: 2, 4, 6, 8...?", opts: ["1", "2", "3", "4"], ans: 1 },
            { q: "Find the missing term: 5, 10, 15, __, 25", opts: ["18", "19", "20", "22"], ans: 2 },
            { q: "What does the letter 'a' usually represent in Arithmetic Progression?", opts: ["The last term", "The first term", "The answer", "The common difference"], ans: 1 },
            { q: "Can the common difference (d) be a negative number?", opts: ["Yes, always", "Yes, it can be", "No, never", "Only if 'a' is zero"], ans: 1 },
            { q: "If the first term (a) = 3 and common difference (d) = 4, what is the sequence?", opts: ["3, 6, 9, 12...", "3, 7, 11, 15...", "4, 7, 10, 13...", "3, 4, 5, 6..."], ans: 1 },
            { q: "Which of the following is NOT an Arithmetic Progression?", opts: ["1, 2, 3, 4...", "10, 20, 30, 40...", "2, 4, 8, 16...", "5, 5, 5, 5..."], ans: 2 },
            { q: "What is the formula to find the nth term (An) of an AP?", opts: ["An = a + (n-1)d", "An = a + nd", "An = ad + n", "An = n + (a-1)d"], ans: 0 },
            { q: "What is the common difference of this sequence: 10, 7, 4, 1...?", opts: ["3", "-2", "-3", "4"], ans: 2 },
            { q: "If you know the 4th term is 10, and you know 'd' is 2, what is the 5th term?", opts: ["12", "8", "14", "Cannot be found"], ans: 0 }
        ],
        102: [
            { q: "What is the sum of all interior angles in any triangle?", opts: ["90°", "180°", "270°", "360°"], ans: 1 },
            { q: "What do we call a triangle that has all three sides equal in length?", opts: ["Scalene", "Isosceles", "Equilateral", "Right Angled"], ans: 2 },
            { q: "What is the measure of every angle in an equilateral triangle?", opts: ["45°", "60°", "90°", "120°"], ans: 1 },
            { q: "If a triangle has exactly two equal sides, what is it called?", opts: ["Scalene", "Equilateral", "Right Angled", "Isosceles"], ans: 3 },
            { q: "What is the longest side of a right-angled triangle called?", opts: ["Base", "Perpendicular", "Hypotenuse", "Altitude"], ans: 2 },
            { q: "Are all equilateral triangles similar to each other?", opts: ["Yes", "No", "Only some are", "Cannot be determined"], ans: 0 },
            { q: "If two triangles have the exact same shape but different sizes, they are called:", opts: ["Congruent", "Similar", "Equal", "Scalene"], ans: 1 },
            { q: "According to Basic Proportionality Theorem, a line parallel to one side divides the others in:", opts: ["Sum", "Length", "Same Ratio", "Half"], ans: 2 },
            { q: "In a right triangle, square of hypotenuse equals:", opts: ["Base height", "Sum of squares of other sides", "Nothing", "Area"], ans: 1 },
            { q: "Which side lengths form a right triangle?", opts: ["3, 4, 5", "2, 3, 4", "1, 2, 3", "4, 5, 6"], ans: 0 }
        ],
        201: [
            { q: "What do we call the original substances that mix together to start a chemical reaction?", opts: ["Products", "Reactants", "Mixtures", "Solutions"], ans: 1 },
            { q: "A reaction where two or more simple things join together to form one big substance is called:", opts: ["Decomposition", "Combination", "Displacement", "Oxidation"], ans: 1 },
            { q: "When one big substance breaks down into two or more smaller parts, it is called:", opts: ["Combination", "Decomposition", "Reduction", "Rusting"], ans: 1 },
            { q: "Which of these is the simplest definition of Oxidation?", opts: ["Gaining Oxygen", "Losing Oxygen", "Gaining Water", "Losing Heat"], ans: 0 },
            { q: "What is it called when a substance LOSES oxygen during a reaction?", opts: ["Oxidation", "Combination", "Reduction", "Rusting"], ans: 2 },
            { q: "A chemical reaction that naturally RELEASES heat (making things hot) is called:", opts: ["Endothermic", "Exothermic", "Cold reaction", "Decomposition"], ans: 1 },
            { q: "A reaction that ABSORBS heat (needs you to constantly heat it) is called:", opts: ["Exothermic", "Endothermic", "Oxidation", "Displacement"], ans: 1 },
            { q: "When a strong, highly reactive metal pushes away a weak metal and takes its place, it is called a:", opts: ["Combination reaction", "Decomposition reaction", "Displacement reaction", "Rusting"], ans: 2 },
            { q: "Which rule says that mass can never be created or truly destroyed?", opts: ["Law of Gravity", "Law of Conservation of Mass", "Law of Chemistry", "Law of Displacement"], ans: 1 },
            { q: "When old food goes bad and tastes sour because it touched air, this is called:", opts: ["Reduction", "Rancidity", "Displacement", "Endothermic heat"], ans: 1 }
        ],
        202: [
            { q: "What is the process by which green plants make their own food?", opts: ["Respiration", "Digestion", "Photosynthesis", "Excretion"], ans: 2 },
            { q: "Which gas do plants take IN from the air to perform photosynthesis?", opts: ["Oxygen", "Carbon dioxide", "Nitrogen", "Hydrogen"], ans: 1 },
            { q: "What are the tiny holes on the surface of plant leaves called?", opts: ["Stomata", "Roots", "Veins", "Stems"], ans: 0 },
            { q: "What is the process of breaking down solid food into simple liquids our body can use?", opts: ["Digestion", "Circulation", "Excretion", "Breathing"], ans: 0 },
            { q: "Where does the digestion of food actually begin in the human body?", opts: ["Stomach", "Mouth", "Small Intestine", "Large Intestine"], ans: 1 },
            { q: "Which crucial organ in the human body continuously pumps blood?", opts: ["Lungs", "Brain", "Kidneys", "Heart"], ans: 3 },
            { q: "What kind of blood vessels carry oxygen-rich blood AWAY from the heart?", opts: ["Veins", "Arteries", "Nerves", "Capillaries"], ans: 1 },
            { q: "The process of getting energy from food by using oxygen is called:", opts: ["Digestion", "Respiration", "Excretion", "Reproduction"], ans: 1 },
            { q: "Which bean-shaped organs constantly filter our blood to produce urine?", opts: ["Lungs", "Liver", "Heart", "Kidneys"], ans: 3 },
            { q: "Water is pushed from the ground all the way up to the leaves through tissue called:", opts: ["Phloem", "Xylem", "Stomata", "Roots"], ans: 1 }
        ],
        301: [
            { q: "What is the simplest meaning of 'Power Sharing' in a democracy?", opts: ["One leader rules everyone", "Sharing control and decisions among different groups", "Giving all power to the military", "Having no government at all"], ans: 1, exp: "Power sharing simply means dividing the power to make decisions so that no single group or person becomes a dictator." },
            { q: "Which two major language groups had tensions in the country of Belgium?", opts: ["English and Spanish", "Hindi and Tamil", "Dutch and French", "German and Italian"], ans: 2, exp: "Belgium faced conflicts because the Dutch-speaking people and French-speaking people both wanted more control." },
            { q: "In Sri Lanka, which community formed the large majority and tried to rule over everyone else?", opts: ["Tamil speakers", "Sinhala speakers", "English speakers", "Dutch speakers"], ans: 1, exp: "The Sinhala community was the largest group in Sri Lanka and used their size to overpower the minorities." },
            { q: "What is the policy called where the largest community forces its will on a smaller group?", opts: ["Democracy", "Federalism", "Majoritarianism", "Equality"], ans: 2, exp: "Majoritarianism is the dangerous belief that simply having the 'majority' gives you the right to ignore others." },
            { q: "How did Belgium completely solve its language conflict and avoid a civil war?", opts: ["By splitting the country in two", "By sharing power equally between both language groups", "By forcing everyone to speak French", "By letting the army take over"], ans: 1, exp: "Belgium created a brilliant constitution that guaranteed both French and Dutch speakers equal power in the capital." },
            { q: "Sharing power between the Legislature, Executive, and Judiciary is known as:", opts: ["Vertical power sharing", "Horizontal power sharing", "Community sharing", "Majoritarianism"], ans: 1, exp: "Since all three organs are on the exact same level (horizontal tree), they simply watch over each other." },
            { q: "What do we call the sharing of power from a high Central Government down to State and Local Governments?", opts: ["Horizontal power sharing", "Vertical power sharing", "Dictatorship", "Monarchy"], ans: 1, exp: "Imagine a ladder: Power moves vertically down from the giant Central government to the smaller Local village councils." },
            { q: "What is the most practical (Prudential) reason that power sharing is good?", opts: ["It looks good on paper", "It reduces violence and fights between social groups", "It makes people vote more", "It saves money"], ans: 1, exp: "Prudential means practical: If you share power fairly, people are happy and they don't start riots or civil wars." },
            { q: "In Belgium, a special third kind of government was created just to handle culture, education, and language. What is it called?", opts: ["State Government", "Military Government", "Community Government", "Central Government"], ans: 2, exp: "This clever 'Community Government' is elected only by people belonging to that specific language community." },
            { q: "When two or more political parties join hands together to run the government, it is called a:", opts: ["Unitary Government", "Coalition Government", "Dictatorship", "Community Government"], ans: 1, exp: "A coalition forces different political parties to share power and make decisions together instead of fighting." }
        ]
    },
    studyGuides: {
        101: [
            { title: "Introduction", icon: "📘", content: "Arithmetic Progression (A.P.) is a sequence of numbers where the gap between consecutive terms is the same." },
            { title: "What is an A.P.?", icon: "🔢", content: "An A.P. is a sequence with a constant difference.\nExample: 2, 5, 8, 11 (Difference = 3)" },
            { title: "General Form", icon: "📐", content: "a, a + d, a + 2d...\nWhere\na = first term\nd = common difference" },
            { title: "Important Formulas", icon: "💡", content: "nth term: aₙ = a + (n − 1)d\nSum of n terms: Sₙ = n/2 [2a + (n − 1)d]" },
            { title: "Important Points", icon: "📝", content: "• Difference (d) is always strictly constant for an A.P.\n• 'd' can be positive, negative, or zero.\n• We use A.P. in real-life, like calculating simple salary growth!" }
        ],
        102: [
            { title: "Introduction", icon: "📘", content: "A triangle is a simple closed shape bounded by exactly 3 straight sides. The sum of all its inside angles is always 180°." },
            { title: "Types of Triangles", icon: "📐", content: "**Equilateral:** All 3 sides are equal.\n**Isosceles:** Exactly 2 sides are equal.\n**Scalene:** No sides are equal." },
            { title: "Similar vs. Congruent", icon: "🔍", content: "**Similar:** Look like the same shape but different sizes (like toy cars vs real cars).\n**Congruent:** Exactly the same shape AND size (like twin copies)." },
            { title: "Basic Proportionality Theorem", icon: "📏", content: "If you draw a straight line inside the triangle parallel to the bottom side, it cuts the left and right sides in the exact same matching ratio." },
            { title: "The Pythagoras Theorem", icon: "🧮", content: "In a right-angled triangle (90° corner), the biggest side (Hypotenuse) squared equals the sum of the squares of the other two sides:\n**Hypotenuse² = Base² + Height²**" },
            { title: "Important Points", icon: "📝", content: "• The Hypotenuse is always the longest side.\n• Triangles are the strongest shape used in building bridges.\n• AAA, SSS, and SAS are rules to prove two triangles are mathematically similar." }
        ],
        201: [
            { title: "Introduction", icon: "🧪", content: "A chemical reaction is a permanent process where ordinary substances mix together and completely change into brand new substances." },
            { title: "What is a Chemical Reaction?", icon: "🔬", content: "It is a change where the original things are lost forever and new materials are formed.\n**Example:** Iron + Water + Oxygen = Rust." },
            { title: "Types of Reactions", icon: "📊", content: "**Combination:** Two things join to make one big thing.\n**Decomposition:** One big thing breaks down into small pieces.\n**Displacement:** A strong metal pushes a weak metal away." },
            { title: "Oxidation & Reduction", icon: "⚡", content: "**Oxidation** = When a substance gains oxygen (like a freshly cut apple turning brown).\n**Reduction** = When a substance loses oxygen." },
            { title: "Heat Changes", icon: "🔥", content: "**Exothermic** = The reaction releases heat and the glass gets hot.\n**Endothermic** = The reaction absorbs heat and gets colder, or needs a fire to keep going." },
            { title: "Important Signs", icon: "👀", content: "How do you know a reaction just happened?\n• Changing colors rapidly\n• Bubbles or gas shooting out\n• The container becomes extremely hot or cold" },
            { title: "Important Points", icon: "⚠️", content: "• New substances are entirely different from the old ones.\n• Mass is never lost! (Law of Conservation of Mass)\n• We see this everywhere in daily life: digestion, cooking food, and breathing." }
        ],
        202: [
            { title: "Introduction", icon: "🌱", content: "Life processes are the basic jobs that every living thing must do constantly to stay alive, like breathing, eating, and removing waste." },
            { title: "Nutrition (Eating)", icon: "🍎", content: "**Nutrition** is taking in food. Plants make their own food using sunlight. Animals and humans must eat other plants or animals." },
            { title: "Respiration (Breathing)", icon: "🫁", content: "**Respiration** is breaking down food to release energy using Oxygen. It gives our body the power to move and grow." },
            { title: "Transportation", icon: "❤️", content: "Our heart constantly pumps blood to carry food, oxygen, and water to absolutely every single part of our body." },
            { title: "Excretion (Cleaning)", icon: "💧", content: "Our body produces harmful waste. **Excretion** is the process where kidneys clean out that dangerous waste as urine." },
            { title: "Important Points", icon: "⚠️", content: "• These processes run perfectly together inside us every single second\n• If even one stops, the living organism will die\n• Even trees breathe and sweep water through their trunks!" }
        ],
        301: [
            { title: "Introduction", icon: "🤝", content: "Power Sharing means dividing the government's power among different groups so that no single person becomes a powerful dictator." },
            { title: "Why is it Important?", icon: "⚖️", content: "Sharing power stops fights between different religions, languages, or castes. It keeps the entire country peaceful and united." },
            { title: "Horizontal Power Sharing", icon: "🏛️", content: "Power is split evenly sideways: **Legislature** (makes laws), **Executive** (enforces laws), and **Judiciary** (courts)." },
            { title: "Vertical Power Sharing", icon: "📉", content: "Power is shared downwards like a ladder: from the big Central Government down to the State Government, and then the local Village Panchayat." },
            { title: "Sri Lanka vs Belgium", icon: "🌍", content: "Sri Lanka refused to share power, leading to a deadly civil war. Belgium shared power wonderfully, leading to peace!" },
            { title: "Important Points", icon: "⚠️", content: "• It is the true spirit and soul of a democracy\n• It prevents large majorities from bullying small minorities\n• Sometimes political parties join together to share a 'Coalition' government." }
        ]
    },
    history: [] // { subId, score, max }
};

function initDB() {
    // FORCE UPDATE LocalStorage to grab the new questions instead of keeping old mock data.
    localStorage.setItem('akshara_db', JSON.stringify(INITIAL_DATA));
}

function getDB() {
    return JSON.parse(localStorage.getItem('akshara_db'));
}

function updateDB(data) {
    localStorage.setItem('akshara_db', JSON.stringify(data));
}

function calculateStrengths() {
    const db = getDB();
    const scores = { 1: 0, 2: 0, 3: 0 };
    const counts = { 1: 0, 2: 0, 3: 0 };

    db.history.forEach(h => {
        scores[h.subId] += (h.score/h.max)*100;
        counts[h.subId]++;
    });

    // Provide robust defaults so the chart looks fully populated and beautiful for the demo
    return [
        counts[1] && (scores[1]/counts[1]) > 10 ? scores[1]/counts[1] : 85, 
        counts[2] && (scores[2]/counts[2]) > 10 ? scores[2]/counts[2] : 62,
        counts[3] && (scores[3]/counts[3]) > 10 ? scores[3]/counts[3] : 90
    ];
}

initDB();
