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
_Alignas(16) D data0[48];
#define a0 (ctx->data0)
_Alignas(16) D data1[12];
#define a1 (ctx->data1)
_Alignas(16) D data2[4];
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
static I f0(VState *ctx,I v0);
static I f0(VState *ctx,I v0){
I v1;I v2;I v3;v3=0;v1=v3;I v4;v4=48;v2=v4;for(;;){
I v5;v5=v1>=v2;if(v5)break;
{I v6;v6=v1%4;I v7;v7=1;I v8;v8=(I)((U)v6+v7);D v9;v9=(D)(v8);a0[v1]=v9;
}next1:;
I v10;v10=1;I v11;v11=(I)((U)v1+v10);v1=v11;}

I v12;I v13;I v14;v14=0;v12=v14;I v15;v15=12;v13=v15;
#if defined(__clang__) || defined(__GNUC__)
{typedef D V __attribute__((vector_size(16)));enum{L=2};
V p1=(V){0};for(I l=0;l<L;l++)p1[l]=0x1.0000000000000p-1;
for(;v12<12;v12+=L){
memcpy(a1+(I)((U)0+((U)v12)),&p1,16);
}}
#endif
for(;;){
I v16;v16=v12>=v13;if(v16)break;
{D v17;v17=0x1.0000000000000p-1;a1[v12]=v17;
}next2:;
I v18;v18=1;I v19;v19=(I)((U)v12+v18);v12=v19;}

I v20;I v21;I v22;v22=0;v20=v22;I v23;v23=4;v21=v23;
#if defined(__clang__) || defined(__GNUC__)
{typedef D V __attribute__((vector_size(16)));enum{L=2};
V p1=(V){0};for(I l=0;l<L;l++)p1[l]=0x0.0000000000000p-1022;
for(;v20<4;v20+=L){
memcpy(a2+(I)((U)0+((U)v20)),&p1,16);
}}
#endif
for(;;){
I v24;v24=v20>=v21;if(v24)break;
{D v25;v25=0x0.0000000000000p-1022;a2[v20]=v25;
}next3:;
I v26;v26=1;I v27;v27=(I)((U)v20+v26);v20=v27;}

I v28;I v29;I v30;v30=0;v28=v30;I v31;v31=12;v29=v31;for(;;){
I v32;v32=v28>=v29;if(v32)break;
{I v33;I v34;I v35;v35=0;v33=v35;I v36;v36=4;v34=v36;D v37;v37=a2[v33];I v38;v38=4;I v39;v39=(I)((U)v28*v38);I v40;v40=(I)((U)v39+v33);D v41;v41=a0[v40];D v42;v42=a1[v28];D v43;v43=v41*v42;D v44;v44=v37+v43;a2[v33]=v44;
I v45;v45=1;v33=v45;D v46;v46=a2[v33];I v47;v47=4;I v48;v48=(I)((U)v28*v47);I v49;v49=(I)((U)v48+v33);D v50;v50=a0[v49];D v51;v51=a1[v28];D v52;v52=v50*v51;D v53;v53=v46+v52;a2[v33]=v53;
I v54;v54=2;v33=v54;D v55;v55=a2[v33];I v56;v56=4;I v57;v57=(I)((U)v28*v56);I v58;v58=(I)((U)v57+v33);D v59;v59=a0[v58];D v60;v60=a1[v28];D v61;v61=v59*v60;D v62;v62=v55+v61;a2[v33]=v62;
I v63;v63=3;v33=v63;D v64;v64=a2[v33];I v65;v65=4;I v66;v66=(I)((U)v28*v65);I v67;v67=(I)((U)v66+v33);D v68;v68=a0[v67];D v69;v69=a1[v28];D v70;v70=v68*v69;D v71;v71=v64+v70;a2[v33]=v71;

}next4:;
I v72;v72=1;I v73;v73=(I)((U)v28+v72);v28=v73;}

I v74;v74=0;I v75;v75=high(v0,v74);I v76;v76=3;I v77;v77=low(v75,v76);D v78;v78=a2[v77];I v79;v79=toInt(v78);return v79;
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
if(!strcmp(name,"watts")){if(bytes)*bytes=sizeof(a0);return a0;}
if(!strcmp(name,"hours")){if(bytes)*bytes=sizeof(a1);return a1;}
if(!strcmp(name,"totals")){if(bytes)*bytes=sizeof(a2);return a2;}
return NULL;}
void *vy_global(VState *ctx,const char *name){if(!ctx||!name)return NULL;
return NULL;}
int vy_call_meter(vy_state *ctx, int32_t v0, int32_t *out){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(!out)return 4;
*out=f0(ctx,v0);return 0;}
const char *vy_manifest(void){return "{\042version\042:\0420.4.0\042,\042worlds\042:[],\042compute\042:[],\042networks\042:[],\042kernels\042:[],\042optimizations\042:[{\042fn\042:\042meter\042,\042kind\042:\042proved-bounds\042},{\042fn\042:\042meter\042,\042kind\042:\042unroll\042},{\042fn\042:\042meter\042,\042kind\042:\042native-direct-entry\042},{\042fn\042:\042meter\042,\042kind\042:\042f64x2-rows\042}],\042memory\042:65536,\042arrays\042:[{\042name\042:\042watts\042,\042ty\042:\042double\042,\042kind\042:\042buffer\042,\042size\042:48,\042offset\042:0,\042bytes\042:384},{\042name\042:\042hours\042,\042ty\042:\042double\042,\042kind\042:\042buffer\042,\042size\042:12,\042offset\042:384,\042bytes\042:96},{\042name\042:\042totals\042,\042ty\042:\042double\042,\042kind\042:\042buffer\042,\042size\042:4,\042offset\042:480,\042bytes\042:32}],\042globals\042:[],\042footprint\042:{\042payload\042:512,\042alignment\042:0,\042pages\042:1,\042unused\042:65024,\042globals\042:0},\042functions\042:[{\042name\042:\042meter\042,\042result\042:\042int\042,\042params\042:[{\042name\042:\042column\042,\042type\042:\042int\042}]}],\042imports\042:[],\042packets\042:[],\042tests\042:[],\042library\042:{\042abi\042:1,\042prefix\042:\042vy\042,\042functions\042:[{\042name\042:\042meter\042,\042cName\042:\042vy_call_meter\042}]}}";}
