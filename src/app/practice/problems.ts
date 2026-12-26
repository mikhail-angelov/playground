export type Test = { label: string; args: unknown[]; expected: unknown };

export type Problem = {
  slug: string;
  title: string;
  topic: string;
  difficulty: "Easy" | "Medium" | "Hard";
  prompt: string;
  constraints: string;
  entry: string;
  starter: string;
  tests: Test[];
  hint: string;
  time: string;
  space: string;
  analysis: string;
};

function test(label: string, args: unknown[], expected: unknown): Test {
  return { label, args, expected };
}

export const problems = [
  {
    slug: "count-occurrences",
    title: "Count occurrences",
    topic: "Arrays",
    difficulty: "Easy",
    prompt:
      "Count how many times target appears in nums. Return a number, including zero when the value is absent.",
    constraints: "nums contains up to 100,000 integers. Values can be negative, zero or positive.",
    entry: "countOccurrences",
    starter: `function countOccurrences(nums, target) {
  // Return the number of matches.

}`,
    tests: [
      test("Repeated value", [[4, 1, 4, 4, 2], 4], 3),
      test("No matches", [[1, 2, 3], 8], 0),
      test("Empty input", [[], 1], 0),
      test("Negative numbers", [[-2, 2, -2, 0], -2], 2),
      test("All zeroes", [[0, 0, 0, 0], 0], 4),
      test("Single item", [[27], 27], 1),
      test("Last item", [[5, 6, 1, 8], 8], 1),
    ],
    hint: "Keep one counter. Visit each element once and increment the counter only on a match.",
    time: "O(n)",
    space: "O(1)",
    analysis:
      "A single scan uses n comparisons and one counter. Building a filtered array also scans once but needs space for the matches.",
  },
  {
    slug: "build-a-word",
    title: "Build a word",
    topic: "Strings",
    difficulty: "Easy",
    prompt:
      "Can you spell word with letters from source? Return true or false. You may reorder letters, but each occurrence can be used only once.",
    constraints:
      "Both strings contain lowercase English letters. Either may be empty. Extra letters in source are allowed.",
    entry: "canBuild",
    starter: `function canBuild(source, word) {
  // Each letter is available a limited number of times.

}`,
    tests: [
      test("Reordered letters", ["listen", "silent"], true),
      test("Missing duplicate", ["abc", "abb"], false),
      test("Extra letters", ["balloon", "loan"], true),
      test("More letters needed", ["aa", "aaa"], false),
      test("Empty word", ["abc", ""], true),
      test("Empty source", ["", "a"], false),
      test("Missing letter", ["abcd", "az"], false),
      test("All duplicates available", ["cocoa", "coco"], true),
      test("Both empty", ["", ""], true),
    ],
    hint: "Count available letters first. Subtract one as you read each letter of word. What happens when a count becomes negative?",
    time: "O(n + m)",
    space: "O(1)",
    analysis:
      "Read the source of length n and the requested word of length m once each. Just 26 counters are needed for this alphabet.",
  },
  {
    slug: "first-unique",
    title: "First unique letter",
    topic: "Strings",
    difficulty: "Easy",
    prompt:
      "Return the index of the first letter that appears exactly once in text. If every letter repeats or text is empty, return -1.",
    constraints: "Use zero-based indices. The input contains only lowercase English letters.",
    entry: "firstUnique",
    starter: `function firstUnique(text) {

}`,
    tests: [
      test("Unique in the middle", ["swiss"], 1),
      test("All repeated", ["abba"], -1),
      test("Empty string", [""], -1),
      test("First position", ["hello"], 0),
      test("Last position", ["aabbc"], 4),
      test("One letter", ["z"], 0),
      test("Separated repeats", ["abacbdc"], 5),
    ],
    hint: "Use one pass to count occurrences. In a second pass, stop at the first count equal to one.",
    time: "O(n)",
    space: "O(1)",
    analysis:
      "Two passes still scale linearly. Counts for lowercase English letters occupy a fixed amount of space.",
  },
  {
    slug: "pair-sum",
    title: "Find a pair",
    topic: "Hashing",
    difficulty: "Medium",
    prompt:
      "Return two different indices whose values add up to target, smaller index first. Return an empty array if no pair exists.",
    constraints: "Integers may repeat. Each input has at most one valid pair. Indices start at zero.",
    entry: "findPair",
    starter: `function findPair(nums, target) {

}`,
    tests: [
      test("Two matches", [[4, 7, 1, 9], 10], [2, 3]),
      test("Equal values", [[5, 5], 10], [0, 1]),
      test("Do not reuse one index", [[4], 8], []),
      test("No pair", [[1, 3, 7], 20], []),
      test("Negative target", [[-8, 2, 0, 9], -6], [0, 1]),
      test("Index zero", [[0, 4, 0], 0], [0, 2]),
      test("Empty array", [[], 2], []),
    ],
    hint: "Before storing the current value, check whether you already saw its complement.",
    time: "O(n) average",
    space: "O(n)",
    analysis:
      "A map of previously seen values needs up to n entries. With average constant-time lookup and insertion, one pass suffices.",
  },
  {
    slug: "binary-search",
    title: "Binary search",
    topic: "Search",
    difficulty: "Medium",
    prompt:
      "Return the index of target in an ascending array, or -1 if it is missing. Aim to discard half the remaining search interval at every step.",
    constraints:
      "Elements are distinct integers. The array may be empty. Return a zero-based index without modifying the input.",
    entry: "binarySearch",
    starter: `function binarySearch(nums, target) {

}`,
    tests: [
      test("Interior match", [[-9, -1, 2, 5, 7, 12], 5], 3),
      test("Between values", [[1, 5, 12], 6], -1),
      test("Empty array", [[], 2], -1),
      test("Left boundary", [[-5, 0, 4, 6], -5], 0),
      test("Right boundary", [[-3, 1, 2], 2], 2),
      test("One value", [[6], 6], 0),
      test("Below range", [[1, 2], 0], -1),
      test("Above range", [[1, 2], 7], -1),
    ],
    hint: "Track inclusive low and high indices. When the middle value misses, exclude that index from the next interval.",
    time: "O(log n)",
    space: "O(1)",
    analysis:
      "An iterative binary search halves the interval on every step. Only the two bounds and a midpoint must be stored.",
  },
  {
    slug: "sort-numbers",
    title: "Sort an array",
    topic: "Sorting",
    difficulty: "Medium",
    prompt:
      "Implement a numeric ascending sort. Return the sorted array, keeping all duplicates. You may modify the input or return a new array.",
    constraints:
      "Use your own sorting algorithm. Array.sort and toSorted are disabled. The input contains signed integers.",
    entry: "sortNumbers",
    starter: `function sortNumbers(nums) {

}`,
    tests: [
      test("Numeric order", [[10, 2, 30, 1]], [1, 2, 10, 30]),
      test("Duplicates", [[3, 1, 3, 2, 1]], [1, 1, 2, 3, 3]),
      test("Mixed signs", [[0, -3, 4, -1]], [-3, -1, 0, 4]),
      test("Already sorted", [[1, 2, 3]], [1, 2, 3]),
      test("Reverse order", [[7, 6, 5, 4, 3, 2, 1]], [1, 2, 3, 4, 5, 6, 7]),
      test("One item", [[8]], [8]),
      test("Empty input", [[]], []),
      test("Identical values", [[9, 9, 9, 9]], [9, 9, 9, 9]),
    ],
    hint: "Try merge sort. Split the input into halves, sort each half recursively, then merge with two advancing indices.",
    time: "O(n log n)",
    space: "O(n)",
    analysis:
      "Merge sort combines n elements on each of about log₂ n levels and uses a linear merge buffer. An in-place heap sort can use less space.",
  },
  {
    slug: "hash-map",
    title: "Build a hash map",
    topic: "Hashing",
    difficulty: "Medium",
    prompt:
      "Implement HashMap with set(key, value), get(key), has(key) and delete(key). Updating a key replaces its value. Missing keys return null from get. Both has and delete return a boolean.",
    constraints:
      "Use integer keys and values. Native Map is disabled. Start each test with an empty map. Each command is an array of method name and arguments. Only get, has and delete produce outputs.",
    entry: "HashMap",
    starter: `class HashMap {
  constructor() {
    // Set up your buckets.
  }

  set(key, value) {}

  get(key) {}

  has(key) {}

  delete(key) {}
}`,
    tests: [
      test(
        "Insert and read",
        [
          [
            ["set", 1, 7],
            ["get", 1],
            ["has", 1],
          ],
        ],
        [7, true],
      ),
      test(
        "Missing keys",
        [
          [
            ["get", 5],
            ["has", 5],
            ["delete", 5],
          ],
        ],
        [null, false, false],
      ),
      test(
        "Overwrite",
        [
          [
            ["set", 3, 6],
            ["set", 3, 8],
            ["get", 3],
          ],
        ],
        [8],
      ),
      test(
        "Delete twice",
        [
          [
            ["set", 9, 2],
            ["delete", 9],
            ["delete", 9],
            ["get", 9],
          ],
        ],
        [true, false, null],
      ),
      test(
        "Zero is a value",
        [
          [
            ["set", 0, 0],
            ["has", 0],
            ["get", 0],
            ["delete", 0],
          ],
        ],
        [true, 0, true],
      ),
      test(
        "Signed keys",
        [
          [
            ["set", -1, 7],
            ["set", 1, -9],
            ["get", -1],
            ["get", 1],
          ],
        ],
        [7, -9],
      ),
      test(
        "Colliding buckets",
        [
          [
            ["set", 2, 4],
            ["set", 1026, 5],
            ["delete", 2],
            ["get", 1026],
          ],
        ],
        [true, 5],
      ),
      test(
        "Insert again",
        [
          [
            ["set", 4, 1],
            ["delete", 4],
            ["set", 4, 2],
            ["get", 4],
          ],
        ],
        [true, 2],
      ),
    ],
    hint: "Hash each key to a bucket. Store pairs to handle collisions and grow the number of buckets as the map fills. Check key presence independently of the stored value.",
    time: "O(1) average per operation",
    space: "O(n)",
    analysis:
      "Well-distributed keys and resizing keep chains short on average. A single operation can still cost O(n). The benchmark times n operations, so its target for the whole batch is linear.",
  },
  {
    slug: "maze-path",
    title: "Shortest maze path",
    topic: "Graphs",
    difficulty: "Hard",
    prompt:
      "Find the minimum number of steps from the top left to the bottom right of a grid. Move up, down, left or right. A zero is walkable and a one is a wall. Return -1 if no path exists.",
    constraints:
      "The rectangular grid is nonempty. The start or exit may be blocked. Count steps, not visited cells.",
    entry: "shortestPath",
    starter: `function shortestPath(grid) {

}`,
    tests: [
      test(
        "Walk around walls",
        [
          [
            [0, 1, 0],
            [0, 0, 0],
            [1, 1, 0],
          ],
        ],
        4,
      ),
      test(
        "No route",
        [
          [
            [0, 1],
            [1, 0],
          ],
        ],
        -1,
      ),
      test("Start equals finish", [[[0]]], 0),
      test("Blocked start", [[[1, 0, 0]]], -1),
      test("Blocked exit", [[[0, 0, 1]]], -1),
      test(
        "Open rectangle",
        [
          [
            [0, 0, 0],
            [0, 0, 0],
          ],
        ],
        3,
      ),
      test(
        "Detour",
        [
          [
            [0, 1, 0, 0, 0],
            [0, 1, 0, 1, 0],
            [0, 0, 0, 1, 0],
          ],
        ],
        10,
      ),
    ],
    hint: "Use a queue and explore one layer at a time. Mark a cell as visited when it enters the queue.",
    time: "O(rows × cols)",
    space: "O(rows × cols)",
    analysis:
      "Breadth-first search visits each reachable cell once and checks at most four neighbors per cell. The queue and visited set can both grow with the number of cells.",
  },
] as const satisfies readonly Problem[];

export type Slug = (typeof problems)[number]["slug"];
