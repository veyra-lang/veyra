from struct import Struct

# Little-endian header, three signed integers, a flag and a tool number.
command = Struct("<2sBBHiiiBB")
packet = command.pack(b"VY", 1, 42, command.size, 513, 12, -5, 1, 3)


def read_command(data):
    if len(data) != command.size:
        return -1
    magic, version, kind, size, seq, dx, dy, jump, tool = command.unpack(data)
    if (magic, version, kind, size) != (b"VY", 1, 42, len(data)):
        return -1
    if (dx, dy, jump, tool) != (12, -5, 1, 3):
        return -1
    return seq


print(read_command(packet))
