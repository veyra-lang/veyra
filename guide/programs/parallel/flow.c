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
_Alignas(16) F data0[65539];
#define a0 (ctx->data0)
_Alignas(16) F data1[65539];
#define a1 (ctx->data1)
_Alignas(16) F data2[65539];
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
static void f0(VState *ctx,F v0,F v1);
static void f1(VState *ctx,F v0);
static void f2(VState *ctx,F v0,F v1);
static F f3(VState *ctx);
static void f4(VState *ctx,I v0,I v1,F v2,F v3);
static void f5(VState *ctx,I v0,I v1,F v2);
static void f0(VState *ctx,F v0,F v1){
I v2;I v3;I v4;v4=0;v2=v4;I v5;v5=65539;v3=v5;
#if defined(__clang__) || defined(__GNUC__)
{typedef F V __attribute__((vector_size(16)));enum{L=4};
V p2=(V){0};for(I l=0;l<L;l++)p2[l]=v1;
V p5=(V){0};for(I l=0;l<L;l++)p5[l]=v0;
for(;v2<65536;v2+=L){
V p1;memcpy(&p1,a1+(I)((U)0+((U)v2)),16);
V p3=p1*p2;
V p4;memcpy(&p4,a0+(I)((U)0+((U)v2)),16);
V p6=p3*p5;
V p7=p4+p6;
memcpy(a1+(I)((U)0+((U)v2)),&p3,16);
memcpy(a0+(I)((U)0+((U)v2)),&p7,16);
}}
#endif
for(;;){
I v6;v6=v2>=v3;if(v6)break;
{F v7;v7=a1[v2];F v8;v8=v7*v1;a1[v2]=v8;
F v9;v9=a0[v2];F v10;v10=a1[v2];F v11;v11=v10*v0;F v12;v12=v9+v11;a0[v2]=v12;
}next1:;
I v13;v13=1;I v14;v14=(I)((U)v2+v13);v2=v14;}

}
static void f1(VState *ctx,F v0){
I v1;I v2;I v3;v3=0;v1=v3;I v4;v4=65539;v2=v4;
#if defined(__clang__) || defined(__GNUC__)
{typedef F V __attribute__((vector_size(16)));enum{L=4};
V p2=(V){0};for(I l=0;l<L;l++)p2[l]=v0;
V p4=(V){0};for(I l=0;l<L;l++)p4[l]=0x0.0000000000000p-1022f;
V p6=(V){0};for(I l=0;l<L;l++)p6[l]=0x1.0000000000000p0f;
for(;v1<65536;v1+=L){
V p1;memcpy(&p1,a0+(I)((U)0+((U)v1)),16);
V p3=p1*p2;
V p5=(V){0};
#if defined(__aarch64__) && defined(__ARM_NEON)
__asm__("fmax %0.4s,%1.4s,%2.4s":"=w"(p5):"w"(p3),"w"(p4));
#else
for(I l=0;l<L;l++)p5[l]=rHigh(p3[l],p4[l]);
#endif
V p7=(V){0};
#if defined(__aarch64__) && defined(__ARM_NEON)
__asm__("fmin %0.4s,%1.4s,%2.4s":"=w"(p7):"w"(p5),"w"(p6));
#else
for(I l=0;l<L;l++)p7[l]=rLow(p5[l],p6[l]);
#endif
memcpy(a2+(I)((U)0+((U)v1)),&p7,16);
}}
#endif
for(;;){
I v5;v5=v1>=v2;if(v5)break;
{F v6;v6=a0[v1];F v7;v7=v6*v0;F v8;v8=0x0.0000000000000p-1022f;F v9;v9=rHigh(v7,v8);F v10;v10=0x1.0000000000000p0f;F v11;v11=rLow(v9,v10);a2[v1]=v11;
}next2:;
I v12;v12=1;I v13;v13=(I)((U)v1+v12);v1=v13;}

}
static void f2(VState *ctx,F v0,F v1){
f0(ctx,v0,0x1.f5c2900000000p-1f);
f1(ctx,v1);
}
static F f3(VState *ctx){
I v0;v0=65538;F v1;v1=0x1.0000000000000p2f;a1[v0]=v1;
f2(ctx,0x1.0624de0000000p-6f,0x1.0000000000000p1f);
I v2;v2=65538;F v3;v3=a2[v2];return v3;
stop(4);}
static void f4(VState *ctx,I v0,I v1,F v2,F v3){
I v4;I v5;I v6;v6=0;v4=v6;I v7;v7=65539;v5=v7;I v8;v8=0;I v9;v9=v0<v8;I v10;v10=v0>v1;I v11;v11=v9|v10;I v12;v12=v1>v5;I v13;v13=v11|v12;if(v13){
stop(1);}
v4=v0;v5=v1;
#if defined(__clang__) || defined(__GNUC__)
{typedef F V __attribute__((vector_size(16)));enum{L=4};
V p2=(V){0};for(I l=0;l<L;l++)p2[l]=v3;
V p5=(V){0};for(I l=0;l<L;l++)p5[l]=v2;
for(;v4<v5-(L-1);v4+=L){
V p1;memcpy(&p1,a1+(I)((U)0+((U)v4)),16);
V p3=p1*p2;
V p4;memcpy(&p4,a0+(I)((U)0+((U)v4)),16);
V p6=p3*p5;
V p7=p4+p6;
memcpy(a1+(I)((U)0+((U)v4)),&p3,16);
memcpy(a0+(I)((U)0+((U)v4)),&p7,16);
}}
#endif
for(;;){
I v14;v14=v4>=v5;if(v14)break;
{F v15;v15=a1[v4];F v16;v16=v15*v3;a1[v4]=v16;
F v17;v17=a0[v4];F v18;v18=a1[v4];F v19;v19=v18*v2;F v20;v20=v17+v19;a0[v4]=v20;
}next3:;
I v21;v21=1;I v22;v22=(I)((U)v4+v21);v4=v22;}

}
static void f5(VState *ctx,I v0,I v1,F v2){
I v3;I v4;I v5;v5=0;v3=v5;I v6;v6=65539;v4=v6;I v7;v7=0;I v8;v8=v0<v7;I v9;v9=v0>v1;I v10;v10=v8|v9;I v11;v11=v1>v4;I v12;v12=v10|v11;if(v12){
stop(1);}
v3=v0;v4=v1;
#if defined(__clang__) || defined(__GNUC__)
{typedef F V __attribute__((vector_size(16)));enum{L=4};
V p2=(V){0};for(I l=0;l<L;l++)p2[l]=v2;
V p4=(V){0};for(I l=0;l<L;l++)p4[l]=0x0.0000000000000p-1022f;
V p6=(V){0};for(I l=0;l<L;l++)p6[l]=0x1.0000000000000p0f;
for(;v3<v4-(L-1);v3+=L){
V p1;memcpy(&p1,a0+(I)((U)0+((U)v3)),16);
V p3=p1*p2;
V p5=(V){0};
#if defined(__aarch64__) && defined(__ARM_NEON)
__asm__("fmax %0.4s,%1.4s,%2.4s":"=w"(p5):"w"(p3),"w"(p4));
#else
for(I l=0;l<L;l++)p5[l]=rHigh(p3[l],p4[l]);
#endif
V p7=(V){0};
#if defined(__aarch64__) && defined(__ARM_NEON)
__asm__("fmin %0.4s,%1.4s,%2.4s":"=w"(p7):"w"(p5),"w"(p6));
#else
for(I l=0;l<L;l++)p7[l]=rLow(p5[l],p6[l]);
#endif
memcpy(a2+(I)((U)0+((U)v3)),&p7,16);
}}
#endif
for(;;){
I v13;v13=v3>=v4;if(v13)break;
{F v14;v14=a0[v3];F v15;v15=v14*v2;F v16;v16=0x0.0000000000000p-1022f;F v17;v17=rHigh(v15,v16);F v18;v18=0x1.0000000000000p0f;F v19;v19=rLow(v17,v18);a2[v3]=v19;
}next4:;
I v20;v20=1;I v21;v21=(I)((U)v3+v20);v3=v21;}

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
if(!strcmp(name,"lamp.position")){if(bytes)*bytes=sizeof(a0);return a0;}
if(!strcmp(name,"lamp.speed")){if(bytes)*bytes=sizeof(a1);return a1;}
if(!strcmp(name,"lamp.brightness")){if(bytes)*bytes=sizeof(a2);return a2;}
return NULL;}
void *vy_global(VState *ctx,const char *name){if(!ctx||!name)return NULL;
return NULL;}
int vy_call_slide(vy_state *ctx, float v0, float v1){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
f0(ctx,v0,v1);return 0;}
int vy_call_light(vy_state *ctx, float v0){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(vy_setjmp(ctx->jump))return ctx->error;
f1(ctx,v0);return 0;}
int vy_call_frame(vy_state *ctx, float v0, float v1){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(vy_setjmp(ctx->jump))return ctx->error;
f2(ctx,v0,v1);return 0;}
int vy_call_main(vy_state *ctx, float *out){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(!out)return 4;
if(vy_setjmp(ctx->jump))return ctx->error;
*out=f3(ctx);return 0;}
int vy_call_u__24_72_61_6e_67_65_30(vy_state *ctx, int32_t v0, int32_t v1, float v2, float v3){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(vy_setjmp(ctx->jump))return ctx->error;
f4(ctx,v0,v1,v2,v3);return 0;}
int vy_call_u__24_72_61_6e_67_65_31(vy_state *ctx, int32_t v0, int32_t v1, float v2){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(vy_setjmp(ctx->jump))return ctx->error;
f5(ctx,v0,v1,v2);return 0;}
const char *vy_manifest(void){return "{\042version\042:\0420.4.0\042,\042worlds\042:[],\042compute\042:[{\042name\042:\042slide\042,\042kind\042:\042each\042,\042groups\042:[513,1,1],\042reads\042:[\042lamp.speed\042,\042lamp.position\042],\042writes\042:[\042lamp.speed\042,\042lamp.position\042],\042params\042:[{\042arg\042:\042drag\042},{\042arg\042:\042dt\042}],\042range\042:{\042name\042:\042$range0\042,\042cName\042:\042vy_call_u__24_72_61_6e_67_65_30\042,\042axis\042:\042row\042,\042rows\042:65539,\042slices\042:[{\042name\042:\042lamp.speed\042,\042width\042:1,\042read\042:true,\042write\042:true},{\042name\042:\042lamp.position\042,\042width\042:1,\042read\042:true,\042write\042:true}]},\042wgsl\042:\042@group(0) @binding(0) var<storage, read_write> data: array<f32>;\134n@group(0) @binding(1) var<uniform> params: array<vec4<f32>, 1>;\134n@compute @workgroup_size(128)\134nfn main(@builtin(global_invocation_id) gid: vec3<u32>) {\134n  let index = gid.x + gid.y * 65664u;\134n  if (index >= 65539u) { return; }\134n  data[65540u + index] = data[65540u + index] * params[0u][0u];\134n  let t0 = data[65540u + index] * params[0u][1u];\134n  data[0u + index] = data[0u + index] + t0;\134n  }\042},{\042name\042:\042light\042,\042kind\042:\042each\042,\042groups\042:[513,1,1],\042reads\042:[\042lamp.position\042],\042writes\042:[\042lamp.brightness\042],\042params\042:[{\042arg\042:\042gain\042}],\042range\042:{\042name\042:\042$range1\042,\042cName\042:\042vy_call_u__24_72_61_6e_67_65_31\042,\042axis\042:\042row\042,\042rows\042:65539,\042slices\042:[{\042name\042:\042lamp.position\042,\042width\042:1,\042read\042:true,\042write\042:false},{\042name\042:\042lamp.brightness\042,\042width\042:1,\042read\042:false,\042write\042:true}]},\042wgsl\042:\042@group(0) @binding(0) var<storage, read_write> data: array<f32>;\134n@group(0) @binding(1) var<uniform> params: array<vec4<f32>, 1>;\134n@compute @workgroup_size(128)\134nfn main(@builtin(global_invocation_id) gid: vec3<u32>) {\134n  let index = gid.x + gid.y * 65664u;\134n  if (index >= 65539u) { return; }\134n  let t0 = data[0u + index] * params[0u][0u];\134n  let t1 = saturate(t0);\134n  data[131080u + index] = t1;\134n  }\042}],\042flows\042:[{\042name\042:\042frame\042,\042stages\042:[{\042kernel\042:\042slide\042,\042args\042:[{\042index\042:0},{\042value\042:980000019073486328125e-21}]},{\042kernel\042:\042light\042,\042args\042:[{\042index\042:1}]}]}],\042networks\042:[],\042kernels\042:[],\042optimizations\042:[{\042fn\042:\042slide\042,\042kind\042:\042f32x4\042},{\042fn\042:\042slide\042,\042kind\042:\042proved-bounds\042},{\042fn\042:\042slide\042,\042kind\042:\042native-direct-entry\042},{\042fn\042:\042light\042,\042kind\042:\042f32x4\042},{\042fn\042:\042light\042,\042kind\042:\042proved-bounds\042},{\042fn\042:\042$range0\042,\042kind\042:\042f32x4\042},{\042fn\042:\042$range0\042,\042kind\042:\042proved-bounds\042},{\042fn\042:\042$range1\042,\042kind\042:\042f32x4\042},{\042fn\042:\042$range1\042,\042kind\042:\042proved-bounds\042}],\042memory\042:851968,\042arrays\042:[{\042name\042:\042lamp.position\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042size\042:65539,\042offset\042:0,\042bytes\042:262156},{\042name\042:\042lamp.speed\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042size\042:65539,\042offset\042:262160,\042bytes\042:262156},{\042name\042:\042lamp.brightness\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042size\042:65539,\042offset\042:524320,\042bytes\042:262156}],\042globals\042:[],\042footprint\042:{\042payload\042:786468,\042alignment\042:8,\042pages\042:13,\042unused\042:65492,\042globals\042:0},\042functions\042:[{\042name\042:\042slide\042,\042result\042:\042void\042,\042params\042:[{\042name\042:\042dt\042,\042type\042:\042real\042},{\042name\042:\042drag\042,\042type\042:\042real\042,\042default\042:980000019073486328125e-21}]},{\042name\042:\042light\042,\042result\042:\042void\042,\042params\042:[{\042name\042:\042gain\042,\042type\042:\042real\042}]},{\042name\042:\042frame\042,\042result\042:\042void\042,\042params\042:[{\042name\042:\042dt\042,\042type\042:\042real\042,\042default\042:1600000075995922088623046875e-29},{\042name\042:\042gain\042,\042type\042:\042real\042,\042default\042:2}]},{\042name\042:\042main\042,\042result\042:\042real\042,\042params\042:[]}],\042imports\042:[],\042packets\042:[],\042tests\042:[],\042library\042:{\042abi\042:1,\042prefix\042:\042vy\042,\042functions\042:[{\042name\042:\042slide\042,\042cName\042:\042vy_call_slide\042},{\042name\042:\042light\042,\042cName\042:\042vy_call_light\042},{\042name\042:\042frame\042,\042cName\042:\042vy_call_frame\042},{\042name\042:\042main\042,\042cName\042:\042vy_call_main\042}]}}";}
