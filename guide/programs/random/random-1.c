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
static I f0(VState *ctx){
I v0;I v1;v1=0;v0=v1;I v2;I v3;v3=52;v2=v3;I v4;v4=v2<=v0;if(v4){
stopped(ctx,7,4,24);}
I v5;I v6;I v7;v7=(I)((U)v2-v0);v5=v7;I v8;v8=0;I v9;v9=v5<v8;if(v9){
for(;;){I v10;I v11;v11=g0;I v12;v12=747796405;I v13;v13=(I)((U)v11*v12);I v14;v14=1403630843;I v15;v15=(I)((U)v13-v14);v10=v15;g0=v10;I v16;v16=28;I v17;v17=(I)((U)v10>>(v16&31));I v18;v18=4;I v19;v19=(I)((U)v17+v18);I v20;v20=(I)((U)v10>>(v19&31));I v21;v21=v20^v10;I v22;v22=277803737;I v23;v23=(I)((U)v21*v22);v10=v23;I v24;v24=22;I v25;v25=(I)((U)v10>>(v24&31));I v26;v26=v10^v25;v6=v26;I v27;v27=v6>=v0;I v28;v28=v6<v2;I v29;v29=v27&v28;if(v29)break;
}}else{
I v30;I v31;v31=2147483647;I v32;v32=remain(v31,v5);I v33;v33=1;I v34;v34=(I)((U)v32+v33);I v35;v35=remain(v34,v5);v30=v35;for(;;){I v36;I v37;v37=g0;I v38;v38=747796405;I v39;v39=(I)((U)v37*v38);I v40;v40=1403630843;I v41;v41=(I)((U)v39-v40);v36=v41;g0=v36;I v42;v42=28;I v43;v43=(I)((U)v36>>(v42&31));I v44;v44=4;I v45;v45=(I)((U)v43+v44);I v46;v46=(I)((U)v36>>(v45&31));I v47;v47=v46^v36;I v48;v48=277803737;I v49;v49=(I)((U)v47*v48);v36=v49;I v50;v50=22;I v51;v51=(I)((U)v36>>(v50&31));I v52;v52=v36^v51;I v53;v53=1;I v54;v54=(I)((U)v52>>(v53&31));v6=v54;I v55;v55=v6>=v30;if(v55)break;
}I v56;v56=remain(v6,v5);I v57;v57=(I)((U)v0+v56);v6=v57;}
return v6;stop(4);}
static void releaseData(VState *ctx){
}
void vy_reset(VState *ctx){if(!ctx)return;releaseData(ctx);memset(ctx,0,sizeof(*ctx));
g0=42;
g1=71;
}
VState *vy_new(void){VState *ctx=calloc(1,sizeof *ctx);if(ctx)vy_reset(ctx);return ctx;}
void vy_free(VState *ctx){if(ctx){releaseData(ctx);free(ctx);}}
int vy_error_line(const VState *ctx){return ctx?ctx->line:0;}
int vy_error_column(const VState *ctx){return ctx?ctx->column:0;}
void *vy_buffer(VState *ctx,const char *name,size_t *bytes){
if(bytes)*bytes=0;if(!ctx||!name)return NULL;
return NULL;}
void *vy_global(VState *ctx,const char *name){if(!ctx||!name)return NULL;
if(!strcmp(name,"cards"))return &g0;
if(!strcmp(name,"rain"))return &g1;
return NULL;}
int vy_call_draw(vy_state *ctx, int32_t *out){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(!out)return 4;
if(vy_setjmp(ctx->jump))return ctx->error;
*out=f0(ctx);return 0;}
const char *vy_manifest(void){return "{\042version\042:\0420.4.0\042,\042worlds\042:[],\042compute\042:[],\042networks\042:[],\042kernels\042:[],\042optimizations\042:[],\042memory\042:0,\042arrays\042:[],\042globals\042:[{\042name\042:\042cards\042,\042ty\042:\042int\042},{\042name\042:\042rain\042,\042ty\042:\042int\042}],\042footprint\042:{\042payload\042:0,\042alignment\042:0,\042pages\042:0,\042unused\042:0,\042globals\042:8},\042functions\042:[{\042name\042:\042draw\042,\042result\042:\042int\042,\042params\042:[]}],\042imports\042:[],\042packets\042:[],\042streams\042:[{\042name\042:\042cards\042,\042algorithm\042:\042pcg32\042,\042seed\042:42},{\042name\042:\042rain\042,\042algorithm\042:\042pcg32\042,\042seed\042:71}],\042tests\042:[],\042library\042:{\042abi\042:1,\042prefix\042:\042vy\042,\042functions\042:[{\042name\042:\042draw\042,\042cName\042:\042vy_call_draw\042}]}}";}
