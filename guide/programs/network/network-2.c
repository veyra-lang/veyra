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
I scalar1;
#define g1 (ctx->scalar1)
I scalar2;
#define g2 (ctx->scalar2)
I scalar3;
#define g3 (ctx->scalar3)
I scalar4;
#define g4 (ctx->scalar4)
_Alignas(16) uint8_t data0[14];
#define a0 (ctx->data0)
_Alignas(16) uint8_t data1[14];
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
static I f0(VState *ctx,I v0,I v1);
static I f1(VState *ctx,I v0);
static I f2(VState *ctx,I v0,I v1);
static I f3(VState *ctx,I v0);
static void f4(VState *ctx,I v0);
static void f5(VState *ctx,I v0);
static I f0(VState *ctx,I v0,I v1){
I v2;v2=0;I v3;v3=86;a0[v2]=v3;
I v4;v4=1;I v5;v5=89;a0[v4]=v5;
I v6;v6=2;I v7;v7=1;a0[v6]=v7;
I v8;v8=3;I v9;v9=1;a0[v8]=v9;
I v10;v10=4;I v11;v11=14;a0[v10]=v11;
I v12;v12=5;I v13;v13=0;a0[v12]=v13;
I v14;v14=6;a0[v14]=v0;
I v15;v15=7;I v16;v16=8;I v17;v17=(I)((U)v0>>(v16&31));a0[v15]=v17;
I v18;v18=8;I v19;v19=16;I v20;v20=(I)((U)v0>>(v19&31));a0[v18]=v20;
I v21;v21=9;I v22;v22=24;I v23;v23=(I)((U)v0>>(v22&31));a0[v21]=v23;
I v24;v24=10;a0[v24]=v1;
I v25;v25=11;I v26;v26=8;I v27;v27=(I)((U)v1>>(v26&31));a0[v25]=v27;
I v28;v28=12;I v29;v29=16;I v30;v30=(I)((U)v1>>(v29&31));a0[v28]=v30;
I v31;v31=13;I v32;v32=24;I v33;v33=(I)((U)v1>>(v32&31));a0[v31]=v33;
I v34;v34=14;return v34;
stop(4);}
static I f1(VState *ctx,I v0){
I v1;v1=14;I v2;v2=v0!=v1;if(v2){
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

I v19;v19=3;I v20;v20=a0[v19];I v21;v21=1;I v22;v22=v20!=v21;if(v22){
I v23;v23=0;return v23;
}

I v24;v24=4;I v25;v25=a0[v24];I v26;v26=14;I v27;v27=v25!=v26;if(v27){
I v28;v28=0;return v28;
}

I v29;v29=5;I v30;v30=a0[v29];I v31;v31=0;I v32;v32=v30!=v31;if(v32){
I v33;v33=0;return v33;
}

I v34;I v35;v35=6;I v36;v36=a0[v35];I v37;v37=7;I v38;v38=a0[v37];I v39;v39=8;I v40;v40=(I)((U)v38<<(v39&31));I v41;v41=v36|v40;I v42;v42=8;I v43;v43=a0[v42];I v44;v44=16;I v45;v45=(I)((U)v43<<(v44&31));I v46;v46=v41|v45;I v47;v47=9;I v48;v48=a0[v47];I v49;v49=24;I v50;v50=(I)((U)v48<<(v49&31));I v51;v51=v46|v50;v34=v51;
I v52;I v53;v53=10;I v54;v54=a0[v53];I v55;v55=11;I v56;v56=a0[v55];I v57;v57=8;I v58;v58=(I)((U)v56<<(v57&31));I v59;v59=v54|v58;I v60;v60=12;I v61;v61=a0[v60];I v62;v62=16;I v63;v63=(I)((U)v61<<(v62&31));I v64;v64=v59|v63;I v65;v65=13;I v66;v66=a0[v65];I v67;v67=24;I v68;v68=(I)((U)v66<<(v67&31));I v69;v69=v64|v68;v52=v69;
g0=v34;
g1=v52;
I v70;v70=1;return v70;
stop(4);}
static I f2(VState *ctx,I v0,I v1){
I v2;v2=0;I v3;v3=86;a1[v2]=v3;
I v4;v4=1;I v5;v5=89;a1[v4]=v5;
I v6;v6=2;I v7;v7=1;a1[v6]=v7;
I v8;v8=3;I v9;v9=2;a1[v8]=v9;
I v10;v10=4;I v11;v11=14;a1[v10]=v11;
I v12;v12=5;I v13;v13=0;a1[v12]=v13;
I v14;v14=6;a1[v14]=v0;
I v15;v15=7;I v16;v16=8;I v17;v17=(I)((U)v0>>(v16&31));a1[v15]=v17;
I v18;v18=8;I v19;v19=16;I v20;v20=(I)((U)v0>>(v19&31));a1[v18]=v20;
I v21;v21=9;I v22;v22=24;I v23;v23=(I)((U)v0>>(v22&31));a1[v21]=v23;
I v24;v24=10;a1[v24]=v1;
I v25;v25=11;I v26;v26=8;I v27;v27=(I)((U)v1>>(v26&31));a1[v25]=v27;
I v28;v28=12;I v29;v29=16;I v30;v30=(I)((U)v1>>(v29&31));a1[v28]=v30;
I v31;v31=13;I v32;v32=24;I v33;v33=(I)((U)v1>>(v32&31));a1[v31]=v33;
I v34;v34=14;return v34;
stop(4);}
static I f3(VState *ctx,I v0){
I v1;v1=14;I v2;v2=v0!=v1;if(v2){
I v3;v3=0;return v3;
}

I v4;v4=0;I v5;v5=a1[v4];I v6;v6=86;I v7;v7=v5!=v6;if(v7){
I v8;v8=0;return v8;
}

I v9;v9=1;I v10;v10=a1[v9];I v11;v11=89;I v12;v12=v10!=v11;if(v12){
I v13;v13=0;return v13;
}

I v14;v14=2;I v15;v15=a1[v14];I v16;v16=1;I v17;v17=v15!=v16;if(v17){
I v18;v18=0;return v18;
}

I v19;v19=3;I v20;v20=a1[v19];I v21;v21=2;I v22;v22=v20!=v21;if(v22){
I v23;v23=0;return v23;
}

I v24;v24=4;I v25;v25=a1[v24];I v26;v26=14;I v27;v27=v25!=v26;if(v27){
I v28;v28=0;return v28;
}

I v29;v29=5;I v30;v30=a1[v29];I v31;v31=0;I v32;v32=v30!=v31;if(v32){
I v33;v33=0;return v33;
}

I v34;I v35;v35=6;I v36;v36=a1[v35];I v37;v37=7;I v38;v38=a1[v37];I v39;v39=8;I v40;v40=(I)((U)v38<<(v39&31));I v41;v41=v36|v40;I v42;v42=8;I v43;v43=a1[v42];I v44;v44=16;I v45;v45=(I)((U)v43<<(v44&31));I v46;v46=v41|v45;I v47;v47=9;I v48;v48=a1[v47];I v49;v49=24;I v50;v50=(I)((U)v48<<(v49&31));I v51;v51=v46|v50;v34=v51;
I v52;I v53;v53=10;I v54;v54=a1[v53];I v55;v55=11;I v56;v56=a1[v55];I v57;v57=8;I v58;v58=(I)((U)v56<<(v57&31));I v59;v59=v54|v58;I v60;v60=12;I v61;v61=a1[v60];I v62;v62=16;I v63;v63=(I)((U)v61<<(v62&31));I v64;v64=v59|v63;I v65;v65=13;I v66;v66=a1[v65];I v67;v67=24;I v68;v68=(I)((U)v66<<(v67&31));I v69;v69=v64|v68;v52=v69;
g2=v34;
g3=v52;
I v70;v70=1;return v70;
stop(4);}
static void f4(VState *ctx,I v0){
I v1;v1=-10;I v2;v2=v0>=v1;I v3;if(v2){
I v4;v4=10;I v5;v5=v0<=v4;v3=v5;}else{
I v6;v6=0;v3=v6;}
I v7;v7=!(v3);if(v7){
stop(5);}

I v8;v8=g4;I v9;v9=(I)((U)v8+v0);g4=v9;
}
static void f5(VState *ctx,I v0){
g4=v0;
}
static void releaseData(VState *ctx){
}
void vy_reset(VState *ctx){if(!ctx)return;releaseData(ctx);memset(ctx,0,sizeof(*ctx));
g0=0;
g1=0;
g2=0;
g3=0;
g4=0;
}
VState *vy_new(void){VState *ctx=calloc(1,sizeof *ctx);if(ctx)vy_reset(ctx);return ctx;}
void vy_free(VState *ctx){if(ctx){releaseData(ctx);free(ctx);}}
int vy_error_line(const VState *ctx){return ctx?ctx->line:0;}
int vy_error_column(const VState *ctx){return ctx?ctx->column:0;}
void *vy_buffer(VState *ctx,const char *name,size_t *bytes){
if(bytes)*bytes=0;if(!ctx||!name)return NULL;
if(!strcmp(name,"Input_bytes")){if(bytes)*bytes=sizeof(a0);return a0;}
if(!strcmp(name,"State_bytes")){if(bytes)*bytes=sizeof(a1);return a1;}
return NULL;}
void *vy_global(VState *ctx,const char *name){if(!ctx||!name)return NULL;
if(!strcmp(name,"Input_seq"))return &g0;
if(!strcmp(name,"Input_delta"))return &g1;
if(!strcmp(name,"State_seq"))return &g2;
if(!strcmp(name,"State_value"))return &g3;
if(!strcmp(name,"position"))return &g4;
return NULL;}
int vy_call_Input_pack(vy_state *ctx, int32_t v0, int32_t v1, int32_t *out){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(!out)return 4;
if(vy_setjmp(ctx->jump))return ctx->error;
*out=f0(ctx,v0,v1);return 0;}
int vy_call_Input_unpack(vy_state *ctx, int32_t v0, int32_t *out){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(!out)return 4;
if(vy_setjmp(ctx->jump))return ctx->error;
*out=f1(ctx,v0);return 0;}
int vy_call_State_pack(vy_state *ctx, int32_t v0, int32_t v1, int32_t *out){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(!out)return 4;
if(vy_setjmp(ctx->jump))return ctx->error;
*out=f2(ctx,v0,v1);return 0;}
int vy_call_State_unpack(vy_state *ctx, int32_t v0, int32_t *out){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(!out)return 4;
if(vy_setjmp(ctx->jump))return ctx->error;
*out=f3(ctx,v0);return 0;}
int vy_call_step(vy_state *ctx, int32_t v0){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(vy_setjmp(ctx->jump))return ctx->error;
f4(ctx,v0);return 0;}
int vy_call_anchor(vy_state *ctx, int32_t v0){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
f5(ctx,v0);return 0;}
const char *vy_manifest(void){return "{\042version\042:\0420.4.0\042,\042worlds\042:[],\042compute\042:[],\042networks\042:[],\042kernels\042:[],\042optimizations\042:[{\042fn\042:\042anchor\042,\042kind\042:\042native-scalar-entry\042}],\042memory\042:65536,\042arrays\042:[{\042name\042:\042Input_bytes\042,\042ty\042:\042int\042,\042kind\042:\042buffer\042,\042storage\042:\042byte\042,\042size\042:14,\042offset\042:0,\042bytes\042:14},{\042name\042:\042State_bytes\042,\042ty\042:\042int\042,\042kind\042:\042buffer\042,\042storage\042:\042byte\042,\042size\042:14,\042offset\042:16,\042bytes\042:14}],\042globals\042:[{\042name\042:\042Input_seq\042,\042ty\042:\042int\042},{\042name\042:\042Input_delta\042,\042ty\042:\042int\042},{\042name\042:\042State_seq\042,\042ty\042:\042int\042},{\042name\042:\042State_value\042,\042ty\042:\042int\042},{\042name\042:\042position\042,\042ty\042:\042int\042}],\042footprint\042:{\042payload\042:28,\042alignment\042:2,\042pages\042:1,\042unused\042:65506,\042globals\042:20},\042functions\042:[{\042name\042:\042Input_pack\042,\042result\042:\042int\042,\042params\042:[{\042name\042:\042arg0\042,\042type\042:\042int\042},{\042name\042:\042arg1\042,\042type\042:\042int\042}]},{\042name\042:\042Input_unpack\042,\042result\042:\042bool\042,\042params\042:[{\042name\042:\042n\042,\042type\042:\042int\042}]},{\042name\042:\042State_pack\042,\042result\042:\042int\042,\042params\042:[{\042name\042:\042arg0\042,\042type\042:\042int\042},{\042name\042:\042arg1\042,\042type\042:\042int\042}]},{\042name\042:\042State_unpack\042,\042result\042:\042bool\042,\042params\042:[{\042name\042:\042n\042,\042type\042:\042int\042}]},{\042name\042:\042step\042,\042result\042:\042void\042,\042params\042:[{\042name\042:\042delta\042,\042type\042:\042int\042}]},{\042name\042:\042anchor\042,\042result\042:\042void\042,\042params\042:[{\042name\042:\042value\042,\042type\042:\042int\042}]}],\042imports\042:[],\042packets\042:[{\042name\042:\042Input\042,\042id\042:1,\042nbytes\042:14,\042fields\042:[{\042name\042:\042seq\042,\042ty\042:\042int\042,\042offset\042:6,\042size\042:4},{\042name\042:\042delta\042,\042ty\042:\042int\042,\042offset\042:10,\042size\042:4}]},{\042name\042:\042State\042,\042id\042:2,\042nbytes\042:14,\042fields\042:[{\042name\042:\042seq\042,\042ty\042:\042int\042,\042offset\042:6,\042size\042:4},{\042name\042:\042value\042,\042ty\042:\042int\042,\042offset\042:10,\042size\042:4}]}],\042tests\042:[],\042library\042:{\042abi\042:1,\042prefix\042:\042vy\042,\042functions\042:[{\042name\042:\042Input_pack\042,\042cName\042:\042vy_call_Input_pack\042},{\042name\042:\042Input_unpack\042,\042cName\042:\042vy_call_Input_unpack\042},{\042name\042:\042State_pack\042,\042cName\042:\042vy_call_State_pack\042},{\042name\042:\042State_unpack\042,\042cName\042:\042vy_call_State_unpack\042},{\042name\042:\042step\042,\042cName\042:\042vy_call_step\042},{\042name\042:\042anchor\042,\042cName\042:\042vy_call_anchor\042}]}}";}
