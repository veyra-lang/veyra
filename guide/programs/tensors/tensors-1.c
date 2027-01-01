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
_Alignas(16) F data0[3];
#define a0 (ctx->data0)
_Alignas(16) F data1[6];
#define a1 (ctx->data1)
_Alignas(16) F data2[2];
#define a2 (ctx->data2)
_Alignas(16) F data3[2];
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
static F f0(VState *ctx);
static void f1(VState *ctx);
static void f2(VState *ctx);
static F f0(VState *ctx){
I v0;v0=0;I v1;v1=3;I v2;v2=(I)((U)v0*v1);I v3;v3=0;I v4;v4=(I)((U)v2+v3);F v5;v5=0x1.0000000000000p1f;a0[v4]=v5;
I v6;v6=0;I v7;v7=3;I v8;v8=(I)((U)v6*v7);I v9;v9=1;I v10;v10=(I)((U)v8+v9);F v11;v11=-0x1.0000000000000p0f;a0[v10]=v11;
I v12;v12=0;I v13;v13=3;I v14;v14=(I)((U)v12*v13);I v15;v15=0;I v16;v16=(I)((U)v14+v15);F v17;v17=0x1.0000000000000p-1f;a1[v16]=v17;
I v18;v18=1;I v19;v19=3;I v20;v20=(I)((U)v18*v19);I v21;v21=1;I v22;v22=(I)((U)v20+v21);F v23;v23=0x1.0000000000000p0f;a1[v22]=v23;
f1(ctx);
f2(ctx);
I v24;v24=0;I v25;v25=2;I v26;v26=(I)((U)v24*v25);I v27;v27=0;I v28;v28=(I)((U)v26+v27);F v29;v29=a3[v28];return v29;
stop(4);}
static void f1(VState *ctx){
I v0;I v1;I v2;v2=0;v0=v2;I v3;v3=1;v1=v3;for(;;){
I v4;v4=v0>=v1;if(v4)break;
{I v5;I v6;I v7;v7=0;v5=v7;I v8;v8=2;v6=v8;for(;;){
I v9;v9=v5>=v6;if(v9)break;
{I v10;v10=2;I v11;v11=(I)((U)v0*v10);I v12;v12=(I)((U)v11+v5);I v13;I v14;v14=3;I v15;v15=(I)((U)v0*v14);v13=v15;I v16;I v17;v17=3;I v18;v18=(I)((U)v5*v17);v16=v18;I v19;I v20;v20=0;v19=v20;F v21;F v22;v22=0x0.0000000000000p-1022f;v21=v22;I v23;v23=(I)((U)v13+v19);F v24;v24=a0[v23];I v25;v25=(I)((U)v16+v19);F v26;v26=a1[v25];F v27;v27=v24*v26;F v28;v28=v21+v27;v21=v28;I v29;v29=(I)((U)v13+v19);I v30;v30=1;I v31;v31=(I)((U)v29+v30);F v32;v32=a0[v31];I v33;v33=(I)((U)v16+v19);I v34;v34=1;I v35;v35=(I)((U)v33+v34);F v36;v36=a1[v35];F v37;v37=v32*v36;F v38;v38=v21+v37;v21=v38;I v39;v39=(I)((U)v13+v19);I v40;v40=2;I v41;v41=(I)((U)v39+v40);F v42;v42=a0[v41];I v43;v43=(I)((U)v16+v19);I v44;v44=2;I v45;v45=(I)((U)v43+v44);F v46;v46=a1[v45];F v47;v47=v42*v46;F v48;v48=v21+v47;v21=v48;F v49;v49=a2[v5];F v50;v50=v21+v49;a3[v12]=v50;
}next2:;
I v51;v51=1;I v52;v52=(I)((U)v5+v51);v5=v52;}

}next1:;
I v53;v53=1;I v54;v54=(I)((U)v0+v53);v0=v54;}

}
static void f2(VState *ctx){
I v0;I v1;I v2;v2=0;v0=v2;I v3;v3=1;v1=v3;for(;;){
I v4;v4=v0>=v1;if(v4)break;
{F v5;I v6;v6=2;I v7;v7=(I)((U)v0*v6);I v8;v8=0;I v9;v9=(I)((U)v7+v8);F v10;v10=a3[v9];v5=v10;
I v11;I v12;I v13;v13=1;v11=v13;I v14;v14=2;v12=v14;I v15;v15=2;I v16;v16=(I)((U)v0*v15);I v17;v17=(I)((U)v16+v11);F v18;v18=a3[v17];F v19;v19=rHigh(v5,v18);v5=v19;

F v20;F v21;v21=0x0.0000000000000p-1022f;v20=v21;
I v22;I v23;I v24;v24=0;v22=v24;I v25;v25=2;v23=v25;for(;;){
I v26;v26=v22>=v23;if(v26)break;
{F v27;I v28;v28=2;I v29;v29=(I)((U)v0*v28);I v30;v30=(I)((U)v29+v22);F v31;v31=a3[v30];F v32;v32=v31-v5;F v33;v33=exp(v32);v27=v33;
I v34;v34=2;I v35;v35=(I)((U)v0*v34);I v36;v36=(I)((U)v35+v22);a3[v36]=v27;
F v37;v37=v20+v27;v20=v37;
}next4:;
I v38;v38=1;I v39;v39=(I)((U)v22+v38);v22=v39;}

I v40;I v41;I v42;v42=0;v40=v42;I v43;v43=2;v41=v43;I v44;v44=2;I v45;v45=(I)((U)v0*v44);I v46;v46=(I)((U)v45+v40);F v47;v47=a3[v46];F v48;v48=v47/v20;a3[v46]=v48;
I v49;v49=1;v40=v49;I v50;v50=2;I v51;v51=(I)((U)v0*v50);I v52;v52=(I)((U)v51+v40);F v53;v53=a3[v52];F v54;v54=v53/v20;a3[v52]=v54;

}next3:;
I v55;v55=1;I v56;v56=(I)((U)v0+v55);v0=v56;}

}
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
if(!strcmp(name,"features")){if(bytes)*bytes=sizeof(a0);return a0;}
if(!strcmp(name,"weights")){if(bytes)*bytes=sizeof(a1);return a1;}
if(!strcmp(name,"bias")){if(bytes)*bytes=sizeof(a2);return a2;}
if(!strcmp(name,"scores")){if(bytes)*bytes=sizeof(a3);return a3;}
return NULL;}
void *vy_global(VState *ctx,const char *name){if(!ctx||!name)return NULL;
return NULL;}
int vy_call_main(vy_state *ctx, float *out){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(!out)return 4;
if(vy_setjmp(ctx->jump))return ctx->error;
*out=f0(ctx);return 0;}
const char *vy_manifest(void){return "{\042version\042:\0420.4.0\042,\042worlds\042:[],\042compute\042:[],\042networks\042:[],\042kernels\042:[\042affine(features,weights,bias,scores)\042,\042softmax(scores)\042],\042optimizations\042:[{\042fn\042:\042__vop0\042,\042kind\042:\042proved-bounds\042},{\042fn\042:\042__vop1\042,\042kind\042:\042proved-bounds\042},{\042fn\042:\042__vop1\042,\042kind\042:\042unroll\042}],\042memory\042:65536,\042arrays\042:[{\042name\042:\042features\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042shape\042:[1,3],\042size\042:3,\042offset\042:0,\042bytes\042:12},{\042name\042:\042weights\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042shape\042:[2,3],\042size\042:6,\042offset\042:16,\042bytes\042:24},{\042name\042:\042bias\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042shape\042:[2],\042size\042:2,\042offset\042:48,\042bytes\042:8},{\042name\042:\042scores\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042shape\042:[1,2],\042size\042:2,\042offset\042:64,\042bytes\042:8}],\042globals\042:[],\042footprint\042:{\042payload\042:52,\042alignment\042:20,\042pages\042:1,\042unused\042:65464,\042globals\042:0},\042functions\042:[{\042name\042:\042main\042,\042result\042:\042real\042,\042params\042:[]}],\042imports\042:[],\042packets\042:[],\042tests\042:[],\042library\042:{\042abi\042:1,\042prefix\042:\042vy\042,\042functions\042:[{\042name\042:\042main\042,\042cName\042:\042vy_call_main\042}]}}";}
