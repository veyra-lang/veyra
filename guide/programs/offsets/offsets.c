#include <stdint.h>
#include <stdlib.h>
#include <stdio.h>
#include <string.h>
#include <errno.h>
#include <math.h>
typedef int32_t I;typedef uint32_t U;typedef float F;typedef double D;
_Static_assert(sizeof(F)==4 && sizeof(D)==8 && (-2>>1)==-1,"Unsupported numeric representation");
#include <setjmp.h>
#if defined(__APPLE__) && defined(__MACH__) && !defined(_ANSI_SOURCE) && !defined(VY_SAVE_SIGNAL_MASK)
#define vy_setjmp _setjmp
#define vy_longjmp _longjmp
#else
#define vy_setjmp setjmp
#define vy_longjmp longjmp
#endif
typedef struct vy_state vy_state;
typedef vy_state VState;
struct vy_state {jmp_buf jump;int error,line,column,site,row,col;
I scalar0;
#define g0 (ctx->scalar0)
I scalar1;
#define g1 (ctx->scalar1)
_Alignas(16) D data0[1024];
#define a0 (ctx->data0)
_Alignas(16) D data1[1024];
#define a1 (ctx->data1)
_Alignas(16) D data2[64];
#define a2 (ctx->data2)
};
static _Noreturn void stopped(VState *ctx,int n,int row,int col){
ctx->error=n;ctx->line=row;ctx->column=col;vy_longjmp(ctx->jump,1);}
static _Noreturn void failed(VState *ctx,int n){
if(n==5&&ctx->site)stopped(ctx,ctx->site,ctx->row,ctx->col);stopped(ctx,n,0,0);}
#define stop(n) failed(ctx,n)
static I checkedIndex(VState *ctx,I a,U n){if((U)a>=n)stop(1);return a;}
static I quotient(VState *ctx,I a,I b){if(!b||(a==INT32_MIN&&b==-1))stop(2);return a/b;}
static I remainderInt(VState *ctx,I a,I b){if(!b)stop(2);return b==-1?0:a%b;}
#define indexOf(a,n) checkedIndex(ctx,a,n)
#define divide(a,b) quotient(ctx,a,b)
#define remain(a,b) remainderInt(ctx,a,b)
#if defined(__aarch64__) && defined(__ARM_NEON) && (defined(__clang__) || defined(__GNUC__))
static I toInt(D a){I x;__asm__("fcvtzs %w0,%d1":"=r"(x):"w"(a));return x;}
#else
static I toInt(D a){return isnan(a)?0:a>=2147483647.?INT32_MAX:a<=-2147483648.?INT32_MIN:(I)a;}
#endif
static I iabs(I a){return a<0?(I)(0u-(U)a):a;}
static I low(I a,I b){return a<b?a:b;}static I high(I a,I b){return a>b?a:b;}
#ifndef __has_builtin
#define __has_builtin(x) 0
#endif
#if __has_builtin(__builtin_elementwise_minimum) && __has_builtin(__builtin_elementwise_maximum)
static D fLow(D a,D b){return __builtin_elementwise_minimum(a,b);}
static F rLow(F a,F b){return __builtin_elementwise_minimum(a,b);}
static D fHigh(D a,D b){return __builtin_elementwise_maximum(a,b);}
static F rHigh(F a,F b){return __builtin_elementwise_maximum(a,b);}
#elif defined(__aarch64__) && defined(__ARM_NEON) && (defined(__clang__) || defined(__GNUC__))
static D fLow(D a,D b){D c;__asm__("fmin %d0,%d1,%d2":"=w"(c):"w"(a),"w"(b));return c;}
static F rLow(F a,F b){F c;__asm__("fmin %s0,%s1,%s2":"=w"(c):"w"(a),"w"(b));return c;}
static D fHigh(D a,D b){D c;__asm__("fmax %d0,%d1,%d2":"=w"(c):"w"(a),"w"(b));return c;}
static F rHigh(F a,F b){F c;__asm__("fmax %s0,%s1,%s2":"=w"(c):"w"(a),"w"(b));return c;}
#else
static D fLow(D a,D b){return isnan(a)||isnan(b)?NAN:a==b?(signbit(a)?a:b):a<b?a:b;}
static F rLow(F a,F b){return isnan(a)||isnan(b)?NAN:a==b?(signbit(a)?a:b):a<b?a:b;}
static D fHigh(D a,D b){return isnan(a)||isnan(b)?NAN:a==b?(signbit(a)?b:a):a>b?a:b;}
static F rHigh(F a,F b){return isnan(a)||isnan(b)?NAN:a==b?(signbit(a)?b:a):a>b?a:b;}
#endif
#if defined(__aarch64__) && (defined(__clang__) || defined(__GNUC__))
static D vyEven(D a){D b;__asm__("frintn %d0,%d1":"=w"(b):"w"(a));return b;}
static F vyEvenF(F a){F b;__asm__("frintn %s0,%s1":"=w"(b):"w"(a));return b;}
#elif defined(__SSE4_1__) && __has_builtin(__builtin_roundeven) && __has_builtin(__builtin_roundevenf)
static D vyEven(D a){return __builtin_roundeven(a);}
static F vyEvenF(F a){return __builtin_roundevenf(a);}
#else
static D vyEven(D a){if(!(fabs(a)<0x1p52))return a;D i=trunc(a),r=fabs(a-i);return r>.5||(r==.5&&((int64_t)i&1))?i+copysign(1.,a):i;}
static F vyEvenF(F a){return (F)vyEven(a);}
#endif
static I top(U a){return a?__builtin_clz(a):32;}static I bottom(U a){return a?__builtin_ctz(a):32;}
static I bitsOf(F a){I b;memcpy(&b,&a,4);return b;}static F fromInt(I a){F b;memcpy(&b,&a,4);return b;}
static I f0(VState *ctx);
static I f1(VState *ctx,I v0,I v1,I v2);
static I f0(VState *ctx){
I v0;I v1;I v2;v2=0;v0=v2;I v3;v3=64;v1=v3;
#if defined(__clang__) || defined(__GNUC__)
for(;v0<64;v0+=8){
typedef D Number;enum{W=8,L=2};I base=v0;const Number *basis=a1,*sample=a0;Number seed=0x0.0000000000000p-1022;
typedef Number V __attribute__((vector_size(16)));V sum[W/L];
for(I j=0;j<W/L;j++){V start={0};for(I n=0;n<L;n++){Number s=seed;
I skip=j*L+n;for(I m=0;m<skip;m++){Number x=basis[base+W-1-skip+m],y=sample[m];s+=x*y;}start[n]=s;}sum[j]=start;}
for(I i=0,p=base+W-1;p<1024;i++,p++){Number x=basis[p];for(I j=0;j<W/L;j++){V y;memcpy(&y,sample+i+j*L,16);sum[j]+=x*y;}}
for(I j=0;j<W;j++){I k=W-1-j;Number v=sum[k/L][k%L];a2[base+j]=v;}}
#endif
for(;;){
I v4;v4=v0>=v1;if(v4)break;
{D v5;D v6;v6=0x0.0000000000000p-1022;v5=v6;
I v7;I v8;v7=v0;I v9;v9=1024;v8=v9;for(;;){
I v10;v10=v7>=v8;if(v10)break;
{D v11;v11=a1[v7];I v12;v12=(I)((U)v7-v0);I v13;v13=indexOf(v12,1024);D v14;v14=a0[v13];D v15;v15=v11*v14;D v16;v16=v5+v15;v5=v16;
}next2:;
I v17;v17=1;I v18;v18=(I)((U)v7+v17);v7=v18;}

a2[v0]=v5;
}next1:;
I v19;v19=1;I v20;v20=(I)((U)v0+v19);v0=v20;}

I v21;I v22;v22=0;v21=v22;
I v23;I v24;I v25;v25=1;v23=v25;I v26;v26=64;v24=v26;for(;;){
I v27;v27=v23>=v24;if(v27)break;
{D v28;v28=a2[v23];I v29;v29=indexOf(v21,64);D v30;v30=a2[v29];I v31;v31=v28>v30;if(v31){
v21=v23;
}

}next3:;
I v32;v32=1;I v33;v33=(I)((U)v23+v32);v23=v33;}

return v21;
stop(4);}
static I f1(VState *ctx,I v0,I v1,I v2){
I v3;v3=v2;g0=v3;
I v4;I v5;v5=73581;I v6;v6=v2^v5;v4=v6;g1=v4;
I v7;I v8;v8=0;I v9;v9=high(v0,v8);I v10;v10=63;I v11;v11=low(v9,v10);v7=v11;
D v12;I v13;v13=0;I v14;v14=high(v1,v13);I v15;v15=100;I v16;v16=low(v14,v15);D v17;v17=(D)(v16);D v18;v18=0x1.9000000000000p6;D v19;v19=v17/v18;v12=v19;
I v20;I v21;I v22;v22=0;v20=v22;I v23;v23=1024;v21=v23;for(;;){
I v24;v24=v20>=v21;if(v24)break;
{I v25;I v26;v26=g0;I v27;v27=747796405;I v28;v28=(I)((U)v26*v27);I v29;v29=1403630843;I v30;v30=(I)((U)v28-v29);v25=v30;g0=v25;I v31;v31=28;I v32;v32=(I)((U)v25>>(v31&31));I v33;v33=4;I v34;v34=(I)((U)v32+v33);I v35;v35=(I)((U)v25>>(v34&31));I v36;v36=v35^v25;I v37;v37=277803737;I v38;v38=(I)((U)v36*v37);v25=v38;I v39;v39=22;I v40;v40=(I)((U)v25>>(v39&31));I v41;v41=v25^v40;I v42;v42=8;I v43;v43=(I)((U)v41>>(v42&31));F v44;v44=(F)(v43);F v45;v45=0x1.0000000000000p-24f;F v46;v46=v44*v45;F v47;v47=0x1.0000000000000p1f;F v48;v48=v46*v47;F v49;v49=0x1.0000000000000p0f;F v50;v50=v48-v49;D v51;v51=(D)(v50);a0[v20]=v51;
D v52;I v53;v53=v20<v7;D v54;if(v53){
D v55;v55=0x0.0000000000000p-1022;v54=v55;}else{
I v56;v56=(I)((U)v20-v7);I v57;v57=indexOf(v56,1024);D v58;v58=a0[v57];v54=v58;}
v52=v54;
D v59;v59=v12*v52;D v60;v60=0x1.0000000000000p0;D v61;v61=v60-v12;I v62;I v63;v63=g1;I v64;v64=747796405;I v65;v65=(I)((U)v63*v64);I v66;v66=1403630843;I v67;v67=(I)((U)v65-v66);v62=v67;g1=v62;I v68;v68=28;I v69;v69=(I)((U)v62>>(v68&31));I v70;v70=4;I v71;v71=(I)((U)v69+v70);I v72;v72=(I)((U)v62>>(v71&31));I v73;v73=v72^v62;I v74;v74=277803737;I v75;v75=(I)((U)v73*v74);v62=v75;I v76;v76=22;I v77;v77=(I)((U)v62>>(v76&31));I v78;v78=v62^v77;I v79;v79=8;I v80;v80=(I)((U)v78>>(v79&31));F v81;v81=(F)(v80);F v82;v82=0x1.0000000000000p-24f;F v83;v83=v81*v82;F v84;v84=0x1.0000000000000p1f;F v85;v85=v83*v84;F v86;v86=0x1.0000000000000p0f;F v87;v87=v85-v86;D v88;v88=(D)(v87);D v89;v89=v61*v88;D v90;v90=v59+v89;a1[v20]=v90;
}next4:;
I v91;v91=1;I v92;v92=(I)((U)v20+v91);v20=v92;}

I v93;v93=f0(ctx);return v93;
stop(4);}
static void releaseData(VState *ctx){
}
void vy_reset(VState *ctx){if(!ctx)return;releaseData(ctx);memset(ctx,0,sizeof(*ctx));
g0=41;
g1=43;
}
VState *vy_new(void){VState *ctx=calloc(1,sizeof *ctx);if(ctx)vy_reset(ctx);return ctx;}
void vy_free(VState *ctx){if(ctx){releaseData(ctx);free(ctx);}}
int vy_error_line(const VState *ctx){return ctx?ctx->line:0;}
int vy_error_column(const VState *ctx){return ctx?ctx->column:0;}
void *vy_buffer(VState *ctx,const char *name,size_t *bytes){
if(bytes)*bytes=0;if(!ctx||!name)return NULL;
if(!strcmp(name,"axle")){if(bytes)*bytes=sizeof(a0);return a0;}
if(!strcmp(name,"cabin")){if(bytes)*bytes=sizeof(a1);return a1;}
if(!strcmp(name,"scores")){if(bytes)*bytes=sizeof(a2);return a2;}
return NULL;}
void *vy_global(VState *ctx,const char *name){if(!ctx||!name)return NULL;
if(!strcmp(name,"terrain"))return &g0;
if(!strcmp(name,"noise"))return &g1;
return NULL;}
int vy_call_align(vy_state *ctx, int32_t *out){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(!out)return 4;
if(vy_setjmp(ctx->jump))return ctx->error;
*out=f0(ctx);return 0;}
int vy_call_main(vy_state *ctx, int32_t v0, int32_t v1, int32_t v2, int32_t *out){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(!out)return 4;
if(vy_setjmp(ctx->jump))return ctx->error;
*out=f1(ctx,v0,v1,v2);return 0;}
const char *vy_manifest(void){return "{\042version\042:\0420.4.0\042,\042worlds\042:[],\042views\042:[{\042kind\042:\042bars\042,\042title\042:\042Match at each delay\042,\042count\042:64,\042channels\042:[{\042key\042:\042scores\042,\042label\042:\042scores\042}]},{\042kind\042:\042plot\042,\042title\042:\042Front axle\042,\042count\042:1024,\042channels\042:[{\042key\042:\042axle\042,\042label\042:\042axle\042}]},{\042kind\042:\042plot\042,\042title\042:\042Cabin sensor\042,\042count\042:1024,\042channels\042:[{\042key\042:\042cabin\042,\042label\042:\042cabin\042}]}],\042compute\042:[],\042networks\042:[],\042kernels\042:[],\042optimizations\042:[{\042fn\042:\042align\042,\042kind\042:\042proved-bounds\042},{\042fn\042:\042align\042,\042kind\042:\042f64x2-offsets\042},{\042fn\042:\042main\042,\042kind\042:\042proved-bounds\042}],\042memory\042:65536,\042arrays\042:[{\042name\042:\042axle\042,\042ty\042:\042double\042,\042kind\042:\042buffer\042,\042size\042:1024,\042offset\042:0,\042bytes\042:8192},{\042name\042:\042cabin\042,\042ty\042:\042double\042,\042kind\042:\042buffer\042,\042size\042:1024,\042offset\042:8192,\042bytes\042:8192},{\042name\042:\042scores\042,\042ty\042:\042double\042,\042kind\042:\042buffer\042,\042size\042:64,\042offset\042:16384,\042bytes\042:512}],\042globals\042:[{\042name\042:\042terrain\042,\042ty\042:\042int\042},{\042name\042:\042noise\042,\042ty\042:\042int\042}],\042footprint\042:{\042payload\042:16896,\042alignment\042:0,\042pages\042:1,\042unused\042:48640,\042globals\042:8},\042functions\042:[{\042name\042:\042align\042,\042result\042:\042int\042,\042params\042:[]},{\042name\042:\042main\042,\042result\042:\042int\042,\042params\042:[{\042name\042:\042delay\042,\042type\042:\042int\042,\042default\042:17},{\042name\042:\042signal\042,\042type\042:\042int\042,\042default\042:70},{\042name\042:\042seed\042,\042type\042:\042int\042,\042default\042:41}]}],\042imports\042:[],\042packets\042:[],\042streams\042:[{\042name\042:\042terrain\042,\042algorithm\042:\042pcg32\042,\042seed\042:41},{\042name\042:\042noise\042,\042algorithm\042:\042pcg32\042,\042seed\042:43}],\042tests\042:[],\042library\042:{\042abi\042:1,\042prefix\042:\042vy\042,\042functions\042:[{\042name\042:\042align\042,\042cName\042:\042vy_call_align\042},{\042name\042:\042main\042,\042cName\042:\042vy_call_main\042}]}}";}
