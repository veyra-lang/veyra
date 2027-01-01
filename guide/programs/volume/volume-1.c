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
F scalar3;
#define g3 (ctx->scalar3)
F scalar4;
#define g4 (ctx->scalar4)
F scalar5;
#define g5 (ctx->scalar5)
F scalar6;
#define g6 (ctx->scalar6)
I scalar7;
#define g7 (ctx->scalar7)
_Alignas(16) F data0[49152];
#define a0 (ctx->data0)
_Alignas(16) uint8_t data1[49152];
#define a1 (ctx->data1)
_Alignas(16) I data2[4];
#define a2 (ctx->data2)
_Alignas(16) I data3[96];
#define a3 (ctx->data3)
_Alignas(16) F data4[2187];
#define a4 (ctx->data4)
_Alignas(16) F data5[2187];
#define a5 (ctx->data5)
_Alignas(16) uint8_t data6[729];
#define a6 (ctx->data6)
_Alignas(16) I data7[10368];
#define a7 (ctx->data7)
_Alignas(16) I data8[729];
#define a8 (ctx->data8)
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
static F f3(VState *ctx,I v0,I v1,I v2);
static I f4(VState *ctx,I v0,I v1,I v2);
static void f5(VState *ctx,I v0,I v1,I v2,I v3,I v4,I v5);
static void f6(VState *ctx);
static I f7(VState *ctx,I v0);
static I f8(VState *ctx,I v0,I v1,F v2,I v3);
static I f9(VState *ctx,I v0,I v1,I v2,F v3,I v4);
static void f10(VState *ctx);
static F f11(VState *ctx,F v0,F v1,F v2);
static I f12(VState *ctx,F v0,F v1,F v2,F v3,F v4,F v5,F v6);
static I f13(VState *ctx,F v0,F v1,F v2,F v3,F v4,F v5,F v6,I v7,I v8);
static I f14(VState *ctx,F v0,F v1,F v2,F v3,I v4);
static I f15(VState *ctx,F v0,F v1,F v2,F v3);
static I f16(VState *ctx,F v0,F v1,F v2,F v3,I v4);
static I f17(VState *ctx,F v0,F v1,F v2,F v3,F v4,F v5,F v6,I v7);
static I f18(VState *ctx,F v0,F v1,F v2,F v3,F v4,F v5,F v6);
static I f19(VState *ctx,I v0,I v1,I v2,I v3,I v4);
static void f20(VState *ctx,I v0,I v1,I v2,I v3,I v4,I v5,I v6);
static I f21(VState *ctx,I v0,I v1);
static I f22(VState *ctx);
static I f0(VState *ctx,I v0,I v1,I v2){
I v3;v3=0;I v4;v4=v0>=v3;I v5;if(v4){
I v6;v6=48;I v7;v7=v0<v6;v5=v7;}else{
I v8;v8=0;v5=v8;}
I v9;if(v5){
I v10;v10=0;I v11;v11=v1>=v10;v9=v11;}else{
I v12;v12=0;v9=v12;}
I v13;if(v9){
I v14;v14=32;I v15;v15=v1<v14;v13=v15;}else{
I v16;v16=0;v13=v16;}
I v17;if(v13){
I v18;v18=0;I v19;v19=v2>=v18;v17=v19;}else{
I v20;v20=0;v17=v20;}
I v21;if(v17){
I v22;v22=32;I v23;v23=v2<v22;v21=v23;}else{
I v24;v24=0;v21=v24;}
return v21;stop(4);}
static I f1(VState *ctx,I v0,I v1,I v2){
I v3;v3=48;I v4;v4=32;I v5;v5=(I)((U)v4*v1);I v6;v6=(I)((U)v2+v5);I v7;v7=(I)((U)v3*v6);I v8;v8=(I)((U)v0+v7);return v8;stop(4);}
static I f2(VState *ctx,I v0,I v1,I v2){
I v3;v3=f0(ctx,v0,v1,v2);I v4;v4=!(v3);if(v4){
I v5;v5=-1;return v5;
}

I v6;v6=3;I v7;v7=v0>>(v6&31);I v8;v8=6;I v9;v9=3;I v10;v10=v2>>(v9&31);I v11;v11=4;I v12;v12=3;I v13;v13=v1>>(v12&31);I v14;v14=(I)((U)v11*v13);I v15;v15=(I)((U)v10+v14);I v16;v16=(I)((U)v8*v15);I v17;v17=(I)((U)v7+v16);return v17;
stop(4);}
static F f3(VState *ctx,I v0,I v1,I v2){
I v3;v3=f0(ctx,v0,v1,v2);I v4;v4=!(v3);if(v4){
F v5;v5=0x0.0000000000000p-1022f;return v5;
}

I v6;v6=f1(ctx,v0,v1,v2);I v7;v7=indexOf(v6,49152);F v8;v8=a0[v7];return v8;
stop(4);}
static I f4(VState *ctx,I v0,I v1,I v2){
I v3;v3=f0(ctx,v0,v1,v2);I v4;v4=!(v3);if(v4){
I v5;v5=0;return v5;
}

I v6;v6=f1(ctx,v0,v1,v2);I v7;v7=indexOf(v6,49152);I v8;v8=a1[v7];return v8;
stop(4);}
static void f5(VState *ctx,I v0,I v1,I v2,I v3,I v4,I v5){
I v6;I v7;v7=0;I v8;v8=g7;I v9;v9=(I)((U)v0-v8);I v10;v10=high(v7,v9);I v11;v11=3;I v12;v12=v10>>(v11&31);v6=v12;
I v13;I v14;v14=0;I v15;v15=g7;I v16;v16=(I)((U)v1-v15);I v17;v17=high(v14,v16);I v18;v18=3;I v19;v19=v17>>(v18&31);v13=v19;
I v20;I v21;v21=0;I v22;v22=g7;I v23;v23=(I)((U)v2-v22);I v24;v24=high(v21,v23);I v25;v25=3;I v26;v26=v24>>(v25&31);v20=v26;
I v27;I v28;v28=47;I v29;v29=g7;I v30;v30=(I)((U)v3+v29);I v31;v31=low(v28,v30);I v32;v32=3;I v33;v33=v31>>(v32&31);v27=v33;
I v34;I v35;v35=31;I v36;v36=g7;I v37;v37=(I)((U)v4+v36);I v38;v38=low(v35,v37);I v39;v39=3;I v40;v40=v38>>(v39&31);v34=v40;
I v41;I v42;v42=31;I v43;v43=g7;I v44;v44=(I)((U)v5+v43);I v45;v45=low(v42,v44);I v46;v46=3;I v47;v47=v45>>(v46&31);v41=v47;
I v48;I v49;v48=v13;v49=v34;for(;;){
I v50;v50=v48>v49;if(v50)break;
{I v51;I v52;v51=v20;v52=v41;for(;;){
I v53;v53=v51>v52;if(v53)break;
{I v54;I v55;v55=6;I v56;v56=4;I v57;v57=(I)((U)v56*v48);I v58;v58=(I)((U)v51+v57);I v59;v59=(I)((U)v55*v58);v54=v59;
I v60;I v61;v60=v6;v61=v27;for(;;){
I v62;v62=v60>v61;if(v62)break;
{I v63;I v64;v64=(I)((U)v54+v60);v63=v64;indexOf(v63,96);I v65;I v66;v66=1;v65=v66;I v67;v67=5;I v68;v68=(I)((U)v63>>(v67&31));I v69;v69=5;I v70;v70=(I)((U)v63>>(v69&31));I v71;v71=a2[v70];I v72;v72=1;I v73;v73=(I)((U)v72<<(v63&31));I v74;v74=~(v73);I v75;v75=v71&v74;I v76;v76=(I)((U)v65<<(v63&31));I v77;v77=v75|v76;a2[v68]=v77;
}next3:;
I v78;v78=v60==v61;if(v78)break;
I v79;v79=1;I v80;v80=(I)((U)v60+v79);v60=v80;}

}next2:;
I v81;v81=v51==v52;if(v81)break;
I v82;v82=1;I v83;v83=(I)((U)v51+v82);v51=v83;}

}next1:;
I v84;v84=v48==v49;if(v84)break;
I v85;v85=1;I v86;v86=(I)((U)v48+v85);v48=v86;}

}
static void f6(VState *ctx){
I v0;I v1;I v2;v2=0;v0=v2;I v3;v3=96;v1=v3;for(;;){
I v4;v4=v0>=v1;if(v4)break;
{I v5;v5=v0;indexOf(v5,96);I v6;I v7;v7=1;v6=v7;I v8;v8=5;I v9;v9=(I)((U)v5>>(v8&31));I v10;v10=5;I v11;v11=(I)((U)v5>>(v10&31));I v12;v12=a2[v11];I v13;v13=1;I v14;v14=(I)((U)v13<<(v5&31));I v15;v15=~(v14);I v16;v16=v12&v15;I v17;v17=(I)((U)v6<<(v5&31));I v18;v18=v16|v17;a2[v9]=v18;
}next4:;
I v19;v19=1;I v20;v20=(I)((U)v0+v19);v0=v20;}

}
static I f7(VState *ctx,I v0){
I v1;v1=1;I v2;v2=v0>=v1;I v3;if(v2){
I v4;v4=8;I v5;v5=v0<=v4;v3=v5;}else{
I v6;v6=0;v3=v6;}
I v7;if(v3){
I v8;v8=1;I v9;v9=(I)((U)v0-v8);I v10;v10=v0&v9;I v11;v11=0;I v12;v12=v10==v11;v7=v12;}else{
I v13;v13=0;v7=v13;}
I v14;v14=!(v7);if(v14){
I v15;v15=0;return v15;
}

I v16;v16=g7;I v17;v17=v0!=v16;if(v17){
f6(ctx);
g7=v0;
}

I v18;v18=1;return v18;
stop(4);}
static I f8(VState *ctx,I v0,I v1,F v2,I v3){
I v4;I v5;v5=indexOf(v0,49152);I v6;v6=a1[v5];v4=v6;
I v7;F v8;v8=0x1.0000000000000p-1f;I v9;v9=v2>=v8;I v10;if(v9){
v10=v3;}else{
I v11;v11=0;v10=v11;}
v7=v10;
I v12;v12=v4==v7;I v13;if(v12){
I v14;v14=indexOf(v0,49152);F v15;v15=a0[v14];I v16;v16=v15==v2;v13=v16;}else{
I v17;v17=0;v13=v17;}
if(v13){
I v18;v18=0;return v18;
}

I v19;I v20;v20=0;I v21;v21=v7!=v20;I v22;v22=toInt(v21);I v23;v23=0;I v24;v24=v4!=v23;I v25;v25=toInt(v24);I v26;v26=(I)((U)v22-v25);v19=v26;
I v27;v27=g0;I v28;v28=(I)((U)v27+v19);g0=v28;
I v29;v29=indexOf(v1,96);I v30;v30=a3[v29];I v31;v31=(I)((U)v30+v19);a3[v29]=v31;
I v32;v32=indexOf(v0,49152);a1[v32]=v7;
I v33;v33=indexOf(v0,49152);a0[v33]=v2;
I v34;v34=1;return v34;
stop(4);}
static I f9(VState *ctx,I v0,I v1,I v2,F v3,I v4){
I v5;v5=f0(ctx,v0,v1,v2);I v6;if(v5){
F v7;v7=0x0.0000000000000p-1022f;I v8;v8=v3>=v7;v6=v8;}else{
I v9;v9=0;v6=v9;}
I v10;if(v6){
F v11;v11=0x1.0000000000000p0f;I v12;v12=v3<=v11;v10=v12;}else{
I v13;v13=0;v10=v13;}
I v14;v14=!(v10);if(v14){
I v15;v15=0;return v15;
}

I v16;v16=0;I v17;v17=v4>=v16;I v18;if(v17){
I v19;v19=3;I v20;v20=v4<v19;v18=v20;}else{
I v21;v21=0;v18=v21;}
I v22;if(v18){
I v23;v23=0;I v24;v24=v4>v23;I v25;if(v24){
I v26;v26=1;v25=v26;}else{
F v27;v27=0x1.0000000000000p-1f;I v28;v28=v3<v27;v25=v28;}
v22=v25;}else{
I v29;v29=0;v22=v29;}
I v30;v30=!(v22);if(v30){
I v31;v31=0;return v31;
}

I v32;I v33;v33=f1(ctx,v0,v1,v2);v32=v33;
I v34;v34=indexOf(v32,49152);F v35;v35=a0[v34];I v36;v36=v3==v35;I v37;if(v36){
F v38;v38=0x1.0000000000000p-1f;I v39;v39=v3<v38;I v40;if(v39){
I v41;v41=1;v40=v41;}else{
I v42;v42=indexOf(v32,49152);I v43;v43=a1[v42];I v44;v44=v4==v43;v40=v44;}
v37=v40;}else{
I v45;v45=0;v37=v45;}
if(v37){
I v46;v46=0;return v46;
}

I v47;I v48;v48=f2(ctx,v0,v1,v2);v47=v48;
I v49;I v50;v50=g7;v49=v50;
I v51;I v52;v52=7;v51=v52;
I v53;I v54;v54=v0&v51;v53=v54;
I v55;I v56;v56=v1&v51;v55=v56;
I v57;I v58;v58=v2&v51;v57=v58;
I v59;v59=low(v55,v57);I v60;v60=low(v53,v59);I v61;v61=v60<v49;I v62;if(v61){
I v63;v63=1;v62=v63;}else{
I v64;v64=high(v55,v57);I v65;v65=high(v53,v64);I v66;v66=(I)((U)v51-v49);I v67;v67=v65>v66;v62=v67;}
if(v62){
f5(ctx,v0,v1,v2,v0,v1,v2);
}else{
I v68;v68=v47;indexOf(v68,96);I v69;I v70;v70=1;v69=v70;I v71;v71=5;I v72;v72=(I)((U)v68>>(v71&31));I v73;v73=5;I v74;v74=(I)((U)v68>>(v73&31));I v75;v75=a2[v74];I v76;v76=1;I v77;v77=(I)((U)v76<<(v68&31));I v78;v78=~(v77);I v79;v79=v75&v78;I v80;v80=(I)((U)v69<<(v68&31));I v81;v81=v79|v80;a2[v72]=v81;
}

I v82;v82=f8(ctx,v32,v47,v3,v4);I v83;v83=0;I v84;v84=v82>v83;return v84;
stop(4);}
static void f10(VState *ctx){
f6(ctx);
I v0;I v1;I v2;v2=0;v0=v2;I v3;v3=32;v1=v3;for(;;){
I v4;v4=v0>=v1;if(v4)break;
{I v5;I v6;I v7;v7=0;v5=v7;I v8;v8=32;v6=v8;for(;;){
I v9;v9=v5>=v6;if(v9)break;
{I v10;I v11;v11=0;I v12;v12=f1(ctx,v11,v0,v5);v10=v12;
I v13;I v14;I v15;v15=0;v13=v15;I v16;v16=48;v14=v16;for(;;){
I v17;v17=v13>=v14;if(v17)break;
{I v18;v18=(I)((U)v10+v13);I v19;v19=indexOf(v18,49152);F v20;v20=a0[v19];F v21;v21=0x0.0000000000000p-1022f;I v22;v22=v20!=v21;if(v22){
I v23;v23=(I)((U)v10+v13);I v24;v24=f2(ctx,v13,v0,v5);F v25;v25=0x0.0000000000000p-1022f;I v26;v26=0;I v27;v27=f8(ctx,v23,v24,v25,v26);
}

}next7:;
I v28;v28=1;I v29;v29=(I)((U)v13+v28);v13=v29;}

}next6:;
I v30;v30=1;I v31;v31=(I)((U)v5+v30);v5=v31;}

}next5:;
I v32;v32=1;I v33;v33=(I)((U)v0+v32);v0=v33;}

}
static F f11(VState *ctx,F v0,F v1,F v2){
F v3;v3=-0x1.0000000000000p0f;I v4;v4=v0>=v3;I v5;if(v4){
F v6;v6=-0x1.0000000000000p0f;I v7;v7=v1>=v6;v5=v7;}else{
I v8;v8=0;v5=v8;}
I v9;if(v5){
F v10;v10=-0x1.0000000000000p0f;I v11;v11=v2>=v10;v9=v11;}else{
I v12;v12=0;v9=v12;}
I v13;if(v9){
F v14;v14=0x1.8000000000000p5f;I v15;v15=v0<v14;v13=v15;}else{
I v16;v16=0;v13=v16;}
I v17;if(v13){
F v18;v18=0x1.0000000000000p5f;I v19;v19=v1<v18;v17=v19;}else{
I v20;v20=0;v17=v20;}
I v21;if(v17){
F v22;v22=0x1.0000000000000p5f;I v23;v23=v2<v22;v21=v23;}else{
I v24;v24=0;v21=v24;}
I v25;v25=!(v21);if(v25){
F v26;v26=0x0.0000000000000p-1022f;return v26;
}

I v27;F v28;v28=floor(v0);I v29;v29=toInt(v28);v27=v29;
I v30;F v31;v31=floor(v1);I v32;v32=toInt(v31);v30=v32;
I v33;F v34;v34=floor(v2);I v35;v35=toInt(v34);v33=v35;
F v36;F v37;v37=(F)(v27);F v38;v38=v0-v37;v36=v38;
F v39;F v40;v40=(F)(v30);F v41;v41=v1-v40;v39=v41;
F v42;F v43;v43=(F)(v33);F v44;v44=v2-v43;v42=v44;
F v45;F v46;v46=f3(ctx,v27,v30,v33);F v47;v47=v46;I v48;v48=1;I v49;v49=(I)((U)v27+v48);F v50;v50=f3(ctx,v49,v30,v33);F v51;v51=v50-v47;F v52;v52=v51*v36;F v53;v53=v47+v52;v45=v53;
F v54;I v55;v55=1;I v56;v56=(I)((U)v33+v55);F v57;v57=f3(ctx,v27,v30,v56);F v58;v58=v57;I v59;v59=1;I v60;v60=(I)((U)v27+v59);I v61;v61=1;I v62;v62=(I)((U)v33+v61);F v63;v63=f3(ctx,v60,v30,v62);F v64;v64=v63-v58;F v65;v65=v64*v36;F v66;v66=v58+v65;v54=v66;
F v67;I v68;v68=1;I v69;v69=(I)((U)v30+v68);F v70;v70=f3(ctx,v27,v69,v33);F v71;v71=v70;I v72;v72=1;I v73;v73=(I)((U)v27+v72);I v74;v74=1;I v75;v75=(I)((U)v30+v74);F v76;v76=f3(ctx,v73,v75,v33);F v77;v77=v76-v71;F v78;v78=v77*v36;F v79;v79=v71+v78;v67=v79;
F v80;I v81;v81=1;I v82;v82=(I)((U)v30+v81);I v83;v83=1;I v84;v84=(I)((U)v33+v83);F v85;v85=f3(ctx,v27,v82,v84);F v86;v86=v85;I v87;v87=1;I v88;v88=(I)((U)v27+v87);I v89;v89=1;I v90;v90=(I)((U)v30+v89);I v91;v91=1;I v92;v92=(I)((U)v33+v91);F v93;v93=f3(ctx,v88,v90,v92);F v94;v94=v93-v86;F v95;v95=v94*v36;F v96;v96=v86+v95;v80=v96;
F v97;v97=v45;F v98;v98=v54-v97;F v99;v99=v98*v42;F v100;v100=v97+v99;F v101;v101=v100;F v102;v102=v67;F v103;v103=v80-v102;F v104;v104=v103*v42;F v105;v105=v102+v104;F v106;v106=v105-v101;F v107;v107=v106*v39;F v108;v108=v101+v107;return v108;
stop(4);}
static I f12(VState *ctx,F v0,F v1,F v2,F v3,F v4,F v5,F v6){
F v7;v7=-0x1.0000000000000p0f;g6=v7;
F v8;F v9;v9=v3*v3;F v10;v10=v4*v4;F v11;v11=v9+v10;F v12;v12=v5*v5;F v13;v13=v11+v12;F v14;v14=sqrtf(v13);v8=v14;
F v15;v15=0x1.0c6f7a0000000p-20f;I v16;v16=v8>v15;I v17;if(v16){
F v18;v18=0x1.d1a94a0000000p39f;I v19;v19=v8<v18;v17=v19;}else{
I v20;v20=0;v17=v20;}
I v21;if(v17){
F v22;v22=0x0.0000000000000p-1022f;I v23;v23=v6>=v22;v21=v23;}else{
I v24;v24=0;v21=v24;}
I v25;if(v21){
F v26;v26=0x1.0000000000000p13f;I v27;v27=v6<=v26;v25=v27;}else{
I v28;v28=0;v25=v28;}
I v29;v29=!(v25);if(v29){
I v30;v30=0;return v30;
}

F v31;F v32;v32=v3/v8;v31=v32;
F v33;F v34;v34=v4/v8;v33=v34;
F v35;F v36;v36=v5/v8;v35=v36;
F v37;F v38;v38=0x0.0000000000000p-1022f;v37=v38;
F v39;F v40;v40=0x0.0000000000000p-1022f;v39=v40;
I v41;F v42;v42=f11(ctx,v0,v1,v2);F v43;v43=0x1.0000000000000p-1f;I v44;v44=v42>=v43;v41=v44;
for(;;){
I v45;v45=v37<v6;I v46;v46=!(v45);if(v46)break;
{v39=v37;
F v47;v47=0x1.0000000000000p-2f;F v48;v48=v37+v47;F v49;v49=rLow(v48,v6);v37=v49;
F v50;v50=v37*v31;F v51;v51=v0+v50;F v52;v52=v37*v33;F v53;v53=v1+v52;F v54;v54=v37*v35;F v55;v55=v2+v54;F v56;v56=f11(ctx,v51,v53,v55);F v57;v57=0x1.0000000000000p-1f;I v58;v58=v56>=v57;I v59;v59=v58!=v41;if(v59){
I v60;I v61;I v62;v62=0;v60=v62;I v63;v63=10;v61=v63;for(;;){
I v64;v64=v60>=v61;if(v64)break;
{F v65;F v66;v66=v39+v37;F v67;v67=0x1.0000000000000p-1f;F v68;v68=v66*v67;v65=v68;
F v69;v69=v65*v31;F v70;v70=v0+v69;F v71;v71=v65*v33;F v72;v72=v1+v71;F v73;v73=v65*v35;F v74;v74=v2+v73;F v75;v75=f11(ctx,v70,v72,v74);F v76;v76=0x1.0000000000000p-1f;I v77;v77=v75>=v76;I v78;v78=v77==v41;if(v78){
v39=v65;
}else{
v37=v65;
}

}next9:;
I v79;v79=1;I v80;v80=(I)((U)v60+v79);v60=v80;}

F v81;v81=v37*v31;F v82;v82=v0+v81;g3=v82;
F v83;v83=v37*v33;F v84;v84=v1+v83;g4=v84;
F v85;v85=v37*v35;F v86;v86=v2+v85;g5=v86;
g6=v37;
I v87;v87=1;return v87;
}

}next8:;
}

I v88;v88=0;return v88;
stop(4);}
static I f13(VState *ctx,F v0,F v1,F v2,F v3,F v4,F v5,F v6,I v7,I v8){
F v9;v9=0x0.0000000000000p-1022f;I v10;v10=v6>v9;I v11;if(v10){
F v12;v12=0x1.0000000000000p12f;I v13;v13=v6<=v12;v11=v13;}else{
I v14;v14=0;v11=v14;}
I v15;if(v11){
I v16;v16=0;I v17;v17=v7>v16;v15=v17;}else{
I v18;v18=0;v15=v18;}
I v19;if(v15){
I v20;v20=3;I v21;v21=v7<v20;v19=v21;}else{
I v22;v22=0;v19=v22;}
I v23;v23=!(v19);if(v23){
I v24;v24=0;return v24;
}

F v25;v25=fabs(v0);F v26;v26=0x1.0000000000000p13f;I v27;v27=v25<v26;I v28;if(v27){
F v29;v29=fabs(v1);F v30;v30=0x1.0000000000000p13f;I v31;v31=v29<v30;v28=v31;}else{
I v32;v32=0;v28=v32;}
I v33;if(v28){
F v34;v34=fabs(v2);F v35;v35=0x1.0000000000000p13f;I v36;v36=v34<v35;v33=v36;}else{
I v37;v37=0;v33=v37;}
I v38;if(v33){
F v39;v39=fabs(v3);F v40;v40=0x1.0000000000000p13f;I v41;v41=v39<v40;v38=v41;}else{
I v42;v42=0;v38=v42;}
I v43;if(v38){
F v44;v44=fabs(v4);F v45;v45=0x1.0000000000000p13f;I v46;v46=v44<v45;v43=v46;}else{
I v47;v47=0;v43=v47;}
I v48;if(v43){
F v49;v49=fabs(v5);F v50;v50=0x1.0000000000000p13f;I v51;v51=v49<v50;v48=v51;}else{
I v52;v52=0;v48=v52;}
I v53;v53=!(v48);if(v53){
I v54;v54=0;return v54;
}

F v55;F v56;v56=0x1.0000000000000p-1f;F v57;v57=v6+v56;v55=v57;
I v58;I v59;v59=0;F v60;v60=rLow(v0,v3);F v61;v61=v60-v55;F v62;v62=ceil(v61);I v63;v63=toInt(v62);I v64;v64=high(v59,v63);v58=v64;
I v65;I v66;v66=0;F v67;v67=rLow(v1,v4);F v68;v68=v67-v55;F v69;v69=ceil(v68);I v70;v70=toInt(v69);I v71;v71=high(v66,v70);v65=v71;
I v72;I v73;v73=0;F v74;v74=rLow(v2,v5);F v75;v75=v74-v55;F v76;v76=ceil(v75);I v77;v77=toInt(v76);I v78;v78=high(v73,v77);v72=v78;
I v79;I v80;v80=47;F v81;v81=rHigh(v0,v3);F v82;v82=v81+v55;F v83;v83=floor(v82);I v84;v84=toInt(v83);I v85;v85=low(v80,v84);v79=v85;
I v86;I v87;v87=31;F v88;v88=rHigh(v1,v4);F v89;v89=v88+v55;F v90;v90=floor(v89);I v91;v91=toInt(v90);I v92;v92=low(v87,v91);v86=v92;
I v93;I v94;v94=31;F v95;v95=rHigh(v2,v5);F v96;v96=v95+v55;F v97;v97=floor(v96);I v98;v98=toInt(v97);I v99;v99=low(v94,v98);v93=v99;
I v100;v100=v79>=v58;I v101;if(v100){
I v102;v102=v86>=v65;v101=v102;}else{
I v103;v103=0;v101=v103;}
I v104;if(v101){
I v105;v105=v93>=v72;v104=v105;}else{
I v106;v106=0;v104=v106;}
I v107;v107=!(v104);if(v107){
I v108;v108=0;return v108;
}

F v109;F v110;v110=v3-v0;v109=v110;
F v111;F v112;v112=v4-v1;v111=v112;
F v113;F v114;v114=v5-v2;v113=v114;
F v115;F v116;v116=0x1.0000000000000p0f;F v117;v117=0x1.0c6f7a0000000p-20f;F v118;v118=v109*v109;F v119;v119=v111*v111;F v120;v120=v118+v119;F v121;v121=v113*v113;F v122;v122=v120+v121;F v123;v123=rHigh(v117,v122);F v124;v124=v116/v123;v115=v124;
I v125;I v126;v126=0;v125=v126;
I v127;I v128;v127=v65;v128=v86;for(;;){
I v129;v129=v127>v128;if(v129)break;
{F v130;F v131;v131=(F)(v127);F v132;v132=v131-v1;v130=v132;
I v133;I v134;v133=v72;v134=v93;for(;;){
I v135;v135=v133>v134;if(v135)break;
{F v136;F v137;v137=(F)(v133);F v138;v138=v137-v2;v136=v138;
I v139;I v140;v140=0;I v141;v141=f1(ctx,v140,v127,v133);v139=v141;
I v142;I v143;v142=v58;v143=v79;for(;;){
I v144;v144=v142>v143;if(v144)break;
{F v145;F v146;v146=(F)(v142);F v147;v147=v146-v0;v145=v147;
F v148;F v149;v149=v109*v145;F v150;v150=v111*v130;F v151;v151=v149+v150;F v152;v152=v113*v136;F v153;v153=v151+v152;F v154;v154=v153*v115;F v155;v155=0x0.0000000000000p-1022f;F v156;v156=rHigh(v154,v155);F v157;v157=0x1.0000000000000p0f;F v158;v158=rLow(v156,v157);v148=v158;
F v159;F v160;v160=v148*v109;F v161;v161=v145-v160;F v162;v162=v161*v161;F v163;v163=v148*v111;F v164;v164=v130-v163;F v165;v165=v164*v164;F v166;v166=v162+v165;F v167;v167=v148*v113;F v168;v168=v136-v167;F v169;v169=v168*v168;F v170;v170=v166+v169;v159=v170;
F v171;v171=v55*v55;I v172;v172=v159>v171;if(v172){
goto next12;
}

I v173;I v174;v174=(I)((U)v139+v142);v173=v174;
F v175;I v176;v176=indexOf(v173,49152);F v177;v177=a0[v176];v175=v177;
F v178;F v179;v179=sqrtf(v159);F v180;v180=v55-v179;F v181;v181=0x0.0000000000000p-1022f;F v182;v182=rHigh(v180,v181);F v183;v183=0x1.0000000000000p0f;F v184;v184=rLow(v182,v183);v178=v184;
F v185;v185=v175;
I v186;v186=v7;
I v187;v187=0;I v188;v188=v8==v187;if(v188){
I v189;v189=v175>=v178;if(v189){
goto next12;
}

v185=v178;
F v190;v190=0x1.0000000000000p-1f;I v191;v191=v175>=v190;if(v191){
I v192;v192=indexOf(v173,49152);I v193;v193=a1[v192];v186=v193;
}

}else{
I v194;v194=1;I v195;v195=v8==v194;if(v195){
F v196;v196=0x1.0000000000000p0f;F v197;v197=v196-v178;F v198;v198=rLow(v175,v197);v185=v198;
I v199;v199=indexOf(v173,49152);I v200;v200=a1[v199];v186=v200;
}else{
F v201;v201=v6*v6;I v202;v202=v159>v201;I v203;if(v202){
I v204;v204=1;v203=v204;}else{
F v205;v205=0x1.0000000000000p-1f;I v206;v206=v175<v205;v203=v206;}
if(v203){
goto next12;
}
}
}

I v207;v207=v185==v175;I v208;if(v207){
I v209;v209=indexOf(v173,49152);I v210;v210=a1[v209];I v211;v211=v210==v186;v208=v211;}else{
I v212;v212=0;v208=v212;}
if(v208){
goto next12;
}

I v213;v213=0;I v214;v214=v125==v213;if(v214){
f5(ctx,v58,v65,v72,v79,v86,v93);
}

I v215;v215=f2(ctx,v142,v127,v133);I v216;v216=f8(ctx,v173,v215,v185,v186);I v217;v217=(I)((U)v125+v216);v125=v217;
}next12:;
I v218;v218=v142==v143;if(v218)break;
I v219;v219=1;I v220;v220=(I)((U)v142+v219);v142=v220;}

}next11:;
I v221;v221=v133==v134;if(v221)break;
I v222;v222=1;I v223;v223=(I)((U)v133+v222);v133=v223;}

}next10:;
I v224;v224=v127==v128;if(v224)break;
I v225;v225=1;I v226;v226=(I)((U)v127+v225);v127=v226;}

return v125;
stop(4);}
static I f14(VState *ctx,F v0,F v1,F v2,F v3,I v4){
I v5;v5=0;I v6;v6=f13(ctx,v0,v1,v2,v0,v1,v2,v3,v4,v5);return v6;stop(4);}
static I f15(VState *ctx,F v0,F v1,F v2,F v3){
I v4;v4=1;I v5;v5=1;I v6;v6=f13(ctx,v0,v1,v2,v0,v1,v2,v3,v4,v5);return v6;stop(4);}
static I f16(VState *ctx,F v0,F v1,F v2,F v3,I v4){
I v5;v5=2;I v6;v6=f13(ctx,v0,v1,v2,v0,v1,v2,v3,v4,v5);return v6;stop(4);}
static I f17(VState *ctx,F v0,F v1,F v2,F v3,F v4,F v5,F v6,I v7){
I v8;v8=0;I v9;v9=f13(ctx,v0,v1,v2,v3,v4,v5,v6,v7,v8);return v9;stop(4);}
static I f18(VState *ctx,F v0,F v1,F v2,F v3,F v4,F v5,F v6){
I v7;v7=1;I v8;v8=1;I v9;v9=f13(ctx,v0,v1,v2,v3,v4,v5,v6,v7,v8);return v9;stop(4);}
static I f19(VState *ctx,I v0,I v1,I v2,I v3,I v4){
I v5;I v6;v6=indexOf(v3,729);I v7;v7=a8[v6];v5=v7;
I v8;v8=0;I v9;v9=v5!=v8;if(v9){
I v10;v10=1;I v11;v11=(I)((U)v5-v10);return v11;
}

I v12;I v13;v13=g7;v12=v13;
I v14;I v15;v15=(I)((U)v0+v12);v14=v15;
I v16;I v17;v17=(I)((U)v1+v12);v16=v17;
I v18;I v19;v19=(I)((U)v2+v12);v18=v19;
F v20;F v21;v21=f3(ctx,v0,v1,v2);v20=v21;
F v22;F v23;v23=f3(ctx,v14,v1,v2);v22=v23;
F v24;F v25;v25=f3(ctx,v0,v16,v2);v24=v25;
F v26;F v27;v27=f3(ctx,v14,v16,v2);v26=v27;
F v28;F v29;v29=f3(ctx,v0,v1,v18);v28=v29;
F v30;F v31;v31=f3(ctx,v14,v1,v18);v30=v31;
F v32;F v33;v33=f3(ctx,v0,v16,v18);v32=v33;
F v34;F v35;v35=f3(ctx,v14,v16,v18);v34=v35;
F v36;F v37;v37=0x1.0000000000000p-1f;v36=v37;
F v38;F v39;v39=0x1.0000000000000p-1f;v38=v39;
F v40;F v41;v41=0x1.0000000000000p-1f;v40=v41;
I v42;v42=0;I v43;v43=v4!=v42;if(v43){
F v44;v44=0x0.0000000000000p-1022f;v36=v44;
F v45;v45=0x0.0000000000000p-1022f;v38=v45;
F v46;v46=0x0.0000000000000p-1022f;v40=v46;
I v47;I v48;v48=0;v47=v48;
F v49;v49=0x1.0000000000000p-1f;I v50;v50=v20>=v49;F v51;v51=0x1.0000000000000p-1f;I v52;v52=v22>=v51;I v53;v53=v50!=v52;if(v53){
F v54;v54=0x1.0000000000000p-1f;F v55;v55=v54-v20;F v56;v56=v22-v20;F v57;v57=v55/v56;F v58;v58=v36+v57;v36=v58;
I v59;v59=1;I v60;v60=(I)((U)v47+v59);v47=v60;
}

F v61;v61=0x1.0000000000000p-1f;I v62;v62=v24>=v61;F v63;v63=0x1.0000000000000p-1f;I v64;v64=v26>=v63;I v65;v65=v62!=v64;if(v65){
F v66;v66=0x1.0000000000000p-1f;F v67;v67=v66-v24;F v68;v68=v26-v24;F v69;v69=v67/v68;F v70;v70=v36+v69;v36=v70;
F v71;v71=0x1.0000000000000p0f;F v72;v72=v38+v71;v38=v72;
I v73;v73=1;I v74;v74=(I)((U)v47+v73);v47=v74;
}

F v75;v75=0x1.0000000000000p-1f;I v76;v76=v28>=v75;F v77;v77=0x1.0000000000000p-1f;I v78;v78=v30>=v77;I v79;v79=v76!=v78;if(v79){
F v80;v80=0x1.0000000000000p-1f;F v81;v81=v80-v28;F v82;v82=v30-v28;F v83;v83=v81/v82;F v84;v84=v36+v83;v36=v84;
F v85;v85=0x1.0000000000000p0f;F v86;v86=v40+v85;v40=v86;
I v87;v87=1;I v88;v88=(I)((U)v47+v87);v47=v88;
}

F v89;v89=0x1.0000000000000p-1f;I v90;v90=v32>=v89;F v91;v91=0x1.0000000000000p-1f;I v92;v92=v34>=v91;I v93;v93=v90!=v92;if(v93){
F v94;v94=0x1.0000000000000p-1f;F v95;v95=v94-v32;F v96;v96=v34-v32;F v97;v97=v95/v96;F v98;v98=v36+v97;v36=v98;
F v99;v99=0x1.0000000000000p0f;F v100;v100=v38+v99;v38=v100;
F v101;v101=0x1.0000000000000p0f;F v102;v102=v40+v101;v40=v102;
I v103;v103=1;I v104;v104=(I)((U)v47+v103);v47=v104;
}

F v105;v105=0x1.0000000000000p-1f;I v106;v106=v20>=v105;F v107;v107=0x1.0000000000000p-1f;I v108;v108=v24>=v107;I v109;v109=v106!=v108;if(v109){
F v110;v110=0x1.0000000000000p-1f;F v111;v111=v110-v20;F v112;v112=v24-v20;F v113;v113=v111/v112;F v114;v114=v38+v113;v38=v114;
I v115;v115=1;I v116;v116=(I)((U)v47+v115);v47=v116;
}

F v117;v117=0x1.0000000000000p-1f;I v118;v118=v22>=v117;F v119;v119=0x1.0000000000000p-1f;I v120;v120=v26>=v119;I v121;v121=v118!=v120;if(v121){
F v122;v122=0x1.0000000000000p-1f;F v123;v123=v122-v22;F v124;v124=v26-v22;F v125;v125=v123/v124;F v126;v126=v38+v125;v38=v126;
F v127;v127=0x1.0000000000000p0f;F v128;v128=v36+v127;v36=v128;
I v129;v129=1;I v130;v130=(I)((U)v47+v129);v47=v130;
}

F v131;v131=0x1.0000000000000p-1f;I v132;v132=v28>=v131;F v133;v133=0x1.0000000000000p-1f;I v134;v134=v32>=v133;I v135;v135=v132!=v134;if(v135){
F v136;v136=0x1.0000000000000p-1f;F v137;v137=v136-v28;F v138;v138=v32-v28;F v139;v139=v137/v138;F v140;v140=v38+v139;v38=v140;
F v141;v141=0x1.0000000000000p0f;F v142;v142=v40+v141;v40=v142;
I v143;v143=1;I v144;v144=(I)((U)v47+v143);v47=v144;
}

F v145;v145=0x1.0000000000000p-1f;I v146;v146=v30>=v145;F v147;v147=0x1.0000000000000p-1f;I v148;v148=v34>=v147;I v149;v149=v146!=v148;if(v149){
F v150;v150=0x1.0000000000000p-1f;F v151;v151=v150-v30;F v152;v152=v34-v30;F v153;v153=v151/v152;F v154;v154=v38+v153;v38=v154;
F v155;v155=0x1.0000000000000p0f;F v156;v156=v36+v155;v36=v156;
F v157;v157=0x1.0000000000000p0f;F v158;v158=v40+v157;v40=v158;
I v159;v159=1;I v160;v160=(I)((U)v47+v159);v47=v160;
}

F v161;v161=0x1.0000000000000p-1f;I v162;v162=v20>=v161;F v163;v163=0x1.0000000000000p-1f;I v164;v164=v28>=v163;I v165;v165=v162!=v164;if(v165){
F v166;v166=0x1.0000000000000p-1f;F v167;v167=v166-v20;F v168;v168=v28-v20;F v169;v169=v167/v168;F v170;v170=v40+v169;v40=v170;
I v171;v171=1;I v172;v172=(I)((U)v47+v171);v47=v172;
}

F v173;v173=0x1.0000000000000p-1f;I v174;v174=v22>=v173;F v175;v175=0x1.0000000000000p-1f;I v176;v176=v30>=v175;I v177;v177=v174!=v176;if(v177){
F v178;v178=0x1.0000000000000p-1f;F v179;v179=v178-v22;F v180;v180=v30-v22;F v181;v181=v179/v180;F v182;v182=v40+v181;v40=v182;
F v183;v183=0x1.0000000000000p0f;F v184;v184=v36+v183;v36=v184;
I v185;v185=1;I v186;v186=(I)((U)v47+v185);v47=v186;
}

F v187;v187=0x1.0000000000000p-1f;I v188;v188=v24>=v187;F v189;v189=0x1.0000000000000p-1f;I v190;v190=v32>=v189;I v191;v191=v188!=v190;if(v191){
F v192;v192=0x1.0000000000000p-1f;F v193;v193=v192-v24;F v194;v194=v32-v24;F v195;v195=v193/v194;F v196;v196=v40+v195;v40=v196;
F v197;v197=0x1.0000000000000p0f;F v198;v198=v38+v197;v38=v198;
I v199;v199=1;I v200;v200=(I)((U)v47+v199);v47=v200;
}

F v201;v201=0x1.0000000000000p-1f;I v202;v202=v26>=v201;F v203;v203=0x1.0000000000000p-1f;I v204;v204=v34>=v203;I v205;v205=v202!=v204;if(v205){
F v206;v206=0x1.0000000000000p-1f;F v207;v207=v206-v26;F v208;v208=v34-v26;F v209;v209=v207/v208;F v210;v210=v40+v209;v40=v210;
F v211;v211=0x1.0000000000000p0f;F v212;v212=v36+v211;v36=v212;
F v213;v213=0x1.0000000000000p0f;F v214;v214=v38+v213;v38=v214;
I v215;v215=1;I v216;v216=(I)((U)v47+v215);v47=v216;
}

F v217;F v218;v218=0x1.0000000000000p0f;I v219;v219=1;I v220;v220=high(v219,v47);F v221;v221=(F)(v220);F v222;v222=v218/v221;v217=v222;
F v223;v223=v36*v217;F v224;v224=0x1.0624de0000000p-10f;F v225;v225=rHigh(v223,v224);F v226;v226=0x1.ff7cee0000000p-1f;F v227;v227=rLow(v225,v226);v36=v227;
F v228;v228=v38*v217;F v229;v229=0x1.0624de0000000p-10f;F v230;v230=rHigh(v228,v229);F v231;v231=0x1.ff7cee0000000p-1f;F v232;v232=rLow(v230,v231);v38=v232;
F v233;v233=v40*v217;F v234;v234=0x1.0624de0000000p-10f;F v235;v235=rHigh(v233,v234);F v236;v236=0x1.ff7cee0000000p-1f;F v237;v237=rLow(v235,v236);v40=v237;
I v238;v238=1;I v239;v239=v4==v238;if(v239){
F v240;v240=0x1.0000000000000p2f;F v241;v241=v36*v240;F v242;v242=vyEvenF(v241);F v243;v243=0x1.0000000000000p-2f;F v244;v244=v242*v243;F v245;v245=0x1.0000000000000p-3f;F v246;v246=rHigh(v244,v245);F v247;v247=0x1.c000000000000p-1f;F v248;v248=rLow(v246,v247);v36=v248;
F v249;v249=0x1.0000000000000p2f;F v250;v250=v38*v249;F v251;v251=vyEvenF(v250);F v252;v252=0x1.0000000000000p-2f;F v253;v253=v251*v252;F v254;v254=0x1.0000000000000p-3f;F v255;v255=rHigh(v253,v254);F v256;v256=0x1.c000000000000p-1f;F v257;v257=rLow(v255,v256);v38=v257;
F v258;v258=0x1.0000000000000p2f;F v259;v259=v40*v258;F v260;v260=vyEvenF(v259);F v261;v261=0x1.0000000000000p-2f;F v262;v262=v260*v261;F v263;v263=0x1.0000000000000p-3f;F v264;v264=rHigh(v262,v263);F v265;v265=0x1.c000000000000p-1f;F v266;v266=rLow(v264,v265);v40=v266;
}

}

F v267;F v268;v268=v20-v22;F v269;v269=v24-v26;F v270;v270=v268+v269;F v271;v271=v28-v30;F v272;v272=v270+v271;F v273;v273=v32-v34;F v274;v274=v272+v273;v267=v274;
F v275;F v276;v276=v20-v24;F v277;v277=v22-v26;F v278;v278=v276+v277;F v279;v279=v28-v32;F v280;v280=v278+v279;F v281;v281=v30-v34;F v282;v282=v280+v281;v275=v282;
F v283;F v284;v284=v20-v28;F v285;v285=v22-v30;F v286;v286=v284+v285;F v287;v287=v24-v32;F v288;v288=v286+v287;F v289;v289=v26-v34;F v290;v290=v288+v289;v283=v290;
F v291;F v292;v292=v267*v267;F v293;v293=v275*v275;F v294;v294=v292+v293;F v295;v295=v283*v283;F v296;v296=v294+v295;F v297;v297=sqrtf(v296);v291=v297;
F v298;F v299;v299=0x1.0c6f7a0000000p-20f;I v300;v300=v291>v299;F v301;if(v300){
F v302;v302=0x1.0000000000000p0f;F v303;v303=v302/v291;v301=v303;}else{
F v304;v304=0x0.0000000000000p-1022f;v301=v304;}
v298=v301;
I v305;I v306;v306=g1;v305=v306;
I v307;I v308;v308=3;I v309;v309=(I)((U)v305*v308);v307=v309;
I v310;v310=indexOf(v307,2187);F v311;v311=(F)(v0);F v312;v312=(F)(v12);F v313;v313=v36*v312;F v314;v314=v311+v313;a4[v310]=v314;
I v315;v315=1;I v316;v316=(I)((U)v307+v315);I v317;v317=indexOf(v316,2187);F v318;v318=(F)(v1);F v319;v319=(F)(v12);F v320;v320=v38*v319;F v321;v321=v318+v320;a4[v317]=v321;
I v322;v322=2;I v323;v323=(I)((U)v307+v322);I v324;v324=indexOf(v323,2187);F v325;v325=(F)(v2);F v326;v326=(F)(v12);F v327;v327=v40*v326;F v328;v328=v325+v327;a4[v324]=v328;
I v329;v329=indexOf(v307,2187);F v330;v330=v267*v298;a5[v329]=v330;
I v331;v331=1;I v332;v332=(I)((U)v307+v331);I v333;v333=indexOf(v332,2187);F v334;v334=0x0.0000000000000p-1022f;I v335;v335=v298==v334;F v336;if(v335){
F v337;v337=0x1.0000000000000p0f;v336=v337;}else{
F v338;v338=v275*v298;v336=v338;}
a5[v333]=v336;
I v339;v339=2;I v340;v340=(I)((U)v307+v339);I v341;v341=indexOf(v340,2187);F v342;v342=v283*v298;a5[v341]=v342;
F v343;F v344;v344=rHigh(v20,v22);F v345;v345=rHigh(v24,v26);F v346;v346=rHigh(v344,v345);F v347;v347=rHigh(v28,v30);F v348;v348=rHigh(v32,v34);F v349;v349=rHigh(v347,v348);F v350;v350=rHigh(v346,v349);v343=v350;
I v351;I v352;v352=v20==v343;I v353;if(v352){
I v354;v354=0;v353=v354;}else{
I v355;v355=v22==v343;I v356;if(v355){
I v357;v357=1;v356=v357;}else{
I v358;v358=v24==v343;I v359;if(v358){
I v360;v360=2;v359=v360;}else{
I v361;v361=v26==v343;I v362;if(v361){
I v363;v363=3;v362=v363;}else{
I v364;v364=v28==v343;I v365;if(v364){
I v366;v366=4;v365=v366;}else{
I v367;v367=v30==v343;I v368;if(v367){
I v369;v369=5;v368=v369;}else{
I v370;v370=v32==v343;I v371;if(v370){
I v372;v372=6;v371=v372;}else{
I v373;v373=7;v371=v373;}
v368=v371;}
v365=v368;}
v362=v365;}
v359=v362;}
v356=v359;}
v353=v356;}
v351=v353;
I v374;v374=indexOf(v305,729);I v375;v375=1;I v376;v376=v351&v375;I v377;v377=(I)((U)v376*v12);I v378;v378=(I)((U)v0+v377);I v379;v379=1;I v380;v380=v351>>(v379&31);I v381;v381=1;I v382;v382=v380&v381;I v383;v383=(I)((U)v382*v12);I v384;v384=(I)((U)v1+v383);I v385;v385=2;I v386;v386=v351>>(v385&31);I v387;v387=(I)((U)v386*v12);I v388;v388=(I)((U)v2+v387);I v389;v389=f4(ctx,v378,v384,v388);a6[v374]=v389;
I v390;v390=indexOf(v3,729);I v391;v391=1;I v392;v392=(I)((U)v305+v391);a8[v390]=v392;
I v393;v393=g1;I v394;v394=1;I v395;v395=(I)((U)v393+v394);g1=v395;
return v305;
stop(4);}
static void f20(VState *ctx,I v0,I v1,I v2,I v3,I v4,I v5,I v6){
I v7;v7=!(v5);I v8;v8=!(v7);v5=v8;I v9;I v10;v10=g7;v9=v10;
I v11;I v12;v12=0;I v13;v13=v4==v12;I v14;if(v13){
I v15;v15=81;v14=v15;}else{
I v16;v16=1;I v17;v17=v4==v16;I v18;if(v17){
I v19;v19=9;v18=v19;}else{
I v20;v20=1;v18=v20;}
v14=v18;}
v11=v14;
I v21;I v22;v22=0;I v23;v23=v4==v22;I v24;if(v23){
I v25;v25=9;v24=v25;}else{
I v26;v26=1;I v27;v27=v4==v26;I v28;if(v27){
I v29;v29=1;v28=v29;}else{
I v30;v30=81;v28=v30;}
v24=v28;}
v21=v24;
I v31;I v32;v32=f19(ctx,v0,v1,v2,v3,v6);v31=v32;
I v33;I v34;v34=2;I v35;v35=v4==v34;I v36;if(v35){
v36=v9;}else{
I v37;v37=0;v36=v37;}
I v38;v38=(I)((U)v0-v36);I v39;v39=0;I v40;v40=v4==v39;I v41;if(v40){
v41=v9;}else{
I v42;v42=0;v41=v42;}
I v43;v43=(I)((U)v1-v41);I v44;v44=1;I v45;v45=v4==v44;I v46;if(v45){
v46=v9;}else{
I v47;v47=0;v46=v47;}
I v48;v48=(I)((U)v2-v46);I v49;v49=(I)((U)v11*v9);I v50;v50=(I)((U)v3-v49);I v51;v51=f19(ctx,v38,v43,v48,v50,v6);v33=v51;
I v52;I v53;v53=0;I v54;v54=v4==v53;I v55;if(v54){
I v56;v56=0;v55=v56;}else{
v55=v9;}
I v57;v57=(I)((U)v0-v55);I v58;v58=1;I v59;v59=v4==v58;I v60;if(v59){
I v61;v61=0;v60=v61;}else{
v60=v9;}
I v62;v62=(I)((U)v1-v60);I v63;v63=2;I v64;v64=v4==v63;I v65;if(v64){
I v66;v66=0;v65=v66;}else{
v65=v9;}
I v67;v67=(I)((U)v2-v65);I v68;v68=(I)((U)v11+v21);I v69;v69=(I)((U)v68*v9);I v70;v70=(I)((U)v3-v69);I v71;v71=f19(ctx,v57,v62,v67,v70,v6);v52=v71;
I v72;I v73;v73=1;I v74;v74=v4==v73;I v75;if(v74){
v75=v9;}else{
I v76;v76=0;v75=v76;}
I v77;v77=(I)((U)v0-v75);I v78;v78=2;I v79;v79=v4==v78;I v80;if(v79){
v80=v9;}else{
I v81;v81=0;v80=v81;}
I v82;v82=(I)((U)v1-v80);I v83;v83=0;I v84;v84=v4==v83;I v85;if(v84){
v85=v9;}else{
I v86;v86=0;v85=v86;}
I v87;v87=(I)((U)v2-v85);I v88;v88=(I)((U)v21*v9);I v89;v89=(I)((U)v3-v88);I v90;v90=f19(ctx,v77,v82,v87,v89,v6);v72=v90;
I v91;I v92;v92=g2;I v93;v93=3;I v94;v94=(I)((U)v92*v93);v91=v94;
I v95;v95=indexOf(v91,10368);a7[v95]=v31;
I v96;v96=1;I v97;v97=(I)((U)v91+v96);I v98;v98=indexOf(v97,10368);I v99;if(v5){
v99=v33;}else{
v99=v72;}
a7[v98]=v99;
I v100;v100=2;I v101;v101=(I)((U)v91+v100);I v102;v102=indexOf(v101,10368);a7[v102]=v52;
I v103;v103=3;I v104;v104=(I)((U)v91+v103);I v105;v105=indexOf(v104,10368);a7[v105]=v31;
I v106;v106=4;I v107;v107=(I)((U)v91+v106);I v108;v108=indexOf(v107,10368);a7[v108]=v52;
I v109;v109=5;I v110;v110=(I)((U)v91+v109);I v111;v111=indexOf(v110,10368);I v112;if(v5){
v112=v72;}else{
v112=v33;}
a7[v111]=v112;
I v113;v113=g2;I v114;v114=2;I v115;v115=(I)((U)v113+v114);g2=v115;
}
static I f21(VState *ctx,I v0,I v1){
I v2;v2=0;I v3;v3=v0>=v2;I v4;if(v3){
I v5;v5=96;I v6;v6=v0<v5;v4=v6;}else{
I v7;v7=0;v4=v7;}
I v8;if(v4){
I v9;v9=0;I v10;v10=v1>=v9;v8=v10;}else{
I v11;v11=0;v8=v11;}
I v12;if(v8){
I v13;v13=2;I v14;v14=v1<=v13;v12=v14;}else{
I v15;v15=0;v12=v15;}
I v16;v16=!(v12);if(v16){
I v17;v17=-1;return v17;
}

I v18;I v19;v19=g7;v18=v19;
I v20;v20=1;I v21;v21=v18>=v20;I v22;if(v21){
I v23;v23=8;I v24;v24=v18<=v23;v22=v24;}else{
I v25;v25=0;v22=v25;}
I v26;if(v22){
I v27;v27=1;I v28;v28=(I)((U)v18-v27);I v29;v29=v18&v28;I v30;v30=0;I v31;v31=v29==v30;v26=v31;}else{
I v32;v32=0;v26=v32;}
I v33;v33=!(v26);if(v33){
I v34;v34=-1;return v34;
}

I v35;I v36;v36=v0%6;I v37;v37=8;I v38;v38=(I)((U)v36*v37);v35=v38;
I v39;I v40;v40=v0/6;I v41;v41=v40%4;I v42;v42=8;I v43;v43=(I)((U)v41*v42);v39=v43;
I v44;I v45;v45=v0/24;I v46;v46=8;I v47;v47=(I)((U)v45*v46);v44=v47;
I v48;I v49;v49=48;I v50;v50=8;I v51;v51=(I)((U)v35+v50);I v52;v52=low(v49,v51);v48=v52;
I v53;I v54;v54=32;I v55;v55=8;I v56;v56=(I)((U)v44+v55);I v57;v57=low(v54,v56);v53=v57;
I v58;I v59;v59=32;I v60;v60=8;I v61;v61=(I)((U)v39+v60);I v62;v62=low(v59,v61);v58=v62;
I v63;v63=v0;indexOf(v63,96);I v64;I v65;v65=1;v64=v65;I v66;v66=5;I v67;v67=(I)((U)v63>>(v66&31));I v68;v68=5;I v69;v69=(I)((U)v63>>(v68&31));I v70;v70=a2[v69];I v71;v71=1;I v72;v72=(I)((U)v71<<(v63&31));I v73;v73=~(v72);I v74;v74=v70&v73;I v75;v75=(I)((U)v64<<(v63&31));I v76;v76=v74|v75;a2[v67]=v76;
I v77;v77=0;g1=v77;
I v78;v78=0;g2=v78;
I v79;v79=indexOf(v0,96);I v80;v80=a3[v79];I v81;v81=0;I v82;v82=v80==v81;if(v82){
I v83;I v84;v84=f2(ctx,v48,v44,v39);v83=v84;
I v85;I v86;v86=f2(ctx,v35,v44,v58);v85=v86;
I v87;I v88;v88=f2(ctx,v35,v53,v39);v87=v88;
I v89;v89=0;I v90;v90=v83<v89;I v91;if(v90){
I v92;v92=1;v91=v92;}else{
I v93;v93=indexOf(v83,96);I v94;v94=a3[v93];I v95;v95=0;I v96;v96=v94==v95;v91=v96;}
I v97;if(v91){
I v98;v98=0;I v99;v99=v85<v98;I v100;if(v99){
I v101;v101=1;v100=v101;}else{
I v102;v102=indexOf(v85,96);I v103;v103=a3[v102];I v104;v104=0;I v105;v105=v103==v104;v100=v105;}
v97=v100;}else{
I v106;v106=0;v97=v106;}
I v107;if(v97){
I v108;v108=0;I v109;v109=v87<v108;I v110;if(v109){
I v111;v111=1;v110=v111;}else{
I v112;v112=indexOf(v87,96);I v113;v113=a3[v112];I v114;v114=0;I v115;v115=v113==v114;v110=v115;}
v107=v110;}else{
I v116;v116=0;v107=v116;}
if(v107){
I v117;v117=v0;indexOf(v117,96);I v118;I v119;v119=0;v118=v119;I v120;v120=5;I v121;v121=(I)((U)v117>>(v120&31));I v122;v122=5;I v123;v123=(I)((U)v117>>(v122&31));I v124;v124=a2[v123];I v125;v125=1;I v126;v126=(I)((U)v125<<(v117&31));I v127;v127=~(v126);I v128;v128=v124&v127;I v129;v129=(I)((U)v118<<(v117&31));I v130;v130=v128|v129;a2[v121]=v130;
I v131;v131=0;return v131;
}

}

I v132;I v133;I v134;v134=0;v132=v134;I v135;v135=729;v133=v135;for(;;){
I v136;v136=v132>=v133;if(v136)break;
{I v137;v137=0;a8[v132]=v137;
}next13:;
I v138;v138=1;I v139;v139=(I)((U)v132+v138);v132=v139;}

I v140;v140=v44;
for(;;){
I v141;v141=v140<v53;I v142;v142=!(v141);if(v142)break;
{I v143;v143=v39;
for(;;){
I v144;v144=v143<v58;I v145;v145=!(v144);if(v145)break;
{I v146;v146=v35;
I v147;I v148;v148=0;I v149;v149=f1(ctx,v148,v140,v143);v147=v149;
I v150;I v151;v151=9;I v152;v152=(I)((U)v143-v39);I v153;v153=(I)((U)v152+v18);I v154;v154=(I)((U)v151*v153);I v155;v155=81;I v156;v156=(I)((U)v140-v44);I v157;v157=(I)((U)v156+v18);I v158;v158=(I)((U)v155*v157);I v159;v159=(I)((U)v154+v158);v150=v159;
for(;;){
I v160;v160=v146<v48;I v161;v161=!(v160);if(v161)break;
{I v162;I v163;v163=(I)((U)v150+v146);I v164;v164=(I)((U)v163-v35);I v165;v165=(I)((U)v164+v18);v162=v165;
I v166;I v167;v167=(I)((U)v147+v146);v166=v167;
I v168;I v169;v169=indexOf(v166,49152);I v170;v170=a1[v169];I v171;v171=0;I v172;v172=v170!=v171;v168=v172;
I v173;I v174;v174=(I)((U)v146+v18);I v175;v175=48;I v176;v176=v174<v175;I v177;if(v176){
I v178;v178=(I)((U)v166+v18);I v179;v179=indexOf(v178,49152);I v180;v180=a1[v179];I v181;v181=0;I v182;v182=v180!=v181;v177=v182;}else{
I v183;v183=0;v177=v183;}
v173=v177;
I v184;I v185;v185=(I)((U)v140+v18);I v186;v186=32;I v187;v187=v185<v186;I v188;if(v187){
I v189;v189=1536;I v190;v190=(I)((U)v189*v18);I v191;v191=(I)((U)v166+v190);I v192;v192=indexOf(v191,49152);I v193;v193=a1[v192];I v194;v194=0;I v195;v195=v193!=v194;v188=v195;}else{
I v196;v196=0;v188=v196;}
v184=v188;
I v197;I v198;v198=(I)((U)v143+v18);I v199;v199=32;I v200;v200=v198<v199;I v201;if(v200){
I v202;v202=48;I v203;v203=(I)((U)v202*v18);I v204;v204=(I)((U)v166+v203);I v205;v205=indexOf(v204,49152);I v206;v206=a1[v205];I v207;v207=0;I v208;v208=v206!=v207;v201=v208;}else{
I v209;v209=0;v201=v209;}
v197=v201;
I v210;v210=v168!=v173;if(v210){
I v211;v211=0;f20(ctx,v146,v140,v143,v162,v211,v168,v1);
}

I v212;v212=v168!=v184;if(v212){
I v213;v213=1;f20(ctx,v146,v140,v143,v162,v213,v168,v1);
}

I v214;v214=v168!=v197;if(v214){
I v215;v215=2;f20(ctx,v146,v140,v143,v162,v215,v168,v1);
}

if(v168){
I v216;v216=0;I v217;v217=v146==v216;if(v217){
I v218;v218=(I)(0u-(U)v18);I v219;v219=(I)((U)v162-v18);I v220;v220=0;I v221;v221=0;f20(ctx,v218,v140,v143,v219,v220,v221,v1);
}

I v222;v222=0;I v223;v223=v140==v222;if(v223){
I v224;v224=(I)(0u-(U)v18);I v225;v225=81;I v226;v226=(I)((U)v225*v18);I v227;v227=(I)((U)v162-v226);I v228;v228=1;I v229;v229=0;f20(ctx,v146,v224,v143,v227,v228,v229,v1);
}

I v230;v230=0;I v231;v231=v143==v230;if(v231){
I v232;v232=(I)(0u-(U)v18);I v233;v233=9;I v234;v234=(I)((U)v233*v18);I v235;v235=(I)((U)v162-v234);I v236;v236=2;I v237;v237=0;f20(ctx,v146,v140,v232,v235,v236,v237,v1);
}

}

I v238;v238=(I)((U)v146+v18);v146=v238;
}next16:;
}

I v239;v239=(I)((U)v143+v18);v143=v239;
}next15:;
}

I v240;v240=(I)((U)v140+v18);v140=v240;
}next14:;
}

I v241;v241=v0;indexOf(v241,96);I v242;I v243;v243=0;v242=v243;I v244;v244=5;I v245;v245=(I)((U)v241>>(v244&31));I v246;v246=5;I v247;v247=(I)((U)v241>>(v246&31));I v248;v248=a2[v247];I v249;v249=1;I v250;v250=(I)((U)v249<<(v241&31));I v251;v251=~(v250);I v252;v252=v248&v251;I v253;v253=(I)((U)v242<<(v241&31));I v254;v254=v252|v253;a2[v245]=v254;
I v255;v255=g2;return v255;
stop(4);}
static I f22(VState *ctx){
f10(ctx);
F v0;v0=0x1.7000000000000p4f;F v1;v1=0x1.c000000000000p3f;F v2;v2=0x1.0000000000000p4f;F v3;v3=0x1.a000000000000p3f;I v4;v4=1;I v5;v5=f14(ctx,v0,v1,v2,v3,v4);
F v6;v6=0x1.7000000000000p4f;F v7;v7=0x1.4000000000000p3f;F v8;v8=0x0.0000000000000p-1022f;F v9;v9=0x1.7000000000000p4f;F v10;v10=0x1.4000000000000p3f;F v11;v11=0x1.f000000000000p4f;F v12;v12=0x1.c000000000000p2f;I v13;v13=f18(ctx,v6,v7,v8,v9,v10,v11,v12);
F v14;v14=0x1.7000000000000p4f;F v15;v15=0x1.b000000000000p4f;F v16;v16=0x1.0000000000000p4f;F v17;v17=0x1.8000000000000p2f;I v18;v18=2;I v19;v19=f16(ctx,v14,v15,v16,v17,v18);
I v20;I v21;v21=0;v20=v21;
I v22;I v23;I v24;I v25;I v26;I v27;v27=0;v25=v27;I v28;v28=0;v26=v28;for(;;){
for(;;){if(v26)break;
I v29;v29=3;I v30;v30=v25>=v29;if(v30)break;
I v31;v31=a2[v25];v26=v31;I v32;v32=1;I v33;v33=(I)((U)v25+v32);v25=v33;}I v34;v34=!(v26);if(v34)break;
I v35;v35=1;I v36;v36=(I)((U)v25-v35);I v37;v37=5;I v38;v38=(I)((U)v36<<(v37&31));I v39;v39=bottom(v26);I v40;v40=(I)((U)v38+v39);v24=v40;I v41;v41=1;I v42;v42=(I)((U)v26-v41);I v43;v43=v26&v42;v26=v43;{I v44;v44=2;I v45;v45=f21(ctx,v24,v44);I v46;v46=(I)((U)v20+v45);v20=v46;
}next17:;
}

return v20;
stop(4);}
static void releaseData(VState *ctx){
}
void vy_reset(VState *ctx){if(!ctx)return;releaseData(ctx);memset(ctx,0,sizeof(*ctx));
g0=0;
g1=0;
g2=0;
g3=0x0.0000000000000p-1022f;
g4=0x0.0000000000000p-1022f;
g5=0x0.0000000000000p-1022f;
g6=-0x1.0000000000000p0f;
g7=1;
}
VState *vy_new(void){VState *ctx=calloc(1,sizeof *ctx);if(ctx)vy_reset(ctx);return ctx;}
void vy_free(VState *ctx){if(ctx){releaseData(ctx);free(ctx);}}
int vy_error_line(const VState *ctx){return ctx?ctx->line:0;}
int vy_error_column(const VState *ctx){return ctx?ctx->column:0;}
void *vy_buffer(VState *ctx,const char *name,size_t *bytes){
if(bytes)*bytes=0;if(!ctx||!name)return NULL;
if(!strcmp(name,"Reef_density")){if(bytes)*bytes=sizeof(a0);return a0;}
if(!strcmp(name,"Reef_cells")){if(bytes)*bytes=sizeof(a1);return a1;}
if(!strcmp(name,"Reef_dirty")){if(bytes)*bytes=sizeof(a2);return a2;}
if(!strcmp(name,"Reef_filled")){if(bytes)*bytes=sizeof(a3);return a3;}
if(!strcmp(name,"Reef_positions")){if(bytes)*bytes=sizeof(a4);return a4;}
if(!strcmp(name,"Reef_normals")){if(bytes)*bytes=sizeof(a5);return a5;}
if(!strcmp(name,"Reef_materials")){if(bytes)*bytes=sizeof(a6);return a6;}
if(!strcmp(name,"Reef_indices")){if(bytes)*bytes=sizeof(a7);return a7;}
if(!strcmp(name,"Reef_cache")){if(bytes)*bytes=sizeof(a8);return a8;}
return NULL;}
void *vy_global(VState *ctx,const char *name){if(!ctx||!name)return NULL;
if(!strcmp(name,"Reef_solid"))return &g0;
if(!strcmp(name,"Reef_vertices"))return &g1;
if(!strcmp(name,"Reef_triangles"))return &g2;
if(!strcmp(name,"Reef_hitX"))return &g3;
if(!strcmp(name,"Reef_hitY"))return &g4;
if(!strcmp(name,"Reef_hitZ"))return &g5;
if(!strcmp(name,"Reef_distance"))return &g6;
if(!strcmp(name,"Reef_spacing"))return &g7;
return NULL;}
int vy_call_Reef_inside(vy_state *ctx, int32_t v0, int32_t v1, int32_t v2, int32_t *out){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(!out)return 4;
if(vy_setjmp(ctx->jump))return ctx->error;
*out=f0(ctx,v0,v1,v2);return 0;}
int vy_call_Reef_index(vy_state *ctx, int32_t v0, int32_t v1, int32_t v2, int32_t *out){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(!out)return 4;
if(vy_setjmp(ctx->jump))return ctx->error;
*out=f1(ctx,v0,v1,v2);return 0;}
int vy_call_Reef_chunkId(vy_state *ctx, int32_t v0, int32_t v1, int32_t v2, int32_t *out){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(!out)return 4;
if(vy_setjmp(ctx->jump))return ctx->error;
*out=f2(ctx,v0,v1,v2);return 0;}
int vy_call_Reef_get(vy_state *ctx, int32_t v0, int32_t v1, int32_t v2, float *out){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(!out)return 4;
if(vy_setjmp(ctx->jump))return ctx->error;
*out=f3(ctx,v0,v1,v2);return 0;}
int vy_call_Reef_material(vy_state *ctx, int32_t v0, int32_t v1, int32_t v2, int32_t *out){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(!out)return 4;
if(vy_setjmp(ctx->jump))return ctx->error;
*out=f4(ctx,v0,v1,v2);return 0;}
int vy_call_Reef_markAll(vy_state *ctx){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(vy_setjmp(ctx->jump))return ctx->error;
f6(ctx);return 0;}
int vy_call_Reef_detail(vy_state *ctx, int32_t v0, int32_t *out){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(!out)return 4;
if(vy_setjmp(ctx->jump))return ctx->error;
*out=f7(ctx,v0);return 0;}
int vy_call_Reef_set(vy_state *ctx, int32_t v0, int32_t v1, int32_t v2, float v3, int32_t v4, int32_t *out){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(!out)return 4;
if(vy_setjmp(ctx->jump))return ctx->error;
*out=f9(ctx,v0,v1,v2,v3,v4);return 0;}
int vy_call_Reef_clear(vy_state *ctx){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(vy_setjmp(ctx->jump))return ctx->error;
f10(ctx);return 0;}
int vy_call_Reef_sample(vy_state *ctx, float v0, float v1, float v2, float *out){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(!out)return 4;
if(vy_setjmp(ctx->jump))return ctx->error;
*out=f11(ctx,v0,v1,v2);return 0;}
int vy_call_Reef_ray(vy_state *ctx, float v0, float v1, float v2, float v3, float v4, float v5, float v6, int32_t *out){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(!out)return 4;
if(vy_setjmp(ctx->jump))return ctx->error;
*out=f12(ctx,v0,v1,v2,v3,v4,v5,v6);return 0;}
int vy_call_Reef_ball(vy_state *ctx, float v0, float v1, float v2, float v3, int32_t v4, int32_t *out){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(!out)return 4;
if(vy_setjmp(ctx->jump))return ctx->error;
*out=f14(ctx,v0,v1,v2,v3,v4);return 0;}
int vy_call_Reef_carve(vy_state *ctx, float v0, float v1, float v2, float v3, int32_t *out){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(!out)return 4;
if(vy_setjmp(ctx->jump))return ctx->error;
*out=f15(ctx,v0,v1,v2,v3);return 0;}
int vy_call_Reef_paint(vy_state *ctx, float v0, float v1, float v2, float v3, int32_t v4, int32_t *out){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(!out)return 4;
if(vy_setjmp(ctx->jump))return ctx->error;
*out=f16(ctx,v0,v1,v2,v3,v4);return 0;}
int vy_call_Reef_stroke(vy_state *ctx, float v0, float v1, float v2, float v3, float v4, float v5, float v6, int32_t v7, int32_t *out){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(!out)return 4;
if(vy_setjmp(ctx->jump))return ctx->error;
*out=f17(ctx,v0,v1,v2,v3,v4,v5,v6,v7);return 0;}
int vy_call_Reef_tunnel(vy_state *ctx, float v0, float v1, float v2, float v3, float v4, float v5, float v6, int32_t *out){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(!out)return 4;
if(vy_setjmp(ctx->jump))return ctx->error;
*out=f18(ctx,v0,v1,v2,v3,v4,v5,v6);return 0;}
int vy_call_Reef_mesh(vy_state *ctx, int32_t v0, int32_t v1, int32_t *out){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(!out)return 4;
if(vy_setjmp(ctx->jump))return ctx->error;
*out=f21(ctx,v0,v1);return 0;}
int vy_call_main(vy_state *ctx, int32_t *out){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(!out)return 4;
if(vy_setjmp(ctx->jump))return ctx->error;
*out=f22(ctx);return 0;}
const char *vy_manifest(void){return "{\042version\042:\0420.4.0\042,\042worlds\042:[],\042volumes\042:[{\042name\042:\042Reef\042,\042kind\042:\042volume\042,\042width\042:48,\042height\042:32,\042depth\042:32,\042side\042:8,\042chunks\042:96,\042chunkX\042:6,\042chunkY\042:4,\042chunkZ\042:4,\042palette\042:[\042air\042,\042limestone\042,\042moss\042]}],\042compute\042:[],\042networks\042:[],\042kernels\042:[],\042optimizations\042:[{\042fn\042:\042Reef_mesh\042,\042kind\042:\042proved-bounds\042}],\042memory\042:327680,\042arrays\042:[{\042name\042:\042Reef_density\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042size\042:49152,\042offset\042:0,\042bytes\042:196608},{\042name\042:\042Reef_cells\042,\042ty\042:\042int\042,\042kind\042:\042buffer\042,\042storage\042:\042byte\042,\042size\042:49152,\042offset\042:196608,\042bytes\042:49152},{\042name\042:\042Reef_dirty\042,\042ty\042:\042bool\042,\042kind\042:\042mask\042,\042size\042:96,\042offset\042:245760,\042bytes\042:16},{\042name\042:\042Reef_filled\042,\042ty\042:\042int\042,\042kind\042:\042buffer\042,\042size\042:96,\042offset\042:245776,\042bytes\042:384},{\042name\042:\042Reef_positions\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042size\042:2187,\042offset\042:246160,\042bytes\042:8748},{\042name\042:\042Reef_normals\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042size\042:2187,\042offset\042:254912,\042bytes\042:8748},{\042name\042:\042Reef_materials\042,\042ty\042:\042int\042,\042kind\042:\042buffer\042,\042storage\042:\042byte\042,\042size\042:729,\042offset\042:263664,\042bytes\042:729},{\042name\042:\042Reef_indices\042,\042ty\042:\042int\042,\042kind\042:\042buffer\042,\042size\042:10368,\042offset\042:264400,\042bytes\042:41472},{\042name\042:\042Reef_cache\042,\042ty\042:\042int\042,\042kind\042:\042buffer\042,\042size\042:729,\042offset\042:305872,\042bytes\042:2916}],\042globals\042:[{\042name\042:\042Reef_solid\042,\042ty\042:\042int\042},{\042name\042:\042Reef_vertices\042,\042ty\042:\042int\042},{\042name\042:\042Reef_triangles\042,\042ty\042:\042int\042},{\042name\042:\042Reef_hitX\042,\042ty\042:\042real\042},{\042name\042:\042Reef_hitY\042,\042ty\042:\042real\042},{\042name\042:\042Reef_hitZ\042,\042ty\042:\042real\042},{\042name\042:\042Reef_distance\042,\042ty\042:\042real\042},{\042name\042:\042Reef_spacing\042,\042ty\042:\042int\042}],\042footprint\042:{\042payload\042:308769,\042alignment\042:19,\042pages\042:5,\042unused\042:18892,\042globals\042:32},\042functions\042:[{\042name\042:\042Reef_inside\042,\042result\042:\042bool\042,\042params\042:[{\042name\042:\042x\042,\042type\042:\042int\042},{\042name\042:\042y\042,\042type\042:\042int\042},{\042name\042:\042z\042,\042type\042:\042int\042}]},{\042name\042:\042Reef_index\042,\042result\042:\042int\042,\042params\042:[{\042name\042:\042x\042,\042type\042:\042int\042},{\042name\042:\042y\042,\042type\042:\042int\042},{\042name\042:\042z\042,\042type\042:\042int\042}]},{\042name\042:\042Reef_chunkId\042,\042result\042:\042int\042,\042params\042:[{\042name\042:\042x\042,\042type\042:\042int\042},{\042name\042:\042y\042,\042type\042:\042int\042},{\042name\042:\042z\042,\042type\042:\042int\042}]},{\042name\042:\042Reef_get\042,\042result\042:\042real\042,\042params\042:[{\042name\042:\042x\042,\042type\042:\042int\042},{\042name\042:\042y\042,\042type\042:\042int\042},{\042name\042:\042z\042,\042type\042:\042int\042}]},{\042name\042:\042Reef_material\042,\042result\042:\042int\042,\042params\042:[{\042name\042:\042x\042,\042type\042:\042int\042},{\042name\042:\042y\042,\042type\042:\042int\042},{\042name\042:\042z\042,\042type\042:\042int\042}]},{\042name\042:\042Reef_markAll\042,\042result\042:\042void\042,\042params\042:[]},{\042name\042:\042Reef_detail\042,\042result\042:\042bool\042,\042params\042:[{\042name\042:\042step\042,\042type\042:\042int\042}]},{\042name\042:\042Reef_set\042,\042result\042:\042bool\042,\042params\042:[{\042name\042:\042x\042,\042type\042:\042int\042},{\042name\042:\042y\042,\042type\042:\042int\042},{\042name\042:\042z\042,\042type\042:\042int\042},{\042name\042:\042value\042,\042type\042:\042real\042},{\042name\042:\042id\042,\042type\042:\042int\042,\042default\042:1}]},{\042name\042:\042Reef_clear\042,\042result\042:\042void\042,\042params\042:[]},{\042name\042:\042Reef_sample\042,\042result\042:\042real\042,\042params\042:[{\042name\042:\042x\042,\042type\042:\042real\042},{\042name\042:\042y\042,\042type\042:\042real\042},{\042name\042:\042z\042,\042type\042:\042real\042}]},{\042name\042:\042Reef_ray\042,\042result\042:\042bool\042,\042params\042:[{\042name\042:\042x\042,\042type\042:\042real\042},{\042name\042:\042y\042,\042type\042:\042real\042},{\042name\042:\042z\042,\042type\042:\042real\042},{\042name\042:\042dx\042,\042type\042:\042real\042},{\042name\042:\042dy\042,\042type\042:\042real\042},{\042name\042:\042dz\042,\042type\042:\042real\042},{\042name\042:\042limit\042,\042type\042:\042real\042}]},{\042name\042:\042Reef_ball\042,\042result\042:\042int\042,\042params\042:[{\042name\042:\042x\042,\042type\042:\042real\042},{\042name\042:\042y\042,\042type\042:\042real\042},{\042name\042:\042z\042,\042type\042:\042real\042},{\042name\042:\042r\042,\042type\042:\042real\042},{\042name\042:\042id\042,\042type\042:\042int\042,\042default\042:1}]},{\042name\042:\042Reef_carve\042,\042result\042:\042int\042,\042params\042:[{\042name\042:\042x\042,\042type\042:\042real\042},{\042name\042:\042y\042,\042type\042:\042real\042},{\042name\042:\042z\042,\042type\042:\042real\042},{\042name\042:\042r\042,\042type\042:\042real\042}]},{\042name\042:\042Reef_paint\042,\042result\042:\042int\042,\042params\042:[{\042name\042:\042x\042,\042type\042:\042real\042},{\042name\042:\042y\042,\042type\042:\042real\042},{\042name\042:\042z\042,\042type\042:\042real\042},{\042name\042:\042r\042,\042type\042:\042real\042},{\042name\042:\042id\042,\042type\042:\042int\042}]},{\042name\042:\042Reef_stroke\042,\042result\042:\042int\042,\042params\042:[{\042name\042:\042x\042,\042type\042:\042real\042},{\042name\042:\042y\042,\042type\042:\042real\042},{\042name\042:\042z\042,\042type\042:\042real\042},{\042name\042:\042bx\042,\042type\042:\042real\042},{\042name\042:\042by\042,\042type\042:\042real\042},{\042name\042:\042bz\042,\042type\042:\042real\042},{\042name\042:\042r\042,\042type\042:\042real\042},{\042name\042:\042id\042,\042type\042:\042int\042,\042default\042:1}]},{\042name\042:\042Reef_tunnel\042,\042result\042:\042int\042,\042params\042:[{\042name\042:\042x\042,\042type\042:\042real\042},{\042name\042:\042y\042,\042type\042:\042real\042},{\042name\042:\042z\042,\042type\042:\042real\042},{\042name\042:\042bx\042,\042type\042:\042real\042},{\042name\042:\042by\042,\042type\042:\042real\042},{\042name\042:\042bz\042,\042type\042:\042real\042},{\042name\042:\042r\042,\042type\042:\042real\042}]},{\042name\042:\042Reef_mesh\042,\042result\042:\042int\042,\042params\042:[{\042name\042:\042chunk\042,\042type\042:\042int\042},{\042name\042:\042style\042,\042type\042:\042int\042,\042default\042:2}]},{\042name\042:\042main\042,\042result\042:\042int\042,\042params\042:[]}],\042imports\042:[],\042packets\042:[],\042tests\042:[],\042library\042:{\042abi\042:1,\042prefix\042:\042vy\042,\042functions\042:[{\042name\042:\042Reef_inside\042,\042cName\042:\042vy_call_Reef_inside\042},{\042name\042:\042Reef_index\042,\042cName\042:\042vy_call_Reef_index\042},{\042name\042:\042Reef_chunkId\042,\042cName\042:\042vy_call_Reef_chunkId\042},{\042name\042:\042Reef_get\042,\042cName\042:\042vy_call_Reef_get\042},{\042name\042:\042Reef_material\042,\042cName\042:\042vy_call_Reef_material\042},{\042name\042:\042Reef_markAll\042,\042cName\042:\042vy_call_Reef_markAll\042},{\042name\042:\042Reef_detail\042,\042cName\042:\042vy_call_Reef_detail\042},{\042name\042:\042Reef_set\042,\042cName\042:\042vy_call_Reef_set\042},{\042name\042:\042Reef_clear\042,\042cName\042:\042vy_call_Reef_clear\042},{\042name\042:\042Reef_sample\042,\042cName\042:\042vy_call_Reef_sample\042},{\042name\042:\042Reef_ray\042,\042cName\042:\042vy_call_Reef_ray\042},{\042name\042:\042Reef_ball\042,\042cName\042:\042vy_call_Reef_ball\042},{\042name\042:\042Reef_carve\042,\042cName\042:\042vy_call_Reef_carve\042},{\042name\042:\042Reef_paint\042,\042cName\042:\042vy_call_Reef_paint\042},{\042name\042:\042Reef_stroke\042,\042cName\042:\042vy_call_Reef_stroke\042},{\042name\042:\042Reef_tunnel\042,\042cName\042:\042vy_call_Reef_tunnel\042},{\042name\042:\042Reef_mesh\042,\042cName\042:\042vy_call_Reef_mesh\042},{\042name\042:\042main\042,\042cName\042:\042vy_call_main\042}]}}";}
