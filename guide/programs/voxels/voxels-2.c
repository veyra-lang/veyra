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
I scalar5;
#define g5 (ctx->scalar5)
I scalar6;
#define g6 (ctx->scalar6)
F scalar7;
#define g7 (ctx->scalar7)
I scalar8;
#define g8 (ctx->scalar8)
I scalar9;
#define g9 (ctx->scalar9)
I scalar10;
#define g10 (ctx->scalar10)
I scalar11;
#define g11 (ctx->scalar11)
_Alignas(16) uint8_t data0[4096];
#define a0 (ctx->data0)
_Alignas(16) I data1[4];
#define a1 (ctx->data1)
_Alignas(16) I data2[8];
#define a2 (ctx->data2)
_Alignas(16) I data3[64];
#define a3 (ctx->data3)
_Alignas(16) I data4[6144];
#define a4 (ctx->data4)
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
static I f0(VState *ctx,I v0,I v1,I v2);
static I f1(VState *ctx,I v0,I v1,I v2);
static I f2(VState *ctx,I v0,I v1,I v2);
static I f3(VState *ctx,I v0,I v1,I v2);
static void f4(VState *ctx,I v0,I v1,I v2);
static I f5(VState *ctx,I v0,I v1,I v2,I v3);
static void f6(VState *ctx);
static void f7(VState *ctx);
static I f8(VState *ctx,I v0,I v1,I v2,I v3,I v4,I v5,I v6,I v7);
static I f9(VState *ctx,I v0,I v1,I v2,I v3,I v4,I v5,I v6);
static I f10(VState *ctx,I v0,I v1,I v2,I v3,I v4);
static I f11(VState *ctx,I v0,I v1,I v2,I v3,I v4,I v5,I v6);
static I f12(VState *ctx,I v0);
static I f13(VState *ctx,I v0,I v1);
static I f14(VState *ctx,I v0,I v1,I v2);
static I f15(VState *ctx,F v0,F v1,F v2,F v3,F v4,F v5);
static F f16(VState *ctx,I v0,I v1,I v2);
static F f17(VState *ctx,F v0,F v1,I v2);
static I f18(VState *ctx,F v0,F v1,F v2,F v3,F v4,F v5,F v6);
static I f19(VState *ctx,I v0);
static void f20(VState *ctx);
static I f21(VState *ctx,F v0,F v1,F v2,F v3,F v4,F v5);
static I f22(VState *ctx);
static I f0(VState *ctx,I v0,I v1,I v2){
I v3;v3=0;I v4;v4=v0>=v3;I v5;if(v4){
I v6;v6=0;I v7;v7=v1>=v6;v5=v7;}else{
I v8;v8=0;v5=v8;}
I v9;if(v5){
I v10;v10=0;I v11;v11=v2>=v10;v9=v11;}else{
I v12;v12=0;v9=v12;}
I v13;if(v9){
I v14;v14=16;I v15;v15=v0<v14;v13=v15;}else{
I v16;v16=0;v13=v16;}
I v17;if(v13){
I v18;v18=16;I v19;v19=v1<v18;v17=v19;}else{
I v20;v20=0;v17=v20;}
I v21;if(v17){
I v22;v22=16;I v23;v23=v2<v22;v21=v23;}else{
I v24;v24=0;v21=v24;}
return v21;stop(4);}
static I f1(VState *ctx,I v0,I v1,I v2){
I v3;v3=16;I v4;v4=16;I v5;v5=(I)((U)v4*v1);I v6;v6=(I)((U)v2+v5);I v7;v7=(I)((U)v3*v6);I v8;v8=(I)((U)v0+v7);return v8;stop(4);}
static I f2(VState *ctx,I v0,I v1,I v2){
I v3;v3=f0(ctx,v0,v1,v2);I v4;v4=!(v3);if(v4){
I v5;v5=0;return v5;
}

I v6;v6=f1(ctx,v0,v1,v2);I v7;v7=indexOf(v6,4096);I v8;v8=a0[v7];return v8;
stop(4);}
static I f3(VState *ctx,I v0,I v1,I v2){
I v3;v3=f0(ctx,v0,v1,v2);I v4;v4=!(v3);if(v4){
I v5;v5=-1;return v5;
}

I v6;v6=3;I v7;v7=v0>>(v6&31);I v8;v8=2;I v9;v9=3;I v10;v10=v2>>(v9&31);I v11;v11=2;I v12;v12=3;I v13;v13=v1>>(v12&31);I v14;v14=(I)((U)v11*v13);I v15;v15=(I)((U)v10+v14);I v16;v16=(I)((U)v8*v15);I v17;v17=(I)((U)v7+v16);return v17;
stop(4);}
static void f4(VState *ctx,I v0,I v1,I v2){
I v3;I v4;v4=f3(ctx,v0,v1,v2);v3=v4;
I v5;v5=0;I v6;v6=v3>=v5;if(v6){
I v7;v7=v3;indexOf(v7,8);I v8;I v9;v9=1;v8=v9;I v10;v10=5;I v11;v11=(I)((U)v7>>(v10&31));I v12;v12=5;I v13;v13=(I)((U)v7>>(v12&31));I v14;v14=a1[v13];I v15;v15=1;I v16;v16=(I)((U)v15<<(v7&31));I v17;v17=~(v16);I v18;v18=v14&v17;I v19;v19=(I)((U)v8<<(v7&31));I v20;v20=v18|v19;a1[v11]=v20;
}

}
static I f5(VState *ctx,I v0,I v1,I v2,I v3){
I v4;v4=f0(ctx,v0,v1,v2);I v5;if(v4){
I v6;v6=0;I v7;v7=v3>=v6;v5=v7;}else{
I v8;v8=0;v5=v8;}
I v9;if(v5){
I v10;v10=5;I v11;v11=v3<v10;v9=v11;}else{
I v12;v12=0;v9=v12;}
I v13;v13=!(v9);if(v13){
I v14;v14=0;return v14;
}

I v15;I v16;v16=f1(ctx,v0,v1,v2);v15=v16;
I v17;I v18;v18=indexOf(v15,4096);I v19;v19=a0[v18];v17=v19;
I v20;v20=v17==v3;if(v20){
I v21;v21=0;return v21;
}

I v22;I v23;v23=f3(ctx,v0,v1,v2);v22=v23;
I v24;I v25;v25=0;I v26;v26=v3!=v25;I v27;v27=toInt(v26);I v28;v28=0;I v29;v29=v17!=v28;I v30;v30=toInt(v29);I v31;v31=(I)((U)v27-v30);v24=v31;
I v32;v32=v22;indexOf(v32,8);I v33;I v34;v34=1;v33=v34;I v35;v35=5;I v36;v36=(I)((U)v32>>(v35&31));I v37;v37=5;I v38;v38=(I)((U)v32>>(v37&31));I v39;v39=a1[v38];I v40;v40=1;I v41;v41=(I)((U)v40<<(v32&31));I v42;v42=~(v41);I v43;v43=v39&v42;I v44;v44=(I)((U)v33<<(v32&31));I v45;v45=v43|v44;a1[v36]=v45;
I v46;v46=0;I v47;v47=v24!=v46;if(v47){
I v48;v48=7;I v49;v49=v0&v48;I v50;v50=0;I v51;v51=v49==v50;if(v51){
I v52;v52=1;I v53;v53=(I)((U)v0-v52);f4(ctx,v53,v1,v2);
}

I v54;v54=7;I v55;v55=v1&v54;I v56;v56=0;I v57;v57=v55==v56;if(v57){
I v58;v58=1;I v59;v59=(I)((U)v1-v58);f4(ctx,v0,v59,v2);
}

I v60;v60=7;I v61;v61=v2&v60;I v62;v62=0;I v63;v63=v61==v62;if(v63){
I v64;v64=1;I v65;v65=(I)((U)v2-v64);f4(ctx,v0,v1,v65);
}

I v66;v66=7;I v67;v67=v0&v66;I v68;v68=7;I v69;v69=v67==v68;if(v69){
I v70;v70=1;I v71;v71=(I)((U)v0+v70);f4(ctx,v71,v1,v2);
}

I v72;v72=7;I v73;v73=v1&v72;I v74;v74=7;I v75;v75=v73==v74;if(v75){
I v76;v76=1;I v77;v77=(I)((U)v1+v76);f4(ctx,v0,v77,v2);
}

I v78;v78=7;I v79;v79=v2&v78;I v80;v80=7;I v81;v81=v79==v80;if(v81){
I v82;v82=1;I v83;v83=(I)((U)v2+v82);f4(ctx,v0,v1,v83);
}

}

I v84;v84=indexOf(v15,4096);a0[v84]=v3;
I v85;v85=g0;I v86;v86=(I)((U)v85+v24);g0=v86;
I v87;v87=indexOf(v22,8);I v88;v88=a2[v87];I v89;v89=(I)((U)v88+v24);a2[v87]=v89;
I v90;v90=1;return v90;
stop(4);}
static void f6(VState *ctx){
I v0;I v1;I v2;v2=0;v0=v2;I v3;v3=8;v1=v3;for(;;){
I v4;v4=v0>=v1;if(v4)break;
{I v5;v5=v0;indexOf(v5,8);I v6;I v7;v7=1;v6=v7;I v8;v8=5;I v9;v9=(I)((U)v5>>(v8&31));I v10;v10=5;I v11;v11=(I)((U)v5>>(v10&31));I v12;v12=a1[v11];I v13;v13=1;I v14;v14=(I)((U)v13<<(v5&31));I v15;v15=~(v14);I v16;v16=v12&v15;I v17;v17=(I)((U)v6<<(v5&31));I v18;v18=v16|v17;a1[v9]=v18;
}next1:;
I v19;v19=1;I v20;v20=(I)((U)v0+v19);v0=v20;}

}
static void f7(VState *ctx){
I v0;v0=0;g0=v0;
I v1;I v2;I v3;v3=0;v1=v3;I v4;v4=8;v2=v4;for(;;){
I v5;v5=v1>=v2;if(v5)break;
{I v6;v6=0;a2[v1]=v6;
}next2:;
I v7;v7=1;I v8;v8=(I)((U)v1+v7);v1=v8;}

I v9;I v10;I v11;v11=0;v9=v11;I v12;v12=16;v10=v12;for(;;){
I v13;v13=v9>=v10;if(v13)break;
{I v14;I v15;I v16;v16=0;v14=v16;I v17;v17=16;v15=v17;for(;;){
I v18;v18=v14>=v15;if(v18)break;
{I v19;I v20;I v21;v21=0;v19=v21;I v22;v22=16;v20=v22;for(;;){
I v23;v23=v19>=v20;if(v23)break;
{I v24;v24=f1(ctx,v19,v9,v14);I v25;v25=indexOf(v24,4096);I v26;v26=a0[v25];I v27;v27=0;I v28;v28=v26!=v27;if(v28){
I v29;v29=f3(ctx,v19,v9,v14);I v30;v30=indexOf(v29,8);I v31;v31=a2[v30];I v32;v32=1;I v33;v33=(I)((U)v31+v32);a2[v30]=v33;
I v34;v34=g0;I v35;v35=1;I v36;v36=(I)((U)v34+v35);g0=v36;
}

}next5:;
I v37;v37=1;I v38;v38=(I)((U)v19+v37);v19=v38;}

}next4:;
I v39;v39=1;I v40;v40=(I)((U)v14+v39);v14=v40;}

}next3:;
I v41;v41=1;I v42;v42=(I)((U)v9+v41);v9=v42;}

f6(ctx);
}
static I f8(VState *ctx,I v0,I v1,I v2,I v3,I v4,I v5,I v6,I v7){
I v8;I v9;v9=0;v8=v9;
I v10;I v11;I v12;v12=0;I v13;v13=high(v1,v12);v10=v13;I v14;v14=16;I v15;v15=low(v14,v4);v11=v15;for(;;){
I v16;v16=v10>=v11;if(v16)break;
{I v17;I v18;I v19;v19=0;I v20;v20=high(v2,v19);v17=v20;I v21;v21=16;I v22;v22=low(v21,v5);v18=v22;for(;;){
I v23;v23=v17>=v18;if(v23)break;
{I v24;I v25;I v26;v26=0;I v27;v27=high(v0,v26);v24=v27;I v28;v28=16;I v29;v29=low(v28,v3);v25=v29;for(;;){
I v30;v30=v24>=v25;if(v30)break;
{I v31;v31=0;I v32;v32=v6<v31;I v33;if(v32){
I v34;v34=1;v33=v34;}else{
I v35;v35=f2(ctx,v24,v10,v17);I v36;v36=v35==v6;v33=v36;}
if(v33){
I v37;v37=f5(ctx,v24,v10,v17,v7);I v38;v38=toInt(v37);I v39;v39=(I)((U)v8+v38);v8=v39;
}

}next8:;
I v40;v40=1;I v41;v41=(I)((U)v24+v40);v24=v41;}

}next7:;
I v42;v42=1;I v43;v43=(I)((U)v17+v42);v17=v43;}

}next6:;
I v44;v44=1;I v45;v45=(I)((U)v10+v44);v10=v45;}

return v8;
stop(4);}
static I f9(VState *ctx,I v0,I v1,I v2,I v3,I v4,I v5,I v6){
I v7;v7=-1;I v8;v8=f8(ctx,v0,v1,v2,v3,v4,v5,v7,v6);return v8;stop(4);}
static I f10(VState *ctx,I v0,I v1,I v2,I v3,I v4){
I v5;v5=0;I v6;v6=v3>=v5;I v7;if(v6){
I v8;v8=4096;I v9;v9=v3<=v8;v7=v9;}else{
I v10;v10=0;v7=v10;}
I v11;v11=!(v7);if(v11){
I v12;v12=0;return v12;
}

I v13;I v14;v14=0;v13=v14;
I v15;I v16;I v17;v17=0;I v18;v18=(I)((U)v1-v3);I v19;v19=high(v17,v18);v15=v19;I v20;v20=(I)((U)v1+v3);I v21;v21=1;I v22;v22=(I)((U)v20+v21);I v23;v23=16;I v24;v24=low(v22,v23);v16=v24;for(;;){
I v25;v25=v15>=v16;if(v25)break;
{I v26;I v27;I v28;v28=0;I v29;v29=(I)((U)v2-v3);I v30;v30=high(v28,v29);v26=v30;I v31;v31=(I)((U)v2+v3);I v32;v32=1;I v33;v33=(I)((U)v31+v32);I v34;v34=16;I v35;v35=low(v33,v34);v27=v35;for(;;){
I v36;v36=v26>=v27;if(v36)break;
{I v37;I v38;I v39;v39=0;I v40;v40=(I)((U)v0-v3);I v41;v41=high(v39,v40);v37=v41;I v42;v42=(I)((U)v0+v3);I v43;v43=1;I v44;v44=(I)((U)v42+v43);I v45;v45=16;I v46;v46=low(v44,v45);v38=v46;for(;;){
I v47;v47=v37>=v38;if(v47)break;
{I v48;v48=(I)((U)v37-v0);I v49;v49=(I)((U)v48*v48);I v50;v50=(I)((U)v15-v1);I v51;v51=(I)((U)v50*v50);I v52;v52=(I)((U)v49+v51);I v53;v53=(I)((U)v26-v2);I v54;v54=(I)((U)v53*v53);I v55;v55=(I)((U)v52+v54);I v56;v56=(I)((U)v3*v3);I v57;v57=v55<=v56;if(v57){
I v58;v58=f5(ctx,v37,v15,v26,v4);I v59;v59=toInt(v58);I v60;v60=(I)((U)v13+v59);v13=v60;
}

}next11:;
I v61;v61=1;I v62;v62=(I)((U)v37+v61);v37=v62;}

}next10:;
I v63;v63=1;I v64;v64=(I)((U)v26+v63);v26=v64;}

}next9:;
I v65;v65=1;I v66;v66=(I)((U)v15+v65);v15=v66;}

return v13;
stop(4);}
static I f11(VState *ctx,I v0,I v1,I v2,I v3,I v4,I v5,I v6){
I v7;v7=f0(ctx,v0,v1,v2);I v8;if(v7){
I v9;v9=f0(ctx,v3,v4,v5);v8=v9;}else{
I v10;v10=0;v8=v10;}
I v11;v11=!(v8);if(v11){
I v12;v12=0;return v12;
}

I v13;I v14;v14=(I)((U)v3-v0);I v15;v15=iabs(v14);I v16;v16=(I)((U)v4-v1);I v17;v17=iabs(v16);I v18;v18=(I)((U)v5-v2);I v19;v19=iabs(v18);I v20;v20=high(v17,v19);I v21;v21=high(v15,v20);v13=v21;
I v22;v22=0;I v23;v23=v13==v22;if(v23){
I v24;v24=f5(ctx,v0,v1,v2,v6);I v25;v25=toInt(v24);return v25;
}

I v26;I v27;v27=0;v26=v27;
I v28;I v29;I v30;v30=0;v28=v30;v29=v13;for(;;){
I v31;v31=v28>v29;if(v31)break;
{F v32;F v33;v33=(F)(v28);F v34;v34=(F)(v13);F v35;v35=v33/v34;v32=v35;
F v36;v36=(F)(v0);F v37;v37=v36;F v38;v38=(F)(v3);F v39;v39=v38-v37;F v40;v40=v39*v32;F v41;v41=v37+v40;F v42;v42=vyEvenF(v41);I v43;v43=toInt(v42);F v44;v44=(F)(v1);F v45;v45=v44;F v46;v46=(F)(v4);F v47;v47=v46-v45;F v48;v48=v47*v32;F v49;v49=v45+v48;F v50;v50=vyEvenF(v49);I v51;v51=toInt(v50);F v52;v52=(F)(v2);F v53;v53=v52;F v54;v54=(F)(v5);F v55;v55=v54-v53;F v56;v56=v55*v32;F v57;v57=v53+v56;F v58;v58=vyEvenF(v57);I v59;v59=toInt(v58);I v60;v60=f5(ctx,v43,v51,v59,v6);I v61;v61=toInt(v60);I v62;v62=(I)((U)v26+v61);v26=v62;
}next12:;
I v63;v63=v28==v29;if(v63)break;
I v64;v64=1;I v65;v65=(I)((U)v28+v64);v28=v65;}

return v26;
stop(4);}
static I f12(VState *ctx,I v0){
I v1;I v2;v2=0;v1=v2;
I v3;I v4;I v5;v5=0;v3=v5;I v6;v6=4096;v4=v6;for(;;){
I v7;v7=v3>=v4;if(v7)break;
{I v8;v8=a0[v3];I v9;v9=v8==v0;I v10;v10=toInt(v9);I v11;v11=(I)((U)v1+v10);v1=v11;
}next13:;
I v12;v12=1;I v13;v13=(I)((U)v3+v12);v3=v13;}

return v1;
stop(4);}
static I f13(VState *ctx,I v0,I v1){
I v2;I v3;v3=15;v2=v3;
for(;;){
I v4;v4=0;I v5;v5=v2>=v4;I v6;v6=!(v5);if(v6)break;
{I v7;v7=f2(ctx,v0,v2,v1);I v8;v8=0;I v9;v9=v7!=v8;if(v9){
return v2;
}

I v10;v10=1;I v11;v11=(I)((U)v2-v10);v2=v11;
}next14:;
}

I v12;v12=-1;return v12;
stop(4);}
static I f14(VState *ctx,I v0,I v1,I v2){
I v3;v3=1;I v4;v4=(I)((U)v0+v3);I v5;v5=f2(ctx,v4,v1,v2);I v6;v6=0;I v7;v7=v5!=v6;I v8;v8=toInt(v7);I v9;v9=1;I v10;v10=(I)((U)v0-v9);I v11;v11=f2(ctx,v10,v1,v2);I v12;v12=0;I v13;v13=v11!=v12;I v14;v14=toInt(v13);I v15;v15=(I)((U)v8+v14);I v16;v16=1;I v17;v17=(I)((U)v1+v16);I v18;v18=f2(ctx,v0,v17,v2);I v19;v19=0;I v20;v20=v18!=v19;I v21;v21=toInt(v20);I v22;v22=(I)((U)v15+v21);I v23;v23=1;I v24;v24=(I)((U)v1-v23);I v25;v25=f2(ctx,v0,v24,v2);I v26;v26=0;I v27;v27=v25!=v26;I v28;v28=toInt(v27);I v29;v29=(I)((U)v22+v28);I v30;v30=1;I v31;v31=(I)((U)v2+v30);I v32;v32=f2(ctx,v0,v1,v31);I v33;v33=0;I v34;v34=v32!=v33;I v35;v35=toInt(v34);I v36;v36=(I)((U)v29+v35);I v37;v37=1;I v38;v38=(I)((U)v2-v37);I v39;v39=f2(ctx,v0,v1,v38);I v40;v40=0;I v41;v41=v39!=v40;I v42;v42=toInt(v41);I v43;v43=(I)((U)v36+v42);return v43;
stop(4);}
static I f15(VState *ctx,F v0,F v1,F v2,F v3,F v4,F v5){
I v6;v6=v3>v0;I v7;if(v6){
I v8;v8=v4>v1;v7=v8;}else{
I v9;v9=0;v7=v9;}
I v10;if(v7){
I v11;v11=v5>v2;v10=v11;}else{
I v12;v12=0;v10=v12;}
I v13;v13=!(v10);if(v13){
I v14;v14=0;return v14;
}

I v15;I v16;I v17;v17=0;F v18;v18=floor(v1);I v19;v19=toInt(v18);I v20;v20=high(v17,v19);v15=v20;I v21;v21=16;F v22;v22=ceil(v4);I v23;v23=toInt(v22);I v24;v24=low(v21,v23);v16=v24;for(;;){
I v25;v25=v15>=v16;if(v25)break;
{I v26;I v27;I v28;v28=0;F v29;v29=floor(v2);I v30;v30=toInt(v29);I v31;v31=high(v28,v30);v26=v31;I v32;v32=16;F v33;v33=ceil(v5);I v34;v34=toInt(v33);I v35;v35=low(v32,v34);v27=v35;for(;;){
I v36;v36=v26>=v27;if(v36)break;
{I v37;I v38;I v39;v39=0;F v40;v40=floor(v0);I v41;v41=toInt(v40);I v42;v42=high(v39,v41);v37=v42;I v43;v43=16;F v44;v44=ceil(v3);I v45;v45=toInt(v44);I v46;v46=low(v43,v45);v38=v46;for(;;){
I v47;v47=v37>=v38;if(v47)break;
{I v48;v48=f1(ctx,v37,v15,v26);I v49;v49=indexOf(v48,4096);I v50;v50=a0[v49];I v51;v51=0;I v52;v52=v50!=v51;if(v52){
I v53;v53=1;return v53;
}

}next17:;
I v54;v54=1;I v55;v55=(I)((U)v37+v54);v37=v55;}

}next16:;
I v56;v56=1;I v57;v57=(I)((U)v26+v56);v26=v57;}

}next15:;
I v58;v58=1;I v59;v59=(I)((U)v15+v58);v15=v59;}

I v60;v60=0;return v60;
stop(4);}
static F f16(VState *ctx,I v0,I v1,I v2){
I v3;I v4;v4=1597334677;I v5;v5=(I)((U)v0*v4);I v6;v6=381201583;I v7;v7=(I)((U)v1*v6);I v8;v8=(I)((U)v5+v7);I v9;v9=1103515245;I v10;v10=(I)((U)v2*v9);I v11;v11=(I)((U)v8+v10);v3=v11;
I v12;v12=16;I v13;v13=(I)((U)v3>>(v12&31));I v14;v14=v3^v13;I v15;v15=224682251;I v16;v16=(I)((U)v14*v15);v3=v16;
I v17;v17=13;I v18;v18=(I)((U)v3>>(v17&31));I v19;v19=v3^v18;I v20;v20=326648991;I v21;v21=(I)((U)v19*v20);v3=v21;
I v22;v22=16;I v23;v23=(I)((U)v3>>(v22&31));I v24;v24=v3^v23;I v25;v25=8;I v26;v26=(I)((U)v24>>(v25&31));F v27;v27=(F)(v26);F v28;v28=0x1.0000000000000p-24f;F v29;v29=v27*v28;return v29;
stop(4);}
static F f17(VState *ctx,F v0,F v1,I v2){
I v3;F v4;v4=floor(v0);I v5;v5=toInt(v4);v3=v5;
I v6;F v7;v7=floor(v1);I v8;v8=toInt(v7);v6=v8;
F v9;F v10;v10=floor(v0);F v11;v11=v0-v10;F v12;v12=0x0.0000000000000p-1022f;F v13;v13=rHigh(v11,v12);F v14;v14=0x1.0000000000000p0f;F v15;v15=rLow(v13,v14);F v16;v16=v15;F v17;v17=v16*v16;F v18;v18=0x1.8000000000000p1f;F v19;v19=0x1.0000000000000p1f;F v20;v20=v19*v16;F v21;v21=v18-v20;F v22;v22=v17*v21;v9=v22;
F v23;F v24;v24=floor(v1);F v25;v25=v1-v24;F v26;v26=0x0.0000000000000p-1022f;F v27;v27=rHigh(v25,v26);F v28;v28=0x1.0000000000000p0f;F v29;v29=rLow(v27,v28);F v30;v30=v29;F v31;v31=v30*v30;F v32;v32=0x1.8000000000000p1f;F v33;v33=0x1.0000000000000p1f;F v34;v34=v33*v30;F v35;v35=v32-v34;F v36;v36=v31*v35;v23=v36;
F v37;v37=f16(ctx,v3,v6,v2);F v38;v38=v37;I v39;v39=1;I v40;v40=(I)((U)v3+v39);F v41;v41=f16(ctx,v40,v6,v2);F v42;v42=v41-v38;F v43;v43=v42*v9;F v44;v44=v38+v43;F v45;v45=v44;I v46;v46=1;I v47;v47=(I)((U)v6+v46);F v48;v48=f16(ctx,v3,v47,v2);F v49;v49=v48;I v50;v50=1;I v51;v51=(I)((U)v3+v50);I v52;v52=1;I v53;v53=(I)((U)v6+v52);F v54;v54=f16(ctx,v51,v53,v2);F v55;v55=v54-v49;F v56;v56=v55*v9;F v57;v57=v49+v56;F v58;v58=v57-v45;F v59;v59=v58*v23;F v60;v60=v45+v59;return v60;
stop(4);}
static I f18(VState *ctx,F v0,F v1,F v2,F v3,F v4,F v5,F v6){
I v7;v7=0;g4=v7;
I v8;v8=0;g5=v8;
I v9;v9=0;g6=v9;
F v10;v10=0x0.0000000000000p-1022f;g7=v10;
I v11;v11=-1;g1=v11;
I v12;v12=-1;g2=v12;
I v13;v13=-1;g3=v13;
F v14;F v15;v15=v3*v3;F v16;v16=v4*v4;F v17;v17=v15+v16;F v18;v18=v5*v5;F v19;v19=v17+v18;F v20;v20=sqrtf(v19);v14=v20;
F v21;v21=0x1.1979980000000p-40f;I v22;v22=v14>v21;I v23;if(v22){
F v24;v24=0x0.0000000000000p-1022f;I v25;v25=v6>=v24;v23=v25;}else{
I v26;v26=0;v23=v26;}
I v27;v27=!(v23);if(v27){
I v28;v28=0;return v28;
}

I v29;F v30;v30=floor(v0);I v31;v31=toInt(v30);v29=v31;
I v32;F v33;v33=floor(v1);I v34;v34=toInt(v33);v32=v34;
I v35;F v36;v36=floor(v2);I v37;v37=toInt(v36);v35=v37;
I v38;F v39;v39=0x0.0000000000000p-1022f;I v40;v40=v3<v39;I v41;if(v40){
I v42;v42=-1;v41=v42;}else{
I v43;v43=1;v41=v43;}
v38=v41;
I v44;F v45;v45=0x0.0000000000000p-1022f;I v46;v46=v4<v45;I v47;if(v46){
I v48;v48=-1;v47=v48;}else{
I v49;v49=1;v47=v49;}
v44=v47;
I v50;F v51;v51=0x0.0000000000000p-1022f;I v52;v52=v5<v51;I v53;if(v52){
I v54;v54=-1;v53=v54;}else{
I v55;v55=1;v53=v55;}
v50=v53;
F v56;F v57;v57=0x0.0000000000000p-1022f;I v58;v58=v3==v57;F v59;if(v58){
F v60;v60=0x1.93e5940000000p99f;v59=v60;}else{
F v61;v61=fabs(v3);F v62;v62=v14/v61;v59=v62;}
v56=v59;
F v63;F v64;v64=0x0.0000000000000p-1022f;I v65;v65=v4==v64;F v66;if(v65){
F v67;v67=0x1.93e5940000000p99f;v66=v67;}else{
F v68;v68=fabs(v4);F v69;v69=v14/v68;v66=v69;}
v63=v66;
F v70;F v71;v71=0x0.0000000000000p-1022f;I v72;v72=v5==v71;F v73;if(v72){
F v74;v74=0x1.93e5940000000p99f;v73=v74;}else{
F v75;v75=fabs(v5);F v76;v76=v14/v75;v73=v76;}
v70=v73;
F v77;F v78;v78=0x0.0000000000000p-1022f;I v79;v79=v3==v78;F v80;if(v79){
F v81;v81=0x1.93e5940000000p99f;v80=v81;}else{
F v82;v82=0x0.0000000000000p-1022f;I v83;v83=v3<v82;F v84;if(v83){
F v85;v85=floor(v0);F v86;v86=v0-v85;v84=v86;}else{
F v87;v87=0x1.0000000000000p0f;F v88;v88=floor(v0);F v89;v89=v0-v88;F v90;v90=v87-v89;v84=v90;}
F v91;v91=v84*v56;v80=v91;}
v77=v80;
F v92;F v93;v93=0x0.0000000000000p-1022f;I v94;v94=v4==v93;F v95;if(v94){
F v96;v96=0x1.93e5940000000p99f;v95=v96;}else{
F v97;v97=0x0.0000000000000p-1022f;I v98;v98=v4<v97;F v99;if(v98){
F v100;v100=floor(v1);F v101;v101=v1-v100;v99=v101;}else{
F v102;v102=0x1.0000000000000p0f;F v103;v103=floor(v1);F v104;v104=v1-v103;F v105;v105=v102-v104;v99=v105;}
F v106;v106=v99*v63;v95=v106;}
v92=v95;
F v107;F v108;v108=0x0.0000000000000p-1022f;I v109;v109=v5==v108;F v110;if(v109){
F v111;v111=0x1.93e5940000000p99f;v110=v111;}else{
F v112;v112=0x0.0000000000000p-1022f;I v113;v113=v5<v112;F v114;if(v113){
F v115;v115=floor(v2);F v116;v116=v2-v115;v114=v116;}else{
F v117;v117=0x1.0000000000000p0f;F v118;v118=floor(v2);F v119;v119=v2-v118;F v120;v120=v117-v119;v114=v120;}
F v121;v121=v114*v70;v110=v121;}
v107=v110;
F v122;F v123;v123=0x0.0000000000000p-1022f;v122=v123;
I v124;I v125;I v126;v126=0;v124=v126;I v127;v127=8192;v125=v127;for(;;){
I v128;v128=v124>=v125;if(v128)break;
{I v129;v129=v122>v6;if(v129){
break;
}

I v130;I v131;v131=f2(ctx,v29,v32,v35);v130=v131;
I v132;v132=0;I v133;v133=v130!=v132;if(v133){
g1=v29;
g2=v32;
g3=v35;
g7=v122;
return v130;
}

I v134;v134=0;g4=v134;
I v135;v135=0;g5=v135;
I v136;v136=0;g6=v136;
I v137;v137=v77<=v92;I v138;if(v137){
I v139;v139=v77<=v107;v138=v139;}else{
I v140;v140=0;v138=v140;}
if(v138){
I v141;v141=(I)((U)v29+v38);v29=v141;
v122=v77;
F v142;v142=v77+v56;v77=v142;
I v143;v143=(I)(0u-(U)v38);g4=v143;
}else{
I v144;v144=v92<=v107;if(v144){
I v145;v145=(I)((U)v32+v44);v32=v145;
v122=v92;
F v146;v146=v92+v63;v92=v146;
I v147;v147=(I)(0u-(U)v44);g5=v147;
}else{
I v148;v148=(I)((U)v35+v50);v35=v148;
v122=v107;
F v149;v149=v107+v70;v107=v149;
I v150;v150=(I)(0u-(U)v50);g6=v150;
}
}

}next18:;
I v151;v151=1;I v152;v152=(I)((U)v124+v151);v124=v152;}

I v153;v153=0;g4=v153;
I v154;v154=0;g5=v154;
I v155;v155=0;g6=v155;
I v156;v156=0;return v156;
stop(4);}
static I f19(VState *ctx,I v0){
I v1;v1=0;I v2;v2=v0>=v1;I v3;if(v2){
I v4;v4=8;I v5;v5=v0<v4;v3=v5;}else{
I v6;v6=0;v3=v6;}
I v7;v7=!(v3);if(v7){
I v8;v8=-1;return v8;
}

I v9;v9=indexOf(v0,8);I v10;v10=a2[v9];I v11;v11=0;I v12;v12=v10==v11;if(v12){
I v13;v13=v0;indexOf(v13,8);I v14;I v15;v15=0;v14=v15;I v16;v16=5;I v17;v17=(I)((U)v13>>(v16&31));I v18;v18=5;I v19;v19=(I)((U)v13>>(v18&31));I v20;v20=a1[v19];I v21;v21=1;I v22;v22=(I)((U)v21<<(v13&31));I v23;v23=~(v22);I v24;v24=v20&v23;I v25;v25=(I)((U)v14<<(v13&31));I v26;v26=v24|v25;a1[v17]=v26;
I v27;v27=0;return v27;
}

I v28;I v29;v29=v0%2;I v30;v30=8;I v31;v31=(I)((U)v29*v30);v28=v31;
I v32;I v33;v33=v0/2;I v34;v34=v33%2;I v35;v35=8;I v36;v36=(I)((U)v34*v35);v32=v36;
I v37;I v38;v38=v0/4;I v39;v39=8;I v40;v40=(I)((U)v38*v39);v37=v40;
I v41;I v42;v42=0;v41=v42;
I v43;I v44;I v45;v45=0;v43=v45;I v46;v46=6;v44=v46;for(;;){
I v47;v47=v43>=v44;if(v47)break;
{I v48;I v49;v49=1;I v50;v50=v43>>(v49&31);v48=v50;
I v51;I v52;v52=1;I v53;v53=1;I v54;v54=v43&v53;I v55;v55=(I)((U)v52-v54);v51=v55;
I v56;I v57;v57=2;I v58;v58=(I)((U)v51*v57);I v59;v59=1;I v60;v60=(I)((U)v58-v59);v56=v60;
I v61;I v62;v62=0;I v63;v63=v48==v62;I v64;if(v63){
v64=v56;}else{
I v65;v65=0;v64=v65;}
v61=v64;
I v66;I v67;v67=1;I v68;v68=v48==v67;I v69;if(v68){
v69=v56;}else{
I v70;v70=0;v69=v70;}
v66=v69;
I v71;I v72;v72=2;I v73;v73=v48==v72;I v74;if(v73){
v74=v56;}else{
I v75;v75=0;v74=v75;}
v71=v74;
I v76;I v77;I v78;v78=0;v76=v78;I v79;v79=8;v77=v79;for(;;){
I v80;v80=v76>=v77;if(v80)break;
{I v81;I v82;v82=0;v81=v82;
I v83;I v84;I v85;v85=0;v83=v85;I v86;v86=8;v84=v86;for(;;){
I v87;v87=v83>=v84;if(v87)break;
{I v88;I v89;I v90;v90=0;v88=v90;I v91;v91=8;v89=v91;for(;;){
I v92;v92=v88>=v89;if(v92)break;
{I v93;I v94;v94=0;I v95;v95=v48==v94;I v96;if(v95){
v96=v76;}else{
v96=v88;}
I v97;v97=(I)((U)v28+v96);v93=v97;
I v98;I v99;v99=1;I v100;v100=v48==v99;I v101;if(v100){
v101=v76;}else{
v101=v83;}
I v102;v102=(I)((U)v37+v101);v98=v102;
I v103;I v104;v104=0;I v105;v105=v48==v104;I v106;if(v105){
v106=v88;}else{
I v107;v107=1;I v108;v108=v48==v107;I v109;if(v108){
v109=v83;}else{
v109=v76;}
v106=v109;}
I v110;v110=(I)((U)v32+v106);v103=v110;
I v111;I v112;v112=f2(ctx,v93,v98,v103);v111=v112;
I v113;I v114;v114=0;I v115;v115=v111!=v114;I v116;if(v115){
I v117;v117=(I)((U)v93+v61);I v118;v118=(I)((U)v98+v66);I v119;v119=(I)((U)v103+v71);I v120;v120=f2(ctx,v117,v118,v119);I v121;v121=0;I v122;v122=v120==v121;v116=v122;}else{
I v123;v123=0;v116=v123;}
v113=v116;
I v124;v124=8;I v125;v125=(I)((U)v83*v124);I v126;v126=(I)((U)v125+v88);I v127;if(v113){
v127=v111;}else{
I v128;v128=0;v127=v128;}
a3[v126]=v127;
I v129;if(v81){
I v130;v130=1;v129=v130;}else{
v129=v113;}
v81=v129;
}next22:;
I v131;v131=1;I v132;v132=(I)((U)v88+v131);v88=v132;}

}next21:;
I v133;v133=1;I v134;v134=(I)((U)v83+v133);v83=v134;}

I v135;v135=!(v81);if(v135){
goto next20;
}

I v136;I v137;I v138;v138=0;v136=v138;I v139;v139=8;v137=v139;for(;;){
I v140;v140=v136>=v137;if(v140)break;
{I v141;I v142;v142=0;v141=v142;
for(;;){
I v143;v143=8;I v144;v144=v141<v143;I v145;v145=!(v144);if(v145)break;
{I v146;I v147;v147=8;I v148;v148=(I)((U)v136*v147);I v149;v149=(I)((U)v148+v141);v146=v149;
I v150;I v151;v151=indexOf(v146,64);I v152;v152=a3[v151];v150=v152;
I v153;v153=0;I v154;v154=v150==v153;if(v154){
I v155;v155=1;I v156;v156=(I)((U)v141+v155);v141=v156;
goto next24;
}

I v157;I v158;v158=1;v157=v158;
for(;;){
I v159;v159=(I)((U)v141+v157);I v160;v160=8;I v161;v161=v159<v160;I v162;if(v161){
I v163;v163=(I)((U)v146+v157);I v164;v164=indexOf(v163,64);I v165;v165=a3[v164];I v166;v166=v165==v150;v162=v166;}else{
I v167;v167=0;v162=v167;}
I v168;v168=!(v162);if(v168)break;
{I v169;v169=1;I v170;v170=(I)((U)v157+v169);v157=v170;
}next25:;
}

I v171;I v172;v172=1;v171=v172;
for(;;){
I v173;v173=(I)((U)v136+v171);I v174;v174=8;I v175;v175=v173<v174;I v176;v176=!(v175);if(v176)break;
{I v177;I v178;v178=1;v177=v178;
I v179;I v180;I v181;v181=0;v179=v181;v180=v157;for(;;){
I v182;v182=v179>=v180;if(v182)break;
{I v183;v183=8;I v184;v184=(I)((U)v171*v183);I v185;v185=(I)((U)v146+v184);I v186;v186=(I)((U)v185+v179);I v187;v187=indexOf(v186,64);I v188;v188=a3[v187];I v189;v189=v188!=v150;if(v189){
I v190;v190=0;v177=v190;
break;
}

}next27:;
I v191;v191=1;I v192;v192=(I)((U)v179+v191);v179=v192;}

I v193;v193=!(v177);if(v193){
break;
}

I v194;v194=1;I v195;v195=(I)((U)v171+v194);v171=v195;
}next26:;
}

I v196;I v197;I v198;v198=0;v196=v198;v197=v171;for(;;){
I v199;v199=v196>=v197;if(v199)break;
{I v200;I v201;I v202;v202=0;v200=v202;v201=v157;for(;;){
I v203;v203=v200>=v201;if(v203)break;
{I v204;v204=8;I v205;v205=(I)((U)v196*v204);I v206;v206=(I)((U)v146+v205);I v207;v207=(I)((U)v206+v200);I v208;v208=indexOf(v207,64);I v209;v209=0;a3[v208]=v209;
}next29:;
I v210;v210=1;I v211;v211=(I)((U)v200+v210);v200=v211;}

}next28:;
I v212;v212=1;I v213;v213=(I)((U)v196+v212);v196=v213;}

I v214;I v215;v215=0;I v216;v216=v48==v215;I v217;if(v216){
I v218;v218=(I)((U)v76+v51);v217=v218;}else{
v217=v141;}
v214=v217;
I v219;I v220;v220=1;I v221;v221=v48==v220;I v222;if(v221){
I v223;v223=(I)((U)v76+v51);v222=v223;}else{
v222=v136;}
v219=v222;
I v224;I v225;v225=0;I v226;v226=v48==v225;I v227;if(v226){
v227=v141;}else{
I v228;v228=1;I v229;v229=v48==v228;I v230;if(v229){
v230=v136;}else{
I v231;v231=(I)((U)v76+v51);v230=v231;}
v227=v230;}
v224=v227;
I v232;v232=2;I v233;v233=(I)((U)v41*v232);I v234;v234=indexOf(v233,6144);I v235;v235=6;I v236;v236=(I)((U)v219<<(v235&31));I v237;v237=v214|v236;I v238;v238=12;I v239;v239=(I)((U)v224<<(v238&31));I v240;v240=v237|v239;I v241;v241=18;I v242;v242=(I)((U)v43<<(v241&31));I v243;v243=v240|v242;I v244;v244=21;I v245;v245=(I)((U)v150<<(v244&31));I v246;v246=v243|v245;a4[v234]=v246;
I v247;v247=2;I v248;v248=(I)((U)v41*v247);I v249;v249=1;I v250;v250=(I)((U)v248+v249);I v251;v251=indexOf(v250,6144);I v252;v252=8;I v253;v253=(I)((U)v171<<(v252&31));I v254;v254=v157|v253;a4[v251]=v254;
I v255;v255=1;I v256;v256=(I)((U)v41+v255);v41=v256;
I v257;v257=(I)((U)v141+v157);v141=v257;
}next24:;
}

}next23:;
I v258;v258=1;I v259;v259=(I)((U)v136+v258);v136=v259;}

}next20:;
I v260;v260=1;I v261;v261=(I)((U)v76+v260);v76=v261;}

}next19:;
I v262;v262=1;I v263;v263=(I)((U)v43+v262);v43=v263;}

I v264;v264=v0;indexOf(v264,8);I v265;I v266;v266=0;v265=v266;I v267;v267=5;I v268;v268=(I)((U)v264>>(v267&31));I v269;v269=5;I v270;v270=(I)((U)v264>>(v269&31));I v271;v271=a1[v270];I v272;v272=1;I v273;v273=(I)((U)v272<<(v264&31));I v274;v274=~(v273);I v275;v275=v271&v274;I v276;v276=(I)((U)v265<<(v264&31));I v277;v277=v275|v276;a1[v268]=v277;
return v41;
stop(4);}
static void f20(VState *ctx){
I v0;v0=!!g8;if(v0){
I v1;v1=g9;I v2;v2=g10;I v3;v3=g11;I v4;v4=0;I v5;v5=f5(ctx,v1,v2,v3,v4);
I v6;v6=0;g8=v6;
}

}
static I f21(VState *ctx,F v0,F v1,F v2,F v3,F v4,F v5){
I v6;F v7;v7=0x1.0000000000000p3f;I v8;v8=f18(ctx,v0,v1,v2,v3,v4,v5,v7);v6=v8;
I v9;v9=0;I v10;v10=v6==v9;I v11;if(v10){
I v12;v12=1;v11=v12;}else{
I v13;v13=2;I v14;v14=v6==v13;v11=v14;}
if(v11){
I v15;v15=-1;return v15;
}

I v16;I v17;v17=g1;I v18;v18=g4;I v19;v19=(I)((U)v17+v18);v16=v19;
I v20;I v21;v21=g2;I v22;v22=g5;I v23;v23=(I)((U)v21+v22);v20=v23;
I v24;I v25;v25=g3;I v26;v26=g6;I v27;v27=(I)((U)v25+v26);v24=v27;
I v28;v28=f0(ctx,v16,v20,v24);I v29;v29=!(v28);I v30;if(v29){
I v31;v31=1;v30=v31;}else{
I v32;v32=f2(ctx,v16,v20,v24);I v33;v33=0;I v34;v34=v32!=v33;v30=v34;}
if(v30){
I v35;v35=-1;return v35;
}

f20(ctx);
g9=v16;
g10=v20;
g11=v24;
I v36;v36=g9;I v37;v37=g10;I v38;v38=g11;I v39;v39=2;I v40;v40=f5(ctx,v36,v37,v38,v39);
I v41;v41=1;g8=v41;
I v42;v42=g10;return v42;
stop(4);}
static I f22(VState *ctx){
f20(ctx);
I v0;v0=1;I v1;v1=0;I v2;v2=2;I v3;v3=6;I v4;v4=1;I v5;v5=7;I v6;v6=3;I v7;v7=f9(ctx,v0,v1,v2,v3,v4,v5,v6);
I v8;v8=1;I v9;v9=1;I v10;v10=2;I v11;v11=2;I v12;v12=3;I v13;v13=3;I v14;v14=1;I v15;v15=f9(ctx,v8,v9,v10,v11,v12,v13,v14);
I v16;v16=2;I v17;v17=1;I v18;v18=2;I v19;v19=4;I v20;v20=f5(ctx,v16,v17,v18,v19);
I v21;v21=5;I v22;v22=1;I v23;v23=2;I v24;v24=1;I v25;v25=f5(ctx,v21,v22,v23,v24);
I v26;v26=3;I v27;v27=1;I v28;v28=4;I v29;v29=1;I v30;v30=f5(ctx,v26,v27,v28,v29);
F v31;v31=0x1.c000000000000p1f;F v32;v32=0x1.a000000000000p2f;F v33;v33=0x1.2000000000000p2f;F v34;v34=0x0.0000000000000p-1022f;F v35;v35=-0x1.0000000000000p0f;F v36;v36=0x0.0000000000000p-1022f;I v37;v37=f21(ctx,v31,v32,v33,v34,v35,v36);return v37;
stop(4);}
static void releaseData(VState *ctx){
}
void vy_reset(VState *ctx){if(!ctx)return;releaseData(ctx);memset(ctx,0,sizeof(*ctx));
g0=0;
g1=0;
g2=0;
g3=0;
g4=0;
g5=0;
g6=0;
g7=0x0.0000000000000p-1022f;
g8=0;
g9=0;
g10=0;
g11=0;
}
VState *vy_new(void){VState *ctx=calloc(1,sizeof *ctx);if(ctx)vy_reset(ctx);return ctx;}
void vy_free(VState *ctx){if(ctx){releaseData(ctx);free(ctx);}}
int vy_error_line(const VState *ctx){return ctx?ctx->line:0;}
int vy_error_column(const VState *ctx){return ctx?ctx->column:0;}
void *vy_buffer(VState *ctx,const char *name,size_t *bytes){
if(bytes)*bytes=0;if(!ctx||!name)return NULL;
if(!strcmp(name,"Pit_cells")){if(bytes)*bytes=sizeof(a0);return a0;}
if(!strcmp(name,"Pit_dirty")){if(bytes)*bytes=sizeof(a1);return a1;}
if(!strcmp(name,"Pit_filled")){if(bytes)*bytes=sizeof(a2);return a2;}
if(!strcmp(name,"Pit_plane")){if(bytes)*bytes=sizeof(a3);return a3;}
if(!strcmp(name,"Pit_faces")){if(bytes)*bytes=sizeof(a4);return a4;}
return NULL;}
void *vy_global(VState *ctx,const char *name){if(!ctx||!name)return NULL;
if(!strcmp(name,"Pit_solid"))return &g0;
if(!strcmp(name,"Pit_hitX"))return &g1;
if(!strcmp(name,"Pit_hitY"))return &g2;
if(!strcmp(name,"Pit_hitZ"))return &g3;
if(!strcmp(name,"Pit_nx"))return &g4;
if(!strcmp(name,"Pit_ny"))return &g5;
if(!strcmp(name,"Pit_nz"))return &g6;
if(!strcmp(name,"Pit_distance"))return &g7;
if(!strcmp(name,"lit"))return &g8;
if(!strcmp(name,"x"))return &g9;
if(!strcmp(name,"y"))return &g10;
if(!strcmp(name,"z"))return &g11;
return NULL;}
int vy_call_Pit_inside(vy_state *ctx, int32_t v0, int32_t v1, int32_t v2, int32_t *out){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(!out)return 4;
if(vy_setjmp(ctx->jump))return ctx->error;
*out=f0(ctx,v0,v1,v2);return 0;}
int vy_call_Pit_index(vy_state *ctx, int32_t v0, int32_t v1, int32_t v2, int32_t *out){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(!out)return 4;
if(vy_setjmp(ctx->jump))return ctx->error;
*out=f1(ctx,v0,v1,v2);return 0;}
int vy_call_Pit_get(vy_state *ctx, int32_t v0, int32_t v1, int32_t v2, int32_t *out){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(!out)return 4;
if(vy_setjmp(ctx->jump))return ctx->error;
*out=f2(ctx,v0,v1,v2);return 0;}
int vy_call_Pit_chunkId(vy_state *ctx, int32_t v0, int32_t v1, int32_t v2, int32_t *out){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(!out)return 4;
if(vy_setjmp(ctx->jump))return ctx->error;
*out=f3(ctx,v0,v1,v2);return 0;}
int vy_call_Pit_set(vy_state *ctx, int32_t v0, int32_t v1, int32_t v2, int32_t v3, int32_t *out){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(!out)return 4;
if(vy_setjmp(ctx->jump))return ctx->error;
*out=f5(ctx,v0,v1,v2,v3);return 0;}
int vy_call_Pit_markAll(vy_state *ctx){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(vy_setjmp(ctx->jump))return ctx->error;
f6(ctx);return 0;}
int vy_call_Pit_rebuild(vy_state *ctx){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(vy_setjmp(ctx->jump))return ctx->error;
f7(ctx);return 0;}
int vy_call_Pit_replace(vy_state *ctx, int32_t v0, int32_t v1, int32_t v2, int32_t v3, int32_t v4, int32_t v5, int32_t v6, int32_t v7, int32_t *out){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(!out)return 4;
if(vy_setjmp(ctx->jump))return ctx->error;
*out=f8(ctx,v0,v1,v2,v3,v4,v5,v6,v7);return 0;}
int vy_call_Pit_fill(vy_state *ctx, int32_t v0, int32_t v1, int32_t v2, int32_t v3, int32_t v4, int32_t v5, int32_t v6, int32_t *out){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(!out)return 4;
if(vy_setjmp(ctx->jump))return ctx->error;
*out=f9(ctx,v0,v1,v2,v3,v4,v5,v6);return 0;}
int vy_call_Pit_ball(vy_state *ctx, int32_t v0, int32_t v1, int32_t v2, int32_t v3, int32_t v4, int32_t *out){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(!out)return 4;
if(vy_setjmp(ctx->jump))return ctx->error;
*out=f10(ctx,v0,v1,v2,v3,v4);return 0;}
int vy_call_Pit_line(vy_state *ctx, int32_t v0, int32_t v1, int32_t v2, int32_t v3, int32_t v4, int32_t v5, int32_t v6, int32_t *out){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(!out)return 4;
if(vy_setjmp(ctx->jump))return ctx->error;
*out=f11(ctx,v0,v1,v2,v3,v4,v5,v6);return 0;}
int vy_call_Pit_count(vy_state *ctx, int32_t v0, int32_t *out){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(!out)return 4;
if(vy_setjmp(ctx->jump))return ctx->error;
*out=f12(ctx,v0);return 0;}
int vy_call_Pit_top(vy_state *ctx, int32_t v0, int32_t v1, int32_t *out){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(!out)return 4;
if(vy_setjmp(ctx->jump))return ctx->error;
*out=f13(ctx,v0,v1);return 0;}
int vy_call_Pit_neighbors(vy_state *ctx, int32_t v0, int32_t v1, int32_t v2, int32_t *out){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(!out)return 4;
if(vy_setjmp(ctx->jump))return ctx->error;
*out=f14(ctx,v0,v1,v2);return 0;}
int vy_call_Pit_overlaps(vy_state *ctx, float v0, float v1, float v2, float v3, float v4, float v5, int32_t *out){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(!out)return 4;
if(vy_setjmp(ctx->jump))return ctx->error;
*out=f15(ctx,v0,v1,v2,v3,v4,v5);return 0;}
int vy_call_Pit_noise(vy_state *ctx, float v0, float v1, int32_t v2, float *out){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(!out)return 4;
if(vy_setjmp(ctx->jump))return ctx->error;
*out=f17(ctx,v0,v1,v2);return 0;}
int vy_call_Pit_pick(vy_state *ctx, float v0, float v1, float v2, float v3, float v4, float v5, float v6, int32_t *out){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(!out)return 4;
if(vy_setjmp(ctx->jump))return ctx->error;
*out=f18(ctx,v0,v1,v2,v3,v4,v5,v6);return 0;}
int vy_call_Pit_mesh(vy_state *ctx, int32_t v0, int32_t *out){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(!out)return 4;
if(vy_setjmp(ctx->jump))return ctx->error;
*out=f19(ctx,v0);return 0;}
int vy_call_remove(vy_state *ctx){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(vy_setjmp(ctx->jump))return ctx->error;
f20(ctx);return 0;}
int vy_call_place(vy_state *ctx, float v0, float v1, float v2, float v3, float v4, float v5, int32_t *out){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(!out)return 4;
if(vy_setjmp(ctx->jump))return ctx->error;
*out=f21(ctx,v0,v1,v2,v3,v4,v5);return 0;}
int vy_call_main(vy_state *ctx, int32_t *out){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(!out)return 4;
if(vy_setjmp(ctx->jump))return ctx->error;
*out=f22(ctx);return 0;}
const char *vy_manifest(void){return "{\042version\042:\0420.4.0\042,\042worlds\042:[{\042name\042:\042Pit\042,\042width\042:16,\042height\042:16,\042depth\042:16,\042side\042:8,\042chunks\042:8,\042chunkX\042:2,\042chunkY\042:2,\042chunkZ\042:2,\042palette\042:[\042air\042,\042stone\042,\042torch\042,\042slate\042,\042ore\042]}],\042compute\042:[],\042networks\042:[],\042kernels\042:[],\042optimizations\042:[{\042fn\042:\042Pit_rebuild\042,\042kind\042:\042proved-bounds\042},{\042fn\042:\042Pit_count\042,\042kind\042:\042proved-bounds\042},{\042fn\042:\042Pit_mesh\042,\042kind\042:\042proved-bounds\042}],\042memory\042:65536,\042arrays\042:[{\042name\042:\042Pit_cells\042,\042ty\042:\042int\042,\042kind\042:\042buffer\042,\042storage\042:\042byte\042,\042size\042:4096,\042offset\042:0,\042bytes\042:4096},{\042name\042:\042Pit_dirty\042,\042ty\042:\042bool\042,\042kind\042:\042mask\042,\042size\042:8,\042offset\042:4096,\042bytes\042:16},{\042name\042:\042Pit_filled\042,\042ty\042:\042int\042,\042kind\042:\042buffer\042,\042size\042:8,\042offset\042:4112,\042bytes\042:32},{\042name\042:\042Pit_plane\042,\042ty\042:\042int\042,\042kind\042:\042buffer\042,\042size\042:64,\042offset\042:4144,\042bytes\042:256},{\042name\042:\042Pit_faces\042,\042ty\042:\042int\042,\042kind\042:\042buffer\042,\042size\042:6144,\042offset\042:4400,\042bytes\042:24576}],\042globals\042:[{\042name\042:\042Pit_solid\042,\042ty\042:\042int\042},{\042name\042:\042Pit_hitX\042,\042ty\042:\042int\042},{\042name\042:\042Pit_hitY\042,\042ty\042:\042int\042},{\042name\042:\042Pit_hitZ\042,\042ty\042:\042int\042},{\042name\042:\042Pit_nx\042,\042ty\042:\042int\042},{\042name\042:\042Pit_ny\042,\042ty\042:\042int\042},{\042name\042:\042Pit_nz\042,\042ty\042:\042int\042},{\042name\042:\042Pit_distance\042,\042ty\042:\042real\042},{\042name\042:\042lit\042,\042ty\042:\042bool\042},{\042name\042:\042x\042,\042ty\042:\042int\042},{\042name\042:\042y\042,\042ty\042:\042int\042},{\042name\042:\042z\042,\042ty\042:\042int\042}],\042footprint\042:{\042payload\042:28961,\042alignment\042:15,\042pages\042:1,\042unused\042:36560,\042globals\042:48},\042functions\042:[{\042name\042:\042Pit_inside\042,\042result\042:\042bool\042,\042params\042:[{\042name\042:\042x\042,\042type\042:\042int\042},{\042name\042:\042y\042,\042type\042:\042int\042},{\042name\042:\042z\042,\042type\042:\042int\042}]},{\042name\042:\042Pit_index\042,\042result\042:\042int\042,\042params\042:[{\042name\042:\042x\042,\042type\042:\042int\042},{\042name\042:\042y\042,\042type\042:\042int\042},{\042name\042:\042z\042,\042type\042:\042int\042}]},{\042name\042:\042Pit_get\042,\042result\042:\042int\042,\042params\042:[{\042name\042:\042x\042,\042type\042:\042int\042},{\042name\042:\042y\042,\042type\042:\042int\042},{\042name\042:\042z\042,\042type\042:\042int\042}]},{\042name\042:\042Pit_chunkId\042,\042result\042:\042int\042,\042params\042:[{\042name\042:\042x\042,\042type\042:\042int\042},{\042name\042:\042y\042,\042type\042:\042int\042},{\042name\042:\042z\042,\042type\042:\042int\042}]},{\042name\042:\042Pit_set\042,\042result\042:\042bool\042,\042params\042:[{\042name\042:\042x\042,\042type\042:\042int\042},{\042name\042:\042y\042,\042type\042:\042int\042},{\042name\042:\042z\042,\042type\042:\042int\042},{\042name\042:\042id\042,\042type\042:\042int\042}]},{\042name\042:\042Pit_markAll\042,\042result\042:\042void\042,\042params\042:[]},{\042name\042:\042Pit_rebuild\042,\042result\042:\042void\042,\042params\042:[]},{\042name\042:\042Pit_replace\042,\042result\042:\042int\042,\042params\042:[{\042name\042:\042x0\042,\042type\042:\042int\042},{\042name\042:\042y0\042,\042type\042:\042int\042},{\042name\042:\042z0\042,\042type\042:\042int\042},{\042name\042:\042x1\042,\042type\042:\042int\042},{\042name\042:\042y1\042,\042type\042:\042int\042},{\042name\042:\042z1\042,\042type\042:\042int\042},{\042name\042:\042old\042,\042type\042:\042int\042},{\042name\042:\042id\042,\042type\042:\042int\042}]},{\042name\042:\042Pit_fill\042,\042result\042:\042int\042,\042params\042:[{\042name\042:\042x0\042,\042type\042:\042int\042},{\042name\042:\042y0\042,\042type\042:\042int\042},{\042name\042:\042z0\042,\042type\042:\042int\042},{\042name\042:\042x1\042,\042type\042:\042int\042},{\042name\042:\042y1\042,\042type\042:\042int\042},{\042name\042:\042z1\042,\042type\042:\042int\042},{\042name\042:\042id\042,\042type\042:\042int\042}]},{\042name\042:\042Pit_ball\042,\042result\042:\042int\042,\042params\042:[{\042name\042:\042x\042,\042type\042:\042int\042},{\042name\042:\042y\042,\042type\042:\042int\042},{\042name\042:\042z\042,\042type\042:\042int\042},{\042name\042:\042r\042,\042type\042:\042int\042},{\042name\042:\042id\042,\042type\042:\042int\042}]},{\042name\042:\042Pit_line\042,\042result\042:\042int\042,\042params\042:[{\042name\042:\042x0\042,\042type\042:\042int\042},{\042name\042:\042y0\042,\042type\042:\042int\042},{\042name\042:\042z0\042,\042type\042:\042int\042},{\042name\042:\042x1\042,\042type\042:\042int\042},{\042name\042:\042y1\042,\042type\042:\042int\042},{\042name\042:\042z1\042,\042type\042:\042int\042},{\042name\042:\042id\042,\042type\042:\042int\042}]},{\042name\042:\042Pit_count\042,\042result\042:\042int\042,\042params\042:[{\042name\042:\042id\042,\042type\042:\042int\042}]},{\042name\042:\042Pit_top\042,\042result\042:\042int\042,\042params\042:[{\042name\042:\042x\042,\042type\042:\042int\042},{\042name\042:\042z\042,\042type\042:\042int\042}]},{\042name\042:\042Pit_neighbors\042,\042result\042:\042int\042,\042params\042:[{\042name\042:\042x\042,\042type\042:\042int\042},{\042name\042:\042y\042,\042type\042:\042int\042},{\042name\042:\042z\042,\042type\042:\042int\042}]},{\042name\042:\042Pit_overlaps\042,\042result\042:\042bool\042,\042params\042:[{\042name\042:\042x0\042,\042type\042:\042real\042},{\042name\042:\042y0\042,\042type\042:\042real\042},{\042name\042:\042z0\042,\042type\042:\042real\042},{\042name\042:\042x1\042,\042type\042:\042real\042},{\042name\042:\042y1\042,\042type\042:\042real\042},{\042name\042:\042z1\042,\042type\042:\042real\042}]},{\042name\042:\042Pit_noise\042,\042result\042:\042real\042,\042params\042:[{\042name\042:\042x\042,\042type\042:\042real\042},{\042name\042:\042z\042,\042type\042:\042real\042},{\042name\042:\042seed\042,\042type\042:\042int\042}]},{\042name\042:\042Pit_pick\042,\042result\042:\042int\042,\042params\042:[{\042name\042:\042ox\042,\042type\042:\042real\042},{\042name\042:\042oy\042,\042type\042:\042real\042},{\042name\042:\042oz\042,\042type\042:\042real\042},{\042name\042:\042dx\042,\042type\042:\042real\042},{\042name\042:\042dy\042,\042type\042:\042real\042},{\042name\042:\042dz\042,\042type\042:\042real\042},{\042name\042:\042reach\042,\042type\042:\042real\042}]},{\042name\042:\042Pit_mesh\042,\042result\042:\042int\042,\042params\042:[{\042name\042:\042chunk\042,\042type\042:\042int\042}]},{\042name\042:\042remove\042,\042result\042:\042void\042,\042params\042:[]},{\042name\042:\042place\042,\042result\042:\042int\042,\042params\042:[{\042name\042:\042ox\042,\042type\042:\042real\042},{\042name\042:\042oy\042,\042type\042:\042real\042},{\042name\042:\042oz\042,\042type\042:\042real\042},{\042name\042:\042dx\042,\042type\042:\042real\042},{\042name\042:\042dy\042,\042type\042:\042real\042},{\042name\042:\042dz\042,\042type\042:\042real\042}]},{\042name\042:\042main\042,\042result\042:\042int\042,\042params\042:[]}],\042imports\042:[],\042packets\042:[],\042tests\042:[],\042library\042:{\042abi\042:1,\042prefix\042:\042vy\042,\042functions\042:[{\042name\042:\042Pit_inside\042,\042cName\042:\042vy_call_Pit_inside\042},{\042name\042:\042Pit_index\042,\042cName\042:\042vy_call_Pit_index\042},{\042name\042:\042Pit_get\042,\042cName\042:\042vy_call_Pit_get\042},{\042name\042:\042Pit_chunkId\042,\042cName\042:\042vy_call_Pit_chunkId\042},{\042name\042:\042Pit_set\042,\042cName\042:\042vy_call_Pit_set\042},{\042name\042:\042Pit_markAll\042,\042cName\042:\042vy_call_Pit_markAll\042},{\042name\042:\042Pit_rebuild\042,\042cName\042:\042vy_call_Pit_rebuild\042},{\042name\042:\042Pit_replace\042,\042cName\042:\042vy_call_Pit_replace\042},{\042name\042:\042Pit_fill\042,\042cName\042:\042vy_call_Pit_fill\042},{\042name\042:\042Pit_ball\042,\042cName\042:\042vy_call_Pit_ball\042},{\042name\042:\042Pit_line\042,\042cName\042:\042vy_call_Pit_line\042},{\042name\042:\042Pit_count\042,\042cName\042:\042vy_call_Pit_count\042},{\042name\042:\042Pit_top\042,\042cName\042:\042vy_call_Pit_top\042},{\042name\042:\042Pit_neighbors\042,\042cName\042:\042vy_call_Pit_neighbors\042},{\042name\042:\042Pit_overlaps\042,\042cName\042:\042vy_call_Pit_overlaps\042},{\042name\042:\042Pit_noise\042,\042cName\042:\042vy_call_Pit_noise\042},{\042name\042:\042Pit_pick\042,\042cName\042:\042vy_call_Pit_pick\042},{\042name\042:\042Pit_mesh\042,\042cName\042:\042vy_call_Pit_mesh\042},{\042name\042:\042remove\042,\042cName\042:\042vy_call_remove\042},{\042name\042:\042place\042,\042cName\042:\042vy_call_place\042},{\042name\042:\042main\042,\042cName\042:\042vy_call_main\042}]}}";}
