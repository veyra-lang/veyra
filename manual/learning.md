# Train and export a small network

Use `net` for a fully connected feed-forward network with one sample per update. The compiler emits typed buffers, forward evaluation, derivatives and an optimiser. Those functions can run in WebAssembly and native builds.

## Teach the windmill

Open the [windmill](https://veyra-lang.github.io/veyra/#teach). Set the first slider to 4 revolutions per minute at 4 metres per second and the second to 20 at 12 metres per second. Press **One step** to make two updates. The black dots are your examples. The line shows the network's prediction. The orange dot marks the wind speed you chose. The largest error compares the two predicted speeds against the two examples.

Press **Train** to finish 64 passes. At 8 metres per second the network should now predict about 12 revolutions per minute. Change the bottom slider to query another speed. Changing a training example starts over. Try setting both speeds to 6. The line should flatten.

The [program](https://github.com/veyra-lang/veyra/blob/main/examples/mill.vey) scales wind and rotor speed before training a single weight and bias. This is a linear fit to instructions you give the mill. It cannot infer the physics of a turbine from two points. The host limits animation to 0 through 24 revolutions per minute and smooths changes to the sails. The displayed value is the model's target speed.

**Edit & run code** opens the same program in the [playground](https://veyra-lang.github.io/veyra/lab/#mill), with the three numbers you chose. **Copy AI task** puts a request for a test and a speed limit, including the program and expected value, on the clipboard. Nothing goes to an assistant until you paste it yourself. Read [the licence](https://github.com/veyra-lang/veyra/blob/main/LICENSE) before using a third-party service.

## Learn an affine rule

Save this first example as `dial.vey`. The export example below reuses the same network.

```veyra
net Dial[1] { 1 linear }

pub fn main() -> real {
    Dial.seed(42)
    repeat 200 {
        for i in 0..3 {
            let x = real(i - 1)
            Dial.input[0] = x
            Dial.target[0] = 2.0 * x + 1.0
            Dial.train(rate: 0.05, momentum: 0.3)
        }
    }
    Dial.input[0] = 0.25
    Dial.predict()
    return Dial.output[0]
}

test "interpolate" { assert abs(main() - 1.5) < 0.001 }
```

The training points are (−1, −1), (0, 1) and (1, 3). The test queries a value between them. The program performs 600 updates. The expected output is 1.5.

A network takes one input width and 1 to 16 layers. Each layer gives its output width and activation. Use `linear`, `relu`, `tanh` or `sigmoid`. A final `softmax` supports a probability distribution. The combined weight and bias count is capped at 4,194,304 before the global array budget is checked.

## What a training call does

1. Set the input and target buffers. A seed initialises the model's parameters.
2. `predict()` updates the output activations.
3. `loss()` computes the current sample loss.
4. `backward()` writes gradients for the current forward pass.
5. `step(rate, momentum)` updates weights and velocities.

`train` performs the last four operations and returns the pre-update loss. Call `predict` again if the distinction matters. Momentum defaults to zero. A dense network has one mutable set of weights per instance. Concurrent training jobs need independent instances.

## Predict a class

Give a softmax output one probability per class. A one-hot vector has a single 1 and zeros elsewhere. Soft labels such as `[0.75, 0.25]` also work. Both `loss` and `backward` check that every target lies in [0, 1] and that the total is within 0.00001 of one. Forgetting to set the target causes an assertion failure.

```veyra
net Label[1] { 2 softmax }

pub fn main() -> real {
    Label.input[0] = 0.0
    Label.bias[0] = 100.0
    Label.bias[1] = -100.0
    Label.target[0] = 0.0
    Label.target[1] = 1.0
    Label.predict()
    Label.backward()
    return Label.loss()
}

test "a confident mistake" {
    assert abs(main() - 200.0) < 0.001
    assert Label.gradBias[1] == -1.0
}
```

The predicted probability of the second label rounds to zero in single precision. Taking its logarithm would give an infinite loss. The compiler saves one logit per class, subtracts the largest logit, and evaluates cross-entropy using double-precision sums. The loss is 200. Other output activations use mean squared error. For training, run the full precision forward pass before reading a loss or computing gradients.

## Moving weights between programs

Use `dial.vey` from [Learn an affine rule](#learn-an-affine-rule). Save the following file as `export.mjs` beside it and run `node export.mjs`.

```js
import {readFileSync} from 'node:fs'
import {load, saveWeights, loadWeights, saveSafeTensors,
        loadSafeTensors} from '@veyra-lang/veyra'

const source = readFileSync('dial.vey', 'utf8')
const trained = load(source)
trained.call('main')

const compact = saveWeights(trained, 'Dial', 'int8')
const copy = load(source)
loadWeights(copy, 'Dial', compact)
copy.arrays.Dial_input[0] = 0.25
copy.call('Dial_predict8')
console.log(copy.arrays.Dial_output[0])

const file = saveSafeTensors(trained, 'Dial')
loadSafeTensors(copy, 'Dial', file)
copy.call('Dial_predict')
```

The VYN1 format records the architecture, activations and inference parameters. Use `f32` for full weights or `int8` for signed row-wise quantisation. `pack()` records one float scale and bias per output row. Call `predict8()` on the packed snapshot. If training continues, pack again before measuring the updated model. The extra metadata matters on small models. Dial uses 28 bytes in f32 and 32 bytes in int8. Pilot uses 416 bytes in f32 and 244 bytes in int8. Both representations and the optimiser buffers are reserved in a training instance.

The [SafeTensors](https://github.com/safetensors/safetensors) adapter writes F32. It reads F32, F16 and BF16 for the declared dense layers. Each weight is shaped `[out,in]` and each bias `[out]`. Default prefixes are `layers.0`, `layers.1` and so on. Supply an array of layer prefixes to both adapter functions when mapping another naming scheme. Extra tensors, incompatible shapes and non-finite parameters are rejected.

## What the pilot test covers

[Skyline Rush](https://veyra-lang.github.io/veyra/play/) collects 20,832 demonstrations across twelve course seeds. Its controller has 97 learned parameters. After 49,152 updates, full and packed policies both passed 192 gates on eight held-out courses. The packed file occupies 244 bytes. A further 100 seeds from the same generator produced 2,400 successful passes in the recorded run.

The [training report](https://github.com/veyra-lang/veyra/blob/main/results/training.json) contains the loss history and evaluation counts. This experiment is imitation learning with a fixed teacher. It does not establish performance in an unrelated simulator.

## Reproduce the checks

```sh
node tools/train.mjs
node --test tests/ai.test.mjs tests/pilot.test.mjs tests/safetensors.test.mjs
node tools/interop.mjs
```

The final command also needs Python, NumPy and the Python `safetensors` package. It crosses the language boundary using real weight files. For an interactive task with corrections, open [Shape School](https://veyra-lang.github.io/veyra/d/draw/).
