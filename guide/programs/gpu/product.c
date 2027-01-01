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
_Alignas(16) F data0[32];
#define a0 (ctx->data0)
_Alignas(16) F data1[16];
#define a1 (ctx->data1)
_Alignas(16) F data2[8];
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
static void f0(VState *ctx);
static void f1(VState *ctx);
static void f2(VState *ctx,I v0,I v1);
static void f0(VState *ctx){
f1(ctx);
}
static void f1(VState *ctx){
I v0;I v1;I v2;v2=0;v0=v2;I v3;v3=4;v1=v3;for(;;){
I v4;v4=v0>=v1;if(v4)break;
{I v5;I v6;I v7;v7=0;v5=v7;I v8;v8=2;v6=v8;for(;;){
I v9;v9=v5>=v6;if(v9)break;
{F v10;F v11;v11=0x0.0000000000000p-1022f;v10=v11;
I v12;I v13;I v14;v14=0;v12=v14;I v15;v15=8;v13=v15;for(;;){
I v16;v16=v12>=v13;if(v16)break;
{I v17;v17=8;I v18;v18=(I)((U)v0*v17);I v19;v19=(I)((U)v18+v12);F v20;v20=a0[v19];I v21;v21=2;I v22;v22=(I)((U)v12*v21);I v23;v23=(I)((U)v22+v5);F v24;v24=a1[v23];F v25;v25=v20*v24;F v26;v26=v10+v25;v10=v26;
}next3:;
I v27;v27=1;I v28;v28=(I)((U)v12+v27);v12=v28;}

I v29;v29=2;I v30;v30=(I)((U)v0*v29);I v31;v31=(I)((U)v30+v5);a2[v31]=v10;
}next2:;
I v32;v32=1;I v33;v33=(I)((U)v5+v32);v5=v33;}

}next1:;
I v34;v34=1;I v35;v35=(I)((U)v0+v34);v0=v35;}

}
static void f2(VState *ctx,I v0,I v1){
I v2;I v3;I v4;v4=0;v2=v4;I v5;v5=4;v3=v5;I v6;v6=0;I v7;v7=v0<v6;I v8;v8=v0>v1;I v9;v9=v7|v8;I v10;v10=v1>v3;I v11;v11=v9|v10;if(v11){
stop(1);}
v2=v0;v3=v1;for(;;){
I v12;v12=v2>=v3;if(v12)break;
{I v13;I v14;I v15;v15=0;v13=v15;I v16;v16=2;v14=v16;for(;;){
I v17;v17=v13>=v14;if(v17)break;
{F v18;F v19;v19=0x0.0000000000000p-1022f;v18=v19;
I v20;I v21;I v22;v22=0;v20=v22;I v23;v23=8;v21=v23;for(;;){
I v24;v24=v20>=v21;if(v24)break;
{I v25;v25=8;I v26;v26=(I)((U)v2*v25);I v27;v27=(I)((U)v26+v20);F v28;v28=a0[v27];I v29;v29=2;I v30;v30=(I)((U)v20*v29);I v31;v31=(I)((U)v30+v13);F v32;v32=a1[v31];F v33;v33=v28*v32;F v34;v34=v18+v33;v18=v34;
}next6:;
I v35;v35=1;I v36;v36=(I)((U)v20+v35);v20=v36;}

I v37;v37=2;I v38;v38=(I)((U)v2*v37);I v39;v39=(I)((U)v38+v13);a2[v39]=v18;
}next5:;
I v40;v40=1;I v41;v41=(I)((U)v13+v40);v13=v41;}

}next4:;
I v42;v42=1;I v43;v43=(I)((U)v2+v42);v2=v43;}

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
if(!strcmp(name,"a")){if(bytes)*bytes=sizeof(a0);return a0;}
if(!strcmp(name,"b")){if(bytes)*bytes=sizeof(a1);return a1;}
if(!strcmp(name,"c")){if(bytes)*bytes=sizeof(a2);return a2;}
return NULL;}
void *vy_global(VState *ctx,const char *name){if(!ctx||!name)return NULL;
return NULL;}
int vy_call_product(vy_state *ctx){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(vy_setjmp(ctx->jump))return ctx->error;
f0(ctx);return 0;}
int vy_call_u__24_72_61_6e_67_65_30(vy_state *ctx, int32_t v0, int32_t v1){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(vy_setjmp(ctx->jump))return ctx->error;
f2(ctx,v0,v1);return 0;}
const char *vy_manifest(void){return "{\042version\042:\0420.4.0\042,\042worlds\042:[],\042compute\042:[{\042name\042:\042product\042,\042kind\042:\042matmul\042,\042groups\042:[1,1,1],\042reads\042:[\042a\042,\042b\042],\042writes\042:[\042c\042],\042params\042:[],\042range\042:{\042name\042:\042$range0\042,\042cName\042:\042vy_call_u__24_72_61_6e_67_65_30\042,\042axis\042:\042row\042,\042rows\042:4,\042slices\042:[{\042name\042:\042a\042,\042width\042:8,\042read\042:true,\042write\042:false},{\042name\042:\042b\042,\042width\042:0,\042read\042:true,\042write\042:false},{\042name\042:\042c\042,\042width\042:2,\042read\042:false,\042write\042:true}]},\042wgsl\042:\042@group(0) @binding(0) var<storage, read_write> data: array<f32>;\134nvar<workgroup> tileA: array<f32, 64>;\134nvar<workgroup> tileB: array<f32, 64>;\134n@compute @workgroup_size(8,8)\134nfn main(@builtin(global_invocation_id) gid: vec3<u32>, @builtin(local_invocation_id) lid: vec3<u32>) {\134n  let row=gid.y;\134n  let col=gid.x;\134n  let i=lid.y*8u + lid.x;\134n  var acc=0.0f;\134n  for(var k=0u; k<8u; k+=8u) {\134n    tileA[i]=0.0f;\134n    tileB[i]=0.0f;\134n    if(row<4u && k+lid.x<8u) {\134n      tileA[i]=data[0u + row * 8u + k + lid.x];\134n    }\134n    if(col<2u && k+lid.y<8u) {\134n      tileB[i]=data[32u + (k + lid.y) * 2u + col];\134n    }\134n    workgroupBarrier();\134n    for(var t=0u; t<8u; t+=1u) {\134n      acc += tileA[lid.y*8u+t] * tileB[t*8u+lid.x];\134n    }\134n    workgroupBarrier();\134n  }\134n  if(row<4u && col<2u) {\134n    data[48u + row * 2u + col] = acc;\134n  }\134n}\042}],\042networks\042:[],\042kernels\042:[\042matmul(a,b,c)\042],\042optimizations\042:[{\042fn\042:\042__vop0\042,\042kind\042:\042proved-bounds\042},{\042fn\042:\042$range0\042,\042kind\042:\042proved-bounds\042}],\042memory\042:65536,\042arrays\042:[{\042name\042:\042a\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042shape\042:[4,8],\042size\042:32,\042offset\042:0,\042bytes\042:128},{\042name\042:\042b\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042shape\042:[8,2],\042size\042:16,\042offset\042:128,\042bytes\042:64},{\042name\042:\042c\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042shape\042:[4,2],\042size\042:8,\042offset\042:192,\042bytes\042:32}],\042globals\042:[],\042footprint\042:{\042payload\042:224,\042alignment\042:0,\042pages\042:1,\042unused\042:65312,\042globals\042:0},\042functions\042:[{\042name\042:\042product\042,\042result\042:\042void\042,\042params\042:[]}],\042imports\042:[],\042packets\042:[],\042tests\042:[],\042library\042:{\042abi\042:1,\042prefix\042:\042vy\042,\042functions\042:[{\042name\042:\042product\042,\042cName\042:\042vy_call_product\042}]}}";}
