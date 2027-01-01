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
static I f0(VState *ctx,F v0,F v1);
static I f1(VState *ctx);
static I f0(VState *ctx,F v0,F v1){
I v2;I v3;I v4;v4=0;v2=v4;I v5;v5=2;v3=v5;for(;;){
I v6;v6=v2>=v3;if(v6)break;
{F v7;v7=a0[v2];I v8;v8=v0>=v7;I v9;if(v8){
F v10;v10=v0+v1;F v11;v11=a1[v2];I v12;v12=v10<=v11;v9=v12;}else{
I v13;v13=0;v9=v13;}
if(v9){
I v14;v14=1;return v14;
}

}next1:;
I v15;v15=1;I v16;v16=(I)((U)v2+v15);v2=v16;}

I v17;v17=0;return v17;
stop(4);}
static I f1(VState *ctx){
F v0;v0=0x0.0000000000000p-1022f;F v1;v1=0x1.b333340000000p-1f;I v2;v2=f0(ctx,v0,v1);I v3;if(v2){
F v4;v4=0x0.0000000000000p-1022f;F v5;v5=0x1.c000000000000p0f;I v6;v6=f0(ctx,v4,v5);I v7;v7=!(v6);v3=v7;}else{
I v8;v8=0;v3=v8;}
return v3;stop(4);}
static void releaseData(VState *ctx){
}
void vy_reset(VState *ctx){if(!ctx)return;releaseData(ctx);memset(ctx,0,sizeof(*ctx));
{static const F elements[]={0x0.0000000000000p-1022f,0x1.3333340000000p0f};memcpy(a0,elements,sizeof elements);}
{static const F elements[]={0x1.0000000000000p0f,0x1.0000000000000p2f};memcpy(a1,elements,sizeof elements);}
}
VState *vy_new(void){VState *ctx=calloc(1,sizeof *ctx);if(ctx)vy_reset(ctx);return ctx;}
void vy_free(VState *ctx){if(ctx){releaseData(ctx);free(ctx);}}
int vy_error_line(const VState *ctx){return ctx?ctx->line:0;}
int vy_error_column(const VState *ctx){return ctx?ctx->column:0;}
void *vy_buffer(VState *ctx,const char *name,size_t *bytes){
if(bytes)*bytes=0;if(!ctx||!name)return NULL;
if(!strcmp(name,"floorY")){if(bytes)*bytes=sizeof(a0);return a0;}
if(!strcmp(name,"roofY")){if(bytes)*bytes=sizeof(a1);return a1;}
return NULL;}
void *vy_global(VState *ctx,const char *name){if(!ctx||!name)return NULL;
return NULL;}
int vy_call_fits(vy_state *ctx, float v0, float v1, int32_t *out){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(!out)return 4;
*out=f0(ctx,v0,v1);return 0;}
int vy_call_main(vy_state *ctx, int32_t *out){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(!out)return 4;
if(vy_setjmp(ctx->jump))return ctx->error;
*out=f1(ctx);return 0;}
const char *vy_manifest(void){return "{\042version\042:\0420.4.0\042,\042worlds\042:[],\042compute\042:[],\042networks\042:[],\042kernels\042:[],\042optimizations\042:[{\042fn\042:\042fits\042,\042kind\042:\042proved-bounds\042},{\042fn\042:\042fits\042,\042kind\042:\042native-direct-entry\042}],\042memory\042:65536,\042arrays\042:[{\042name\042:\042floorY\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042size\042:2,\042offset\042:0,\042bytes\042:8},{\042name\042:\042roofY\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042size\042:2,\042offset\042:16,\042bytes\042:8}],\042globals\042:[],\042footprint\042:{\042payload\042:16,\042alignment\042:8,\042pages\042:1,\042unused\042:65512,\042globals\042:0},\042functions\042:[{\042name\042:\042fits\042,\042result\042:\042bool\042,\042params\042:[{\042name\042:\042feet\042,\042type\042:\042real\042},{\042name\042:\042height\042,\042type\042:\042real\042}]},{\042name\042:\042main\042,\042result\042:\042bool\042,\042params\042:[]}],\042imports\042:[],\042packets\042:[],\042tests\042:[],\042library\042:{\042abi\042:1,\042prefix\042:\042vy\042,\042functions\042:[{\042name\042:\042fits\042,\042cName\042:\042vy_call_fits\042},{\042name\042:\042main\042,\042cName\042:\042vy_call_main\042}]}}";}
