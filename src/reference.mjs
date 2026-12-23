// Shared by the editor, web listings and the offline guide. The comparison
// describes a related construct. It does not imply identical semantics.
import { lex, parse } from './parser.mjs'

const table = Object.create(null)
function add(key, meaning, lowering, example, chapter = 'language') {
  table[key] = { key, meaning, lowering, example, chapter }
}

add(
  'fn',
  'Define a function with typed parameters and an optional result.',
  'The compiler checks every return path and emits a Wasm function or a C11 function. A short expression after = supplies the result.',
  'Rust · fn add(x: i32) -> i32 { x + 1 }',
)
add(
  'pub',
  'Expose a function to the host application.',
  'A Wasm export points to the compiled function. A native library exposes a vy_call_* wrapper with a status code.',
  'Rust · pub fn score() -> i32 { 42 }',
  'wasm',
)
add(
  'kernel',
  'Make a data-parallel function callable on the CPU or GPU.',
  'The checker rejects cross-row dependencies. It emits Wasm and stores a WGSL compute shader in the module metadata. The host chooses the backend.',
  'WGSL · @compute @workgroup_size(64)',
  'gpu',
)
add(
  'let',
  'Bind a value once in the current block.',
  'The type is inferred from the expression unless you provide one. Reassignment is a compile-time error. A local may disappear during optimisation.',
  'Rust · let x = 7',
)
add(
  'var',
  'Create a local value that can be reassigned.',
  'The compiler reserves a typed function local. Each call starts with a new set of locals.',
  'Rust · let mut x = 7',
)
add(
  'const',
  'Name a value known at compile time.',
  'Constant expressions are folded before the program runs. A constant can supply a buffer length, chunk size or packet ID.',
  'C++ · constexpr int width = 32',
)
add(
  'state',
  'Keep a mutable scalar between calls to one program instance.',
  'The Wasm module exports a mutable global. The native backend stores it in the instance structure. A second instance has its own value.',
  'Rust · a field in a State struct',
  'storage',
)
add(
  'buffer',
  'Reserve a contiguous array of a fixed length.',
  'The compiler assigns a byte offset. Each access checks the logical array bounds unless the compiler proves the index safe.',
  'Rust · [f32; 256]',
  'storage',
)
add(
  'field',
  'Group data by record while storing each property in its own array.',
  'A field of 1,000 positions has separate x and y columns. A loop over x reads adjacent values without stepping over y.',
  'C++ · struct Points { float x[1000], y[1000]; }',
  'storage',
)
add(
  'mask',
  'Store a fixed set of yes-or-no flags.',
  'Each 32-bit word holds 32 flags. Whole-mask operations act on words or SIMD vectors. Iteration skips unset bits.',
  'C++ · std::bitset<256>',
  'storage',
)
add(
  'list',
  'Keep a variable number of items within a fixed capacity.',
  'A typed buffer holds the items and a counter records the live length. A full push stops at the caller. tryPush returns false instead.',
  'Rust · ArrayVec<i32, 32> from arrayvec',
  'collections',
)
add(
  'ring',
  'Keep the most recent values in insertion order.',
  'A head and length map logical indices to a fixed buffer. At capacity, push overwrites the oldest slot and advances the head.',
  'Python · deque(maxlen=120)',
  'collections',
)
add(
  'text',
  'Reserve a variable-length UTF-8 string with a byte limit.',
  'A byte buffer stores the encoded contents. The length counts bytes. A checked update must fit in full before a write begins.',
  'Rust · ArrayString<64> from arrayvec',
  'collections',
)
add(
  'tensor',
  'Declare a fixed vector or matrix of single-precision numbers.',
  'The compiler validates dimensions and lays out rows consecutively. A two-index access checks each axis separately.',
  'NumPy · np.zeros((m, n), dtype=np.float32)',
  'tensors',
)
add(
  'net',
  'Declare a fully connected neural network. The number in brackets is the input width.',
  'The compiler generates the input, target, weights, biases and gradient buffers. It emits ordinary functions for prediction, loss, backpropagation and updates.',
  'PyTorch · nn.Sequential(nn.Linear(1, 1))',
  'learning',
)
add(
  'packet',
  'Define a binary message with an explicit one-byte ID.',
  'The compiler assigns little-endian offsets, writes a six-byte header and emits pack and unpack functions. Invalid frames leave the previous fields intact.',
  'Python · struct.Struct("<if") for the payload',
  'network',
)
add(
  'world',
  'Declare a three-dimensional grid of named block materials.',
  'Each cell stores one material byte. A write marks affected chunks. The generated mesher merges matching visible faces into rectangles.',
  'C++ · a dense byte grid plus a dirty chunk set',
  'voxels',
)
add(
  'chunk',
  'Choose the edge length of a voxel chunk.',
  'The compiler accepts 4, 8, 16 or 32. Editing a boundary can mark an adjacent chunk for remeshing.',
  'Game engines · region-based mesh invalidation',
  'voxels',
)
add(
  'each',
  'Run a block once for every record in a field.',
  'The record name resolves to the current column index. Independent single-precision updates can run four lanes at once in a release build.',
  'C++ · for (auto& point : points)',
  'storage',
)
add(
  'for',
  'Visit a range, selected bits, collection elements or world coordinates.',
  'Range bounds are evaluated at loop entry. Collection iteration reads values in logical order. Mask iteration visits the set positions.',
  'Rust · for i in 0..n { … }',
)
add(
  'in',
  'Separate the loop binding from the sequence being visited.',
  'The compiler chooses a numeric loop, indexed traversal or bit scan from the expression on the right.',
  'Python · for i in range(n)',
)
add(
  'repeat',
  'Run a block a fixed number of times without naming a counter.',
  'A private integer counter starts at zero. The end expression is evaluated once. A nonpositive count skips the body.',
  'Kotlin · repeat(200) { … }',
)
add(
  'while',
  'Keep running while a condition is true.',
  'A branch checks the condition before every iteration. Metered builds charge an execution unit on each pass.',
  'Rust · while ready { … }',
)
add(
  'if',
  'Choose a branch using a boolean condition.',
  'Only the chosen branch runs. An if expression requires an else value of the same type. A constant condition can eliminate a branch.',
  'Rust · let n = if ready { 1 } else { 0 }',
)
add(
  'else',
  'Run the alternative branch or handle a failed guard.',
  'Control branches here when the first condition fails. In a value expression both branches must agree on a type.',
  'Swift · if ready { … } else { … }',
)
add(
  'unless',
  'Run the block when its condition is false.',
  'The checker inverts the branch condition. The expression is evaluated once.',
  'Ruby · unless ready',
)
add(
  'guard',
  'Handle a failed precondition before continuing.',
  'The else block must leave the current path with return, break or continue. After it, execution can proceed under the condition.',
  'Swift · guard ready else { return }',
)
add(
  'match',
  'Choose a value by comparing one input with constant cases.',
  'The input is evaluated once. Duplicate patterns are rejected. The last arm must be the default _ and every arm returns the same type.',
  'Rust · match n { 0 => 10, _ => 20 }',
)
add(
  '_',
  'Supply the final catch-all case of a match expression.',
  'This arm runs only if no earlier pattern matched. It makes the expression total.',
  'Rust · _ => fallback',
)
add(
  'break',
  'Leave the innermost loop immediately.',
  'A branch jumps to the end of the enclosing loop. There is no implicit exit value.',
  'JavaScript · break',
)
add(
  'continue',
  'Skip the rest of the current iteration.',
  'A range loop advances its counter. A while loop returns to its condition.',
  'JavaScript · continue',
)
add(
  'return',
  'Finish this function and optionally send back one value.',
  'A value must start on the same line as return. The compiler checks it against the declared result type.',
  'Go · return total',
)
add(
  'test',
  'Name an executable test beside the code it exercises.',
  'Test builds export a private test entry. The CLI runs each test in a fresh instance. Release builds omit test bodies.',
  'Rust · #[test] fn checks_total() { … }',
  'debugging',
)
add(
  'assert',
  'Stop when a condition is false.',
  'A failed comparison in a debug build reports both evaluated operands and the source location. Ordinary assertions also run in release code.',
  'Rust · assert!(count > 0)',
  'debugging',
)
add(
  'samples',
  'Generate reproducible integer inputs for a test.',
  'The generator covers boundary values first, then derives each input from the seed, trial and argument position.',
  'Python · a seeded property test',
  'debugging',
)

add(
  'int',
  'A signed 32-bit integer, or an explicit conversion to that type.',
  'Addition and multiplication wrap. Integer division truncates toward zero. Float conversion saturates at the limits and maps NaN to zero.',
  'Rust · i32',
  'numbers',
)
add(
  'real',
  'A 32-bit floating-point number, or a conversion to one.',
  'Wasm uses f32. Native code uses float. Values round to single precision, including intermediate arithmetic.',
  'Rust · f32',
  'numbers',
)
add(
  'double',
  'A 64-bit floating-point number, or a conversion to one.',
  'Wasm uses f64. The native type is double. A buffer uses eight bytes per element.',
  'JavaScript · Number',
  'numbers',
)
add(
  'bool',
  'A true or false value.',
  'Booleans are represented as integers. Veyra requires explicit numeric conversions in conditions. Use mask for packed flags.',
  'Rust · bool',
)
add(
  'byte',
  'An unsigned eight-bit buffer element.',
  'A load produces an int in 0…255. A store keeps the low eight bits. Use bytes for encoded text or small IDs.',
  'TypeScript · Uint8Array',
  'storage',
)
add(
  'void',
  'A function with no result.',
  'The generated Wasm signature has no result slot. A native library call still returns its status code.',
  'C · void',
)
for (const [alias, type] of [
  ['i32', 'int'],
  ['f32', 'real'],
  ['f64', 'double'],
])
  table[alias] = { ...table[type], key: alias }
for (const [t, n] of [
  ['true', 1],
  ['false', 0],
])
  add(
    t,
    'A boolean literal.',
    'The compiler represents this value as ' + n + '. It can fold constant branches.',
    'JavaScript · ' + t,
  )
add(
  '..',
  'A range that excludes its upper bound.',
  '0..3 visits 0, 1 and 2. The loop compares the current index with the saved end.',
  'Rust · 0..3',
)
add(
  '..=',
  'A range that includes its upper bound.',
  '0..=3 visits 0, 1, 2 and 3. The final iteration exits before another increment.',
  'Rust · 0..=3',
)
add(
  '|>',
  'Pass the value on the left as the first argument of the call on the right.',
  'The parser rewrites x |> clamp(0, 1) to clamp(x, 0, 1). No pipeline object is allocated.',
  'Elixir · x |> clamp(0, 1)',
)
add(
  '->',
  'Declare the result type of a function.',
  'The result becomes part of the compiled signature. Omitting the arrow means void.',
  'Rust · fn id(x: i32) -> i32',
)
add(
  '=>',
  'Separate a match pattern from the value selected by that pattern.',
  'Only the chosen expression is evaluated. A default arm handles every remaining input.',
  'Rust · _ => fallback',
)
for (const [key, name, base, formula] of [
  ['ms', 'milliseconds', 'seconds', 'divide by 1,000'],
  ['s', 'seconds', 'seconds', 'keep the value'],
  ['deg', 'degrees', 'radians', 'multiply by π / 180'],
])
  add(
    key,
    'Read a number in ' + name + '.',
    'The parser converts it to ' + base + ' at compile time. To convert manually, ' + formula + '.',
    key === 'deg'
      ? 'Rust · angle.to_radians()'
      : 'Rust · Duration::from_' + (key === 'ms' ? 'millis' : 'secs') + '(n)',
    'numbers',
  )

for (const [key, meaning, op, analog] of [
  [
    'seed',
    'Initialise the model reproducibly from an integer.',
    'An integer generator produces scaled initial weights. Biases and optimiser velocity are reset.',
    'manual_seed plus layer.reset_parameters()',
  ],
  [
    'predict',
    'Evaluate the current input without changing the weights.',
    'Generated loops compute each layer in order. The last activations remain in output.',
    'model(x)',
  ],
  [
    'predict8',
    'Predict with packed weights.',
    'Each weight occupies a signed byte. A stored scale converts the row sum back to a real value. Activations remain Float32.',
    'weight-only quantisation',
  ],
  [
    'train',
    'Take one learning step and return the loss measured before the update.',
    'The compiler calls predict, loss, backward and step in order. The last call updates weights and biases in place.',
    'loss.backward() then optimizer.step()',
  ],
  [
    'backward',
    'Calculate gradients after prediction.',
    'The generated functions walk layers in reverse. They fill gradient buffers from the target and saved activations.',
    'loss.backward()',
  ],
  [
    'loss',
    'Measure the prediction error for one example.',
    'Softmax output uses cross-entropy from saved logits. Other output layers use mean squared error.',
    'CrossEntropyLoss or MSELoss',
  ],
  [
    'step',
    'Apply the saved gradients.',
    'Each velocity becomes momentum × velocity − rate × gradient. The parameter moves by that velocity.',
    'SGD.step()',
  ],
  [
    'pack',
    'Freeze a compact copy of the current weights.',
    'Each output row has its own scale. Four signed weight bytes share a 32-bit word. Packed prediction reads the new copy.',
    'per-channel weight quantisation',
  ],
  [
    'input',
    'Write one training or inference example here.',
    'A contiguous Float32 buffer has one slot for each input feature. The forward pass reads it directly.',
    'the x in model(x)',
  ],
  [
    'target',
    'Write the expected answer for this example.',
    'The loss compares output with target. A softmax target must be a probability distribution.',
    'the y in loss_fn(logits, y)',
  ],
  [
    'output',
    'Read the result of the last prediction.',
    'The last layer writes into this reusable Float32 buffer. Reading a slot does not run the network again.',
    'model(x)[0]',
  ],
  [
    'weights',
    'Learned coefficients connecting adjacent layers.',
    'The compiler packs dense rows into one Float32 array. Each neuron reads a contiguous row.',
    'layer.weight',
  ],
  [
    'bias',
    'Learned offsets for each neuron.',
    'One scalar is added after each weighted sum and before the activation.',
    'layer.bias',
  ],
  [
    'grad',
    'The gradient of the loss with respect to the weights.',
    'The backward pass fills one value per trainable weight. step reads this buffer.',
    'layer.weight.grad',
  ],
  [
    'gradBias',
    'Gradients of the additive offsets.',
    'Backpropagation writes one derivative per bias.',
    'layer.bias.grad',
  ],
  [
    'velocity',
    'The running parameter update for momentum.',
    'The optimiser stores one velocity per weight and bias between steps.',
    'SGD momentum buffer',
  ],
  [
    'packed',
    'A snapshot of the quantised weights.',
    'Four signed 8-bit weights share each int. Use predict8 to read the snapshot.',
    'a quantised tensor',
  ],
  [
    'scales',
    'The multiplier for each quantised output row.',
    'The largest magnitude in each row determines the factor used to decode stored weights.',
    'per-channel scales',
  ],
  [
    'frozenBias',
    'The biases at the moment pack ran.',
    'Packed prediction reads a separate bias copy so later training does not silently change it.',
    'a detached bias copy',
  ],
  [
    'rate',
    'Set the size of the gradient update.',
    'A named argument is matched to its declared position at compile time. The update subtracts rate × gradient.',
    'SGD(params, lr=0.05)',
  ],
  [
    'momentum',
    'Keep a fraction of the preceding parameter update.',
    'The step reuses the saved velocity. With zero momentum only the current gradient contributes.',
    'SGD(params, momentum=0.3)',
  ],
])
  add('net.' + key, meaning, op, 'PyTorch · ' + analog, 'learning')
add(
  'linear',
  'Leave the weighted sum unchanged after adding the bias.',
  'Each output is a dot product plus a bias. The activation derivative is one.',
  'PyTorch · nn.Linear(inputs, outputs)',
  'learning',
)
add(
  'relu',
  'Keep positive activations and replace negative ones with zero.',
  'Forward evaluation computes max(value, 0). The derivative is one above zero and zero elsewhere.',
  'PyTorch · nn.ReLU()',
  'learning',
)
add(
  'sigmoid',
  'Map each neuron to a value between zero and one.',
  'The generated formula uses 0.5 + 0.5 × tanh(value / 2).',
  'PyTorch · nn.Sigmoid()',
  'learning',
)
for (const [key, meaning, op, analog] of [
  [
    'dot',
    'Sum products at matching positions of two Float32 vectors.',
    'Four independent sums are combined in pairs. A short tail handles leftover values. Slices are checked before the reduction.',
    'NumPy · np.dot(a, b)',
  ],
  [
    'matmul',
    'Multiply two matrices and write into a third.',
    'The compiler checks inner dimensions and rejects overlapping output. It generates loops for rows, columns and shared indices.',
    'NumPy · np.matmul(a, b, out=c)',
  ],
  [
    'affine',
    'Apply a dense layer to a batch of feature vectors.',
    'Each output combines a dot product with a bias. The checker validates all four shapes.',
    'PyTorch · F.linear(x, w, b)',
  ],
  [
    'softmax',
    'Turn scores into probabilities across a row.',
    'Subtract the maximum, exponentiate and divide by the sum. The shift limits overflow.',
    'PyTorch · torch.softmax(x, dim=-1)',
  ],
  [
    'normalize',
    'Rescale a vector to unit length.',
    'A double-precision sum of squares determines the scale. An all-zero vector stays zero.',
    'NumPy · x /= np.linalg.norm(x) for nonzero x',
  ],
  [
    'cosine',
    'Compare the directions of two vectors.',
    'Divide the dot product by both lengths. The result is zero if either vector has zero length.',
    'PyTorch · F.cosine_similarity(a, b)',
  ],
  [
    'attention',
    'Blend values using similarities between queries and keys.',
    'An online softmax tracks a running maximum and sum. It never needs a complete matrix of attention scores.',
    'PyTorch · F.scaled_dot_product_attention(q, k, v)',
  ],
  [
    'causal',
    'Compute attention without looking at future positions.',
    'Query i can only read keys through position i. The upper triangle is never visited.',
    'PyTorch · scaled_dot_product_attention with is_causal=True',
  ],
  [
    'argmax',
    'Find the index of the largest element.',
    'A forward scan updates only for a strictly greater value, so the first maximum wins.',
    'NumPy · np.argmax(x)',
  ],
])
  add(key, meaning, op, analog, 'tensors')
for (const [key, meaning, lowering, example] of [
  [
    'abs',
    'Return the magnitude of a number.',
    'Floating-point code clears the sign. The minimum signed int wraps to itself because its positive counterpart does not fit.',
    'Rust · x.abs()',
  ],
  [
    'min',
    'Return the smaller of two values.',
    'The operands have one numeric type. The compiler selects an integer comparison or floating-point minimum.',
    'JavaScript · Math.min(x, y)',
  ],
  [
    'max',
    'Return the larger of two values.',
    'The operands have one numeric type. The compiler selects an integer comparison or floating-point maximum.',
    'JavaScript · Math.max(x, y)',
  ],
  [
    'sqr',
    'Multiply a number by itself.',
    'The input expression is evaluated once. Its value is reused as both operands.',
    'Rust · x * x',
  ],
  [
    'sqrt',
    'Compute a square root.',
    'A typed Wasm square-root instruction or a native math operation computes the result. Negative finite inputs yield NaN.',
    'JavaScript · Math.sqrt(x)',
  ],
  [
    'mix',
    'Interpolate from the first value to the second.',
    'Compute a + (b − a) × t. Values outside zero to one extrapolate.',
    'GLSL · mix(a, b, t)',
  ],
  [
    'fract',
    'Keep the fractional part relative to the floor.',
    'The result is x − floor(x). For −1.25 the result is 0.75.',
    'GLSL · fract(x)',
  ],
  [
    'sat',
    'Limit a floating-point number to the unit interval.',
    'Clamp the value between zero and one.',
    'HLSL · saturate(x)',
  ],
  [
    'smooth',
    'Ease a value between zero and one.',
    'Clamp the input, then evaluate the cubic t × t × (3 − 2 × t).',
    'GLSL · smoothstep(0.0, 1.0, x)',
  ],
  [
    'clamp',
    'Keep a number within two limits.',
    'Typed minimum and maximum operations choose the nearest endpoint for out-of-range values.',
    'Rust · x.clamp(lo, hi)',
  ],
  [
    'popcnt',
    'Count the one bits in a 32-bit word.',
    'The compiler emits the Wasm i32.popcnt instruction.',
    'Rust · x.count_ones()',
  ],
  [
    'clz',
    'Count zeros before the highest set bit.',
    'The Wasm i32.clz instruction returns 32 for zero.',
    'Rust · x.leading_zeros()',
  ],
  [
    'ctz',
    'Count zeros after the lowest set bit.',
    'The Wasm i32.ctz instruction returns 32 for zero.',
    'Rust · x.trailing_zeros()',
  ],
  [
    'floatBits',
    'Read the bit pattern of a real as an int.',
    'Reinterpret all 32 bits without converting the numerical value.',
    'Rust · f32::to_bits',
  ],
  [
    'fromBits',
    'Read an integer bit pattern as a real.',
    'Reinterpret all 32 bits as a single-precision floating-point value.',
    'Rust · f32::from_bits',
  ],
  [
    'pi',
    'Use the ratio of a circle’s circumference to its diameter.',
    'A predefined single-precision constant is folded into its use.',
    'Rust · f32::consts::PI',
  ],
  [
    'tau',
    'Use the angle of a full turn in radians.',
    'A predefined single-precision constant holds 2 × π.',
    'Rust · f32::consts::TAU',
  ],
])
  add(key, meaning, lowering, example, 'numbers')
for (const [key, meaning] of Object.entries({
  sin: 'Sine of an angle in radians.',
  cos: 'Cosine of an angle in radians.',
  tan: 'Tangent of an angle in radians.',
  asin: 'Inverse sine, in radians.',
  acos: 'Inverse cosine, in radians.',
  atan: 'Inverse tangent, in radians.',
  atan2: 'Angle of the point (x, y). The arguments are y then x.',
  tanh: 'Hyperbolic tangent, also used as a neural activation.',
  exp: 'Raise Euler’s number to the supplied power.',
  log: 'Natural logarithm.',
  log2: 'Base-two logarithm.',
  log10: 'Base-ten logarithm.',
  pow: 'Raise the first number to the second power.',
}))
  add(
    key,
    meaning,
    'WebAssembly calls a typed host math import. Native code uses the corresponding math library function.',
    'JavaScript · Math.' + key + '(…)',
    'numbers',
  )
for (const [key, meaning, analog] of [
  ['floor', 'Round down toward negative infinity.', 'Math.floor(x)'],
  ['ceil', 'Round up toward positive infinity.', 'Math.ceil(x)'],
  ['trunc', 'Discard the fractional part toward zero.', 'Math.trunc(x)'],
  [
    'round',
    'Round to the nearest integer, breaking ties toward the even integer.',
    'Python · round(x)',
  ],
])
  add(
    key,
    meaning,
    'The result keeps its floating-point type. Use int(…) for a signed integer.',
    analog,
    'numbers',
  )

for (const [key, meaning, op, analog] of [
  [
    'count',
    'Count set flags in a mask.',
    'The generated loop counts the set bits in whole words.',
    'C++ · flags.count()',
  ],
  [
    'utf8len',
    'Measure a literal in UTF-8 bytes.',
    'The compiler encodes the literal once and replaces this call with an integer constant.',
    'JavaScript · new TextEncoder().encode(s).length',
  ],
  [
    'byteAt',
    'Get the number for a single-byte literal.',
    'The compiler rejects any literal whose UTF-8 encoding is not exactly one byte.',
    "Rust · b'A'",
  ],
  [
    'textAt',
    'Compare a literal with bytes at an offset.',
    'An initial bounds check precedes the byte comparisons. An out-of-range span returns false.',
    'JavaScript · bytes.every((v, i) => data[start+i] === v)',
  ],
  [
    'writeText',
    'Write a UTF-8 literal into a byte buffer.',
    'The generated function checks the span before writing. It returns the next byte offset or −1 on failure.',
    'JavaScript · TextEncoder.encodeInto',
  ],
])
  add(key, meaning, op, analog, 'storage')
for (const [key, what] of Object.entries({
  capacity: 'Declared maximum number of items or encoded bytes.',
  empty: 'True when there are no live values.',
  full: 'True when the logical length reaches capacity.',
  push: 'Append one value. A ring overwrites the oldest item at capacity. A full list reports V3005.',
  tryPush: 'Add one item only if there is space. Return false on a full list or ring.',
  pop: 'Remove and return the last live value.',
  shift: 'Remove and return the oldest ring value.',
  first: 'Read the first value without removing it.',
  last: 'Read the newest value without removing it.',
  clear: 'Reset the logical length. Previously used bytes are not erased.',
  get: 'Read a position or return the supplied fallback.',
  set: 'Replace the text contents.',
  trySet: 'Replace the contents only if the new UTF-8 text fits.',
  append: 'Append text after the existing bytes.',
  tryAppend: 'Append the full string or return false without changing the text.',
  appendInt: 'Write a signed integer in decimal.',
  tryAppendInt: 'Append all integer digits if they fit.',
  equals: 'Compare all encoded bytes.',
  startsWith: 'Compare a prefix of the encoded text.',
  endsWith: 'Compare a suffix of the encoded text.',
  codepoints: 'Count Unicode code points, which can differ from displayed characters.',
}))
  add(
    'seq.' + key,
    what,
    'The operation uses a fixed buffer and a logical length. A ring also keeps the position of its oldest value.',
    'Similar storage · Rust ArrayVec, Python deque or a bounded UTF-8 byte array',
    'collections',
  )
add(
  'len',
  'Read the number of items, or the byte length of text.',
  'A buffer length is fixed. A collection reads its current length counter. A field uses its number of rows.',
  'Rust · values.len()',
  'storage',
)
add(
  'index',
  'Read the zero-based row position inside each.',
  'The compiler substitutes the loop counter. It does not store a separate index column.',
  'Python · enumerate(rows)',
  'storage',
)
add(
  'rows',
  'Read the first dimension of a matrix.',
  'The compiler replaces the property with the declared height.',
  'NumPy · matrix.shape[0]',
  'tensors',
)
add(
  'cols',
  'Read the second dimension of a matrix.',
  'The compiler replaces the property with the declared width.',
  'NumPy · matrix.shape[1]',
  'tensors',
)
for (const [key, meaning] of Object.entries({
  fill: 'Fill a box. The maximum coordinates are excluded.',
  line: 'Trace a segment through cells and paint them.',
  ball: 'Fill cells inside a sphere.',
  count: 'Count cells of a material.',
  get: 'Read the material at one coordinate.',
  set: 'Change a material and mark affected chunks.',
  replace: 'Replace occurrences of one material with another.',
  inside: 'Test whether a coordinate lies in the world.',
  index: 'Convert (x, y, z) into a contiguous cell offset.',
  chunkId: 'Find the region that owns this cell.',
  rebuild: 'Recount solid cells and mark every chunk for rebuilding.',
  markAll: 'Mark the whole world dirty.',
  neighbors: 'Count neighbouring occupied faces.',
  top: 'Find the highest solid cell in a column.',
  overlaps: 'Test a box for contact with occupied cells.',
  pick: 'Walk a ray through the voxel grid to find a hit.',
  mesh: 'Generate the visible quads of one chunk.',
  noise: 'Sample deterministic terrain noise.',
  dirty: 'Visit the chunk IDs whose surface needs an update.',
  cells: 'Access the byte array that stores the material IDs.',
  width: 'Read the size along X.',
  height: 'Read the size along Y.',
  depth: 'Read the size along Z.',
  side: 'Read the chunk edge length.',
  chunks: 'Read the total number of chunks.',
  faces: 'Read the current packed face buffer.',
  solid: 'Read the number of nonempty cells.',
}))
  add(
    'world.' + key,
    meaning,
    'World operations expand to checked Veyra functions and storage. X is contiguous, then Z, then Y. Each material takes one byte.',
    'Comparable approach · a chunked voxel grid in C++',
    'voxels',
  )
for (const [key, meaning] of Object.entries({
  size: 'Read the exact frame length including the header.',
  pack: 'Encode a complete record into the packet buffer.',
  unpack: 'Check the header and frame length, then commit all fields.',
  bytes: 'Access the reusable byte buffer for the next frame.',
}))
  add(
    'packet.' + key,
    meaning,
    'The generated codec assigns fixed offsets for each field. Multi-byte quantities use little-endian order.',
    'Python · struct.pack and struct.unpack',
    'network',
  )
export const terms = Object.freeze(table)
export const describe = key => table[key]

// Look up names using the surrounding program, so a call to a user-defined
// step() never acquires the meaning of Net.step().
export function references(source) {
  const decls = new Map(),
    types = new Map(),
    out = new Map()
  let tokens
  try {
    tokens = lex(source, '<listing>', true)
  } catch {
    return out
  }
  try {
    for (const def of parse(source, '<listing>')) {
      if (def.test !== undefined) continue
      const name = def.id.text
      types.set(name, def.kind)
      let note = ''
      if (def.kind === 'net') {
        const sizes = [def.dims[0], ...def.layers.map(v => v.width)]
        if (sizes.every(n => n?.kind === 'num')) {
          const dims = sizes.map(n => n.value)
          const weights = dims.slice(1).reduce((s, n, i) => s + (dims[i] + 1) * n, 0)
          note =
            name +
            ' · ' +
            dims.join(' → ') +
            ' · ' +
            weights.toLocaleString('en-US') +
            ' trainable parameters'
        }
      } else if (def.kind === 'fn') {
        note =
          name + '(' + def.params.map(p => p.id.text + ': ' + p.ty).join(', ') + ') → ' + def.ty
      } else if (def.kind === 'world' || def.kind === 'tensor') {
        if (def.dims.every(d => d.kind === 'num'))
          note = name + ' · ' + def.dims.map(d => d.value).join(' × ')
      } else if (def.size?.kind === 'num')
        note =
          name +
          ' · ' +
          def.size.value.toLocaleString('en-US') +
          (def.kind === 'text' ? ' bytes' : ' slots')
      if (note) decls.set(name, note)
    }
  } catch {
    /* Partial input in the editor still gets keyword help. */
  }
  const tokensOnly = tokens.filter(t => t.kind !== 'comment')
  for (const [i, t] of tokensOnly.entries()) {
    if (t.kind === 'end' || t.kind === 'text') continue
    const word = t.text,
      prev = tokensOnly[i - 1]?.text,
      next = tokensOnly[i + 1]?.text
    const owner = prev === '.' ? tokensOnly[i - 2]?.text : undefined
    const kind = types.get(owner)
    const group = ['text', 'list', 'ring'].includes(kind) ? 'seq' : kind
    let key = word,
      context
    if (t.kind === 'num') {
      const suffix = word.match(/(?:ms|deg|f64|f32|s)$/)
      if (!suffix || /^0[xXbB]/.test(word)) continue
      key = suffix[0]
    } else if (owner) {
      if (table[group + '.' + word]) key = group + '.' + word
      else if (!['index', 'len', 'rows', 'cols'].includes(word)) continue
      context = decls.get(owner)
    } else if (
      next === ':' &&
      (word === 'rate' || word === 'momentum') &&
      [...types.values()].includes('net')
    ) {
      key = 'net.' + word
    } else if (decls.has(word)) {
      key = types.get(word)
      context = decls.get(word)
    } else if (next && types.get(next) === word) context = decls.get(next)
    if (key === 's' && t.kind !== 'num') continue
    if (key === '_' && next !== '=>') continue
    if (!table[key]) continue
    out.set(t.pos, { key, context, token: word })
  }
  return out
}
