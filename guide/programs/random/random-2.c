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
_Alignas(16) I data0[52];
#define a0 (ctx->data0)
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
static I f0(VState *ctx,I v0);
static I f0(VState *ctx,I v0){
I v1;v1=v0;g0=v1;
I v2;I v3;I v4;v4=0;v2=v4;I v5;v5=52;v3=v5;for(;;){
I v6;v6=v2>=v3;if(v6)break;
{a0[v2]=v2;
}next1:;
I v7;v7=1;I v8;v8=(I)((U)v2+v7);v2=v8;}

I v9;I v10;I v11;v11=0;v9=v11;I v12;v12=52;v10=v12;for(;;){I v13;v13=1;I v14;v14=v10<=v13;if(v14)break;
I v15;I v16;v16=v10<=v9;if(v16){
stop(5);}
I v17;I v18;I v19;v19=(I)((U)v10-v9);v17=v19;I v20;v20=0;I v21;v21=v17<v20;if(v21){
for(;;){I v22;I v23;v23=g0;I v24;v24=747796405;I v25;v25=(I)((U)v23*v24);I v26;v26=1403630843;I v27;v27=(I)((U)v25-v26);v22=v27;g0=v22;I v28;v28=28;I v29;v29=(I)((U)v22>>(v28&31));I v30;v30=4;I v31;v31=(I)((U)v29+v30);I v32;v32=(I)((U)v22>>(v31&31));I v33;v33=v32^v22;I v34;v34=277803737;I v35;v35=(I)((U)v33*v34);v22=v35;I v36;v36=22;I v37;v37=(I)((U)v22>>(v36&31));I v38;v38=v22^v37;v18=v38;I v39;v39=v18>=v9;I v40;v40=v18<v10;I v41;v41=v39&v40;if(v41)break;
}}else{
I v42;I v43;v43=2147483647;I v44;v44=remain(v43,v17);I v45;v45=1;I v46;v46=(I)((U)v44+v45);I v47;v47=remain(v46,v17);v42=v47;for(;;){I v48;I v49;v49=g0;I v50;v50=747796405;I v51;v51=(I)((U)v49*v50);I v52;v52=1403630843;I v53;v53=(I)((U)v51-v52);v48=v53;g0=v48;I v54;v54=28;I v55;v55=(I)((U)v48>>(v54&31));I v56;v56=4;I v57;v57=(I)((U)v55+v56);I v58;v58=(I)((U)v48>>(v57&31));I v59;v59=v58^v48;I v60;v60=277803737;I v61;v61=(I)((U)v59*v60);v48=v61;I v62;v62=22;I v63;v63=(I)((U)v48>>(v62&31));I v64;v64=v48^v63;I v65;v65=1;I v66;v66=(I)((U)v64>>(v65&31));v18=v66;I v67;v67=v18>=v42;if(v67)break;
}I v68;v68=remain(v18,v17);I v69;v69=(I)((U)v9+v68);v18=v69;}
v15=v18;I v70;v70=1;I v71;v71=(I)((U)v10-v70);v10=v71;I v72;I v73;v73=a0[v10];v72=v73;I v74;v74=a0[v15];a0[v10]=v74;a0[v15]=v72;}
I v75;v75=0;I v76;v76=a0[v75];return v76;
stop(4);}
static void releaseData(VState *ctx){
}
void vy_reset(VState *ctx){if(!ctx)return;releaseData(ctx);memset(ctx,0,sizeof(*ctx));
g0=42;
}
VState *vy_new(void){VState *ctx=calloc(1,sizeof *ctx);if(ctx)vy_reset(ctx);return ctx;}
void vy_free(VState *ctx){if(ctx){releaseData(ctx);free(ctx);}}
int vy_error_line(const VState *ctx){return ctx?ctx->line:0;}
int vy_error_column(const VState *ctx){return ctx?ctx->column:0;}
void *vy_buffer(VState *ctx,const char *name,size_t *bytes){
if(bytes)*bytes=0;if(!ctx||!name)return NULL;
if(!strcmp(name,"deck")){if(bytes)*bytes=sizeof(a0);return a0;}
return NULL;}
void *vy_global(VState *ctx,const char *name){if(!ctx||!name)return NULL;
if(!strcmp(name,"dealer"))return &g0;
return NULL;}
int vy_call_deal(vy_state *ctx, int32_t v0, int32_t *out){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(!out)return 4;
if(vy_setjmp(ctx->jump))return ctx->error;
*out=f0(ctx,v0);return 0;}
const char *vy_manifest(void){return "{\042version\042:\0420.4.0\042,\042worlds\042:[],\042compute\042:[],\042networks\042:[],\042kernels\042:[],\042optimizations\042:[{\042fn\042:\042deal\042,\042kind\042:\042proved-bounds\042}],\042memory\042:65536,\042arrays\042:[{\042name\042:\042deck\042,\042ty\042:\042int\042,\042kind\042:\042buffer\042,\042size\042:52,\042offset\042:0,\042bytes\042:208}],\042globals\042:[{\042name\042:\042dealer\042,\042ty\042:\042int\042}],\042footprint\042:{\042payload\042:208,\042alignment\042:0,\042pages\042:1,\042unused\042:65328,\042globals\042:4},\042functions\042:[{\042name\042:\042deal\042,\042result\042:\042int\042,\042params\042:[{\042name\042:\042key\042,\042type\042:\042int\042,\042default\042:9}]}],\042imports\042:[],\042packets\042:[],\042streams\042:[{\042name\042:\042dealer\042,\042algorithm\042:\042pcg32\042,\042seed\042:42}],\042tests\042:[],\042library\042:{\042abi\042:1,\042prefix\042:\042vy\042,\042functions\042:[{\042name\042:\042deal\042,\042cName\042:\042vy_call_deal\042}]}}";}
