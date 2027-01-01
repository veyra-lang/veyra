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
_Alignas(16) F data0[10003];
#define a0 (ctx->data0)
_Alignas(16) F data1[10003];
#define a1 (ctx->data1)
_Alignas(16) F data2[10003];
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
static void f0(VState *ctx,F v0);
static F f1(VState *ctx);
static void f0(VState *ctx,F v0){
I v1;I v2;I v3;v3=0;v1=v3;I v4;v4=10003;v2=v4;
#if defined(__clang__) || defined(__GNUC__)
{typedef F V __attribute__((vector_size(16)));enum{L=4};
V p2=(V){0};for(I l=0;l<L;l++)p2[l]=v0;
V p6=(V){0};for(I l=0;l<L;l++)p6[l]=v0;
for(;v1<10000;v1+=L){
V p1;memcpy(&p1,a2+(I)((U)0+((U)v1)),16);
V p3=p1+p2;
V p4;memcpy(&p4,a0+(I)((U)0+((U)v1)),16);
V p5;memcpy(&p5,a1+(I)((U)0+((U)v1)),16);
V p7=p5*p6;
V p8=p4+p7;
memcpy(a2+(I)((U)0+((U)v1)),&p3,16);
memcpy(a0+(I)((U)0+((U)v1)),&p8,16);
}}
#endif
for(;;){
I v5;v5=v1>=v2;if(v5)break;
{F v6;v6=a2[v1];F v7;v7=v6+v0;a2[v1]=v7;
F v8;v8=a0[v1];F v9;v9=a1[v1];F v10;v10=v9*v0;F v11;v11=v8+v10;a0[v1]=v11;
}next1:;
I v12;v12=1;I v13;v13=(I)((U)v1+v12);v1=v13;}

}
static F f1(VState *ctx){
I v0;v0=10002;F v1;v1=0x1.9000000000000p4f;a1[v0]=v1;
F v2;v2=0x1.47ae140000000p-5f;f0(ctx,v2);
I v3;v3=10002;F v4;v4=a0[v3];return v4;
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
if(!strcmp(name,"mote.x")){if(bytes)*bytes=sizeof(a0);return a0;}
if(!strcmp(name,"mote.speed")){if(bytes)*bytes=sizeof(a1);return a1;}
if(!strcmp(name,"mote.age")){if(bytes)*bytes=sizeof(a2);return a2;}
return NULL;}
void *vy_global(VState *ctx,const char *name){if(!ctx||!name)return NULL;
return NULL;}
int vy_call_step(vy_state *ctx, float v0){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
f0(ctx,v0);return 0;}
int vy_call_main(vy_state *ctx, float *out){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(!out)return 4;
if(vy_setjmp(ctx->jump))return ctx->error;
*out=f1(ctx);return 0;}
const char *vy_manifest(void){return "{\042version\042:\0420.4.0\042,\042worlds\042:[],\042compute\042:[],\042networks\042:[],\042kernels\042:[],\042optimizations\042:[{\042fn\042:\042step\042,\042kind\042:\042f32x4\042},{\042fn\042:\042step\042,\042kind\042:\042proved-bounds\042},{\042fn\042:\042step\042,\042kind\042:\042native-direct-entry\042}],\042memory\042:131072,\042arrays\042:[{\042name\042:\042mote.x\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042size\042:10003,\042offset\042:0,\042bytes\042:40012},{\042name\042:\042mote.speed\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042size\042:10003,\042offset\042:40016,\042bytes\042:40012},{\042name\042:\042mote.age\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042size\042:10003,\042offset\042:80032,\042bytes\042:40012}],\042globals\042:[],\042footprint\042:{\042payload\042:120036,\042alignment\042:8,\042pages\042:2,\042unused\042:11028,\042globals\042:0},\042functions\042:[{\042name\042:\042step\042,\042result\042:\042void\042,\042params\042:[{\042name\042:\042dt\042,\042type\042:\042real\042}]},{\042name\042:\042main\042,\042result\042:\042real\042,\042params\042:[]}],\042imports\042:[],\042packets\042:[],\042tests\042:[],\042library\042:{\042abi\042:1,\042prefix\042:\042vy\042,\042functions\042:[{\042name\042:\042step\042,\042cName\042:\042vy_call_step\042},{\042name\042:\042main\042,\042cName\042:\042vy_call_main\042}]}}";}
