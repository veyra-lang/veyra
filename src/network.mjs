import { fail } from './parser.mjs'

// Lower a fixed-width feed-forward graph to ordinary Veyra. The browser and
// CLI use this same path. There is no model interpreter at inference time.
function forward(act) {
  switch (act) {
    case 'tanh':
      return 'tanh(value)'
    case 'sigmoid':
      return '0.5 + 0.5 * tanh(value * 0.5)'
    case 'relu':
      return 'max(value, 0.0)'
    default:
      return 'value'
  }
}
function derivative(act, y) {
  switch (act) {
    case 'tanh':
      return '(1.0 - sqr(' + y + '))'
    case 'sigmoid':
      return '(' + y + ' * (1.0 - ' + y + '))'
    case 'relu':
      return '(' + y + ' > 0.0 ? 1.0 : 0.0)'
    default:
      return '1.0'
  }
}
export function networkSource(spec, token) {
  const { name: n, input, layers } = spec
  let nw = 0,
    nb = 0,
    w = input
  const blocks = layers.map(({ width: h, act }, i) => {
    const layer = {
      w,
      h,
      act,
      index: i,
      a: n + (i === 0 ? '_input' : '_h' + i),
      out: n + (i + 1 === layers.length ? '_output' : '_h' + (i + 1)),
      delta: n + '_d' + i,
      wo: nw,
      bo: nb,
    }
    nw += w * h
    nb += h
    w = h
    return layer
  })
  if (nw + nb > 4_194_304) fail(token, 'The network exceeds the 4,194,304 parameter limit.')
  Object.assign(spec, { weights: nw, biases: nb, parameters: nw + nb })
  const count = layers.at(-1).width
  const each = fn => blocks.map(fn).join('\n')
  const last = blocks.at(-1),
    ce = last.act === 'softmax'
  const arrays = `
    ${ce ? 'buffer ' + n + '_logits: real[' + count + ']' : ''}
    buffer ${n}_input: real[${input}]
    buffer ${n}_output: real[${count}]
    buffer ${n}_target: real[${count}]
    buffer ${n}_weights: real[${nw}]
    buffer ${n}_bias: real[${nb}]
    buffer ${n}_grad: real[${nw}]
    buffer ${n}_gradBias: real[${nb}]
    buffer ${n}_velocity: real[${nw + nb}]
    buffer ${n}_packed: int[${Math.ceil(nw / 4)}]
    buffer ${n}_scales: real[${nb}]
    buffer ${n}_frozenBias: real[${nb}]
    ${each(
      l => `buffer ${l.delta}: real[${l.h}]
      ${l.index ? 'buffer ' + l.a + ': real[' + l.w + ']' : ''}`,
    )}
  `
  const init = `
    pub fn ${n}_seed(seed:int) {
      var bits = seed == 0 ? 10849 : seed
      ${each(
        l => `for i in ${l.wo}..${l.wo + l.w * l.h} {
        bits ^= bits << 13
        bits ^= bits >>> 17
        bits ^= bits << 5
        ${n}_weights[i]=(real(bits >>> 8)*(1.0/8388608.0) - 1.0) * ${Math.sqrt(6 / (l.w + l.h))}
      }`,
      )}
      for i in 0..${nb} { ${n}_bias[i]=0.0 }
      for i in 0..${nw + nb} { ${n}_velocity[i]=0.0 }
    }
  `
  function predict(q) {
    return `pub fn ${n}_predict${q ? '8' : ''}() {
      ${each(
        l => `
        for j in 0..${l.h} {
          let start=${l.wo}+j*${l.w}
          let bi=${l.bo}+j
          ${
            q
              ? `var accum=0.0
              for k in 0..${l.w} {
                let idx=start+k
                let word=${n}_packed[idx >>> 2]
                let sample=(word << (24 - ((idx & 3) << 3))) >> 24
                accum += real(sample)*${l.a}[k]
              }
              let value=accum * ${n}_scales[bi] + ${n}_frozenBias[bi]`
              : `let value=dot(${n}_weights,start,${l.a},0,${l.w})+${n}_bias[bi]`
          }
          ${l.act === 'softmax' ? n + '_logits[j]=value' : ''}
          ${l.out}[j]=${forward(l.act)}
        }
        ${l.act === 'softmax' ? 'softmax(' + l.out + ')' : ''}
      `,
      )}
    }`
  }
  // Keep the unrounded scores. Taking log of a rounded probability
  // would cap the reported error for confidently wrong predictions.
  const validate = ce
    ? `
      var mass=0.0f64
      for j in 0..${count} {
        let t=${n}_target[j]
        assert t>=0.0 && t<=1.0
        mass+=double(t)
      }
      assert abs(mass-1.0)<=1.0e-5`
    : ''
  const error = ce
    ? `
    pub fn ${n}_loss() -> real {
      ${validate}
      var peak=${n}_logits[0]
      for j in 1..${count} {peak=max(peak,${n}_logits[j])}
      var total=0.0f64
      var weighted=0.0f64
      for j in 0..${count} {
        let shifted=double(${n}_logits[j])-double(peak)
        total+=exp(shifted)
        weighted+=double(${n}_target[j])*shifted
      }
      return real(mass*log(total)-weighted)
    }
  `
    : `
    pub fn ${n}_loss() -> real {
      var loss=0.0f64
      for j in 0..${count} {
        loss+=sqr(double(${n}_output[j])-double(${n}_target[j]))
      }
      return real(loss / ${count}.0)
    }
  `
  const back = `
    pub fn ${n}_backward() {
      ${validate}
      for j in 0..${count} {
        let y=${last.out}[j]
        let e=${ce ? 'real(double(y)*mass)' : 'y'}-${n}_target[j]
        ${last.delta}[j]=${ce ? 'e' : `e * (2.0 / ${count}.0) * ${derivative(last.act, 'y')}`}
      }
      ${blocks
        .slice(0, -1)
        .reverse()
        .map(l => {
          const next = blocks[l.index + 1]
          return `for i in 0..${l.h} {
          var total=0.0
          for j in 0..${next.h} {
            total+=${next.delta}[j]*${n}_weights[${next.wo}+j*${next.w}+i]
          }
          ${l.delta}[i]=total*${derivative(l.act, l.out + '[i]')}
        }`
        })
        .join('\n')}
      ${each(
        l => `for j in 0..${l.h} {
        let delta=${l.delta}[j]
        ${n}_gradBias[${l.bo}+j]=delta
        for k in 0..${l.w} { ${n}_grad[${l.wo}+j*${l.w}+k]=delta*${l.a}[k] }
      }`,
      )}
    }
    pub fn ${n}_step(rate:real, momentum:real = 0.0) {
      for i in 0..${nw} {
        let dv=momentum*${n}_velocity[i] - rate*${n}_grad[i]
        ${n}_velocity[i]=dv
        ${n}_weights[i]+=dv
      }
      for j in 0..${nb} {
        let dv=momentum*${n}_velocity[${nw}+j] - rate*${n}_gradBias[j]
        ${n}_velocity[${nw}+j]=dv
        ${n}_bias[j]+=dv
      }
    }
    pub fn ${n}_train(rate:real, momentum:real = 0.0) -> real {
      ${n}_predict()
      let loss=${n}_loss()
      ${n}_backward()
      ${n}_step(rate,momentum)
      return loss
    }
  `
  const pack = `pub fn ${n}_pack() {
    for k in 0..${Math.ceil(nw / 4)} { ${n}_packed[k]=0 }
    ${each(
      l => `for j in 0..${l.h} {
      let start=${l.wo}+j*${l.w}
      var peak=0.0
      for k in 0..${l.w} { peak=max(peak,abs(${n}_weights[start+k])) }
      let scale=peak==0.0 ? 1.0 : max(1.0e-37,peak / 127.0)
      ${n}_scales[${l.bo}+j]=scale
      ${n}_frozenBias[${l.bo}+j]=${n}_bias[${l.bo}+j]
      for k in 0..${l.w} {
        let idx=start+k
        let q=int(round(${n}_weights[idx]/scale)) |> clamp(-127,127)
        ${n}_packed[idx >>> 2] |= (q & 255) << ((idx & 3) << 3)
      }
    }`,
    )}
  }`
  return [arrays, init, predict(false), error, back, pack, predict(true)].join('\n')
}
