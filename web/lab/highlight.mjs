export const html=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export function highlight(s){
  const words=/\/\/[^\n]*|^#[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\x60(?:\\.|[^\x60\\])*\x60|\b(?:pub|fn|let|var|state|const|buffer|field|mask|net|tensor|each|in|if|else|guard|unless|match|for|repeat|while|return|break|continue|true|false|packet|test|assert|world|kernel|class|type|from|import|function|export|struct|mut|func|range|def|auto|await|async|new|void|of|as)\b|\b(?:int|real|double|bool|f32|f64|i32|void|number|string|boolean|byte|float32|float|Float32Array|Uint8Array)\b|\b(?:0x[\da-fA-F_]+|\d[\d_]*(?:\.\d+)?(?:ms|s|deg)?)\b|[\p{L}_][\p{L}\d_]*(?=\s*\()/gmu
  let out='',pos=0
  for(const m of s.matchAll(words)){
    const t=m[0]
    const tag=/^[#/]/.test(t)?'comment':/^['"`\d]/.test(t)?'value':/^(int|real|double|bool|f32|f64|i32|void|number|string|boolean|byte|float32|float|Float32Array|Uint8Array)$/.test(t)?'type':
      /^\s*\(/.test(s.slice(m.index+t.length,m.index+t.length+10))?'call':'keyword'
    out+=html(s.slice(pos,m.index))+'<span class="lit-'+tag+'">'+html(t)+'</span>'
    pos=m.index+t.length
  }
  return out+html(s.slice(pos))
}
