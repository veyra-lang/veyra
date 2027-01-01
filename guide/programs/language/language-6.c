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
F scalar0;
#define g0 (ctx->scalar0)
F scalar1;
#define g1 (ctx->scalar1)
I scalar2;
#define g2 (ctx->scalar2)
_Alignas(16) F data0[8];
#define a0 (ctx->data0)
_Alignas(16) F data1[8];
#define a1 (ctx->data1)
_Alignas(16) I data2[8];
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
typedef struct{F m0;F m1;I m2;}R2;
static R2 f0(VState *ctx,F v0,F v1);
static R2 f0(VState *ctx,F v0,F v1){
I v2;v2=0;F v3;F v4;I v5;F v6;v6=g0;v3=v6;F v7;v7=g1;v4=v7;I v8;v8=g2;v5=v8;a0[v2]=v3;a1[v2]=v4;a2[v2]=v5;
F v9;F v10;I v11;F v12;v12=g0;v9=v12;F v13;v13=g1;v10=v13;I v14;v14=g2;v11=v14;F v15;F v16;F v17;v17=g0;v15=v17;F v18;v18=g1;v16=v18;F v19;v19=v15+v0;v9=v19;F v20;v20=v16+v1;v10=v20;g0=v9;g1=v10;g2=v11;
F v21;F v22;I v23;F v24;v24=g0;v21=v24;F v25;v25=g1;v22=v25;I v26;v26=g2;v23=v26;return (R2){v21,v22,v23};
stop(4);}
static void releaseData(VState *ctx){
}
void vy_reset(VState *ctx){if(!ctx)return;releaseData(ctx);memset(ctx,0,sizeof(*ctx));
g0=0x0.0000000000000p-1022f;
g1=0x0.0000000000000p-1022f;
g2=5;
}
VState *vy_new(void){VState *ctx=calloc(1,sizeof *ctx);if(ctx)vy_reset(ctx);return ctx;}
void vy_free(VState *ctx){if(ctx){releaseData(ctx);free(ctx);}}
int vy_error_line(const VState *ctx){return ctx?ctx->line:0;}
int vy_error_column(const VState *ctx){return ctx?ctx->column:0;}
void *vy_buffer(VState *ctx,const char *name,size_t *bytes){
if(bytes)*bytes=0;if(!ctx||!name)return NULL;
if(!strcmp(name,"saved.pos.x")){if(bytes)*bytes=sizeof(a0);return a0;}
if(!strcmp(name,"saved.pos.y")){if(bytes)*bytes=sizeof(a1);return a1;}
if(!strcmp(name,"saved.hp")){if(bytes)*bytes=sizeof(a2);return a2;}
return NULL;}
void *vy_global(VState *ctx,const char *name){if(!ctx||!name)return NULL;
if(!strcmp(name,"ball.pos.x"))return &g0;
if(!strcmp(name,"ball.pos.y"))return &g1;
if(!strcmp(name,"ball.hp"))return &g2;
return NULL;}
int vy_call_step(vy_state *ctx, float v0, float v1, float *out0, float *out1, int32_t *out2){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(!out0)return 4;
if(!out1)return 4;
if(!out2)return 4;
R2 value=f0(ctx,v0,v1);*out0=value.m0;*out1=value.m1;*out2=value.m2;return 0;}
const char *vy_manifest(void){return "{\042version\042:\0420.4.0\042,\042worlds\042:[],\042compute\042:[],\042networks\042:[],\042kernels\042:[],\042optimizations\042:[{\042fn\042:\042step\042,\042kind\042:\042native-direct-entry\042}],\042memory\042:65536,\042arrays\042:[{\042name\042:\042saved.pos.x\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042size\042:8,\042offset\042:0,\042bytes\042:32},{\042name\042:\042saved.pos.y\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042size\042:8,\042offset\042:32,\042bytes\042:32},{\042name\042:\042saved.hp\042,\042ty\042:\042int\042,\042kind\042:\042buffer\042,\042size\042:8,\042offset\042:64,\042bytes\042:32}],\042globals\042:[{\042name\042:\042ball.pos.x\042,\042ty\042:\042real\042},{\042name\042:\042ball.pos.y\042,\042ty\042:\042real\042},{\042name\042:\042ball.hp\042,\042ty\042:\042int\042}],\042footprint\042:{\042payload\042:96,\042alignment\042:0,\042pages\042:1,\042unused\042:65440,\042globals\042:12},\042functions\042:[{\042name\042:\042step\042,\042result\042:\042record\042,\042results\042:[{\042name\042:\042pos.x\042,\042type\042:\042real\042},{\042name\042:\042pos.y\042,\042type\042:\042real\042},{\042name\042:\042hp\042,\042type\042:\042int\042}],\042params\042:[{\042name\042:\042delta.x\042,\042type\042:\042real\042},{\042name\042:\042delta.y\042,\042type\042:\042real\042}]}],\042imports\042:[],\042packets\042:[],\042tests\042:[],\042library\042:{\042abi\042:2,\042prefix\042:\042vy\042,\042functions\042:[{\042name\042:\042step\042,\042cName\042:\042vy_call_step\042}]}}";}
