// Freestanding C++17, no library, no overlapping arrays.
using u8 = unsigned char;
using u64 = unsigned long long;
constexpr int N=1<<20, B=1<<18, W=512;
alignas(16) static u8 flags[5][N];
alignas(16) static u64 bits[5][N/64];
alignas(16) static float body[4][B];
static int cost[W][W], row[W];

extern "C" {
void* ptr(int which) {
    switch (which) {
        case 0: return flags;
        case 1: return bits;
        case 2: return body;
        case 3: return cost;
        default: return row;
    }
}
void scan() {
    auto &[a,b,c,d,out]=flags;
    for(int i=0;i<N;i++) out[i]=a[i] & (b[i] | c[i]) & ~d[i];
}
void packed() {
    auto &[a,b,c,d,out]=bits;
    for(int i=0;i<N/64;i++) out[i]=a[i] & (b[i] | c[i]) & ~d[i];
}
void move_bodies(float cx,float cy,float dt,float spring) {
    auto &[x,y,vx,vy]=body;
    for(int i=0;i<B;i++) {
        vx[i]+=(cx-x[i])*spring;
        vy[i]+=(cy-y[i])*spring;
        x[i]+=vx[i]*dt;
        y[i]+=vy[i]*dt;
    }
}
int route() {
    row[0]=cost[0][0];
    for(int x=1;x<W;x++) row[x]=row[x-1]+cost[0][x];
    for(int y=1;y<W;y++) {
        row[0]+=cost[y][0];
        for(int x=1;x<W;x++) row[x]=(row[x]<row[x-1]?row[x]:row[x-1])+cost[y][x];
    }
    return row[W-1];
}
}
