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
_Alignas(16) I data0[4];
#define a0 (ctx->data0)
_Alignas(16) I data1[4];
#define a1 (ctx->data1)
_Alignas(16) I data2[4];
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
static I f0(VState *ctx);
static I f0(VState *ctx){
I v0;I v1;v1=0;v0=v1;I v2;I v3;v3=1;v2=v3;I v4;v4=5;I v5;v5=(I)((U)v0>>(v4&31));I v6;v6=5;I v7;v7=(I)((U)v0>>(v6&31));I v8;v8=a0[v7];I v9;v9=1;I v10;v10=(I)((U)v9<<(v0&31));I v11;v11=~(v10);I v12;v12=v8&v11;I v13;v13=(I)((U)v2<<(v0&31));I v14;v14=v12|v13;a0[v5]=v14;
I v15;I v16;v16=41;v15=v16;I v17;I v18;v18=1;v17=v18;I v19;v19=5;I v20;v20=(I)((U)v15>>(v19&31));I v21;v21=5;I v22;v22=(I)((U)v15>>(v21&31));I v23;v23=a0[v22];I v24;v24=1;I v25;v25=(I)((U)v24<<(v15&31));I v26;v26=~(v25);I v27;v27=v23&v26;I v28;v28=(I)((U)v17<<(v15&31));I v29;v29=v27|v28;a0[v20]=v29;
I v30;I v31;v31=64;v30=v31;I v32;I v33;v33=1;v32=v33;I v34;v34=5;I v35;v35=(I)((U)v30>>(v34&31));I v36;v36=5;I v37;v37=(I)((U)v30>>(v36&31));I v38;v38=a0[v37];I v39;v39=1;I v40;v40=(I)((U)v39<<(v30&31));I v41;v41=~(v40);I v42;v42=v38&v41;I v43;v43=(I)((U)v32<<(v30&31));I v44;v44=v42|v43;a0[v35]=v44;
I v45;I v46;v46=41;v45=v46;I v47;I v48;v48=1;v47=v48;I v49;v49=5;I v50;v50=(I)((U)v45>>(v49&31));I v51;v51=5;I v52;v52=(I)((U)v45>>(v51&31));I v53;v53=a1[v52];I v54;v54=1;I v55;v55=(I)((U)v54<<(v45&31));I v56;v56=~(v55);I v57;v57=v53&v56;I v58;v58=(I)((U)v47<<(v45&31));I v59;v59=v57|v58;a1[v50]=v59;
I v60;I v61;v61=0;v60=v61;for(;;){I v62;v62=3;I v63;v63=v60>=v62;if(v63)break;
I v64;v64=a0[v60];I v65;v65=a1[v60];I v66;v66=~(v65);I v67;v67=v64&v66;I v68;v68=v67;I v69;v69=2;I v70;v70=v60==v69;if(v70){
I v71;v71=1;I v72;v72=v68&v71;v68=v72;}
a2[v60]=v68;I v73;v73=1;I v74;v74=(I)((U)v60+v73);v60=v74;}
I v75;I v76;v76=0;v75=v76;
I v77;I v78;I v79;I v80;I v81;I v82;v82=0;v80=v82;I v83;v83=0;v81=v83;for(;;){
for(;;){if(v81)break;
I v84;v84=3;I v85;v85=v80>=v84;if(v85)break;
I v86;v86=a2[v80];I v87;v87=v86;I v88;v88=2;I v89;v89=v80==v88;if(v89){
I v90;v90=1;I v91;v91=v87&v90;v87=v91;}
v81=v87;I v92;v92=1;I v93;v93=(I)((U)v80+v92);v80=v93;}I v94;v94=!(v81);if(v94)break;
I v95;v95=1;I v96;v96=(I)((U)v80-v95);I v97;v97=5;I v98;v98=(I)((U)v96<<(v97&31));I v99;v99=bottom(v81);I v100;v100=(I)((U)v98+v99);v79=v100;I v101;v101=1;I v102;v102=(I)((U)v81-v101);I v103;v103=v81&v102;v81=v103;{I v104;v104=(I)((U)v75+v79);v75=v104;
}next1:;
}

return v75;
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
if(!strcmp(name,"active")){if(bytes)*bytes=sizeof(a0);return a0;}
if(!strcmp(name,"hidden")){if(bytes)*bytes=sizeof(a1);return a1;}
if(!strcmp(name,"visible")){if(bytes)*bytes=sizeof(a2);return a2;}
return NULL;}
void *vy_global(VState *ctx,const char *name){if(!ctx||!name)return NULL;
return NULL;}
int vy_call_main(vy_state *ctx, int32_t *out){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(!out)return 4;
*out=f0(ctx);return 0;}
const char *vy_manifest(void){return "{\042version\042:\0420.4.0\042,\042worlds\042:[],\042compute\042:[],\042networks\042:[],\042kernels\042:[],\042optimizations\042:[{\042fn\042:\042main\042,\042kind\042:\042native-direct-entry\042}],\042memory\042:65536,\042arrays\042:[{\042name\042:\042active\042,\042ty\042:\042bool\042,\042kind\042:\042mask\042,\042size\042:65,\042offset\042:0,\042bytes\042:16},{\042name\042:\042hidden\042,\042ty\042:\042bool\042,\042kind\042:\042mask\042,\042size\042:65,\042offset\042:16,\042bytes\042:16},{\042name\042:\042visible\042,\042ty\042:\042bool\042,\042kind\042:\042mask\042,\042size\042:65,\042offset\042:32,\042bytes\042:16}],\042globals\042:[],\042footprint\042:{\042payload\042:27,\042alignment\042:21,\042pages\042:1,\042unused\042:65488,\042globals\042:0},\042functions\042:[{\042name\042:\042main\042,\042result\042:\042int\042,\042params\042:[]}],\042imports\042:[],\042packets\042:[],\042tests\042:[],\042library\042:{\042abi\042:1,\042prefix\042:\042vy\042,\042functions\042:[{\042name\042:\042main\042,\042cName\042:\042vy_call_main\042}]}}";}
