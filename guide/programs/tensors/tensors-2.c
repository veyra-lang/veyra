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
_Alignas(16) F data0[2];
#define a0 (ctx->data0)
_Alignas(16) F data1[2];
#define a1 (ctx->data1)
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
static F f0(VState *ctx);
static void f1(VState *ctx);
static F f2(VState *ctx);
static F f0(VState *ctx){
I v0;v0=0;F v1;v1=0x1.5af1d80000000p66f;a0[v0]=v1;
I v2;v2=0;F v3;v3=0x1.ef2d100000000p-84f;a1[v2]=v3;
f1(ctx);
F v4;v4=f2(ctx);return v4;
stop(4);}
static void f1(VState *ctx){
D v0;D v1;v1=0x0.0000000000000p-1022;v0=v1;
I v2;I v3;I v4;v4=0;v2=v4;I v5;v5=2;v3=v5;for(;;){
I v6;v6=v2>=v3;if(v6)break;
{F v7;v7=a0[v2];D v8;v8=(D)(v7);D v9;v9=v8*v8;D v10;v10=v0+v9;v0=v10;
}next1:;
I v11;v11=1;I v12;v12=(I)((U)v2+v11);v2=v12;}

D v13;D v14;v14=sqrt(v0);v13=v14;
D v15;v15=0x0.0000000000000p-1022;I v16;v16=v13>v15;if(v16){
I v17;I v18;I v19;v19=0;v17=v19;I v20;v20=2;v18=v20;for(;;){
I v21;v21=v17>=v18;if(v21)break;
{F v22;v22=a0[v17];D v23;v23=(D)(v22);D v24;v24=v23/v13;F v25;v25=(F)(v24);a0[v17]=v25;
}next2:;
I v26;v26=1;I v27;v27=(I)((U)v17+v26);v17=v27;}

}

}
static F f2(VState *ctx){
D v0;D v1;v1=0x0.0000000000000p-1022;v0=v1;
D v2;D v3;v3=0x0.0000000000000p-1022;v2=v3;
D v4;D v5;v5=0x0.0000000000000p-1022;v4=v5;
I v6;I v7;I v8;v8=0;v6=v8;I v9;v9=2;v7=v9;for(;;){
I v10;v10=v6>=v7;if(v10)break;
{D v11;F v12;v12=a0[v6];D v13;v13=(D)(v12);v11=v13;
D v14;F v15;v15=a1[v6];D v16;v16=(D)(v15);v14=v16;
D v17;v17=v11*v11;D v18;v18=v0+v17;v0=v18;
D v19;v19=v14*v14;D v20;v20=v2+v19;v2=v20;
D v21;v21=v11*v14;D v22;v22=v4+v21;v4=v22;
}next3:;
I v23;v23=1;I v24;v24=(I)((U)v6+v23);v6=v24;}

D v25;D v26;v26=sqrt(v0);D v27;v27=sqrt(v2);D v28;v28=v26*v27;v25=v28;
D v29;v29=0x0.0000000000000p-1022;I v30;v30=v25>v29;F v31;if(v30){
D v32;v32=v4/v25;D v33;v33=-0x1.0000000000000p0;D v34;v34=fHigh(v32,v33);D v35;v35=0x1.0000000000000p0;D v36;v36=fLow(v34,v35);F v37;v37=(F)(v36);v31=v37;}else{
F v38;v38=0x0.0000000000000p-1022f;v31=v38;}
return v31;
stop(4);}
static void releaseData(VState *ctx){
}
void vy_reset(VState *ctx){if(!ctx)return;releaseData(ctx);memset(ctx,0,sizeof(*ctx));
}
VState *vy_new(void){VState *ctx=calloc(1,sizeof *ctx);if(ctx)vy_reset(ctx);return ctx;}
void vy_free(VState *ctx){if(ctx){releaseData(ctx);free(ctx);}}
int vy_error_line(const VState *ctx){return ctx?ctx->line:0;}
int vy_error_column(const VState *ctx){return ctx?ctx->column:0;}
void *vy_buffer(VState *ctx,const char *name,size_t *bytes){
if(bytes)*bytes=0;if(!ctx||!name)return NULL;
if(!strcmp(name,"a")){if(bytes)*bytes=sizeof(a0);return a0;}
if(!strcmp(name,"b")){if(bytes)*bytes=sizeof(a1);return a1;}
return NULL;}
void *vy_global(VState *ctx,const char *name){if(!ctx||!name)return NULL;
return NULL;}
int vy_call_main(vy_state *ctx, float *out){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(!out)return 4;
if(vy_setjmp(ctx->jump))return ctx->error;
*out=f0(ctx);return 0;}
const char *vy_manifest(void){return "{\042version\042:\0420.4.0\042,\042worlds\042:[],\042compute\042:[],\042networks\042:[],\042kernels\042:[\042normalize(a)\042,\042cosine(a,b)\042],\042optimizations\042:[{\042fn\042:\042__vop0\042,\042kind\042:\042proved-bounds\042},{\042fn\042:\042__vop1\042,\042kind\042:\042proved-bounds\042}],\042memory\042:65536,\042arrays\042:[{\042name\042:\042a\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042shape\042:[2],\042size\042:2,\042offset\042:0,\042bytes\042:8},{\042name\042:\042b\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042shape\042:[2],\042size\042:2,\042offset\042:16,\042bytes\042:8}],\042globals\042:[],\042footprint\042:{\042payload\042:16,\042alignment\042:8,\042pages\042:1,\042unused\042:65512,\042globals\042:0},\042functions\042:[{\042name\042:\042main\042,\042result\042:\042real\042,\042params\042:[]}],\042imports\042:[],\042packets\042:[],\042tests\042:[],\042library\042:{\042abi\042:1,\042prefix\042:\042vy\042,\042functions\042:[{\042name\042:\042main\042,\042cName\042:\042vy_call_main\042}]}}";}
