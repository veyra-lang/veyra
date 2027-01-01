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
static F f0(VState *ctx,F v0);
static F f1(VState *ctx,F v0);
static F f2(VState *ctx,F v0);
static F f0(VState *ctx,F v0){
F v1;v1=f1(ctx,v0);return v1;stop(4);}
static F f1(VState *ctx,F v0){
D v1;D v2;v2=(D)(v0);D v3;v3=0x1.0000000000000p2;D v4;v4=v2/v3;v1=v4;D v5;v5=floor(v1);D v6;v6=v1-v5;D v7;v7=0x1.0000000000000p2;D v8;v8=v6*v7;F v9;F v10;v10=(F)(v8);v9=v10;F v11;v11=0x1.0000000000000p1f;I v12;v12=v9<v11;if(v12){
F v13;F v14;v14=0x0.0000000000000p-1022f;F v15;v15=v9-v14;F v16;v16=0x1.0000000000000p1f;F v17;v17=v15/v16;v13=v17;F v18;v18=0x1.99999a0000000p-3f;F v19;v19=0x1.99999a0000000p-1f;F v20;v20=v13*v13;F v21;v21=v20*v13;F v22;v22=0x1.8000000000000p2f;F v23;v23=v13*v22;F v24;v24=0x1.e000000000000p3f;F v25;v25=v23-v24;F v26;v26=v13*v25;F v27;v27=0x1.4000000000000p3f;F v28;v28=v26+v27;F v29;v29=v21*v28;F v30;v30=v19*v29;F v31;v31=v18+v30;return v31;}else{
F v32;F v33;v33=0x1.0000000000000p1f;F v34;v34=v9-v33;F v35;v35=0x1.0000000000000p1f;F v36;v36=v34/v35;v32=v36;F v37;v37=0x1.0000000000000p0f;F v38;v38=-0x1.99999a0000000p-1f;F v39;v39=v32*v32;F v40;v40=v39*v32;F v41;v41=0x1.8000000000000p2f;F v42;v42=v32*v41;F v43;v43=0x1.e000000000000p3f;F v44;v44=v42-v43;F v45;v45=v32*v44;F v46;v46=0x1.4000000000000p3f;F v47;v47=v45+v46;F v48;v48=v40*v47;F v49;v49=v38*v48;F v50;v50=v37+v49;return v50;}
stop(4);}
static F f2(VState *ctx,F v0){
D v1;D v2;v2=(D)(v0);D v3;v3=0x1.0000000000000p2;D v4;v4=v2/v3;v1=v4;D v5;v5=floor(v1);D v6;v6=v1-v5;D v7;v7=0x1.0000000000000p2;D v8;v8=v6*v7;F v9;F v10;v10=(F)(v8);v9=v10;F v11;v11=0x1.0000000000000p1f;I v12;v12=v9<v11;if(v12){
F v13;F v14;v14=0x0.0000000000000p-1022f;F v15;v15=v9-v14;F v16;v16=0x1.0000000000000p1f;F v17;v17=v15/v16;v13=v17;F v18;v18=0x1.99999a0000000p-2f;F v19;v19=0x1.e000000000000p4f;F v20;v20=v19*v13;F v21;v21=v20*v13;F v22;v22=0x1.0000000000000p0f;F v23;v23=v22-v13;F v24;v24=v21*v23;F v25;v25=0x1.0000000000000p0f;F v26;v26=v25-v13;F v27;v27=v24*v26;F v28;v28=v18*v27;return v28;}else{
F v29;F v30;v30=0x1.0000000000000p1f;F v31;v31=v9-v30;F v32;v32=0x1.0000000000000p1f;F v33;v33=v31/v32;v29=v33;F v34;v34=-0x1.99999a0000000p-2f;F v35;v35=0x1.e000000000000p4f;F v36;v36=v35*v29;F v37;v37=v36*v29;F v38;v38=0x1.0000000000000p0f;F v39;v39=v38-v29;F v40;v40=v37*v39;F v41;v41=0x1.0000000000000p0f;F v42;v42=v41-v29;F v43;v43=v40*v42;F v44;v44=v34*v43;return v44;}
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
return NULL;}
void *vy_global(VState *ctx,const char *name){if(!ctx||!name)return NULL;
return NULL;}
int vy_call_main(vy_state *ctx, float v0, float *out){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(!out)return 4;
if(vy_setjmp(ctx->jump))return ctx->error;
*out=f0(ctx,v0);return 0;}
int vy_call_Daylight_at(vy_state *ctx, float v0, float *out){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(!out)return 4;
if(vy_setjmp(ctx->jump))return ctx->error;
*out=f1(ctx,v0);return 0;}
int vy_call_Daylight_velocity(vy_state *ctx, float v0, float *out){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(!out)return 4;
if(vy_setjmp(ctx->jump))return ctx->error;
*out=f2(ctx,v0);return 0;}
const char *vy_manifest(void){return "{\042version\042:\0420.4.0\042,\042worlds\042:[],\042curves\042:[{\042name\042:\042Daylight\042,\042mode\042:\042loop\042,\042duration\042:4,\042period\042:4,\042keys\042:[{\042time\042:0,\042value\042:20000000298023223876953125e-26,\042easing\042:\042linear\042},{\042time\042:2,\042value\042:1,\042easing\042:\042smoother\042},{\042time\042:4,\042value\042:20000000298023223876953125e-26,\042easing\042:\042smoother\042}]}],\042compute\042:[],\042networks\042:[],\042kernels\042:[],\042optimizations\042:[],\042memory\042:0,\042arrays\042:[],\042globals\042:[],\042footprint\042:{\042payload\042:0,\042alignment\042:0,\042pages\042:0,\042unused\042:0,\042globals\042:0},\042functions\042:[{\042name\042:\042main\042,\042result\042:\042real\042,\042params\042:[{\042name\042:\042second\042,\042type\042:\042real\042,\042default\042:2}]},{\042name\042:\042Daylight_at\042,\042result\042:\042real\042,\042params\042:[{\042name\042:\042seconds\042,\042type\042:\042real\042}]},{\042name\042:\042Daylight_velocity\042,\042result\042:\042real\042,\042params\042:[{\042name\042:\042seconds\042,\042type\042:\042real\042}]}],\042imports\042:[],\042packets\042:[],\042tests\042:[],\042library\042:{\042abi\042:1,\042prefix\042:\042vy\042,\042functions\042:[{\042name\042:\042main\042,\042cName\042:\042vy_call_main\042},{\042name\042:\042Daylight_at\042,\042cName\042:\042vy_call_Daylight_at\042},{\042name\042:\042Daylight_velocity\042,\042cName\042:\042vy_call_Daylight_velocity\042}]}}";}
