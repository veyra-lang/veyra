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
_Alignas(16) I data0[1];
#define a0 (ctx->data0)
_Alignas(16) I data1[1];
#define a1 (ctx->data1)
_Alignas(16) I data2[1];
#define a2 (ctx->data2)
_Alignas(16) I data3[1];
#define a3 (ctx->data3)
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
I v1;v1=0;I v2;I v3;I v4;I v5;I v6;v6=1;v2=v6;I v7;v7=1;v3=v7;v4=v0;I v8;v8=10;v5=v8;a0[v1]=v2;a1[v1]=v3;a2[v1]=v4;a3[v1]=v5;
I v9;I v10;I v11;I v12;I v13;v13=0;I v14;v14=a0[v13];v9=v14;indexOf(v9,2);I v15;v15=a1[v13];v10=v15;I v16;v16=1;I v17;v17=v9==v16;if(v17){
indexOf(v10,2);}
I v18;v18=a2[v13];v11=v18;I v19;v19=a3[v13];v12=v19;I v20;I v21;v21=1;I v22;v22=v9==v21;if(v22){
I v23;I v24;v24=1;I v25;v25=v10==v24;if(v25){
I v26;v26=(I)((U)v11+v12);v23=v26;}else{
I v27;v27=0;v23=v27;}
v20=v23;}else{
I v28;v28=0;v20=v28;}
return v20;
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
if(!strcmp(name,"logbook.tag")){if(bytes)*bytes=sizeof(a0);return a0;}
if(!strcmp(name,"logbook.gift.tag")){if(bytes)*bytes=sizeof(a1);return a1;}
if(!strcmp(name,"logbook.gift.place.x")){if(bytes)*bytes=sizeof(a2);return a2;}
if(!strcmp(name,"logbook.gift.place.y")){if(bytes)*bytes=sizeof(a3);return a3;}
return NULL;}
void *vy_global(VState *ctx,const char *name){if(!ctx||!name)return NULL;
return NULL;}
int vy_call_points(vy_state *ctx, int32_t v0, int32_t *out){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(!out)return 4;
if(vy_setjmp(ctx->jump))return ctx->error;
*out=f0(ctx,v0);return 0;}
const char *vy_manifest(void){return "{\042version\042:\0420.4.0\042,\042worlds\042:[],\042compute\042:[],\042networks\042:[],\042kernels\042:[],\042optimizations\042:[],\042memory\042:65536,\042arrays\042:[{\042name\042:\042logbook.tag\042,\042ty\042:\042int\042,\042kind\042:\042buffer\042,\042enum\042:\042Event\042,\042size\042:1,\042offset\042:0,\042bytes\042:4},{\042name\042:\042logbook.gift.tag\042,\042ty\042:\042int\042,\042kind\042:\042buffer\042,\042enum\042:\042Gift\042,\042size\042:1,\042offset\042:16,\042bytes\042:4},{\042name\042:\042logbook.gift.place.x\042,\042ty\042:\042int\042,\042kind\042:\042buffer\042,\042size\042:1,\042offset\042:32,\042bytes\042:4},{\042name\042:\042logbook.gift.place.y\042,\042ty\042:\042int\042,\042kind\042:\042buffer\042,\042size\042:1,\042offset\042:48,\042bytes\042:4}],\042enums\042:[{\042name\042:\042Gift\042,\042cases\042:[{\042name\042:\042Empty\042,\042payload\042:[]},{\042name\042:\042Parcel\042,\042payload\042:[{\042name\042:\042place.x\042,\042type\042:\042int\042,\042column\042:\042place.x\042},{\042name\042:\042place.y\042,\042type\042:\042int\042,\042column\042:\042place.y\042}]}]},{\042name\042:\042Event\042,\042cases\042:[{\042name\042:\042Skip\042,\042payload\042:[]},{\042name\042:\042Accept\042,\042payload\042:[{\042name\042:\042gift.tag\042,\042type\042:\042int\042,\042column\042:\042gift.tag\042,\042enum\042:\042Gift\042},{\042name\042:\042gift.place.x\042,\042type\042:\042int\042,\042column\042:\042gift.place.x\042},{\042name\042:\042gift.place.y\042,\042type\042:\042int\042,\042column\042:\042gift.place.y\042}]}]}],\042globals\042:[],\042footprint\042:{\042payload\042:16,\042alignment\042:36,\042pages\042:1,\042unused\042:65484,\042globals\042:0},\042functions\042:[{\042name\042:\042points\042,\042result\042:\042int\042,\042params\042:[{\042name\042:\042x\042,\042type\042:\042int\042}]}],\042imports\042:[],\042packets\042:[],\042tests\042:[],\042library\042:{\042abi\042:1,\042prefix\042:\042vy\042,\042functions\042:[{\042name\042:\042points\042,\042cName\042:\042vy_call_points\042}]}}";}
