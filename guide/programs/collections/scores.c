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
_Alignas(16) I data0[3];
#define a0 (ctx->data0)
_Alignas(16) I data1[3];
#define a1 (ctx->data1)
_Alignas(16) uint8_t data2[48];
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
static I f1(VState *ctx,I v0);
static void f2(VState *ctx);
static void f3(VState *ctx,I v0);
static I f4(VState *ctx,I v0);
static I f5(VState *ctx);
static I f6(VState *ctx);
static I f7(VState *ctx);
static I f8(VState *ctx,I v0,I v1);
static I f9(VState *ctx);
static I f10(VState *ctx,I v0);
static I f11(VState *ctx,I v0);
static void f12(VState *ctx);
static void f13(VState *ctx,I v0);
static I f14(VState *ctx,I v0);
static I f15(VState *ctx);
static I f16(VState *ctx);
static I f17(VState *ctx);
static I f18(VState *ctx,I v0,I v1);
static I f19(VState *ctx,I v0);
static I f20(VState *ctx,I v0);
static void f21(VState *ctx);
static I f22(VState *ctx);
static I f23(VState *ctx,I v0);
static void f24(VState *ctx,I v0);
static void f25(VState *ctx,I v0);
static I f26(VState *ctx);
static void f27(VState *ctx);
static void f28(VState *ctx);
static I f0(VState *ctx,I v0){
I v1;v1=0;I v2;v2=v0>=v1;I v3;if(v2){
I v4;v4=3;I v5;v5=v0<=v4;v3=v5;}else{
I v6;v6=0;v3=v6;}
return v3;stop(4);}
static I f1(VState *ctx,I v0){
I v1;v1=0;I v2;v2=v0>=v1;I v3;v3=!(v2);if(v3){
stop(5);}

I v4;v4=g0;I v5;v5=v0<v4;I v6;v6=!(v5);if(v6){
stop(5);}

I v7;v7=g1;I v8;v8=(I)((U)v7+v0);I v9;v9=v8%3;return v9;
stop(4);}
static void f2(VState *ctx){
I v0;v0=0;g0=v0;
I v1;v1=0;g1=v1;
}
static void f3(VState *ctx,I v0){
I v1;v1=g0;I v2;v2=3;I v3;v3=v1==v2;if(v3){
I v4;v4=g1;I v5;v5=indexOf(v4,3);a0[v5]=v0;
I v6;v6=g1;I v7;v7=1;I v8;v8=(I)((U)v6+v7);I v9;v9=v8%3;g1=v9;
return;
}

I v10;v10=g1;I v11;v11=g0;I v12;v12=(I)((U)v10+v11);I v13;v13=v12%3;I v14;v14=indexOf(v13,3);a0[v14]=v0;
I v15;v15=g0;I v16;v16=1;I v17;v17=(I)((U)v15+v16);g0=v17;
}
static I f4(VState *ctx,I v0){
I v1;v1=g0;I v2;v2=3;I v3;v3=v1<v2;I v4;if(v3){
I v5;v5=g0;I v6;v6=1;I v7;v7=(I)((U)v5+v6);I v8;v8=f0(ctx,v7);v4=v8;}else{
I v9;v9=0;v4=v9;}
I v10;v10=!(v4);if(v10){
I v11;v11=0;return v11;
}

I v12;v12=g1;I v13;v13=g0;I v14;v14=(I)((U)v12+v13);I v15;v15=v14%3;I v16;v16=indexOf(v15,3);a0[v16]=v0;
I v17;v17=g0;I v18;v18=1;I v19;v19=(I)((U)v17+v18);g0=v19;
I v20;v20=1;return v20;
stop(4);}
static I f5(VState *ctx){
I v0;v0=0;I v1;v1=f1(ctx,v0);I v2;v2=indexOf(v1,3);I v3;v3=a0[v2];return v3;stop(4);}
static I f6(VState *ctx){
I v0;v0=g0;I v1;v1=1;I v2;v2=(I)((U)v0-v1);I v3;v3=f1(ctx,v2);I v4;v4=indexOf(v3,3);I v5;v5=a0[v4];return v5;stop(4);}
static I f7(VState *ctx){
I v0;I v1;v1=f6(ctx);v0=v1;
I v2;v2=g0;I v3;v3=1;I v4;v4=(I)((U)v2-v3);g0=v4;
return v0;
stop(4);}
static I f8(VState *ctx,I v0,I v1){
I v2;v2=0;I v3;v3=v0>=v2;I v4;if(v3){
I v5;v5=g0;I v6;v6=v0<v5;v4=v6;}else{
I v7;v7=0;v4=v7;}
I v8;v8=!(v4);if(v8){
return v1;
}

I v9;v9=f1(ctx,v0);I v10;v10=indexOf(v9,3);I v11;v11=a0[v10];return v11;
stop(4);}
static I f9(VState *ctx){
I v0;I v1;v1=f5(ctx);v0=v1;
I v2;v2=g0;I v3;v3=1;I v4;v4=(I)((U)v2-v3);g0=v4;
I v5;v5=g1;I v6;v6=1;I v7;v7=(I)((U)v5+v6);I v8;v8=v7%3;g1=v8;
return v0;
stop(4);}
static I f10(VState *ctx,I v0){
I v1;v1=0;I v2;v2=v0>=v1;I v3;if(v2){
I v4;v4=3;I v5;v5=v0<=v4;v3=v5;}else{
I v6;v6=0;v3=v6;}
return v3;stop(4);}
static I f11(VState *ctx,I v0){
I v1;v1=0;I v2;v2=v0>=v1;I v3;v3=!(v2);if(v3){
stop(5);}

I v4;v4=g2;I v5;v5=v0<v4;I v6;v6=!(v5);if(v6){
stop(5);}

return v0;
stop(4);}
static void f12(VState *ctx){
I v0;v0=0;g2=v0;
}
static void f13(VState *ctx,I v0){
I v1;v1=g2;I v2;v2=1;I v3;v3=(I)((U)v1+v2);I v4;v4=f10(ctx,v3);I v5;v5=!(v4);if(v5){
stop(5);}

I v6;v6=g2;I v7;v7=indexOf(v6,3);a1[v7]=v0;
I v8;v8=g2;I v9;v9=1;I v10;v10=(I)((U)v8+v9);g2=v10;
}
static I f14(VState *ctx,I v0){
I v1;v1=g2;I v2;v2=3;I v3;v3=v1<v2;I v4;if(v3){
I v5;v5=g2;I v6;v6=1;I v7;v7=(I)((U)v5+v6);I v8;v8=f10(ctx,v7);v4=v8;}else{
I v9;v9=0;v4=v9;}
I v10;v10=!(v4);if(v10){
I v11;v11=0;return v11;
}

I v12;v12=g2;I v13;v13=indexOf(v12,3);a1[v13]=v0;
I v14;v14=g2;I v15;v15=1;I v16;v16=(I)((U)v14+v15);g2=v16;
I v17;v17=1;return v17;
stop(4);}
static I f15(VState *ctx){
I v0;v0=0;I v1;v1=f11(ctx,v0);I v2;v2=indexOf(v1,3);I v3;v3=a1[v2];return v3;stop(4);}
static I f16(VState *ctx){
I v0;v0=g2;I v1;v1=1;I v2;v2=(I)((U)v0-v1);I v3;v3=f11(ctx,v2);I v4;v4=indexOf(v3,3);I v5;v5=a1[v4];return v5;stop(4);}
static I f17(VState *ctx){
I v0;I v1;v1=f16(ctx);v0=v1;
I v2;v2=g2;I v3;v3=1;I v4;v4=(I)((U)v2-v3);g2=v4;
return v0;
stop(4);}
static I f18(VState *ctx,I v0,I v1){
I v2;v2=0;I v3;v3=v0>=v2;I v4;if(v3){
I v5;v5=g2;I v6;v6=v0<v5;v4=v6;}else{
I v7;v7=0;v4=v7;}
I v8;v8=!(v4);if(v8){
return v1;
}

I v9;v9=f11(ctx,v0);I v10;v10=indexOf(v9,3);I v11;v11=a1[v10];return v11;
stop(4);}
static I f19(VState *ctx,I v0){
I v1;v1=0;I v2;v2=v0>=v1;I v3;if(v2){
I v4;v4=48;I v5;v5=v0<=v4;v3=v5;}else{
I v6;v6=0;v3=v6;}
return v3;stop(4);}
static I f20(VState *ctx,I v0){
I v1;v1=0;I v2;v2=v0>=v1;I v3;v3=!(v2);if(v3){
stop(5);}

I v4;v4=g3;I v5;v5=v0<v4;I v6;v6=!(v5);if(v6){
stop(5);}

return v0;
stop(4);}
static void f21(VState *ctx){
I v0;v0=0;g3=v0;
}
static I f22(VState *ctx){
I v0;I v1;v1=0;v0=v1;
I v2;I v3;I v4;v4=0;v2=v4;I v5;v5=g3;v3=v5;for(;;){
I v6;v6=v2>=v3;if(v6)break;
{I v7;v7=indexOf(v2,48);I v8;v8=a2[v7];I v9;v9=192;I v10;v10=v8&v9;I v11;v11=128;I v12;v12=v10!=v11;if(v12){
I v13;v13=1;I v14;v14=(I)((U)v0+v13);v0=v14;
}

}next1:;
I v15;v15=1;I v16;v16=(I)((U)v2+v15);v2=v16;}

return v0;
stop(4);}
static I f23(VState *ctx,I v0){
I v1;I v2;v2=0;I v3;v3=v0>v2;I v4;if(v3){
I v5;v5=(I)(0u-(U)v0);v4=v5;}else{
v4=v0;}
v1=v4;
I v6;I v7;v7=1;v6=v7;
I v8;v8=v1;
for(;;){
I v9;v9=-10;I v10;v10=v8<=v9;I v11;v11=!(v10);if(v11)break;
{I v12;v12=10;I v13;v13=v8/10;v8=v13;
I v14;v14=1;I v15;v15=(I)((U)v6+v14);v6=v15;
}next2:;
}

I v16;I v17;v17=g3;I v18;v18=(I)((U)v17+v6);I v19;v19=0;I v20;v20=v0<v19;I v21;v21=toInt(v20);I v22;v22=(I)((U)v18+v21);v16=v22;
I v23;v23=f19(ctx,v16);I v24;v24=!(v23);if(v24){
I v25;v25=0;return v25;
}

I v26;v26=v16;
I v27;I v28;I v29;v29=0;v27=v29;v28=v6;for(;;){
I v30;v30=v27>=v28;if(v30)break;
{I v31;v31=1;I v32;v32=(I)((U)v26-v31);v26=v32;
I v33;v33=indexOf(v26,48);I v34;v34=48;I v35;v35=v1%10;I v36;v36=(I)((U)v34-v35);a2[v33]=v36;
I v37;v37=10;I v38;v38=v1/10;v1=v38;
}next3:;
I v39;v39=1;I v40;v40=(I)((U)v27+v39);v27=v40;}

I v41;v41=0;I v42;v42=v0<v41;if(v42){
I v43;v43=g3;I v44;v44=indexOf(v43,48);I v45;v45=45;a2[v44]=v45;
}

g3=v16;
I v46;v46=1;return v46;
stop(4);}
static void f24(VState *ctx,I v0){
I v1;v1=f23(ctx,v0);I v2;v2=!(v1);if(v2){
stop(5);}

}
static void f25(VState *ctx,I v0){
ctx->site=6;ctx->row=8;ctx->col=5;f3(ctx,v0);ctx->site=0;
I v1;v1=50;I v2;v2=v0>=v1;if(v2){
ctx->site=6;ctx->row=10;ctx->col=9;I v3;v3=f14(ctx,v0);ctx->site=0;
}

}
static I f26(VState *ctx){
ctx->site=6;ctx->row=15;ctx->col=5;f2(ctx);ctx->site=0;
ctx->site=6;ctx->row=16;ctx->col=5;f12(ctx);ctx->site=0;
I v0;v0=14;f25(ctx,v0);
I v1;v1=88;f25(ctx,v1);
I v2;v2=79;f25(ctx,v2);
I v3;v3=22;f25(ctx,v3);
I v4;I v5;v5=0;v4=v5;
I v6;I v7;I v8;I v9;I v10;v10=0;v8=v10;I v11;v11=g0;v9=v11;for(;;){
I v12;v12=v8>=v9;if(v12)break;
I v13;ctx->site=6;ctx->row=23;ctx->col=9;v13=a0[f1(ctx,v8)];ctx->site=0;{I v14;v14=(I)((U)v4+v13);v4=v14;
}next4:;
I v15;v15=1;I v16;v16=(I)((U)v8+v15);v8=v16;}

ctx->site=6;ctx->row=26;ctx->col=5;f27(ctx);ctx->site=0;
I v17;I v18;I v19;I v20;I v21;v21=0;v19=v21;I v22;v22=g2;v20=v22;for(;;){
I v23;v23=v19>=v20;if(v23)break;
I v24;ctx->site=6;ctx->row=27;ctx->col=12;v24=a1[f11(ctx,v19)];ctx->site=0;{I v25;v25=0;I v26;v26=v19>v25;if(v26){
ctx->site=6;ctx->row=29;ctx->col=13;f28(ctx);ctx->site=0;
}

ctx->site=6;ctx->row=31;ctx->col=9;f24(ctx,v24);ctx->site=0;
}next5:;
I v27;v27=1;I v28;v28=(I)((U)v19+v27);v19=v28;}

return v4;
stop(4);}
static void f27(VState *ctx){
I v0;I v1;v1=14;v0=v1;
I v2;I v3;v3=0;v2=v3;
I v4;I v5;v5=(I)((U)v2+v0);v4=v5;
I v6;I v7;v7=0;I v8;v8=v2>=v7;I v9;if(v8){
I v10;v10=48;I v11;v11=v2<=v10;v9=v11;}else{
I v12;v12=0;v9=v12;}
I v13;if(v9){
I v14;v14=48;I v15;v15=(I)((U)v14-v2);I v16;v16=v0<=v15;v13=v16;}else{
I v17;v17=0;v13=v17;}
v6=v13;
I v18;v18=!(v6);if(v18){
stop(5);}

I v19;v19=(U)v2>34?-1:(memcpy(a2+v2,(const uint8_t[]){84,111,112,32,115,99,111,114,101,115,32,194,183,32,0},14),v2+14);
g3=v4;
}
static void f28(VState *ctx){
I v0;I v1;v1=2;v0=v1;
I v2;I v3;v3=g3;v2=v3;
I v4;I v5;v5=(I)((U)v2+v0);v4=v5;
I v6;I v7;v7=0;I v8;v8=v2>=v7;I v9;if(v8){
I v10;v10=48;I v11;v11=v2<=v10;v9=v11;}else{
I v12;v12=0;v9=v12;}
I v13;if(v9){
I v14;v14=48;I v15;v15=(I)((U)v14-v2);I v16;v16=v0<=v15;v13=v16;}else{
I v17;v17=0;v13=v17;}
v6=v13;
I v18;v18=!(v6);if(v18){
stop(5);}

I v19;v19=(U)v2>46?-1:(memcpy(a2+v2,(const uint8_t[]){44,32,0},2),v2+2);
g3=v4;
}
static void releaseData(VState *ctx){
}
void vy_reset(VState *ctx){if(!ctx)return;releaseData(ctx);memset(ctx,0,sizeof(*ctx));
g0=0;
g1=0;
g2=0;
g3=0;
}
VState *vy_new(void){VState *ctx=calloc(1,sizeof *ctx);if(ctx)vy_reset(ctx);return ctx;}
void vy_free(VState *ctx){if(ctx){releaseData(ctx);free(ctx);}}
int vy_error_line(const VState *ctx){return ctx?ctx->line:0;}
int vy_error_column(const VState *ctx){return ctx?ctx->column:0;}
void *vy_buffer(VState *ctx,const char *name,size_t *bytes){
if(bytes)*bytes=0;if(!ctx||!name)return NULL;
if(!strcmp(name,"_seq_recent_data")){if(bytes)*bytes=sizeof(a0);return a0;}
if(!strcmp(name,"_seq_leaders_data")){if(bytes)*bytes=sizeof(a1);return a1;}
if(!strcmp(name,"_seq_caption_data")){if(bytes)*bytes=sizeof(a2);return a2;}
return NULL;}
void *vy_global(VState *ctx,const char *name){if(!ctx||!name)return NULL;
if(!strcmp(name,"_seq_recent_length"))return &g0;
if(!strcmp(name,"_seq_recent_head"))return &g1;
if(!strcmp(name,"_seq_leaders_length"))return &g2;
if(!strcmp(name,"_seq_caption_length"))return &g3;
return NULL;}
int vy_call_score(vy_state *ctx, int32_t v0){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(vy_setjmp(ctx->jump))return ctx->error;
f25(ctx,v0);return 0;}
int vy_call_main(vy_state *ctx, int32_t *out){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(!out)return 4;
if(vy_setjmp(ctx->jump))return ctx->error;
*out=f26(ctx);return 0;}
const char *vy_manifest(void){return "{\042version\042:\0420.4.0\042,\042worlds\042:[],\042collections\042:[{\042name\042:\042recent\042,\042kind\042:\042ring\042,\042type\042:\042int\042,\042capacity\042:3,\042storage\042:\042_seq_recent_data\042,\042count\042:\042_seq_recent_length\042,\042head\042:\042_seq_recent_head\042},{\042name\042:\042leaders\042,\042kind\042:\042list\042,\042type\042:\042int\042,\042capacity\042:3,\042storage\042:\042_seq_leaders_data\042,\042count\042:\042_seq_leaders_length\042},{\042name\042:\042caption\042,\042kind\042:\042text\042,\042type\042:\042byte\042,\042capacity\042:48,\042storage\042:\042_seq_caption_data\042,\042count\042:\042_seq_caption_length\042}],\042compute\042:[],\042networks\042:[],\042kernels\042:[],\042optimizations\042:[],\042memory\042:65536,\042arrays\042:[{\042name\042:\042_seq_recent_data\042,\042ty\042:\042int\042,\042kind\042:\042buffer\042,\042size\042:3,\042offset\042:0,\042bytes\042:12},{\042name\042:\042_seq_leaders_data\042,\042ty\042:\042int\042,\042kind\042:\042buffer\042,\042size\042:3,\042offset\042:16,\042bytes\042:12},{\042name\042:\042_seq_caption_data\042,\042ty\042:\042int\042,\042kind\042:\042buffer\042,\042storage\042:\042byte\042,\042size\042:48,\042offset\042:32,\042bytes\042:48}],\042globals\042:[{\042name\042:\042_seq_recent_length\042,\042ty\042:\042int\042},{\042name\042:\042_seq_recent_head\042,\042ty\042:\042int\042},{\042name\042:\042_seq_leaders_length\042,\042ty\042:\042int\042},{\042name\042:\042_seq_caption_length\042,\042ty\042:\042int\042}],\042footprint\042:{\042payload\042:72,\042alignment\042:8,\042pages\042:1,\042unused\042:65456,\042globals\042:16},\042functions\042:[{\042name\042:\042score\042,\042result\042:\042void\042,\042params\042:[{\042name\042:\042points\042,\042type\042:\042int\042}]},{\042name\042:\042main\042,\042result\042:\042int\042,\042params\042:[]}],\042imports\042:[],\042packets\042:[],\042tests\042:[],\042library\042:{\042abi\042:1,\042prefix\042:\042vy\042,\042functions\042:[{\042name\042:\042score\042,\042cName\042:\042vy_call_score\042},{\042name\042:\042main\042,\042cName\042:\042vy_call_main\042}]}}";}
