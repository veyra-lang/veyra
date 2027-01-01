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
_Alignas(16) F data0[2];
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
static I f1(VState *ctx,I v0);
static void f2(VState *ctx);
static void f3(VState *ctx,F v0);
static I f4(VState *ctx,F v0);
static F f5(VState *ctx);
static F f6(VState *ctx);
static F f7(VState *ctx);
static F f8(VState *ctx,I v0,F v1);
static F f9(VState *ctx);
static I f0(VState *ctx,I v0){
I v1;v1=0;I v2;v2=v0>=v1;I v3;if(v2){
I v4;v4=2;I v5;v5=v0<=v4;v3=v5;}else{
I v6;v6=0;v3=v6;}
return v3;stop(4);}
static I f1(VState *ctx,I v0){
I v1;v1=0;I v2;v2=v0>=v1;I v3;v3=!(v2);if(v3){
stop(5);}

I v4;v4=g0;I v5;v5=v0<v4;I v6;v6=!(v5);if(v6){
stop(5);}

return v0;
stop(4);}
static void f2(VState *ctx){
I v0;v0=0;g0=v0;
}
static void f3(VState *ctx,F v0){
I v1;v1=g0;I v2;v2=1;I v3;v3=(I)((U)v1+v2);I v4;v4=f0(ctx,v3);I v5;v5=!(v4);if(v5){
stop(5);}

I v6;v6=g0;I v7;v7=indexOf(v6,2);a0[v7]=v0;
I v8;v8=g0;I v9;v9=1;I v10;v10=(I)((U)v8+v9);g0=v10;
}
static I f4(VState *ctx,F v0){
I v1;v1=g0;I v2;v2=2;I v3;v3=v1<v2;I v4;if(v3){
I v5;v5=g0;I v6;v6=1;I v7;v7=(I)((U)v5+v6);I v8;v8=f0(ctx,v7);v4=v8;}else{
I v9;v9=0;v4=v9;}
I v10;v10=!(v4);if(v10){
I v11;v11=0;return v11;
}

I v12;v12=g0;I v13;v13=indexOf(v12,2);a0[v13]=v0;
I v14;v14=g0;I v15;v15=1;I v16;v16=(I)((U)v14+v15);g0=v16;
I v17;v17=1;return v17;
stop(4);}
static F f5(VState *ctx){
I v0;v0=0;I v1;v1=f1(ctx,v0);I v2;v2=indexOf(v1,2);F v3;v3=a0[v2];return v3;stop(4);}
static F f6(VState *ctx){
I v0;v0=g0;I v1;v1=1;I v2;v2=(I)((U)v0-v1);I v3;v3=f1(ctx,v2);I v4;v4=indexOf(v3,2);F v5;v5=a0[v4];return v5;stop(4);}
static F f7(VState *ctx){
F v0;F v1;v1=f6(ctx);v0=v1;
I v2;v2=g0;I v3;v3=1;I v4;v4=(I)((U)v2-v3);g0=v4;
return v0;
stop(4);}
static F f8(VState *ctx,I v0,F v1){
I v2;v2=0;I v3;v3=v0>=v2;I v4;if(v3){
I v5;v5=g0;I v6;v6=v0<v5;v4=v6;}else{
I v7;v7=0;v4=v7;}
I v8;v8=!(v4);if(v8){
return v1;
}

I v9;v9=f1(ctx,v0);I v10;v10=indexOf(v9,2);F v11;v11=a0[v10];return v11;
stop(4);}
static F f9(VState *ctx){
ctx->site=6;ctx->row=4;ctx->col=5;f2(ctx);ctx->site=0;
F v0;v0=0x1.8000000000000p1f;ctx->site=6;ctx->row=5;ctx->col=5;f3(ctx,v0);ctx->site=0;
F v1;v1=0x1.e000000000000p2f;ctx->site=6;ctx->row=6;ctx->col=5;f3(ctx,v1);ctx->site=0;
I v2;I v3;I v4;I v5;I v6;v6=0;v4=v6;I v7;v7=g0;v5=v7;for(;;){
I v8;v8=v4>=v5;if(v8)break;
F v9;ctx->site=6;ctx->row=7;ctx->col=12;v9=a0[f1(ctx,v4)];ctx->site=0;{ctx->site=6;ctx->row=8;ctx->col=9;I v10;v10=f1(ctx,v4);ctx->site=0;I v11;v11=indexOf(v10,2);F v12;v12=0x1.0000000000000p1f;F v13;v13=v9*v12;a0[v11]=v13;
}next1:;
I v14;v14=1;I v15;v15=(I)((U)v4+v14);v4=v15;}

ctx->site=6;ctx->row=10;ctx->col=12;F v16;v16=f7(ctx);ctx->site=0;return v16;
stop(4);}
static void releaseData(VState *ctx){
}
void vy_reset(VState *ctx){if(!ctx)return;releaseData(ctx);memset(ctx,0,sizeof(*ctx));
g0=0;
}
VState *vy_new(void){VState *ctx=calloc(1,sizeof *ctx);if(ctx)vy_reset(ctx);return ctx;}
void vy_free(VState *ctx){if(ctx){releaseData(ctx);free(ctx);}}
int vy_error_line(const VState *ctx){return ctx?ctx->line:0;}
int vy_error_column(const VState *ctx){return ctx?ctx->column:0;}
void *vy_buffer(VState *ctx,const char *name,size_t *bytes){
if(bytes)*bytes=0;if(!ctx||!name)return NULL;
if(!strcmp(name,"_seq_pending_data")){if(bytes)*bytes=sizeof(a0);return a0;}
return NULL;}
void *vy_global(VState *ctx,const char *name){if(!ctx||!name)return NULL;
if(!strcmp(name,"_seq_pending_length"))return &g0;
return NULL;}
int vy_call_main(vy_state *ctx, float *out){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(!out)return 4;
if(vy_setjmp(ctx->jump))return ctx->error;
*out=f9(ctx);return 0;}
const char *vy_manifest(void){return "{\042version\042:\0420.4.0\042,\042worlds\042:[],\042collections\042:[{\042name\042:\042pending\042,\042kind\042:\042list\042,\042type\042:\042real\042,\042capacity\042:2,\042storage\042:\042_seq_pending_data\042,\042count\042:\042_seq_pending_length\042}],\042compute\042:[],\042networks\042:[],\042kernels\042:[],\042optimizations\042:[],\042memory\042:65536,\042arrays\042:[{\042name\042:\042_seq_pending_data\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042size\042:2,\042offset\042:0,\042bytes\042:8}],\042globals\042:[{\042name\042:\042_seq_pending_length\042,\042ty\042:\042int\042}],\042footprint\042:{\042payload\042:8,\042alignment\042:0,\042pages\042:1,\042unused\042:65528,\042globals\042:4},\042functions\042:[{\042name\042:\042main\042,\042result\042:\042real\042,\042params\042:[]}],\042imports\042:[],\042packets\042:[],\042tests\042:[],\042library\042:{\042abi\042:1,\042prefix\042:\042vy\042,\042functions\042:[{\042name\042:\042main\042,\042cName\042:\042vy_call_main\042}]}}";}
