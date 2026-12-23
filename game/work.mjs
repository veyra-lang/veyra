import { compile, instantiate, supportsSIMD } from '../src/index.mjs'
import {
  fixtures,
  oracle,
  wasmCandidate,
  veyraCandidate,
  prepare,
  runCases,
} from '../bench/suite.mjs'
import rust from '../bench/prebuilt/rust.wasm'
import cpp from '../bench/prebuilt/cpp.wasm'
import program from '../bench/kernels.vey'
import { train } from './coach.mjs'

function compare() {
  if (!supportsSIMD()) throw Error('This benchmark needs WebAssembly SIMD.')
  const read = (key, bytes) =>
    wasmCandidate(key, new WebAssembly.Instance(new WebAssembly.Module(bytes)).exports)
  const data = fixtures(),
    expected = oracle(data)
  const candidates = [veyraCandidate(compile(program)), read('Rust', rust), read('C++', cpp)]
  const tests = prepare(candidates, data, expected)
  const rows = runCases(tests, {
    ms: 14,
    rounds: 13,
    progress: (progress, total) => postMessage({ progress, total }),
  })
  prepare(candidates, data, expected)
  return { rows, visible: expected.count, route: expected.row.at(-1) }
}
onmessage = msg => {
  const { job, source, language } = msg.data
  try {
    if (job === 'bench') {
      postMessage(compare())
      return
    }
    if (job === 'train') {
      postMessage(train(msg.data.sources, stage => postMessage({ training: stage })))
      return
    }
    const start = performance.now()
    const artifact = compile(source, {
      file: 'lab.vey',
      simd: supportsSIMD(),
      maxBytes: 64 * 1024 * 1024,
      language,
    })
    const t = performance.now()
    if (job === 'download') {
      postMessage({ bytes: artifact.bytes })
      return
    }
    const vm = instantiate(artifact)
    const result = vm.call('main')
    postMessage({
      result,
      compile: t - start,
      run: performance.now() - t,
      size: artifact.bytes.length,
      info: artifact.manifest.optimizations,
    })
  } catch (e) {
    postMessage({ error: String(e), line: e.line, column: e.column })
  }
}
