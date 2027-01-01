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
I scalar2;
#define g2 (ctx->scalar2)
_Alignas(16) I data0[128];
#define a0 (ctx->data0)
_Alignas(16) F data1[128];
#define a1 (ctx->data1)
_Alignas(16) F data2[128];
#define a2 (ctx->data2)
_Alignas(16) F data3[128];
#define a3 (ctx->data3)
_Alignas(16) F data4[128];
#define a4 (ctx->data4)
_Alignas(16) F data5[128];
#define a5 (ctx->data5)
_Alignas(16) F data6[128];
#define a6 (ctx->data6)
_Alignas(16) F data7[128];
#define a7 (ctx->data7)
_Alignas(16) I data8[128];
#define a8 (ctx->data8)
_Alignas(16) I data9[128];
#define a9 (ctx->data9)
_Alignas(16) F data10[128];
#define a10 (ctx->data10)
_Alignas(16) F data11[128];
#define a11 (ctx->data11)
_Alignas(16) F data12[128];
#define a12 (ctx->data12)
_Alignas(16) F data13[128];
#define a13 (ctx->data13)
_Alignas(16) F data14[128];
#define a14 (ctx->data14)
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
static I f0(VState *ctx,I v0,I v1);
static I f1(VState *ctx,I v0);
static I f2(VState *ctx,I v0);
static F f3(VState *ctx,I v0);
static F f4(VState *ctx,I v0);
static void f5(VState *ctx,I v0,F v1,F v2,F v3,F v4,F v5);
static void f6(VState *ctx);
static void f7(VState *ctx,I v0);
static void f8(VState *ctx);
static void f9(VState *ctx,I v0);
static I f10(VState *ctx);
static I f0(VState *ctx,I v0,I v1){
I v2;v2=v0&v1;I v3;v3=0;I v4;v4=v2!=v3;return v4;stop(4);}
static I f1(VState *ctx,I v0){
I v1;v1=1024;I v2;v2=v0&v1;I v3;v3=0;I v4;v4=v2!=v3;return v4;stop(4);}
static I f2(VState *ctx,I v0){
I v1;v1=3072;I v2;v2=v0&v1;I v3;v3=3072;I v4;v4=v2==v3;return v4;stop(4);}
static F f3(VState *ctx,I v0){
I v1;v1=12;I v2;v2=(I)((U)v0>>(v1&31));I v3;v3=1023;I v4;v4=v2&v3;F v5;v5=(F)(v4);F v6;v6=0x1.1c00000000000p9f;F v7;v7=v5*v6;F v8;v8=0x1.ff80000000000p9f;F v9;v9=v7/v8;return v9;stop(4);}
static F f4(VState *ctx,I v0){
I v1;v1=22;I v2;v2=(I)((U)v0>>(v1&31));F v3;v3=(F)(v2);F v4;v4=0x1.1c00000000000p9f;F v5;v5=v3*v4;F v6;v6=0x1.ff80000000000p9f;F v7;v7=v5/v6;return v7;stop(4);}
static void f5(VState *ctx,I v0,F v1,F v2,F v3,F v4,F v5){
I v6;I v7;v7=g2;I v8;v8=127;I v9;v9=v7&v8;v6=v9;
I v10;v10=g0;a8[v6]=v10;
a9[v6]=v0;
a10[v6]=v1;
a11[v6]=v2;
a12[v6]=v3;
a13[v6]=v4;
a14[v6]=v5;
I v11;v11=g2;I v12;v12=1;I v13;v13=(I)((U)v11+v12);g2=v13;
}
static void f6(VState *ctx){
I v0;v0=0;g0=v0;
I v1;v1=0;g2=v1;
I v2;v2=0;g1=v2;
f8(ctx);
}
static void f7(VState *ctx,I v0){
I v1;v1=g0;I v2;v2=1;I v3;v3=(I)((U)v1+v2);g0=v3;
f9(ctx,v0);
}
static void f8(VState *ctx){
}
static void f9(VState *ctx,I v0){
I v1;v1=g0;I v2;v2=1;I v3;v3=v1==v2;if(v3){
I v4;v4=0;F v5;v5=0x1.1c00000000000p8f;F v6;v6=0x1.1c00000000000p8f;f5(ctx,v4,v5,v6,0x1.0000000000000p0f,0x0.0000000000000p-1022f,0x0.0000000000000p-1022f);
}

}
static I f10(VState *ctx){
f6(ctx);
I v0;v0=0;f7(ctx,v0);
I v1;v1=0;f7(ctx,v1);
I v2;v2=g2;return v2;
stop(4);}
static void releaseData(VState *ctx){
}
void vy_reset(VState *ctx){if(!ctx)return;releaseData(ctx);memset(ctx,0,sizeof(*ctx));
g0=0;
g1=0;
g2=0;
}
VState *vy_new(void){VState *ctx=calloc(1,sizeof *ctx);if(ctx)vy_reset(ctx);return ctx;}
void vy_free(VState *ctx){if(ctx){releaseData(ctx);free(ctx);}}
int vy_error_line(const VState *ctx){return ctx?ctx->line:0;}
int vy_error_column(const VState *ctx){return ctx?ctx->column:0;}
void *vy_buffer(VState *ctx,const char *name,size_t *bytes){
if(bytes)*bytes=0;if(!ctx||!name)return NULL;
if(!strcmp(name,"playObject.tag")){if(bytes)*bytes=sizeof(a0);return a0;}
if(!strcmp(name,"playObject.x")){if(bytes)*bytes=sizeof(a1);return a1;}
if(!strcmp(name,"playObject.y")){if(bytes)*bytes=sizeof(a2);return a2;}
if(!strcmp(name,"playObject.width")){if(bytes)*bytes=sizeof(a3);return a3;}
if(!strcmp(name,"playObject.height")){if(bytes)*bytes=sizeof(a4);return a4;}
if(!strcmp(name,"playObject.radius")){if(bytes)*bytes=sizeof(a5);return a5;}
if(!strcmp(name,"playObject.angle")){if(bytes)*bytes=sizeof(a6);return a6;}
if(!strcmp(name,"playObject.value")){if(bytes)*bytes=sizeof(a7);return a7;}
if(!strcmp(name,"playMessage.tick")){if(bytes)*bytes=sizeof(a8);return a8;}
if(!strcmp(name,"playMessage.kind")){if(bytes)*bytes=sizeof(a9);return a9;}
if(!strcmp(name,"playMessage.x")){if(bytes)*bytes=sizeof(a10);return a10;}
if(!strcmp(name,"playMessage.y")){if(bytes)*bytes=sizeof(a11);return a11;}
if(!strcmp(name,"playMessage.value")){if(bytes)*bytes=sizeof(a12);return a12;}
if(!strcmp(name,"playMessage.dx")){if(bytes)*bytes=sizeof(a13);return a13;}
if(!strcmp(name,"playMessage.dy")){if(bytes)*bytes=sizeof(a14);return a14;}
return NULL;}
void *vy_global(VState *ctx,const char *name){if(!ctx||!name)return NULL;
if(!strcmp(name,"playTick"))return &g0;
if(!strcmp(name,"playObjects"))return &g1;
if(!strcmp(name,"playCount"))return &g2;
return NULL;}
int vy_call_playReset(vy_state *ctx){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(vy_setjmp(ctx->jump))return ctx->error;
f6(ctx);return 0;}
int vy_call_playStep(vy_state *ctx, int32_t v0){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(vy_setjmp(ctx->jump))return ctx->error;
f7(ctx,v0);return 0;}
int vy_call_main(vy_state *ctx, int32_t *out){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(!out)return 4;
if(vy_setjmp(ctx->jump))return ctx->error;
*out=f10(ctx);return 0;}
const char *vy_manifest(void){return "{\042version\042:\0420.4.0\042,\042worlds\042:[],\042compute\042:[],\042networks\042:[],\042kernels\042:[],\042optimizations\042:[{\042fn\042:\042playEmit\042,\042kind\042:\042proved-bounds\042}],\042memory\042:65536,\042arrays\042:[{\042name\042:\042playObject.tag\042,\042ty\042:\042int\042,\042kind\042:\042buffer\042,\042size\042:128,\042offset\042:0,\042bytes\042:512},{\042name\042:\042playObject.x\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042size\042:128,\042offset\042:512,\042bytes\042:512},{\042name\042:\042playObject.y\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042size\042:128,\042offset\042:1024,\042bytes\042:512},{\042name\042:\042playObject.width\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042size\042:128,\042offset\042:1536,\042bytes\042:512},{\042name\042:\042playObject.height\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042size\042:128,\042offset\042:2048,\042bytes\042:512},{\042name\042:\042playObject.radius\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042size\042:128,\042offset\042:2560,\042bytes\042:512},{\042name\042:\042playObject.angle\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042size\042:128,\042offset\042:3072,\042bytes\042:512},{\042name\042:\042playObject.value\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042size\042:128,\042offset\042:3584,\042bytes\042:512},{\042name\042:\042playMessage.tick\042,\042ty\042:\042int\042,\042kind\042:\042buffer\042,\042size\042:128,\042offset\042:4096,\042bytes\042:512},{\042name\042:\042playMessage.kind\042,\042ty\042:\042int\042,\042kind\042:\042buffer\042,\042size\042:128,\042offset\042:4608,\042bytes\042:512},{\042name\042:\042playMessage.x\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042size\042:128,\042offset\042:5120,\042bytes\042:512},{\042name\042:\042playMessage.y\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042size\042:128,\042offset\042:5632,\042bytes\042:512},{\042name\042:\042playMessage.value\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042size\042:128,\042offset\042:6144,\042bytes\042:512},{\042name\042:\042playMessage.dx\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042size\042:128,\042offset\042:6656,\042bytes\042:512},{\042name\042:\042playMessage.dy\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042size\042:128,\042offset\042:7168,\042bytes\042:512}],\042globals\042:[{\042name\042:\042playTick\042,\042ty\042:\042int\042},{\042name\042:\042playObjects\042,\042ty\042:\042int\042},{\042name\042:\042playCount\042,\042ty\042:\042int\042}],\042footprint\042:{\042payload\042:7680,\042alignment\042:0,\042pages\042:1,\042unused\042:57856,\042globals\042:12},\042functions\042:[{\042name\042:\042playReset\042,\042result\042:\042void\042,\042params\042:[]},{\042name\042:\042playStep\042,\042result\042:\042void\042,\042params\042:[{\042name\042:\042command\042,\042type\042:\042int\042}]},{\042name\042:\042main\042,\042result\042:\042int\042,\042params\042:[]}],\042imports\042:[],\042packets\042:[],\042tests\042:[],\042library\042:{\042abi\042:1,\042prefix\042:\042vy\042,\042functions\042:[{\042name\042:\042playReset\042,\042cName\042:\042vy_call_playReset\042},{\042name\042:\042playStep\042,\042cName\042:\042vy_call_playStep\042},{\042name\042:\042main\042,\042cName\042:\042vy_call_main\042}]}}";}
