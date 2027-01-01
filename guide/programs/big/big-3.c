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
_Alignas(16) uint8_t data0[6];
#define a0 (ctx->data0)
_Alignas(16) I data1[28];
#define a1 (ctx->data1)
_Alignas(16) uint8_t data2[1];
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
static I f3(VState *ctx);
static I f4(VState *ctx,I v0);
static void f5(VState *ctx,I v0);
static I f6(VState *ctx,I v0);
static I f7(VState *ctx,I v0);
static I f8(VState *ctx,I v0);
static I f9(VState *ctx,I v0,I v1);
static I f10(VState *ctx,I v0);
static I f11(VState *ctx,I v0,I v1);
static I f12(VState *ctx,I v0);
static I f13(VState *ctx,I v0,I v1,I v2);
static I f14(VState *ctx,I v0,I v1);
static I f15(VState *ctx,I v0,I v1);
static void f16(VState *ctx,I v0,I v1,I v2);
static I f17(VState *ctx,I v0,I v1);
static void f18(VState *ctx,I v0,I v1);
static void f19(VState *ctx);
static void f20(VState *ctx,I v0,I v1);
static I f21(VState *ctx,I v0,I v1,I v2,I v3);
static void f22(VState *ctx,I v0,I v1,I v2,I v3);
static I f0(VState *ctx,I v0){
I v1;v1=0;I v2;v2=v0>=v1;I v3;if(v2){
I v4;v4=6;I v5;v5=v0<=v4;v3=v5;}else{
I v6;v6=0;v3=v6;}
return v3;stop(4);}
static I f1(VState *ctx,I v0){
I v1;v1=0;I v2;v2=v0>=v1;I v3;v3=!(v2);if(v3){
stop(5);}

I v4;v4=g0;I v5;v5=v0<v4;I v6;v6=!(v5);if(v6){
stop(5);}

return v0;
stop(4);}
static void f2(VState *ctx){
I v0;v0=0;g0=v0;
}
static I f3(VState *ctx){
I v0;I v1;v1=0;v0=v1;
I v2;I v3;I v4;v4=0;v2=v4;I v5;v5=g0;v3=v5;for(;;){
I v6;v6=v2>=v3;if(v6)break;
{I v7;v7=indexOf(v2,6);I v8;v8=a0[v7];I v9;v9=192;I v10;v10=v8&v9;I v11;v11=128;I v12;v12=v10!=v11;if(v12){
I v13;v13=1;I v14;v14=(I)((U)v0+v13);v0=v14;
}

}next1:;
I v15;v15=1;I v16;v16=(I)((U)v2+v15);v2=v16;}

return v0;
stop(4);}
static I f4(VState *ctx,I v0){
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

I v16;I v17;v17=g0;I v18;v18=(I)((U)v17+v6);I v19;v19=0;I v20;v20=v0<v19;I v21;v21=toInt(v20);I v22;v22=(I)((U)v18+v21);v16=v22;
I v23;v23=f0(ctx,v16);I v24;v24=!(v23);if(v24){
I v25;v25=0;return v25;
}

I v26;v26=v16;
I v27;I v28;I v29;v29=0;v27=v29;v28=v6;for(;;){
I v30;v30=v27>=v28;if(v30)break;
{I v31;v31=1;I v32;v32=(I)((U)v26-v31);v26=v32;
I v33;v33=indexOf(v26,6);I v34;v34=48;I v35;v35=v1%10;I v36;v36=(I)((U)v34-v35);a0[v33]=v36;
I v37;v37=10;I v38;v38=v1/10;v1=v38;
}next3:;
I v39;v39=1;I v40;v40=(I)((U)v27+v39);v27=v40;}

I v41;v41=0;I v42;v42=v0<v41;if(v42){
I v43;v43=g0;I v44;v44=indexOf(v43,6);I v45;v45=45;a0[v44]=v45;
}

g0=v16;
I v46;v46=1;return v46;
stop(4);}
static void f5(VState *ctx,I v0){
I v1;v1=f4(ctx,v0);I v2;v2=!(v1);if(v2){
stop(5);}

}
static I f6(VState *ctx,I v0){
I v1;v1=0;I v2;v2=v0==v1;if(v2){
I v3;v3=0;return v3;
}

I v4;v4=0;return v4;
stop(4);}
static I f7(VState *ctx,I v0){
I v1;v1=0;I v2;v2=v0==v1;if(v2){
I v3;v3=4;return v3;
}

I v4;v4=0;return v4;
stop(4);}
static I f8(VState *ctx,I v0){
I v1;v1=f6(ctx,v0);I v2;v2=indexOf(v0,1);I v3;v3=a2[v2];I v4;v4=f7(ctx,v0);I v5;v5=3;I v6;v6=(I)((U)v4+v5);I v7;v7=v6/4;I v8;v8=1;I v9;v9=(I)((U)v7+v8);I v10;v10=(I)((U)v3*v9);I v11;v11=(I)((U)v1+v10);return v11;stop(4);}
static I f9(VState *ctx,I v0,I v1){
I v2;v2=v1;
for(;;){
I v3;v3=0;I v4;v4=v2>v3;I v5;if(v4){
I v6;v6=(I)((U)v0+v2);I v7;v7=indexOf(v6,28);I v8;v8=a1[v7];I v9;v9=0;I v10;v10=v8==v9;v5=v10;}else{
I v11;v11=0;v5=v11;}
I v12;v12=!(v5);if(v12)break;
{I v13;v13=1;I v14;v14=(I)((U)v2-v13);v2=v14;
}next4:;
}

return v2;
stop(4);}
static I f10(VState *ctx,I v0){
I v1;I v2;v2=indexOf(v0,28);I v3;v3=a1[v2];I v4;v4=iabs(v3);v1=v4;
I v5;v5=0;I v6;v6=v1==v5;if(v6){
I v7;v7=1;return v7;
}

I v8;I v9;v9=(I)((U)v0+v1);I v10;v10=indexOf(v9,28);I v11;v11=a1[v10];v8=v11;
I v12;v12=1;I v13;v13=(I)((U)v1-v12);I v14;v14=4;I v15;v15=(I)((U)v13*v14);I v16;v16=1000;I v17;v17=v8>=v16;I v18;if(v17){
I v19;v19=4;v18=v19;}else{
I v20;v20=100;I v21;v21=v8>=v20;I v22;if(v21){
I v23;v23=3;v22=v23;}else{
I v24;v24=10;I v25;v25=v8>=v24;I v26;if(v25){
I v27;v27=2;v26=v27;}else{
I v28;v28=1;v26=v28;}
v22=v26;}
v18=v22;}
I v29;v29=(I)((U)v15+v18);return v29;
stop(4);}
static I f11(VState *ctx,I v0,I v1){
I v2;v2=0;I v3;v3=v1>=v2;I v4;if(v3){
I v5;v5=f10(ctx,v0);I v6;v6=v1<v5;v4=v6;}else{
I v7;v7=0;v4=v7;}
I v8;v8=!(v4);if(v8){
I v9;v9=-1;return v9;
}

I v10;v10=indexOf(v0,28);I v11;v11=a1[v10];I v12;v12=0;I v13;v13=v11==v12;if(v13){
I v14;v14=0;return v14;
}

I v15;I v16;I v17;v17=v1%4;v16=v17;I v18;I v19;v19=0;I v20;v20=v16==v19;if(v20){
I v21;v21=1;v18=v21;}else{
I v22;v22=1;I v23;v23=v16==v22;if(v23){
I v24;v24=10;v18=v24;}else{
I v25;v25=2;I v26;v26=v16==v25;if(v26){
I v27;v27=100;v18=v27;}else{
I v28;v28=1000;v18=v28;}
}
}
v15=v18;
I v29;v29=1;I v30;v30=(I)((U)v0+v29);I v31;v31=v1/4;I v32;v32=(I)((U)v30+v31);I v33;v33=indexOf(v32,28);I v34;v34=a1[v33];I v35;v35=divide(v34,v15);I v36;v36=v35%10;return v36;
stop(4);}
static I f12(VState *ctx,I v0){
I v1;I v2;v2=0;I v3;v3=v0>v2;I v4;if(v3){
I v5;v5=(I)(0u-(U)v0);v4=v5;}else{
v4=v0;}
v1=v4;
I v6;I v7;v7=0;v6=v7;
for(;;){
I v8;v8=0;I v9;v9=v1<v8;I v10;v10=!(v9);if(v10)break;
{I v11;v11=1;I v12;v12=(I)((U)v6+v11);v6=v12;
I v13;v13=4;I v14;v14=(I)((U)v13+v6);I v15;v15=indexOf(v14,28);I v16;v16=v1%10000;I v17;v17=(I)(0u-(U)v16);a1[v15]=v17;
I v18;v18=10000;I v19;v19=v1/10000;v1=v19;
}next5:;
}

I v20;v20=4;I v21;v21=0;I v22;v22=v0>=v21;I v23;if(v22){
v23=v6;}else{
I v24;v24=(I)(0u-(U)v6);v23=v24;}
a1[v20]=v23;
I v25;v25=4;return v25;
stop(4);}
static I f13(VState *ctx,I v0,I v1,I v2){
I v3;v3=!(v2);I v4;v4=!(v3);v2=v4;I v5;v5=f10(ctx,v1);I v6;v6=f7(ctx,v0);I v7;v7=v5<=v6;I v8;v8=!(v7);if(v8){
I v9;v9=0;return v9;
}

I v10;I v11;v11=1;I v12;v12=indexOf(v0,1);I v13;v13=a2[v12];I v14;v14=(I)((U)v11-v13);v10=v14;
I v15;I v16;v16=f6(ctx,v0);I v17;v17=f7(ctx,v0);I v18;v18=3;I v19;v19=(I)((U)v17+v18);I v20;v20=v19/4;I v21;v21=1;I v22;v22=(I)((U)v20+v21);I v23;v23=(I)((U)v10*v22);I v24;v24=(I)((U)v16+v23);v15=v24;
I v25;I v26;v26=indexOf(v1,28);I v27;v27=a1[v26];v25=v27;
I v28;I v29;v29=iabs(v25);v28=v29;
I v30;I v31;I v32;v32=1;v30=v32;v31=v28;for(;;){
I v33;v33=v30>v31;if(v33)break;
{I v34;v34=(I)((U)v15+v30);I v35;v35=indexOf(v34,28);I v36;v36=(I)((U)v1+v30);I v37;v37=indexOf(v36,28);I v38;v38=a1[v37];a1[v35]=v38;
}next6:;
I v39;v39=v30==v31;if(v39)break;
I v40;v40=1;I v41;v41=(I)((U)v30+v40);v30=v41;}

I v42;v42=indexOf(v15,28);I v43;if(v2){
I v44;v44=(I)(0u-(U)v25);v43=v44;}else{
v43=v25;}
a1[v42]=v43;
I v45;v45=indexOf(v0,1);a2[v45]=v10;
I v46;v46=1;return v46;
stop(4);}
static I f14(VState *ctx,I v0,I v1){
I v2;I v3;v3=indexOf(v0,28);I v4;v4=a1[v3];I v5;v5=iabs(v4);v2=v5;
I v6;I v7;v7=indexOf(v1,28);I v8;v8=a1[v7];I v9;v9=iabs(v8);v6=v9;
I v10;v10=v2!=v6;if(v10){
I v11;v11=v2<v6;I v12;if(v11){
I v13;v13=-1;v12=v13;}else{
I v14;v14=1;v12=v14;}
return v12;
}

I v15;v15=v2;
for(;;){
I v16;v16=0;I v17;v17=v15>v16;I v18;v18=!(v17);if(v18)break;
{I v19;I v20;v20=(I)((U)v0+v15);I v21;v21=indexOf(v20,28);I v22;v22=a1[v21];v19=v22;
I v23;I v24;v24=(I)((U)v1+v15);I v25;v25=indexOf(v24,28);I v26;v26=a1[v25];v23=v26;
I v27;v27=v19!=v23;if(v27){
I v28;v28=v19<v23;I v29;if(v28){
I v30;v30=-1;v29=v30;}else{
I v31;v31=1;v29=v31;}
return v29;
}

I v32;v32=1;I v33;v33=(I)((U)v15-v32);v15=v33;
}next7:;
}

I v34;v34=0;return v34;
stop(4);}
static I f15(VState *ctx,I v0,I v1){
I v2;I v3;v3=indexOf(v0,28);I v4;v4=a1[v3];I v5;v5=0;I v6;v6=v4<v5;v2=v6;
I v7;I v8;v8=indexOf(v1,28);I v9;v9=a1[v8];I v10;v10=0;I v11;v11=v9<v10;v7=v11;
I v12;v12=v2!=v7;if(v12){
I v13;if(v2){
I v14;v14=-1;v13=v14;}else{
I v15;v15=1;v13=v15;}
return v13;
}

I v16;I v17;v17=f14(ctx,v0,v1);v16=v17;
I v18;if(v2){
I v19;v19=(I)(0u-(U)v16);v18=v19;}else{
v18=v16;}
return v18;
stop(4);}
static void f16(VState *ctx,I v0,I v1,I v2){
I v3;v3=!(v2);I v4;v4=!(v3);v2=v4;I v5;I v6;v6=indexOf(v0,28);I v7;v7=a1[v6];I v8;v8=0;I v9;v9=v7<v8;v5=v9;
I v10;I v11;v11=indexOf(v1,28);I v12;v12=a1[v11];I v13;v13=0;I v14;v14=v12<v13;I v15;v15=v14!=v2;v10=v15;
I v16;I v17;v17=f14(ctx,v0,v1);I v18;v18=0;I v19;v19=v17<v18;v16=v19;
I v20;I v21;if(v16){
v21=v1;}else{
v21=v0;}
v20=v21;
I v22;I v23;if(v16){
v23=v0;}else{
v23=v1;}
v22=v23;
I v24;I v25;v25=indexOf(v20,28);I v26;v26=a1[v25];I v27;v27=iabs(v26);v24=v27;
I v28;I v29;v29=indexOf(v22,28);I v30;v30=a1[v29];I v31;v31=iabs(v30);v28=v31;
I v32;I v33;v33=v5==v10;I v34;if(v33){
I v35;v35=1;v34=v35;}else{
I v36;v36=-1;v34=v36;}
v32=v34;
I v37;I v38;v38=0;v37=v38;
I v39;I v40;I v41;v41=1;v39=v41;v40=v24;for(;;){
I v42;v42=v39>v40;if(v42)break;
{I v43;I v44;v44=(I)((U)v20+v39);I v45;v45=indexOf(v44,28);I v46;v46=a1[v45];I v47;v47=(I)((U)v46+v37);v43=v47;
I v48;v48=v39<=v28;if(v48){
I v49;v49=(I)((U)v22+v39);I v50;v50=indexOf(v49,28);I v51;v51=a1[v50];I v52;v52=(I)((U)v32*v51);I v53;v53=(I)((U)v43+v52);v43=v53;
}

I v54;v54=0;I v55;v55=v43<v54;I v56;if(v55){
I v57;v57=-1;v56=v57;}else{
I v58;v58=10000;I v59;v59=v43>=v58;I v60;if(v59){
I v61;v61=1;v60=v61;}else{
I v62;v62=0;v60=v62;}
v56=v60;}
v37=v56;
I v63;v63=10;I v64;v64=(I)((U)v63+v39);I v65;v65=indexOf(v64,28);I v66;v66=10000;I v67;v67=(I)((U)v37*v66);I v68;v68=(I)((U)v43-v67);a1[v65]=v68;
}next8:;
I v69;v69=v39==v40;if(v69)break;
I v70;v70=1;I v71;v71=(I)((U)v39+v70);v39=v71;}

I v72;v72=10;I v73;v73=(I)((U)v72+v24);I v74;v74=1;I v75;v75=(I)((U)v73+v74);I v76;v76=indexOf(v75,28);a1[v76]=v37;
I v77;I v78;v78=10;I v79;v79=1;I v80;v80=(I)((U)v24+v79);I v81;v81=f9(ctx,v78,v80);v77=v81;
I v82;v82=10;I v83;if(v16){
v83=v10;}else{
v83=v5;}
I v84;if(v83){
I v85;v85=(I)(0u-(U)v77);v84=v85;}else{
v84=v77;}
a1[v82]=v84;
}
static I f17(VState *ctx,I v0,I v1){
I v2;I v3;v3=indexOf(v0,28);I v4;v4=a1[v3];I v5;v5=iabs(v4);v2=v5;
I v6;I v7;v7=indexOf(v1,28);I v8;v8=a1[v7];I v9;v9=iabs(v8);v6=v9;
I v10;v10=0;I v11;v11=v2==v10;I v12;if(v11){
I v13;v13=1;v12=v13;}else{
I v14;v14=0;I v15;v15=v6==v14;v12=v15;}
if(v12){
I v16;v16=10;I v17;v17=0;a1[v16]=v17;
I v18;v18=1;return v18;
}

I v19;v19=(I)((U)v2+v6);I v20;v20=4;I v21;v21=v19<=v20;I v22;v22=!(v21);if(v22){
I v23;v23=0;return v23;
}

I v24;I v25;I v26;v26=1;v24=v26;I v27;v27=(I)((U)v2+v6);v25=v27;for(;;){
I v28;v28=v24>v25;if(v28)break;
{I v29;v29=10;I v30;v30=(I)((U)v29+v24);I v31;v31=indexOf(v30,28);I v32;v32=0;a1[v31]=v32;
}next9:;
I v33;v33=v24==v25;if(v33)break;
I v34;v34=1;I v35;v35=(I)((U)v24+v34);v24=v35;}

I v36;I v37;I v38;v38=1;v36=v38;v37=v2;for(;;){
I v39;v39=v36>v37;if(v39)break;
{I v40;I v41;v41=(I)((U)v0+v36);I v42;v42=indexOf(v41,28);I v43;v43=a1[v42];v40=v43;
I v44;I v45;v45=0;v44=v45;
I v46;I v47;I v48;v48=1;v46=v48;v47=v6;for(;;){
I v49;v49=v46>v47;if(v49)break;
{I v50;I v51;v51=10;I v52;v52=(I)((U)v51+v36);I v53;v53=(I)((U)v52+v46);I v54;v54=1;I v55;v55=(I)((U)v53-v54);v50=v55;
I v56;I v57;v57=indexOf(v50,28);I v58;v58=a1[v57];I v59;v59=(I)((U)v58+v44);I v60;v60=(I)((U)v1+v46);I v61;v61=indexOf(v60,28);I v62;v62=a1[v61];I v63;v63=(I)((U)v40*v62);I v64;v64=(I)((U)v59+v63);v56=v64;
I v65;v65=indexOf(v50,28);I v66;v66=v56%10000;a1[v65]=v66;
I v67;v67=v56/10000;v44=v67;
}next11:;
I v68;v68=v46==v47;if(v68)break;
I v69;v69=1;I v70;v70=(I)((U)v46+v69);v46=v70;}

I v71;v71=10;I v72;v72=(I)((U)v71+v36);I v73;v73=(I)((U)v72+v6);I v74;v74=indexOf(v73,28);a1[v74]=v44;
}next10:;
I v75;v75=v36==v37;if(v75)break;
I v76;v76=1;I v77;v77=(I)((U)v36+v76);v36=v77;}

I v78;I v79;v79=10;I v80;v80=(I)((U)v2+v6);I v81;v81=f9(ctx,v79,v80);v78=v81;
I v82;v82=10;I v83;v83=indexOf(v0,28);I v84;v84=a1[v83];I v85;v85=0;I v86;v86=v84<v85;I v87;v87=indexOf(v1,28);I v88;v88=a1[v87];I v89;v89=0;I v90;v90=v88<v89;I v91;v91=v86!=v90;I v92;if(v91){
I v93;v93=(I)(0u-(U)v78);v92=v93;}else{
v92=v78;}
a1[v82]=v92;
I v94;v94=1;return v94;
stop(4);}
static void f18(VState *ctx,I v0,I v1){
I v2;I v3;v3=indexOf(v0,28);I v4;v4=a1[v3];I v5;v5=iabs(v4);v2=v5;
I v6;I v7;v7=0;v6=v7;
I v8;I v9;I v10;v10=1;v8=v10;v9=v2;for(;;){
I v11;v11=v8>v9;if(v11)break;
{I v12;I v13;v13=(I)((U)v0+v8);I v14;v14=indexOf(v13,28);I v15;v15=a1[v14];I v16;v16=(I)((U)v15*v1);I v17;v17=(I)((U)v6+v16);v12=v17;
I v18;v18=22;I v19;v19=(I)((U)v18+v8);I v20;v20=indexOf(v19,28);I v21;v21=v12%10000;a1[v20]=v21;
I v22;v22=v12/10000;v6=v22;
}next12:;
I v23;v23=v8==v9;if(v23)break;
I v24;v24=1;I v25;v25=(I)((U)v8+v24);v8=v25;}

I v26;v26=22;I v27;v27=(I)((U)v26+v2);I v28;v28=1;I v29;v29=(I)((U)v27+v28);I v30;v30=indexOf(v29,28);a1[v30]=v6;
I v31;v31=22;I v32;v32=0;I v33;v33=v6>v32;I v34;v34=toInt(v33);I v35;v35=(I)((U)v2+v34);a1[v31]=v35;
}
static void f19(VState *ctx){
I v0;I v1;v1=0;v0=v1;
I v2;I v3;v3=16;I v4;v4=a1[v3];v2=v4;
I v5;I v6;I v7;v7=1;v5=v7;v6=v2;for(;;){
I v8;v8=v5>v6;if(v8)break;
{I v9;I v10;v10=16;I v11;v11=(I)((U)v10+v5);I v12;v12=indexOf(v11,28);I v13;v13=a1[v12];I v14;v14=(I)((U)v13-v0);v9=v14;
I v15;v15=22;I v16;v16=a1[v15];I v17;v17=v5<=v16;if(v17){
I v18;v18=22;I v19;v19=(I)((U)v18+v5);I v20;v20=indexOf(v19,28);I v21;v21=a1[v20];I v22;v22=(I)((U)v9-v21);v9=v22;
}

I v23;v23=0;I v24;v24=v9<v23;I v25;v25=toInt(v24);v0=v25;
I v26;v26=16;I v27;v27=(I)((U)v26+v5);I v28;v28=indexOf(v27,28);I v29;v29=10000;I v30;v30=(I)((U)v0*v29);I v31;v31=(I)((U)v9+v30);a1[v28]=v31;
}next13:;
I v32;v32=v5==v6;if(v32)break;
I v33;v33=1;I v34;v34=(I)((U)v5+v33);v5=v34;}

I v35;v35=16;I v36;v36=16;I v37;v37=f9(ctx,v36,v2);a1[v35]=v37;
}
static void f20(VState *ctx,I v0,I v1){
I v2;I v3;v3=indexOf(v0,28);I v4;v4=a1[v3];v2=v4;
I v5;I v6;v6=indexOf(v1,28);I v7;v7=a1[v6];v5=v7;
I v8;I v9;v9=iabs(v2);v8=v9;
I v10;I v11;v11=iabs(v5);v10=v11;
I v12;v12=v8;
I v13;v13=16;I v14;v14=0;a1[v13]=v14;
I v15;v15=1;I v16;v16=v10==v15;if(v16){
I v17;I v18;v18=1;I v19;v19=(I)((U)v1+v18);I v20;v20=indexOf(v19,28);I v21;v21=a1[v20];v17=v21;
I v22;I v23;v23=0;v22=v23;
for(;;){
I v24;v24=0;I v25;v25=v12>v24;I v26;v26=!(v25);if(v26)break;
{I v27;I v28;v28=10000;I v29;v29=(I)((U)v22*v28);I v30;v30=(I)((U)v0+v12);I v31;v31=indexOf(v30,28);I v32;v32=a1[v31];I v33;v33=(I)((U)v29+v32);v27=v33;
I v34;v34=10;I v35;v35=(I)((U)v34+v12);I v36;v36=indexOf(v35,28);I v37;v37=divide(v27,v17);a1[v36]=v37;
I v38;v38=remain(v27,v17);v22=v38;
I v39;v39=1;I v40;v40=(I)((U)v12-v39);v12=v40;
}next14:;
}

I v41;v41=17;a1[v41]=v22;
I v42;v42=16;I v43;v43=0;I v44;v44=v22!=v43;I v45;v45=toInt(v44);a1[v42]=v45;
}else{
for(;;){
I v46;v46=0;I v47;v47=v12>v46;I v48;v48=!(v47);if(v48)break;
{I v49;I v50;v50=16;I v51;v51=a1[v50];v49=v51;
for(;;){
I v52;v52=0;I v53;v53=v49>v52;I v54;v54=!(v53);if(v54)break;
{I v55;v55=16;I v56;v56=(I)((U)v55+v49);I v57;v57=1;I v58;v58=(I)((U)v56+v57);I v59;v59=indexOf(v58,28);I v60;v60=16;I v61;v61=(I)((U)v60+v49);I v62;v62=indexOf(v61,28);I v63;v63=a1[v62];a1[v59]=v63;
I v64;v64=1;I v65;v65=(I)((U)v49-v64);v49=v65;
}next16:;
}

I v66;v66=17;I v67;v67=(I)((U)v0+v12);I v68;v68=indexOf(v67,28);I v69;v69=a1[v68];a1[v66]=v69;
I v70;v70=16;I v71;v71=16;I v72;v72=16;I v73;v73=a1[v72];I v74;v74=1;I v75;v75=(I)((U)v73+v74);I v76;v76=f9(ctx,v71,v75);a1[v70]=v76;
I v77;I v78;v78=0;v77=v78;
I v79;I v80;v80=10000;v79=v80;
I v81;v81=16;I v82;v82=a1[v81];I v83;v83=v82>=v10;if(v83){
for(;;){
I v84;v84=1;I v85;v85=(I)((U)v77+v84);I v86;v86=v85<v79;I v87;v87=!(v86);if(v87)break;
{I v88;I v89;v89=(I)((U)v77+v79);I v90;v90=v89/2;v88=v90;
f18(ctx,v1,v88);
I v91;v91=22;I v92;v92=16;I v93;v93=f14(ctx,v91,v92);I v94;v94=0;I v95;v95=v93<=v94;if(v95){
v77=v88;
}else{
v79=v88;
}

}next17:;
}

}

I v96;v96=0;I v97;v97=v77>v96;if(v97){
f18(ctx,v1,v77);
f19(ctx);
}

I v98;v98=10;I v99;v99=(I)((U)v98+v12);I v100;v100=indexOf(v99,28);a1[v100]=v77;
I v101;v101=1;I v102;v102=(I)((U)v12-v101);v12=v102;
}next15:;
}

}

I v103;I v104;v104=10;I v105;v105=f9(ctx,v104,v8);v103=v105;
I v106;v106=10;I v107;v107=0;I v108;v108=v2<v107;I v109;v109=0;I v110;v110=v5<v109;I v111;v111=v108!=v110;I v112;if(v111){
I v113;v113=(I)(0u-(U)v103);v112=v113;}else{
v112=v103;}
a1[v106]=v112;
I v114;v114=0;I v115;v115=v2<v114;if(v115){
I v116;v116=16;I v117;v117=16;I v118;v118=a1[v117];I v119;v119=(I)(0u-(U)v118);a1[v116]=v119;
}

}
static I f21(VState *ctx,I v0,I v1,I v2,I v3){
I v4;v4=0;I v5;v5=v2==v4;if(v5){
I v6;v6=0;I v7;v7=f13(ctx,v0,v3,v6);return v7;
}

I v8;v8=6;I v9;v9=v2==v8;if(v9){
I v10;v10=1;I v11;v11=f13(ctx,v0,v3,v10);return v11;
}

I v12;v12=1;I v13;v13=v2==v12;I v14;if(v13){
I v15;v15=1;v14=v15;}else{
I v16;v16=2;I v17;v17=v2==v16;v14=v17;}
if(v14){
I v18;v18=2;I v19;v19=v2==v18;f16(ctx,v1,v3,v19);
}else{
I v20;v20=3;I v21;v21=v2==v20;if(v21){
I v22;v22=f17(ctx,v1,v3);I v23;v23=!(v22);if(v23){
I v24;v24=0;return v24;
}

}else{
I v25;v25=indexOf(v3,28);I v26;v26=a1[v25];I v27;v27=0;I v28;v28=v26!=v27;I v29;v29=!(v28);if(v29){
I v30;v30=0;return v30;
}

f20(ctx,v1,v3);
I v31;v31=5;I v32;v32=v2==v31;if(v32){
I v33;v33=16;I v34;v34=0;I v35;v35=f13(ctx,v0,v33,v34);return v35;
}

}
}

I v36;v36=10;I v37;v37=0;I v38;v38=f13(ctx,v0,v36,v37);return v38;
stop(4);}
static void f22(VState *ctx,I v0,I v1,I v2,I v3){
I v4;v4=f21(ctx,v0,v1,v2,v3);I v5;v5=!(v4);if(v5){
stop(5);}

}
static void releaseData(VState *ctx){
}
void vy_reset(VState *ctx){if(!ctx)return;releaseData(ctx);memset(ctx,0,sizeof(*ctx));
static const I initial[]={[0]=1,9999,};memcpy(a1,initial,sizeof initial);
g0=0;
}
VState *vy_new(void){VState *ctx=calloc(1,sizeof *ctx);if(ctx)vy_reset(ctx);return ctx;}
void vy_free(VState *ctx){if(ctx){releaseData(ctx);free(ctx);}}
int vy_error_line(const VState *ctx){return ctx?ctx->line:0;}
int vy_error_column(const VState *ctx){return ctx?ctx->column:0;}
void *vy_buffer(VState *ctx,const char *name,size_t *bytes){
if(bytes)*bytes=0;if(!ctx||!name)return NULL;
if(!strcmp(name,"_seq_label_data")){if(bytes)*bytes=sizeof(a0);return a0;}
if(!strcmp(name,"_wide_data")){if(bytes)*bytes=sizeof(a1);return a1;}
if(!strcmp(name,"_wide_live")){if(bytes)*bytes=sizeof(a2);return a2;}
return NULL;}
void *vy_global(VState *ctx,const char *name){if(!ctx||!name)return NULL;
if(!strcmp(name,"_seq_label_length"))return &g0;
return NULL;}
const char *vy_manifest(void){return "{\042version\042:\0420.4.0\042,\042worlds\042:[],\042big\042:[{\042name\042:\042budget\042,\042index\042:0,\042precision\042:4,\042offset\042:0,\042span\042:2}],\042collections\042:[{\042name\042:\042label\042,\042kind\042:\042text\042,\042type\042:\042byte\042,\042capacity\042:6,\042storage\042:\042_seq_label_data\042,\042count\042:\042_seq_label_length\042}],\042compute\042:[],\042networks\042:[],\042kernels\042:[],\042optimizations\042:[],\042memory\042:65536,\042arrays\042:[{\042name\042:\042_seq_label_data\042,\042ty\042:\042int\042,\042kind\042:\042buffer\042,\042storage\042:\042byte\042,\042size\042:6,\042offset\042:128,\042bytes\042:6},{\042name\042:\042_wide_data\042,\042ty\042:\042int\042,\042kind\042:\042buffer\042,\042size\042:28,\042offset\042:0,\042bytes\042:112},{\042name\042:\042_wide_live\042,\042ty\042:\042int\042,\042kind\042:\042buffer\042,\042storage\042:\042byte\042,\042size\042:1,\042offset\042:112,\042bytes\042:1}],\042globals\042:[{\042name\042:\042_seq_label_length\042,\042ty\042:\042int\042}],\042footprint\042:{\042payload\042:119,\042alignment\042:15,\042pages\042:1,\042unused\042:65402,\042globals\042:4},\042functions\042:[],\042imports\042:[],\042packets\042:[],\042tests\042:[],\042library\042:{\042abi\042:1,\042prefix\042:\042vy\042,\042functions\042:[]}}";}
