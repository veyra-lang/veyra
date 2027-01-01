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
F scalar1;
#define g1 (ctx->scalar1)
F scalar2;
#define g2 (ctx->scalar2)
I scalar3;
#define g3 (ctx->scalar3)
I scalar4;
#define g4 (ctx->scalar4)
_Alignas(16) uint8_t data0[20];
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
static I f0(VState *ctx,I v0,F v1,F v2,I v3,I v4);
static I f1(VState *ctx,I v0);
static F f2(VState *ctx);
static I f0(VState *ctx,I v0,F v1,F v2,I v3,I v4){
I v5;v5=!(v3);I v6;v6=!(v5);v3=v6;I v7;v7=bitsOf(v1);I v8;v8=2139095040;I v9;v9=v7&v8;I v10;v10=2139095040;I v11;v11=v9==v10;if(v11){
I v12;v12=0;return v12;
}

I v13;v13=bitsOf(v2);I v14;v14=2139095040;I v15;v15=v13&v14;I v16;v16=2139095040;I v17;v17=v15==v16;if(v17){
I v18;v18=0;return v18;
}

I v19;v19=0;I v20;v20=v4<v19;I v21;if(v20){
I v22;v22=1;v21=v22;}else{
I v23;v23=255;I v24;v24=v4>v23;v21=v24;}
if(v21){
I v25;v25=0;return v25;
}

I v26;v26=0;I v27;v27=86;a0[v26]=v27;
I v28;v28=1;I v29;v29=89;a0[v28]=v29;
I v30;v30=2;I v31;v31=1;a0[v30]=v31;
I v32;v32=3;I v33;v33=7;a0[v32]=v33;
I v34;v34=4;I v35;v35=20;a0[v34]=v35;
I v36;v36=5;I v37;v37=0;a0[v36]=v37;
I v38;v38=6;a0[v38]=v0;
I v39;v39=7;I v40;v40=8;I v41;v41=(I)((U)v0>>(v40&31));a0[v39]=v41;
I v42;v42=8;I v43;v43=16;I v44;v44=(I)((U)v0>>(v43&31));a0[v42]=v44;
I v45;v45=9;I v46;v46=24;I v47;v47=(I)((U)v0>>(v46&31));a0[v45]=v47;
I v48;v48=10;I v49;v49=bitsOf(v1);a0[v48]=v49;
I v50;v50=11;I v51;v51=bitsOf(v1);I v52;v52=8;I v53;v53=(I)((U)v51>>(v52&31));a0[v50]=v53;
I v54;v54=12;I v55;v55=bitsOf(v1);I v56;v56=16;I v57;v57=(I)((U)v55>>(v56&31));a0[v54]=v57;
I v58;v58=13;I v59;v59=bitsOf(v1);I v60;v60=24;I v61;v61=(I)((U)v59>>(v60&31));a0[v58]=v61;
I v62;v62=14;I v63;v63=bitsOf(v2);a0[v62]=v63;
I v64;v64=15;I v65;v65=bitsOf(v2);I v66;v66=8;I v67;v67=(I)((U)v65>>(v66&31));a0[v64]=v67;
I v68;v68=16;I v69;v69=bitsOf(v2);I v70;v70=16;I v71;v71=(I)((U)v69>>(v70&31));a0[v68]=v71;
I v72;v72=17;I v73;v73=bitsOf(v2);I v74;v74=24;I v75;v75=(I)((U)v73>>(v74&31));a0[v72]=v75;
I v76;v76=18;I v77;v77=toInt(v3);a0[v76]=v77;
I v78;v78=19;a0[v78]=v4;
I v79;v79=20;return v79;
stop(4);}
static I f1(VState *ctx,I v0){
I v1;v1=20;I v2;v2=v0!=v1;if(v2){
I v3;v3=0;return v3;
}

I v4;v4=0;I v5;v5=a0[v4];I v6;v6=86;I v7;v7=v5!=v6;if(v7){
I v8;v8=0;return v8;
}

I v9;v9=1;I v10;v10=a0[v9];I v11;v11=89;I v12;v12=v10!=v11;if(v12){
I v13;v13=0;return v13;
}

I v14;v14=2;I v15;v15=a0[v14];I v16;v16=1;I v17;v17=v15!=v16;if(v17){
I v18;v18=0;return v18;
}

I v19;v19=3;I v20;v20=a0[v19];I v21;v21=7;I v22;v22=v20!=v21;if(v22){
I v23;v23=0;return v23;
}

I v24;v24=4;I v25;v25=a0[v24];I v26;v26=20;I v27;v27=v25!=v26;if(v27){
I v28;v28=0;return v28;
}

I v29;v29=5;I v30;v30=a0[v29];I v31;v31=0;I v32;v32=v30!=v31;if(v32){
I v33;v33=0;return v33;
}

I v34;I v35;v35=6;I v36;v36=a0[v35];I v37;v37=7;I v38;v38=a0[v37];I v39;v39=8;I v40;v40=(I)((U)v38<<(v39&31));I v41;v41=v36|v40;I v42;v42=8;I v43;v43=a0[v42];I v44;v44=16;I v45;v45=(I)((U)v43<<(v44&31));I v46;v46=v41|v45;I v47;v47=9;I v48;v48=a0[v47];I v49;v49=24;I v50;v50=(I)((U)v48<<(v49&31));I v51;v51=v46|v50;v34=v51;
I v52;I v53;v53=10;I v54;v54=a0[v53];I v55;v55=11;I v56;v56=a0[v55];I v57;v57=8;I v58;v58=(I)((U)v56<<(v57&31));I v59;v59=v54|v58;I v60;v60=12;I v61;v61=a0[v60];I v62;v62=16;I v63;v63=(I)((U)v61<<(v62&31));I v64;v64=v59|v63;I v65;v65=13;I v66;v66=a0[v65];I v67;v67=24;I v68;v68=(I)((U)v66<<(v67&31));I v69;v69=v64|v68;v52=v69;
I v70;v70=2139095040;I v71;v71=v52&v70;I v72;v72=2139095040;I v73;v73=v71==v72;if(v73){
I v74;v74=0;return v74;
}

I v75;I v76;v76=14;I v77;v77=a0[v76];I v78;v78=15;I v79;v79=a0[v78];I v80;v80=8;I v81;v81=(I)((U)v79<<(v80&31));I v82;v82=v77|v81;I v83;v83=16;I v84;v84=a0[v83];I v85;v85=16;I v86;v86=(I)((U)v84<<(v85&31));I v87;v87=v82|v86;I v88;v88=17;I v89;v89=a0[v88];I v90;v90=24;I v91;v91=(I)((U)v89<<(v90&31));I v92;v92=v87|v91;v75=v92;
I v93;v93=2139095040;I v94;v94=v75&v93;I v95;v95=2139095040;I v96;v96=v94==v95;if(v96){
I v97;v97=0;return v97;
}

I v98;I v99;v99=18;I v100;v100=a0[v99];v98=v100;
I v101;v101=1;I v102;v102=v98>v101;if(v102){
I v103;v103=0;return v103;
}

I v104;I v105;v105=19;I v106;v106=a0[v105];v104=v106;
g0=v34;
F v107;v107=fromInt(v52);g1=v107;
F v108;v108=fromInt(v75);g2=v108;
I v109;v109=!!(v98);g3=v109;
g4=v104;
I v110;v110=1;return v110;
stop(4);}
static F f2(VState *ctx){
I v0;I v1;v1=82;F v2;v2=0x1.9000000000000p3f;F v3;v3=0x1.9000000000000p2f;I v4;v4=1;I v5;v5=3;I v6;v6=f0(ctx,v1,v2,v3,v4,v5);v0=v6;
I v7;v7=f1(ctx,v0);if(v7){
F v8;v8=g1;F v9;v9=g2;F v10;v10=v8+v9;return v10;
}

F v11;v11=-0x1.0000000000000p0f;return v11;
stop(4);}
static void releaseData(VState *ctx){
}
void vy_reset(VState *ctx){if(!ctx)return;releaseData(ctx);memset(ctx,0,sizeof(*ctx));
g0=0;
g1=0x0.0000000000000p-1022f;
g2=0x0.0000000000000p-1022f;
g3=0;
g4=0;
}
VState *vy_new(void){VState *ctx=calloc(1,sizeof *ctx);if(ctx)vy_reset(ctx);return ctx;}
void vy_free(VState *ctx){if(ctx){releaseData(ctx);free(ctx);}}
int vy_error_line(const VState *ctx){return ctx?ctx->line:0;}
int vy_error_column(const VState *ctx){return ctx?ctx->column:0;}
void *vy_buffer(VState *ctx,const char *name,size_t *bytes){
if(bytes)*bytes=0;if(!ctx||!name)return NULL;
if(!strcmp(name,"Move_bytes")){if(bytes)*bytes=sizeof(a0);return a0;}
return NULL;}
void *vy_global(VState *ctx,const char *name){if(!ctx||!name)return NULL;
if(!strcmp(name,"Move_seq"))return &g0;
if(!strcmp(name,"Move_x"))return &g1;
if(!strcmp(name,"Move_y"))return &g2;
if(!strcmp(name,"Move_pressed"))return &g3;
if(!strcmp(name,"Move_tool"))return &g4;
return NULL;}
int vy_call_Move_pack(vy_state *ctx, int32_t v0, float v1, float v2, int32_t v3, int32_t v4, int32_t *out){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(!out)return 4;
if(vy_setjmp(ctx->jump))return ctx->error;
*out=f0(ctx,v0,v1,v2,v3,v4);return 0;}
int vy_call_Move_unpack(vy_state *ctx, int32_t v0, int32_t *out){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(!out)return 4;
if(vy_setjmp(ctx->jump))return ctx->error;
*out=f1(ctx,v0);return 0;}
int vy_call_main(vy_state *ctx, float *out){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(!out)return 4;
if(vy_setjmp(ctx->jump))return ctx->error;
*out=f2(ctx);return 0;}
const char *vy_manifest(void){return "{\042version\042:\0420.4.0\042,\042worlds\042:[],\042compute\042:[],\042networks\042:[],\042kernels\042:[],\042optimizations\042:[],\042memory\042:65536,\042arrays\042:[{\042name\042:\042Move_bytes\042,\042ty\042:\042int\042,\042kind\042:\042buffer\042,\042storage\042:\042byte\042,\042size\042:20,\042offset\042:0,\042bytes\042:20}],\042globals\042:[{\042name\042:\042Move_seq\042,\042ty\042:\042int\042},{\042name\042:\042Move_x\042,\042ty\042:\042real\042},{\042name\042:\042Move_y\042,\042ty\042:\042real\042},{\042name\042:\042Move_pressed\042,\042ty\042:\042bool\042},{\042name\042:\042Move_tool\042,\042ty\042:\042int\042}],\042footprint\042:{\042payload\042:20,\042alignment\042:0,\042pages\042:1,\042unused\042:65516,\042globals\042:20},\042functions\042:[{\042name\042:\042Move_pack\042,\042result\042:\042int\042,\042params\042:[{\042name\042:\042arg0\042,\042type\042:\042int\042},{\042name\042:\042arg1\042,\042type\042:\042real\042},{\042name\042:\042arg2\042,\042type\042:\042real\042},{\042name\042:\042arg3\042,\042type\042:\042bool\042},{\042name\042:\042arg4\042,\042type\042:\042int\042}]},{\042name\042:\042Move_unpack\042,\042result\042:\042bool\042,\042params\042:[{\042name\042:\042n\042,\042type\042:\042int\042}]},{\042name\042:\042main\042,\042result\042:\042real\042,\042params\042:[]}],\042imports\042:[],\042packets\042:[{\042name\042:\042Move\042,\042id\042:7,\042nbytes\042:20,\042fields\042:[{\042name\042:\042seq\042,\042ty\042:\042int\042,\042offset\042:6,\042size\042:4},{\042name\042:\042x\042,\042ty\042:\042real\042,\042offset\042:10,\042size\042:4},{\042name\042:\042y\042,\042ty\042:\042real\042,\042offset\042:14,\042size\042:4},{\042name\042:\042pressed\042,\042ty\042:\042bool\042,\042offset\042:18,\042size\042:1},{\042name\042:\042tool\042,\042ty\042:\042byte\042,\042offset\042:19,\042size\042:1}]}],\042tests\042:[],\042library\042:{\042abi\042:1,\042prefix\042:\042vy\042,\042functions\042:[{\042name\042:\042Move_pack\042,\042cName\042:\042vy_call_Move_pack\042},{\042name\042:\042Move_unpack\042,\042cName\042:\042vy_call_Move_unpack\042},{\042name\042:\042main\042,\042cName\042:\042vy_call_main\042}]}}";}
