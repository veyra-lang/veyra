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
_Alignas(16) F data0[6];
#define a0 (ctx->data0)
_Alignas(16) F data1[6];
#define a1 (ctx->data1)
_Alignas(16) F data2[3];
#define a2 (ctx->data2)
_Alignas(16) F data3[3];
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
static F f0(VState *ctx){
I v0;v0=0;I v1;v1=1;I v2;v2=(I)((U)v0*v1);I v3;v3=0;I v4;v4=(I)((U)v2+v3);F v5;v5=0x1.8000000000000p1f;a2[v4]=v5;
I v6;v6=1;I v7;v7=1;I v8;v8=(I)((U)v6*v7);I v9;v9=0;I v10;v10=(I)((U)v8+v9);F v11;v11=0x1.2000000000000p3f;a2[v10]=v11;
I v12;v12=2;I v13;v13=1;I v14;v14=(I)((U)v12*v13);I v15;v15=0;I v16;v16=(I)((U)v14+v15);F v17;v17=0x1.6800000000000p6f;a2[v16]=v17;
f1(ctx);
I v18;v18=1;I v19;v19=1;I v20;v20=(I)((U)v18*v19);I v21;v21=0;I v22;v22=(I)((U)v20+v21);F v23;v23=a3[v22];return v23;
stop(4);}
static void f1(VState *ctx){
F v0;F v1;v1=0x1.0000000000000p0f;F v2;v2=0x1.0000000000000p1f;F v3;v3=sqrtf(v2);F v4;v4=v1/v3;v0=v4;
I v5;I v6;I v7;v7=0;v5=v7;I v8;v8=3;v6=v8;for(;;){
I v9;v9=v5>=v6;if(v9)break;
{F v10;F v11;v11=-0x1.fffffe0000000p127f;v10=v11;
F v12;F v13;v13=0x0.0000000000000p-1022f;v12=v13;
I v14;I v15;I v16;v16=0;v14=v16;I v17;v17=1;v15=v17;I v18;v18=1;I v19;v19=(I)((U)v5*v18);I v20;v20=(I)((U)v19+v14);F v21;v21=0x0.0000000000000p-1022f;a3[v20]=v21;

I v22;I v23;I v24;v24=0;v22=v24;I v25;v25=1;I v26;v26=(I)((U)v5+v25);v23=v26;for(;;){
I v27;v27=v22>=v23;if(v27)break;
{F v28;I v29;I v30;v30=2;I v31;v31=(I)((U)v5*v30);v29=v31;I v32;I v33;v33=2;I v34;v34=(I)((U)v22*v33);v32=v34;I v35;I v36;v36=0;v35=v36;F v37;F v38;v38=0x0.0000000000000p-1022f;v37=v38;I v39;v39=(I)((U)v29+v35);F v40;v40=a0[v39];I v41;v41=(I)((U)v32+v35);F v42;v42=a1[v41];F v43;v43=v40*v42;F v44;v44=v37+v43;v37=v44;I v45;v45=(I)((U)v29+v35);I v46;v46=1;I v47;v47=(I)((U)v45+v46);F v48;v48=a0[v47];I v49;v49=(I)((U)v32+v35);I v50;v50=1;I v51;v51=(I)((U)v49+v50);F v52;v52=a1[v51];F v53;v53=v48*v52;F v54;v54=v37+v53;v37=v54;F v55;v55=v37*v0;v28=v55;
F v56;F v57;v57=rHigh(v10,v28);v56=v57;
F v58;F v59;v59=v10-v56;F v60;v60=exp(v59);v58=v60;
F v61;F v62;v62=v28-v56;F v63;v63=exp(v62);v61=v63;
F v64;v64=v58*v12;F v65;v65=v64+v61;v12=v65;
I v66;I v67;I v68;v68=0;v66=v68;I v69;v69=1;v67=v69;I v70;v70=1;I v71;v71=(I)((U)v5*v70);I v72;v72=(I)((U)v71+v66);I v73;v73=1;I v74;v74=(I)((U)v5*v73);I v75;v75=(I)((U)v74+v66);F v76;v76=a3[v75];F v77;v77=v76*v58;I v78;v78=1;I v79;v79=(I)((U)v22*v78);I v80;v80=(I)((U)v79+v66);F v81;v81=a2[v80];F v82;v82=v81*v61;F v83;v83=v77+v82;a3[v72]=v83;

v10=v56;
}next2:;
I v84;v84=1;I v85;v85=(I)((U)v22+v84);v22=v85;}

I v86;I v87;I v88;v88=0;v86=v88;I v89;v89=1;v87=v89;I v90;v90=1;I v91;v91=(I)((U)v5*v90);I v92;v92=(I)((U)v91+v86);F v93;v93=a3[v92];F v94;v94=v93/v12;a3[v92]=v94;

}next1:;
I v95;v95=1;I v96;v96=(I)((U)v5+v95);v5=v96;}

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
if(!strcmp(name,"q")){if(bytes)*bytes=sizeof(a0);return a0;}
if(!strcmp(name,"k")){if(bytes)*bytes=sizeof(a1);return a1;}
if(!strcmp(name,"v")){if(bytes)*bytes=sizeof(a2);return a2;}
if(!strcmp(name,"result")){if(bytes)*bytes=sizeof(a3);return a3;}
return NULL;}
void *vy_global(VState *ctx,const char *name){if(!ctx||!name)return NULL;
return NULL;}
int vy_call_main(vy_state *ctx, float *out){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(!out)return 4;
if(vy_setjmp(ctx->jump))return ctx->error;
*out=f0(ctx);return 0;}
const char *vy_manifest(void){return "{\042version\042:\0420.4.0\042,\042worlds\042:[],\042compute\042:[],\042networks\042:[],\042kernels\042:[\042causal(q,k,v,result)\042],\042optimizations\042:[{\042fn\042:\042__vop0\042,\042kind\042:\042proved-bounds\042},{\042fn\042:\042__vop0\042,\042kind\042:\042unroll\042}],\042memory\042:65536,\042arrays\042:[{\042name\042:\042q\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042shape\042:[3,2],\042size\042:6,\042offset\042:0,\042bytes\042:24},{\042name\042:\042k\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042shape\042:[3,2],\042size\042:6,\042offset\042:32,\042bytes\042:24},{\042name\042:\042v\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042shape\042:[3,1],\042size\042:3,\042offset\042:64,\042bytes\042:12},{\042name\042:\042result\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042shape\042:[3,1],\042size\042:3,\042offset\042:80,\042bytes\042:12}],\042globals\042:[],\042footprint\042:{\042payload\042:72,\042alignment\042:20,\042pages\042:1,\042unused\042:65444,\042globals\042:0},\042functions\042:[{\042name\042:\042main\042,\042result\042:\042real\042,\042params\042:[]}],\042imports\042:[],\042packets\042:[],\042tests\042:[],\042library\042:{\042abi\042:1,\042prefix\042:\042vy\042,\042functions\042:[{\042name\042:\042main\042,\042cName\042:\042vy_call_main\042}]}}";}
