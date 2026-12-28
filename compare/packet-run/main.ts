// VY1 header, three signed integers, a flag and a tool number.
export const bytes = new Uint8Array(20)
const view = new DataView(bytes.buffer)
bytes.set([0x56, 0x59, 1, 42])
view.setUint16(4, bytes.length, true)
view.setInt32(6, 513, true)
view.setInt32(10, 12, true)
view.setInt32(14, -5, true)
bytes[18] = 1
bytes[19] = 3

function readCommand(packet: DataView): number {
  if (packet.byteLength !== 20 || packet.getUint16(0) !== 0x5659) return -1
  if (packet.getUint8(2) !== 1 || packet.getUint8(3) !== 42) return -1
  if (packet.getUint16(4, true) !== packet.byteLength) return -1
  if (packet.getInt32(10, true) !== 12 || packet.getInt32(14, true) !== -5) return -1
  if (packet.getUint8(18) !== 1 || packet.getUint8(19) !== 3) return -1
  return packet.getInt32(6, true)
}

export const result = readCommand(view)
console.log(result)
