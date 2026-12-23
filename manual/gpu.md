# WebGPU kernels

A `kernel fn` has a WebAssembly implementation and a generated WGSL shader. The host can choose between them. Ordinary functions do not dispatch work to a GPU.

## One independent update

```veyra
field particle[65539] { x: real, vx: real }

pub kernel fn step(dt: real = 0.125) {
    each p in particle {
        p.x += p.vx * dt
    }
}

pub fn main() -> real {
    particle[65538].vx = 8.0
    step()
    return particle[65538].x
}
```

Serve the example as `particle.vey` beside the browser entry point. The count is intentionally uneven. The CPU has a scalar tail. The shader checks the global invocation ID at the end of the last workgroup.

```js
import {load, prepareCompute} from '@veyra-lang/veyra'

const response = await fetch('./particle.vey')
if (!response.ok) throw Error('Could not load particle.vey')
const vm = load(await response.text())
vm.arrays['particle.vx'].fill(8)
const step = await prepareCompute(vm, 'step', {backend: 'auto'})
try {
    await step.repeat(16, 0.125)
    console.log(step.backend, step.reason)
    console.log(vm.arrays['particle.x'][65538]) // 16
} finally {
    step.dispose()
}
```

`auto` tries WebGPU and falls back to Wasm if setup fails. `wasm` selects the CPU explicitly. `webgpu` requires the GPU path and reports setup failure. Passing an existing `device` gives the host ownership of that device. Veyra still disposes its own buffers.

The generated `affine` shader sums four lanes separately, combines pairs in workgroup storage and adds any remaining features. This follows the CPU reduction order for the tested inputs. [WGSL allows reassociation and fusion](https://www.w3.org/TR/WGSL/#reassociation-and-fusion), so compare results with a tolerance on your target hardware. Keep deterministic replays on one backend.

## Dispatch and synchronisation

`run(...args)` performs one dispatch. `repeat(n,...args)` submits 1 through 8,192 dispatches with the same arguments. A successful call resolves after written columns are available in the original Wasm memory. Await a dispatch before updating its inputs, dispatching again or disposing the kernel.

The runtime sends the read columns and parameter values to the device and copies written columns back. Repeating multiple steps before readback can amortise transfers. A GPU is often a poor choice when a single cheap update is immediately read by JavaScript.

## Eligible code

Use real-valued scalar parameters and one pointwise `each` over a real-valued field, or a supported `matmul` or `affine` operation. Cross-row reads, arbitrary function calls, unsupported arithmetic and host effects fall outside the shader subset. Use a regular function when a loop has a genuine dependency on the previous row.

```veyra
tensor a[4, 8]
tensor b[8, 2]
tensor c[4, 2]
pub kernel fn product() { matmul(a, b, c) }
```

The `compute` manifest entries include `wgsl`, `groups`, `reads`, `writes` and parameter mapping. The [Tidal Arms case study](https://veyra-lang.github.io/veyra/case/orbit.html) counts host-to-device and device-to-host time in its live measurement.

## Portability

Browser support, permissions, drivers and adapter limits affect availability. The [WebGPU specification](https://www.w3.org/TR/webgpu/) defines device behaviour. Check numerical tolerances on every device you intend to support. Exact trajectory agreement over thousands of floating-point updates is a different requirement from agreement on one step.

Metered modules use the Wasm path. Operations in a GPU dispatch cannot be stopped by the Wasm iteration counter.
