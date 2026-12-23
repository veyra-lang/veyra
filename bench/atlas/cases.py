"""120 independent, executable reference problems. The code generator accepts
a deliberately small arithmetic subset of ordinary Python. Each entry is one
algorithm. Input sizes, seeds and compiler flags never create extra entries.

a,b: 4096 non-negative integers in [0,255]. x,y: 4096 doubles in [0,1).
r,t: integer scratch. z,w: double scratch. Results are one scalar per task.
Every scratch range is initialized before its first read by the owning task.
"""
from math import sqrt

cases = []
def case(title):
    def register(fn):
        cases.append((group, title, fn))
        return fn
    return register

group = 'Statistics'

@case('Sum of observations')
def total(a,b,r,t):
    s=0
    for i in range(4096):
        s+=a[i]
    return s

@case('Minimum and maximum span')
def span(a,b,r,t):
    lo=255
    hi=0
    for i in range(4096):
        lo=min(lo,a[i])
        hi=max(hi,a[i])
    return hi-lo

@case('Squared error')
def sse(a,b,r,t):
    s=0
    for i in range(4096):
        d=a[i]-b[i]
        s+=d*d
    return s

@case('Mean absolute deviation')
def mad(a,b,r,t):
    s=0
    for i in range(4096):
        s+=a[i]
    avg=s//4096
    m=0
    for i in range(4096):
        m+=abs(a[i]-avg)
    return m

@case('Most frequent byte')
def mode8(a,b,r,t):
    for i in range(256):
        r[i]=0
    for i in range(4096):
        r[a[i]]+=1
    k=0
    for i in range(1,256):
        if r[i]>r[k]:
            k=i
    return k

@case('Online variance')
def welford(x,y,z,w):
    mean=0.0
    s=0.0
    for i in range(4096):
        d=x[i]-mean
        mean+=d/float(i+1)
        s+=d*(x[i]-mean)
    return s/4095.0

@case('Covariance')
def covariance(x,y,z,w):
    mx=0.0
    my=0.0
    for i in range(4096):
        mx+=x[i]
        my+=y[i]
    mx/=4096.0
    my/=4096.0
    s=0.0
    for i in range(4096):
        s+=(x[i]-mx)*(y[i]-my)
    return s/4095.0

@case('Weighted mean')
def weighted(x,y,z,w):
    v=0.0
    mass=0.0
    for i in range(4096):
        mass+=y[i]
        v+=x[i]*y[i]
    return v/max(mass,0.000001)

@case('Root mean square')
def rms(x,y,z,w):
    power=0.0
    for i in range(4096):
        power+=x[i]*x[i]
    return sqrt(power/4096.0)

@case('Pair collision count')
def equalpairs(a,b,r,t):
    for i in range(256):
        r[i]=0
    s=0
    for i in range(4096):
        s+=r[a[i]]
        r[a[i]]+=1
    return s

group='Bit operations'

@case('Population count by clearing low bits')
def population(a,b,r,t):
    count=0
    for i in range(4096):
        v=a[i]
        while v!=0:
            v=v & (v-1)
            count+=1
    return count

@case('Parity folding')
def parity(a,b,r,t):
    s=0
    for i in range(4096):
        v=a[i]
        v^=v>>4
        v^=v>>2
        v^=v>>1
        s+=v&1
    return s

@case('Decode Gray coordinates')
def gray(a,b,r,t):
    s=0
    for i in range(4096):
        k=a[i]
        k^=k>>1
        k^=k>>2
        k^=k>>4
        s+=k
    return s

@case('Morton interleaving')
def morton(a,b,r,t):
    s=0
    for i in range(4096):
        u=a[i]
        v=b[i]
        u=(u | (u<<4)) & 3855
        v=(v | (v<<4)) & 3855
        u=(u | (u<<2)) & 13107
        v=(v | (v<<2)) & 13107
        u=(u | (u<<1)) & 21845
        v=(v | (v<<1)) & 21845
        s+=u | (v<<1)
    return s

@case('Longest contiguous low-plane run')
def bitrun(a,b,r,t):
    best=0
    span=0
    for i in range(4096):
        if (a[i]&1)!=0:
            span+=1
            best=max(span,best)
        else:
            span=0
    return best

@case('Pack eight threshold flags')
def thresholdbits(a,b,r,t):
    s=0
    for j in range(512):
        k=0
        for i in range(8):
            k |= (a[j*8+i]>>7)<<i
        s+=k
    return s

@case('Reverse bits within octets')
def backwards(a,b,r,t):
    s=0
    for i in range(4096):
        v=a[i]
        v=((v&85)<<1)|((v>>1)&85)
        v=((v&51)<<2)|((v>>2)&51)
        s+=((v&15)<<4)|(v>>4)
    return s

@case('Hamming distance by nibble table')
def hamming(a,b,r,t):
    r[0]=0
    for k in range(1,16):
        r[k]=r[k>>1]+(k&1)
    s=0
    for i in range(4096):
        v=a[i]^b[i]
        s+=r[v&15]+r[v>>4]
    return s

@case('Unique values in paged bitsets')
def unique(a,b,r,t):
    for k in range(16):
        r[k]=0
    n=0
    for i in range(4096):
        w=a[i]>>4
        flag=1<<(a[i]&15)
        if (r[w]&flag)==0:
            n+=1
            r[w]|=flag
    return n

@case('Byte transition edges')
def transitions(a,b,r,t):
    s=0
    for j in range(1,4096):
        v=(a[j]<<1)|(a[j-1]>>7)
        k=(v^a[j])&255
        k=k-((k>>1)&85)
        k=(k&51)+((k>>2)&51)
        s+=(k+(k>>4))&15
    return s

group='Ordering and search'

@case('Sort blocks by insertion')
def insertion(a,b,r,t):
    s=0
    for j in range(64):
        for i in range(64):
            v=a[j*64+i]
            k=i
            while k>0 and r[k-1]>v:
                r[k]=r[k-1]
                k-=1
            r[k]=v
        for i in range(64):
            s+=r[i]*(i+1)
    return s

@case('Counting sort with rank checksum')
def counting(a,b,r,t):
    for i in range(256):
        r[i]=0
    for i in range(4096):
        r[a[i]]+=1
    s=0
    k=1
    for i in range(256):
        for j in range(r[i]):
            s+=i*k
            k+=1
    return s

@case('Shell sort')
def shellsort(a,b,r,t):
    for i in range(1024):
        r[i]=a[i]
    gap=512
    while gap>0:
        for i in range(gap,1024):
            value=r[i]
            k=i
            while k>=gap and r[k-gap]>value:
                r[k]=r[k-gap]
                k-=gap
            r[k]=value
        gap=gap//2
    s=0
    for i in range(1024):
        s+=r[i]*i
    return s

@case('Binary lower bound')
def lowerbound(a,b,r,t):
    r[0]=0
    for i in range(1,4096):
        r[i]=r[i-1]+(a[i]&3)
    s=0
    for j in range(512):
        v=b[j]*24
        l=0
        h=4096
        while l<h:
            q=(l+h)//2
            if r[q]<v:
                l=q+1
            else:
                h=q
        s+=l
    return s

@case('Two-way merge')
def merging(a,b,r,t):
    r[0]=0
    t[0]=0
    for i in range(1,2048):
        r[i]=r[i-1]+(a[i]&3)
        t[i]=t[i-1]+(b[i]&3)
    p=0
    q=0
    s=0
    for k in range(4096):
        if q>=2048 or (p<2048 and r[p]<=t[q]):
            s+=r[p]*(k&63)
            p+=1
        else:
            s+=t[q]*(k&63)
            q+=1
    return s

@case('Stable two-bin partition')
def partition(a,b,r,t):
    k=0
    for i in range(4096):
        if a[i]<128:
            r[k]=a[i]
            k+=1
    for i in range(4096):
        if a[i]>=128:
            r[k]=a[i]
            k+=1
    s=0
    for i in range(4096):
        s+=r[i]*(i&31)
    return s

@case('Streaming top eight')
def topk(a,b,r,t):
    for i in range(8):
        r[i]=-1
    for i in range(4096):
        v=a[i]*256+b[i]
        if v>r[7]:
            k=7
            while k>0 and v>r[k-1]:
                r[k]=r[k-1]
                k-=1
            r[k]=v
    s=0
    for rank in range(8):
        s+=r[rank]
    return s

@case('Nearest neighbour on a number line')
def nearest(a,b,r,t):
    s=0
    for j in range(128):
        d=256
        for i in range(512):
            d=min(d,abs(a[i]-b[j]))
        s+=d
    return s

@case('First match for each search key')
def linearsearch(a,b,r,t):
    s=0
    for j in range(128):
        i=0
        while i<512 and a[i]!=b[j]:
            i+=1
        s+=i
    return s

@case('Tournament selection')
def knockout(a,b,r,t):
    for i in range(4096):
        r[i]=i
    n=4096
    while n>1:
        n=n//2
        for i in range(n):
            p=r[i*2]
            q=r[i*2+1]
            if a[p]*3+b[p]>=a[q]*3+b[q]:
                r[i]=p
            else:
                r[i]=q
    return r[0]

group='Text and codecs'

@case('Run-length encoder size')
def runs(a,b,r,t):
    prev=-1
    span=0
    size=0
    for i in range(4096):
        v=a[i]>>6
        if prev!=v or span==255:
            size+=2
            span=0
        span+=1
        prev=v
    return size

@case('Expand short runs')
def unpackruns(a,b,r,t):
    p=0
    for i in range(512):
        for j in range(1+(b[i]&7)):
            r[p]=a[i]
            p+=1
    s=0
    for k in range(p):
        s+=r[k]*(k&15)
    return s

@case('Delta decode byte stream')
def delta(a,b,r,t):
    v=0
    s=0
    for i in range(4096):
        v=(v+a[i])&255
        s+=v
    return s

@case('UTF-8 leading-byte classes')
def leadbytes(a,b,r,t):
    s=0
    for i in range(4096):
        v=a[i]
        if v<128:
            s+=1
        elif v>=194 and v<=223:
            s+=2
        elif v>=224 and v<=239:
            s+=3
        elif v>=240 and v<=244:
            s+=4
    return s

@case('Bracket depth and missing closes')
def nesting(a,b,r,t):
    depth=0
    peak=0
    for i in range(4096):
        k=a[i]&15
        if k<3:
            depth+=1
        elif k<6:
            depth=max(0,depth-1)
        peak=max(peak,depth)
    return peak*4097+depth

@case('Longest text line')
def linebreaks(a,b,r,t):
    k=0
    best=0
    for i in range(4096):
        if (a[i]&31)==10:
            best=max(k,best)
            k=0
        else:
            k+=1
    return max(k,best)

@case('ASCII case folding')
def uppercase(a,b,r,t):
    s=0
    for i in range(4096):
        ch=a[i]
        if ch>=97 and ch<=122:
            ch-=32
        s+=ch
    return s

@case('Normalize line endings')
def crlf(a,b,r,t):
    s=0
    k=0
    while k<4096:
        v=a[k]&31
        if v==13:
            v=10
            if k+1<4096 and (a[k+1]&31)==10:
                k+=1
        s+=v
        k+=1
    return s

@case('Count separators outside quotes')
def quoted(a,b,r,t):
    inside=0
    s=0
    for i in range(4096):
        ch=a[i]&63
        if ch==34:
            inside=1-inside
        if ch==44 and inside==0:
            s+=1
    return s

@case('Count ASCII word starts')
def words(a,b,r,t):
    word=0
    n=0
    for i in range(4096):
        v=a[i]&127
        if (v>=65 and v<=90) or (v>=97 and v<=122):
            if word==0:
                n+=1
            word=1
        else:
            word=0
    return n

group='Graphs and dynamic programming'

@case('Cheapest monotone grid path')
def minpath(a,b,r,t):
    r[0]=a[0]
    for i in range(1,64):
        r[i]=r[i-1]+a[i]
    for j in range(1,64):
        r[0]+=a[j*64]
        for k in range(1,64):
            r[k]=min(r[k],r[k-1])+a[j*64+k]
    return r[63]

@case('Levenshtein distance')
def editdistance(a,b,r,t):
    for j in range(129):
        r[j]=j
    for i in range(1,129):
        old=r[0]
        r[0]=i
        for j in range(1,129):
            swap=r[j]
            diff=0
            if a[i-1]!=b[j-1]:
                diff=1
            r[j]=min(r[j-1]+1,min(swap+1,old+diff))
            old=swap
    return r[128]

@case('Longest common subsequence')
def lcs(a,b,r,t):
    for i in range(129):
        r[i]=0
    for i in range(128):
        old=0
        for j in range(1,129):
            v=r[j]
            if a[i]%16==b[j-1]%16:
                r[j]=old+1
            else:
                r[j]=max(r[j],r[j-1])
            old=v
    return r[128]

@case('Zero-one knapsack')
def knapsack(a,b,r,t):
    for i in range(257):
        r[i]=0
    for j in range(96):
        weight=1+(a[j]&31)
        k=256
        while k>=weight:
            r[k]=max(r[k],r[k-weight]+b[j])
            k-=1
    return r[256]

@case('Increasing subsequence length')
def lis(a,b,r,t):
    k=0
    for i in range(256):
        r[i]=1
        for j in range(i):
            if a[i]>a[j]:
                r[i]=max(r[i],r[j]+1)
        k=max(k,r[i])
    return k

@case('Breadth-first search depths')
def bfs(a,b,r,t):
    for i in range(64):
        r[i]=-1
    r[0]=0
    t[0]=0
    start=0
    end=1
    s=0
    while start<end:
        v=t[start]
        start+=1
        for k in range(64):
            if a[v*64+k]<19 and r[k]<0:
                r[k]=r[v]+1
                t[end]=k
                end+=1
                s+=r[k]
    return s

@case('All-pairs shortest paths')
def floyd(a,b,r,t):
    for i in range(1024):
        r[i]=a[i]+1
    for i in range(32):
        r[i*33]=0
    for k in range(32):
        for i in range(32):
            for j in range(32):
                p=i*32+j
                r[p]=min(r[p],r[i*32+k]+r[k*32+j])
    s=0
    for i in range(1024):
        s+=r[i]
    return s

@case('Dijkstra on a dense graph')
def dijkstra(a,b,r,t):
    for i in range(64):
        r[i]=100000
        t[i]=0
    r[0]=0
    s=0
    for j in range(64):
        best=100001
        v=0
        for k in range(64):
            if t[k]==0 and r[k]<best:
                v=k
                best=r[k]
        s+=best
        t[v]=1
        for k in range(64):
            r[k]=min(r[k],best+a[v*64+k]+1)
    return s

@case('Minimum spanning tree cost')
def prim(a,b,r,t):
    for i in range(64):
        r[i]=500
        t[i]=0
    r[0]=0
    s=0
    for j in range(64):
        v=0
        best=501
        for i in range(64):
            if t[i]==0 and r[i]<best:
                best=r[i]
                v=i
        s+=best
        t[v]=1
        for i in range(64):
            r[i]=min(r[i],a[min(i,v)*64+max(i,v)])
    return s

@case('Matrix-chain multiplication cost')
def chain(a,b,r,t):
    for i in range(32):
        r[32*i+i]=0
    for size in range(1,32):
        for i in range(32-size):
            j=i+size
            value=1000000000
            for k in range(i,j):
                c=(a[i]+1)*(a[k+1]+1)*(a[j+1]+1)
                value=min(value,r[32*i+k]+r[32*(k+1)+j]+c)
            r[32*i+j]=value
    return r[31]

group='Images'

@case('3 × 3 Gaussian blur')
def gaussian(a,b,r,t):
    s=0
    for j in range(1,63):
        for i in range(1,63):
            k=j*64+i
            mid=a[k-1]+2*a[k]+a[k+1]
            up=a[k-65]+2*a[k-64]+a[k-63]
            down=a[k+63]+2*a[k+64]+a[k+65]
            s+=(2*mid+up+down)//16
    return s

@case('Sobel edge magnitude')
def sobel(a,b,r,t):
    s=0
    for j in range(1,63):
        for i in range(1,63):
            k=j*64+i
            dx=a[k-63]+2*a[k+1]+a[k+65]-a[k-65]-2*a[k-1]-a[k+63]
            dy=a[k+63]+2*a[k+64]+a[k+65]-a[k-65]-2*a[k-64]-a[k-63]
            s+=abs(dx)+abs(dy)
    return s

@case('Cross-shaped median filter')
def crossmedian(a,b,r,t):
    s=0
    for j in range(1,63):
        for i in range(1,63):
            k=j*64+i
            r[0]=a[k]
            r[1]=a[k-1]
            r[2]=a[k+1]
            r[3]=a[k-64]
            r[4]=a[k+64]
            for p in range(3):
                for q in range(p+1,5):
                    if r[p]>r[q]:
                        temp=r[p]
                        r[p]=r[q]
                        r[q]=temp
            s+=r[2]
    return s

@case('Morphological gradient')
def morph(a,b,r,t):
    s=0
    for row in range(1,63):
        for col in range(1,63):
            i=row*64+col
            lo=255
            hi=0
            for j in range(3):
                p=i+j*64-65
                for k in range(3):
                    lo=min(lo,a[p+k])
                    hi=max(hi,a[p+k])
            s+=hi-lo
    return s

@case('Alpha compositing')
def composite(a,b,r,t):
    s=0
    for i in range(4096):
        alpha=i&255
        s+=(a[i]*alpha+b[i]*(255-alpha)+127)//255
    return s

@case('Error diffusion dithering')
def dither(a,b,r,t):
    for i in range(4096):
        r[i]=a[i]
    count=0
    for j in range(63):
        for i in range(1,63):
            k=j*64+i
            v=0
            if r[k]>127:
                v=255
                count+=1
            diff=r[k]-v
            r[k+1]+=(diff*7)>>4
            r[k+63]+=(diff*3)>>4
            r[k+64]+=(diff*5)>>4
            r[k+65]+=diff>>4
    return count

@case('RGB to luminance')
def luma(a,b,r,t):
    s=0
    for i in range(1365):
        j=3*i
        s+=(77*a[j]+150*a[j+1]+29*a[j+2])>>8
    return s

@case('Integral image and box sums')
def summedarea(a,b,r,t):
    for j in range(64):
        v=0
        for i in range(64):
            k=j*64+i
            v+=a[k]
            r[k]=v
            if j>0:
                r[k]+=r[k-64]
    s=0
    for j in range(7,64):
        for i in range(7,64):
            k=j*64+i
            s+=r[k]-r[k-7]-r[k-448]+r[k-455]
    return s

@case('Histogram equalization')
def equalize(a,b,r,t):
    for i in range(256):
        r[i]=0
    for i in range(4096):
        r[a[i]]+=1
    total=0
    for i in range(256):
        total+=r[i]
        t[i]=(total*255)>>12
    s=0
    for i in range(4096):
        s+=t[a[i]]
    return s

@case('Subpixel translation')
def bilinear(x,y,z,w):
    s=0.0
    for j in range(63):
        for i in range(63):
            p=64*j+i
            a0=x[p]+(x[p+1]-x[p])*0.35
            a1=x[p+64]+(x[p+65]-x[p+64])*0.35
            s+=a0+(a1-a0)*0.67
    return s

group='Physics'

@case('Symplectic spring step')
def spring(x,y,z,w):
    s=0.0
    for i in range(4096):
        v=y[i]-x[i]*0.1
        z[i]=x[i]+v*0.016
        s+=z[i]
    return s

@case('Verlet chain with damping')
def verlet(x,y,z,w):
    total=0.0
    for i in range(1,4095):
        acceleration=x[i-1]+x[i+1]-2.0*x[i]
        z[i]=x[i]+(x[i]-y[i])*0.935+acceleration*0.012
        total+=z[i]
    return total

@case('Softened pairwise gravity')
def gravity(x,y,z,w):
    s=0.0
    for i in range(96):
        force=0.0
        for j in range(96):
            dx=x[j]-x[i]
            dy=y[j]-y[i]
            d=dx*dx+dy*dy+0.001
            force+=dx/(d*sqrt(d))
        s+=force*force
    return s

@case('Pendulum with a cubic restoring term')
def pendulum(x,y,z,w):
    total=0.0
    for i in range(128):
        p=x[i]
        v=y[i]
        for j in range(80):
            v-=0.02*(p-p*p*p/6.0)
            p+=0.02*v
        total+=p
    return total

@case('One-dimensional collision impulses')
def impulses(x,y,z,w):
    s=0.0
    for i in range(4095):
        gap=x[i]-x[i+1]
        if gap<0.025 and gap>-0.025 and y[i]>y[i+1]:
            s+=(y[i]-y[i+1])*1.9/(x[i]+x[i+1]+0.01)
    return s

@case('Finite difference wave equation')
def wavegrid(x,y,z,w):
    s=0.0
    for j in range(1,63):
        for i in range(1,63):
            k=j*64+i
            lap=x[k-1]+x[k+1]+x[k-64]+x[k+64]-4.0*x[k]
            z[k]=2.0*x[k]-y[k]+0.15*lap
            s+=z[k]*z[k]
    return s

@case('Heat relaxation in place')
def heat(x,y,z,w):
    for i in range(4096):
        z[i]=x[i]
    for passNo in range(4):
        for i in range(1,63):
            for j in range(1,63):
                k=i*64+j
                z[k]=0.25*(z[k-1]+z[k+1]+z[k-64]+z[k+64])
    s=0.0
    for i in range(4096):
        s+=z[i]
    return s

@case('Rigid body moment of inertia')
def inertia(x,y,z,w):
    mass=0.0
    mean=0.0
    for i in range(4096):
        mass+=x[i]
        mean+=x[i]*y[i]
    centre=mean/max(0.000001,mass)
    s=0.0
    for i in range(4096):
        dist=y[i]-centre
        s+=dist*dist*x[i]
    return s

@case('Runge-Kutta logistic trajectories')
def rk4(x,y,z,w):
    total=0.0
    for i in range(256):
        p=x[i]
        h=0.03
        for j in range(32):
            a0=p*(1.0-p)
            a1=(p+0.5*h*a0)*(1.0-p-0.5*h*a0)
            a2=(p+0.5*h*a1)*(1.0-p-0.5*h*a1)
            a3=(p+h*a2)*(1.0-p-h*a2)
            p+=h/6.0*(a0+2.0*a1+2.0*a2+a3)
        total+=p
    return total

@case('Quadratic drag with ground bounce')
def bounce(x,y,z,w):
    total=0.0
    for i in range(256):
        p=x[i]
        v=y[i]
        for j in range(96):
            v-=(9.81+0.15*v*abs(v))*0.016
            p+=v*0.016
            if p<0.0:
                p=-p
                v=-v*0.75
        total+=p
    return total

group='Geometry and voxels'

@case('Box overlap count')
def boxes(a,b,r,t):
    s=0
    for i in range(2048):
        if abs(a[i]-a[i+2048])<31 and abs(b[i]-b[i+2048])<47:
            s+=1
    return s

@case('Points inside a disk')
def disk(a,b,r,t):
    s=0
    for i in range(4096):
        u=a[i]-122
        v=b[i]-139
        if u*u+v*v<=72*72:
            s+=1
    return s

@case('Signed distance to a capsule')
def capsule(x,y,z,w):
    s=0.0
    for i in range(4096):
        dx=x[i]-0.18
        dy=y[i]-0.32
        d=max(0.0,min(1.0,(0.53*dx+0.4*dy)/0.4409))
        ux=dx-d*0.53
        uy=dy-d*0.4
        s+=sqrt(ux*ux+uy*uy)-0.07
    return s

@case('Signed area of a polygon')
def area(x,y,z,w):
    s=0.0
    j=4095
    for i in range(4096):
        s+=x[j]*y[i]-y[j]*x[i]
        j=i
    return s*0.5

@case('Polyline arc length')
def arclength(x,y,z,w):
    s=0.0
    for i in range(1,4096):
        u=x[i]-x[i-1]
        v=y[i]-y[i-1]
        s+=sqrt(u*u+v*v)
    return s

@case('Exposed faces in a voxel chunk')
def faces(a,b,r,t):
    s=0
    for k in range(4096):
        if a[k]>=128:
            if k%16==0 or a[k-1]<128:
                s+=1
            if k%16==15 or a[k+1]<128:
                s+=1
            if k%256<16 or a[k-16]<128:
                s+=1
            if k%256>=240 or a[k+16]<128:
                s+=1
            if k<256 or a[k-256]<128:
                s+=1
            if k>=3840 or a[k+256]<128:
                s+=1
    return s

@case('3D six-neighbour stencil')
def stencil(a,b,r,t):
    s=0
    for h in range(1,15):
        for j in range(1,15):
            for i in range(1,15):
                k=256*h+16*j+i
                s+=abs(6*a[k]-a[k-1]-a[k+1]-a[k-16]-a[k+16]-a[k-256]-a[k+256])
    return s

@case('Height map from vertical occupancy')
def skyline(a,b,r,t):
    s=0
    for j in range(256):
        h=15
        while h>=0 and a[j+256*h]<236:
            h-=1
        s+=h+1
    return s

@case('Depth buffer occlusion test')
def depthbuffer(a,b,r,t):
    for j in range(256):
        r[j]=256
    s=0
    for i in range(4096):
        k=a[i]
        if b[i]<r[k]:
            r[k]=b[i]
            s+=1
    return s

@case('Point-in-polygon ray crossing')
def polygon(x,y,z,w):
    s=0
    for k in range(128):
        odd=0
        j=63
        for i in range(64):
            if (y[i]>y[k+64])!=(y[j]>y[k+64]):
                cross=(x[j]-x[i])*(y[k+64]-y[i])/(y[j]-y[i])+x[i]
                if x[k+64]<cross:
                    odd=1-odd
            j=i
        s+=odd
    return s

group='Linear algebra and learning'

@case('Dense matrix-vector product')
def matvec(x,y,z,w):
    s=0.0
    for i in range(64):
        v=0.0
        for j in range(64):
            v+=x[i*64+j]*y[j]
        s+=v
    return s

@case('32 by 32 matrix product')
def matmul32(x,y,z,w):
    s=0.0
    for i in range(32):
        for j in range(32):
            v=0.0
            for k in range(32):
                v+=x[i*32+k]*y[k*32+j]
            z[i*32+j]=v
    for i in range(1024):
        s+=z[i]*z[i]
    return s

@case('L2 normalization')
def l2norm(x,y,z,w):
    power=0.0
    for i in range(4096):
        power+=x[i]*x[i]
    length=sqrt(power+0.00001)
    total=0.0
    for i in range(4096):
        z[i]=x[i]/length
        total+=z[i]
    return total

@case('Layer normalization with gain')
def layernorm(x,y,z,w):
    s=0.0
    for j in range(64):
        avg=0.0
        var0=0.0
        for i in range(64):
            avg+=x[j*64+i]
        avg/=64.0
        for i in range(64):
            dif=x[j*64+i]-avg
            var0+=dif*dif
        scale=1.0/sqrt(0.00001+var0/64.0)
        for i in range(64):
            s+=(x[j*64+i]-avg)*y[i]*scale
    return s

@case('Hard sigmoid activation')
def hardsigmoid(x,y,z,w):
    total=0.0
    for i in range(4096):
        total+=max(0.0,min(1.0,1.8*x[i]-0.4))
    return total

@case('Symmetric per-row quantization')
def quant(x,y,z,w):
    total=0
    for i in range(64):
        peak=0.00001
        for k in range(64):
            peak=max(peak,abs(x[i*64+k]-0.5))
        scale=127.0/peak
        for k in range(64):
            total+=int((x[i*64+k]-0.5)*scale)
    return total

@case('Least squares gradient step')
def gradient(x,y,z,w):
    slope=0.0
    bias=0.0
    for j in range(12):
        dm=0.0
        db=0.0
        for i in range(1024):
            err=slope*x[i]+bias-y[i]
            dm+=err*x[i]
            db+=err
        slope-=dm*0.00025
        bias-=db*0.00025
    return slope+bias

@case('K-means assignment')
def kmeans(x,y,z,w):
    s=0.0
    for j in range(8,1024):
        best=4.0
        for i in range(8):
            dx=x[j]-x[i]
            dy=y[j]-y[i]
            best=min(best,dx*dx+dy*dy)
        s+=best
    return s

@case('Pairwise cosine similarities')
def similarities(x,y,z,w):
    total=0.0
    for j in range(64):
        ab=0.0
        aa=0.0
        bb=0.0
        for i in range(64):
            u=x[j*64+i]
            v=y[j*64+i]
            ab+=u*v
            aa+=u*u
            bb+=v*v
        total+=ab/sqrt(aa*bb+0.00001)
    return total

@case('Positive linear attention head')
def linearattention(x,y,z,w):
    for k in range(16):
        z[k]=0.0
        w[k]=0.0
    for j in range(128):
        for i in range(16):
            z[i]+=x[j*16+i]*y[j]
            w[i]+=x[j*16+i]
    s=0.0
    for j in range(128):
        num=0.0
        den=0.0
        for i in range(16):
            num+=y[j*16+i]*z[i]
            den+=y[j*16+i]*w[i]
        s+=num/(den+0.00001)
    return s

group='Signals'

@case('Moving average with rolling sum')
def window(a,b,r,t):
    total=0
    s=0
    for i in range(4096):
        s+=a[i]
        if i>=32:
            s-=a[i-32]
        total+=s>>5
    return total

@case('Eight-tap FIR filter')
def fir(x,y,z,w):
    s=0.0
    for i in range(7,4096):
        v=0.0
        for j in range(8):
            v+=x[i-j]*y[j]
        s+=v*v
    return s

@case('First-order high pass')
def highpass(x,y,z,w):
    last=0.0
    s=0.0
    for i in range(1,4096):
        last=0.98*(last+x[i]-x[i-1])
        s+=abs(last)
    return s

@case('Autocorrelation lag bank')
def autocorr(x,y,z,w):
    s=0.0
    for lag in range(1,33):
        q=0.0
        for i in range(lag,1024):
            q+=x[i]*x[i-lag]
        s+=q*q
    return s

@case('Matched-filter peak')
def matched(x,y,z,w):
    best=0.0
    for i in range(512):
        v=0.0
        for j in range(64):
            v+=x[i+j]*y[j]
        best=max(best,v)
    return best

@case('Haar multiscale detail energy')
def haar(x,y,z,w):
    for i in range(4096):
        z[i]=x[i]
    n=4096
    s=0.0
    while n>1:
        n=n//2
        for j in range(n):
            diff=z[2*j]-z[2*j+1]
            s+=diff*diff
            z[j]=(z[2*j]+z[2*j+1])*0.5
    return s

@case('Local peak detection')
def peaks(a,b,r,t):
    n=0
    for i in range(1,4095):
        if a[i]>a[i-1] and a[i]>a[i+1] and a[i]>160:
            n+=1
    return n

@case('Envelope follower')
def envelope(x,y,z,w):
    env=0.0
    s=0.0
    for i in range(4096):
        inp=abs(x[i]-0.5)
        if inp>env:
            env+=0.4*(inp-env)
        else:
            env+=0.02*(inp-env)
        s+=env
    return s

@case('Soft clipper')
def saturator(x,y,z,w):
    s=0.0
    for i in range(4096):
        u=x[i]*4.0-2.0
        s+=u/(1.0+abs(u))
    return s

@case('Second-order recursive filter')
def biquad(x,y,z,w):
    d1=0.0
    d2=0.0
    s=0.0
    for i in range(4096):
        v=0.25*x[i]+d1
        d1=0.125*x[i]-0.31*v+d2
        d2=0.0625*x[i]-0.19*v
        s+=v*v
    return s


group='Systems'

@case('Sieve of Eratosthenes')
def sieve(a,b,r,t):
    n=3800+a[0]
    for i in range(n):
        r[i]=1
    count=0
    for i in range(2,n):
        if r[i]!=0:
            count+=1
            j=i*i
            while j<n:
                r[j]=0
                j+=i
    return count

@case('Direct-mapped cache misses')
def cachemiss(a,b,r,t):
    for k in range(32):
        r[k]=-1
    misses=0
    for i in range(4096):
        slot=a[i]&31
        if r[slot]!=a[i]:
            r[slot]=a[i]
            misses+=1
    return misses

@case('Round-robin scheduler')
def scheduler(a,b,r,t):
    s=0
    clock=0
    for i in range(128):
        r[i]=a[i]+1
    for j in range(32):
        for i in range(128):
            if r[i]>0:
                q=min(8,r[i])
                clock+=q
                r[i]-=q
                if r[i]==0:
                    s+=clock
    return s

@case('Fenwick tree prefix queries')
def fenwick(a,b,r,t):
    for i in range(1025):
        r[i]=0
    for i in range(1024):
        k=i+1
        while k<=1024:
            r[k]+=a[i]
            k+=k&(-k)
    s=0
    for i in range(1024):
        k=4*b[i]+1
        while k>0:
            s+=r[k]
            k-=k&(-k)
    return s

@case('Disjoint-set union with path halving')
def unions(a,b,r,t):
    for i in range(256):
        r[i]=i
    components=256
    for k in range(512):
        p=a[k]
        q=b[k]
        while p!=r[p]:
            r[p]=r[r[p]]
            p=r[p]
        while q!=r[q]:
            r[q]=r[r[q]]
            q=r[q]
        if p!=q:
            r[p]=q
            components-=1
    return components

@case('Aligned arena packing')
def arena(a,b,r,t):
    offset=0
    for j in range(4096):
        size=1<<(b[j]&7)
        offset=(offset+size-1)&(-size)
        offset+=a[j]+1
    return offset

@case('Linear probing table')
def probing(a,b,r,t):
    for i in range(2048):
        r[i]=-1
    probes=0
    for j in range(1536):
        key=256*a[j]+b[j]
        p=key&2047
        while r[p]>=0 and r[p]!=key:
            p=(p+1)&2047
            probes+=1
        r[p]=key
    return probes

@case('Binary heap insertion')
def heap(a,b,r,t):
    steps=0
    for i in range(4096):
        k=i
        while k>0:
            p=(k-1)//2
            if r[p]<=a[i]:
                break
            r[k]=r[p]
            k=p
            steps+=1
        r[k]=a[i]
    return steps

@case('Busy interval coverage')
def intervals(a,b,r,t):
    for i in range(512):
        r[i]=0
    for i in range(2048):
        r[a[i]]+=1
        r[a[i]+b[i]+1]-=1
    active=0
    peak=0
    for i in range(512):
        active+=r[i]
        peak=max(peak,active)
    return peak

@case('Token bucket admissions')
def bucket(a,b,r,t):
    tokens=1024
    accepted=0
    for i in range(4096):
        tokens=min(1024,tokens+(b[i]>>1))
        if tokens>=a[i]:
            tokens-=a[i]
            accepted+=1
    return accepted

group='Simulation and planning'

@case('Binary cellular automaton step')
def lifecells(a,b,r,t):
    s=0
    for j in range(1,63):
        for i in range(1,63):
            k=j*64+i
            n=0
            for y0 in range(3):
                for x0 in range(3):
                    n+=a[k-65+64*y0+x0]&1
            alive=a[k]&1
            n-=alive
            if n==3 or (n==2 and alive==1):
                s+=1
    return s

@case('Conway-style sandpile redistribution')
def sand(a,b,r,t):
    for i in range(4096):
        r[i]=a[i]&7
    s=0
    for j in range(1,63):
        for i in range(1,63):
            k=j*64+i
            if r[k]>3:
                r[k]-=4
                r[k-64]+=1
                r[k+64]+=1
                r[k-1]+=1
                r[k+1]+=1
                s+=1
    return s

@case('Inventory reorder policy')
def inventory(a,b,r,t):
    stock=340
    cost=0
    for i in range(4096):
        if stock<56:
            stock+=200
            cost+=20
        demand=a[i]&63
        lost=max(0,demand-stock)
        stock=max(0,stock-demand)
        cost+=lost*5+stock//16
    return cost

@case('Reservoir spill and discharge')
def reservoir(x,y,z,w):
    level=0.25
    spill=0.0
    for i in range(4096):
        level+=0.12*x[i]
        spill+=max(0.0,level-1.0)
        level=max(0.0,min(level,1.0)-y[i]*0.1)
    return spill+level

@case('Traffic cellular rule')
def traffic(a,b,r,t):
    for i in range(1024):
        r[i]=a[i]&1
    moves=0
    for j in range(12):
        for i in range(1024):
            t[i]=0
        for i in range(1024):
            if r[i]==1:
                k=(i+1)&1023
                if r[k]==0:
                    t[k]=1
                    moves+=1
                else:
                    t[i]=1
        for i in range(1024):
            r[i]=t[i]
    return moves

@case('PID tracking controller')
def pid(x,y,z,w):
    value=0.0
    prior=0.0
    integral=0.0
    total=0.0
    for i in range(4096):
        diff=x[i]-value
        integral=max(-1.0,min(integral+diff,1.0))
        value+=0.17*diff+0.006*integral+0.03*(diff-prior)
        prior=diff
        total+=diff*diff
    return total

@case('Bresenham line rasterization')
def bresenham(a,b,r,t):
    s=0
    for i in range(256):
        x0=0
        y0=0
        dx=a[i]
        dy=-b[i]
        err=dx+dy
        while x0<dx or y0<(-dy):
            twice=2*err
            if twice>=dy:
                err+=dy
                x0+=1
            if twice<=dx:
                err+=dx
                y0+=1
            s+=x0^y0
    return s

@case('Greedy delivery tour')
def tour(a,b,r,t):
    for i in range(96):
        r[i]=0
    s=0
    curr=0
    r[0]=1
    for j in range(1,96):
        nearest=1000
        chosen=0
        for k in range(96):
            if r[k]==0:
                dist=abs(a[curr]-a[k])+abs(b[curr]-b[k])
                if dist<nearest:
                    nearest=dist
                    chosen=k
        r[chosen]=1
        curr=chosen
        s+=nearest
    return s

@case('Particle lifetime recycling')
def lifespan(a,b,r,t):
    n=0
    for i in range(2048):
        r[i]=a[i]
    for j in range(16):
        for i in range(2048):
            r[i]-=9
            if r[i]<0:
                r[i]+=b[i]+16
                n+=1
    return n

@case('Capacity-constrained bin packing')
def bins(a,b,r,t):
    used=0
    for i in range(384):
        size=1+(a[i]&127)
        j=0
        while j<used and r[j]+size>256:
            j+=1
        if j==used:
            r[j]=0
            used+=1
        r[j]+=size
    return used
