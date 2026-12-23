// Public case notes. Execution and storage numbers come from tools/evidence.mjs.
export const studies={
  play:[
    'fly · policy and physics',
    'The teacher, the learner and a human pilot all steer the same 120 Hz flight model. Holding the inputs still makes a changed policy easy to compare. Packing the 97 parameters gives a 244-byte inference file.',
    'A hand-written controller is smaller and easier to explain. Learning is useful when the examples already describe the behaviour you want. Keeping the samples in a second module leaves training data out of the racing instance.',
    'Open Pilot, train on the recorded examples and switch between the teacher and the learned policy. Change the course before comparing gate counts.',
    'The evaluation uses other seeds from the same course generator. It says nothing about flying a different vehicle. The render loop and 3D assets live in JavaScript and Three.js.'
  ],
  islands:[
    'Land.mesh · surface first',
    'A material takes one byte. A write marks its chunk and, at a shared boundary, the affected neighbour. Greedy meshing merges adjacent faces of equal material. A solid chunk surrounded by air can leave the mesher as six quads.',
    'A cube mesh per cell is easy to prototype. A packed engine in Rust or C++ can also do greedy meshing. Here the declaration supplies the palette, storage, dirty mask, box queries and ray traversal as one checked interface.',
    'Bridge two islands, place a turbine and connect a beacon with cable. Break a link, watch the network update, then load the saved world. In creative mode the same grid supports volume brushes.',
    'The 2,048,000-cell world is bounded. Geometry must be copied out before the next mesh call. The full rebuild below is a stress case. Ordinary edits visit a subset.'
  ],
  rail:[
    'tick · route latching',
    'Every train carries a distance, branch, departure time and speed. A switch reads the leading axle once and stays locked until the last coach passes. Graphics can interpolate positions without owning the route.',
    'A spreadsheet timetable works for fixed departures. The simulation also has to handle a following train, a missed turn and temporary braking. Replaying a list of switch changes costs no scene reconstruction.',
    'Set switch A to Pine. Once the first train crosses the points, try to switch it back. Wait for the tail to clear and route the second train through B.',
    'This is a toy junction with discrete reservations. The model omits signalling regulations, real train dynamics and failures.'
  ],
  echo:[
    'cut · the previous take',
    'At 60 samples per second, twelve seconds fit in 720 rows. Only x and y are recorded. Holding the last row after a cut lets the earlier thief stay on a plate while the next one walks through the door.',
    'Saving one whole scene per frame would preserve cosmetic details as well as coordinates. Here five position tracks cost 28,800 bytes. A TypeScript implementation can use the same two Float32Array columns.',
    'Stand on plate one and cut early. Wait in the next take until your recorded self reaches it. Undo that take before moving, then choose a different route.',
    'Each ghost follows the captured positions. It does not negotiate a new path when the player changes the situation.'
  ],
  runes:[
    'custom · a recognisable alphabet',
    'A stroke is resampled at twenty equal arc-length positions. A dense classifier learns scaled, rotated and reversed variants. Before accepting a new sign, the model checks all three templates in both directions.',
    'For a fixed vocabulary, nearest-template matching is a strong baseline. The network learns from perturbed examples on the same device, while a distance check can reject strokes unlike the selected template.',
    'Teach two signs the same stroke. The second replacement should fail and leave the first one usable. Restore the original signs to start over.',
    'Three gestures and synthetic perturbations make a small closed vocabulary. A confidence threshold cannot establish handwriting recognition accuracy on a population.'
  ],
  deep:[
    'step · the shutter model',
    'The simulation projects each bell through the viewfinder using the same focal length as the camera. Framing, motion, bell phase and darkness determine which photograph gets recorded.',
    'A GPU colour-picking pass would require reading pixels to identify the subject. Nine projected centres fit in a small CPU loop. The procedural bell, tentacles and water still belong to WebGL.',
    'Photograph a moon veil. Pan to the right for the coral bell. Switch off the light, wait for dark adaptation and move left. Revisit a species to improve its score.',
    'This is a fictional field guide. The score is a composition rule. It does not classify the captured image or model an actual camera sensor.'
  ],
  silk:[
    'step · rope and cloth',
    'The rope removes outward motion only at full extension. The scarf follows a chain of points with a previous position. Both use a fixed tick so a restored state continues from the same coordinates.',
    'A general rigid-body solver would add contacts and collision shapes. One unilateral distance constraint is enough for the swing. A bounded Timeline owns the rewind history outside the kernel.',
    'Hold to catch the next pine and release near the bottom of the arc. Rewind to that instant. A later release changes the landing without altering the hills.',
    'The brush-painted background and cloth strokes are host graphics. A rewind costs one saved state per recorded tick and stops at the oldest available state.'
  ],
  glass:[
    'cast · a finite light queue',
    'Red, green and blue occupy three bits. Each directed edge accepts a primary colour once. Even a ring of split mirrors has a finite bound of 49 × 4 × 3 queued contributions.',
    'Recursive ray tracing needs an explicit rule for cycles. A work queue and bit sets make termination visible and let two arrivals combine without duplicate paths.',
    'Enter Magenta and direct red and blue into the same window. Undo a move to see which contribution disappears. A split mirror transmits and reflects.',
    'The rays follow grid directions and mix colour sets. Wavelength, intensity and refraction are outside this model.'
  ],
  frost:[
    'tick · target selection',
    'A tower scans a fixed pool of raiders and selects the furthest one inside its squared radius. Slow effects, splash damage, reloads and mail loss advance on the same clock.',
    'A list of entity objects is reasonable at this scale. The columns make target selection independent of the painter and provide a stable upper bound on the number of distance tests per tower.',
    'Build a mortar over the western bend and ice near the returning lane. Compare early upgrades with spreading towers along the whole route.',
    'The pool holds 36 enemies. For thousands of enemies a spatial index would avoid a full scan for every tower.'
  ],
  cards:[
    'actions · shared law',
    'Availability, cost and legality are distinct masks. Their intersection is the playable hand. A new edict changes both sides of the fight. Until an edict is in force the king limits every hit to three damage.',
    'Four ordinary boolean checks would also be fast. The gain here is one rule for highlighting, input validation and replay. Snapshotting the small state lets the player undo a decision.',
    'Play an edict before a heal or a shield. Look at the opponent’s next action and the cards that remain available. Try meeting the king without any edict.',
    'The draw order starts from a fixed seed. The cards demonstrate rule composition and undo, without claiming a speed advantage for such a small hand.'
  ],
  radio:[
    'step · tune before plotting',
    'The same frequency drives a 401-sample spectrum and the station lock timers. A decoded station contributes a direction. The chart draws that bearing from its own coordinates.',
    'A static mock-up could show the answer, but it would not test how drift and dwell affect the outcome. Here the sweep, receiver and position check run without an audio device.',
    'Drag across the three peaks, pausing until each light turns green. Use the one-kilohertz controls for fine adjustments. Mark the intersection on the chart.',
    'The spectrum and chart are synthetic and silent. This is a puzzle. It has no connection to real distress channels or geographic services.'
  ],
  link:[
    'Pulse · fixed wire format',
    'The six-byte VY1 header and ten bytes of fields are shared by the browser and the local command. State updates only after full validation. Late echoes count toward latency even when they can no longer update the display.',
    'JSON is convenient for evolving records. A fixed schema gives known frame boundaries, one reusable TCP scratch buffer and a predictable send threshold. A layout change needs a different packet ID.',
    'Try WebRTC, then raise simulated delay. A greyed-out connection can be replaced by an explicitly local MessageChannel. Test HTTP separately and import a loopback report for TCP, UDP, WebSocket and HTTP.',
    'The timing below is the codec and accounting loop only. Host-only ICE can fail. The in-tab fallback never measures a network. Neither mode estimates internet round-trip time.'
  ],
  wind:[
    'advance · stream and collide',
    'Nine direction fields move density over a 432 × 216 lattice. Separate old and new populations keep neighbours from observing a partially written step. The host samples the resulting velocity and vorticity fields.',
    'Texture ping-pong on a GPU is another good fit. CPU arrays make it cheap to probe a cell or paint an obstacle between steps, and the same equations run in native tests.',
    'Start from the precomputed wake, switch to a wing and draw a barrier. Compare vorticity and speed, then erase a gap. The fine paths use display resolution.',
    'This is an illustrative lattice simulation with a prescribed inlet and vertical wrap. It does not predict drag or validate an airfoil.'
  ],
  loop:[
    'render · one bar in memory',
    'The six tracks share a grid of sixteen steps. Each hit has an envelope and a deterministic phase or noise source. The notes wrap into a single PCM buffer so a long tail can cross the end of the bar.',
    'Scheduling every hit in JavaScript ties the pattern to a callback schedule. Rendering a whole bar once lets Web Audio play it on its own clock. Editing a step does require another render.',
    'Choose Metro, change the swing and draw across the bass row. Export WAV and compare its frame count with 24,000 × 240 divided by the tempo, rounded to the closest sample.',
    'The file contains a single bar at 24 kHz, mono. Tempo and swing are quantised to sample positions. The demo has no input recording, microphone access or background playback on page load.'
  ],
  rows:[
    'aggregate · reusable masks',
    'A pair of Float64 columns and two cached bin indices feed three input masks. Combining them produces a fourth mask. Sparse iteration visits matching rows to update counts, sums and a 64 × 64 density plot.',
    'A packed flag uses one eighth of a byte. A hand-packed Rust or TypeScript implementation can use the same representation. The convenient part here is writing the filter as one checked boolean expression.',
    'Drag a histogram interval and compare the other distribution. Import a CSV containing a missing numeric pair. Check the invalid count, choose new columns and export the selection.',
    'The live timer covers filtering and aggregation. Parsing, allocation, painting and download are separate. The view holds up to 1,048,576 rows and bins are approximate ranges.'
  ],
  ink:[
    'render · ink as segments',
    'The program converts RGBA values to one byte of tone and walks lines in four directions. Adjacent dark samples share a single pen-down segment. Separate ink IDs preserve a red highlight.',
    'A thresholded bitmap is smaller for some images, but cannot drive a plotter directly. The segment buffer is useful to both a Path2D preview and a script-free SVG exporter.',
    'Compare the crane with a cobalt print. Increase the nib width, then the spacing. The number of segments changes with spacing, while the nib changes only their visual width.',
    'The source is centre-cropped to a square. The print is 150 mm wide. The distance sums pen-down lengths only and the buffer stops at 150,000 strokes.'
  ],
  orbit:[
    'step · one equation per tracer',
    'The two moving cores are external inputs. Each of 131,072 tracer rows reads only its own state and those inputs. The checker can lower this loop to Wasm SIMD or generate a WebGPU compute shader.',
    'On the GPU, uploading fields and reading positions back can cost more than the arithmetic. The live milliseconds per step include those transfers on that path. The browser remains responsible for drawing.',
    'Compare the same orbit and rate with the two backends. Pause before rewinding. Look at the tails after increasing the core separation.',
    'Tracers do not attract one another. This is restricted gravity with prescribed core orbits. CPU and GPU floating-point trajectories can diverge over time.'
  ],
  routes:[
    'solve · two exact schedules',
    'A state records the earliest finish for a visited set and its last address. Expanding only feasible predecessors respects deadlines. Disjoint feasible sets are paired to maximise the number served, then minimise finish time.',
    'Nine stops fit in 512 subsets. Enumerating all route permutations repeats many prefixes. For a real fleet, exponential state growth calls for decomposition or a specialised routing solver.',
    'Start with nine deliveries. Close the centre bridge to leave eight on time. Close the other two bridges. Only the four addresses west of the river remain reachable.',
    'Distances use a rectangular street grid and a one-minute service time. Both riders start at D0. The calculation excludes return trips, traffic and loading constraints.'
  ],
  sound:[
    'filter · hear the residual',
    'A cascade of second-order notches keeps its state in double precision while storing samples as floats. A frequency scan of the first second checks how much energy remains at the selected centre.',
    'The Web Audio API provides a native notch filter. A separate offline kernel also exposes the removed signal and renders the file with the same coefficients used for the preview.',
    'Compare Original, Filtered and Removed signal at 60 Hz. Increase the width. If music becomes audible in the residual, that setting is removing more than the hum.',
    'Imports are mixed to 24 kHz mono and truncated to twelve seconds. Reported attenuation is at one bin over the first second, not a perceptual quality rating.'
  ],
  stack:[
    'register · compare shifted patches',
    'For each frame the program searches integer translations within eight pixels in each direction. The lowest clipped squared error wins. Averaging uses the number of overlapping samples at each pixel.',
    'Feature registration can handle rotation and larger movement. The bounded translation search has a short, inspectable path and never constructs a second stack of warped frames.',
    'Drag the divider, disable alignment and reduce the frame count to one. The simulated burst has a known reference, so you can compare RGB error. Import two to eight local frames to inspect their shifts.',
    'The 720 × 405 work area uses a centre crop. Motion, rotation, exposure shifts and alignment beyond ±8 pixels can cause ghosts. Uploaded images have no reference error.'
  ],
  attention:[
    'causal · expose every coefficient',
    'The same query and key tensors run twice. Identity values expose the attention weights. RGB values produce a colour. The second output can be reconstructed by summing the weighted input colours.',
    'A production kernel would avoid materialising all coefficients when possible. This eight-token teaching model deliberately makes them visible. Tensor shapes are checked before execution.',
    'Select bird and replace it with a colour. Observe the three largest contributions. Lower the temperature, then remove the causal mask and inspect the now-visible future cells.',
    'The four features are written by hand. This is a single attention head with no learned language model, tokenizer or next-token prediction.'
  ],
  draw:[
    'Sketch.train · from a stroke to SVG',
    'The program extracts fourteen size-independent measurements, trains a small dense classifier and predicts four scores. A correction updates the weights locally. The exporter writes editable vector primitives.',
    'Template rules can be simpler for four fixed shapes. The network provides a way to adapt a wrong classification without changing the source. A downloaded model contains the learned parameters only.',
    'Clear the page. Draw an ellipse, correct it to a rectangle and save the model. Reopen that model in a new tab. Export a diagram and inspect the separate SVG elements.',
    'Training uses generated strokes. The scores are independent sigmoid outputs. They need not sum to one. Rotated shapes, open contours and repeated corrections can confuse the model.'
  ],
  loom:[
    'inspect · across the repeat boundary',
    'A 16 × 16 weave uses 256 bits. The warp and warning masks together need 64 payload bytes. Counting runs across the repeat boundary catches long floats that two separate rows would hide.',
    'A table of booleans is easy to inspect. A packed grid is also cheap to copy for undo. Keeping the grid independent from the textile preview lets a CSV and a rendered swatch share the same crossings.',
    'Choose Plain, then paint across the last three cells and first three cells of a row. Check the longest float. Flip the design and confirm the length is unchanged.',
    'A complete unbound repeat is flagged separately. This model checks crossing runs only. It cannot determine yarn strength, tension or loom compatibility.'
  ]
}
