from array import array

x = array('f', [0]) * 65_536
vx = array('f', [0]) * 65_536

for i in range(len(x)):
    vx[i] = 8
    x[i] += vx[i] * 0.25

print(x[-1])
