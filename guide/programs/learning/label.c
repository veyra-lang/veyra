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
_Alignas(16) F data0[2];
#define a0 (ctx->data0)
_Alignas(16) F data1[1];
#define a1 (ctx->data1)
_Alignas(16) F data2[2];
#define a2 (ctx->data2)
_Alignas(16) F data3[2];
#define a3 (ctx->data3)
_Alignas(16) F data4[2];
#define a4 (ctx->data4)
_Alignas(16) F data5[2];
#define a5 (ctx->data5)
_Alignas(16) F data6[2];
#define a6 (ctx->data6)
_Alignas(16) F data7[2];
#define a7 (ctx->data7)
_Alignas(16) F data8[4];
#define a8 (ctx->data8)
_Alignas(16) I data9[1];
#define a9 (ctx->data9)
_Alignas(16) F data10[2];
#define a10 (ctx->data10)
_Alignas(16) F data11[2];
#define a11 (ctx->data11)
_Alignas(16) F data12[2];
#define a12 (ctx->data12)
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
static void f0(VState *ctx,I v0);
static void f1(VState *ctx);
static F f2(VState *ctx);
static void f3(VState *ctx);
static void f4(VState *ctx,F v0,F v1);
static F f5(VState *ctx,F v0,F v1);
static void f6(VState *ctx);
static void f7(VState *ctx);
static F f8(VState *ctx);
static void f9(VState *ctx);
static void f0(VState *ctx,I v0){
I v1;I v2;v2=0;I v3;v3=v0==v2;I v4;if(v3){
I v5;v5=10849;v4=v5;}else{
v4=v0;}
v1=v4;
I v6;I v7;I v8;v8=0;v6=v8;I v9;v9=2;v7=v9;for(;;){
I v10;v10=v6>=v7;if(v10)break;
{I v11;v11=13;I v12;v12=(I)((U)v1<<(v11&31));I v13;v13=v1^v12;v1=v13;
I v14;v14=17;I v15;v15=(I)((U)v1>>(v14&31));I v16;v16=v1^v15;v1=v16;
I v17;v17=5;I v18;v18=(I)((U)v1<<(v17&31));I v19;v19=v1^v18;v1=v19;
I v20;v20=8;I v21;v21=(I)((U)v1>>(v20&31));F v22;v22=(F)(v21);F v23;v23=0x1.0000000000000p-23f;F v24;v24=v22*v23;F v25;v25=0x1.0000000000000p0f;F v26;v26=v24-v25;I v27;v27=1068827891;F v28;v28=fromInt(v27);F v29;v29=v26*v28;a4[v6]=v29;
}next1:;
I v30;v30=1;I v31;v31=(I)((U)v6+v30);v6=v31;}

I v32;I v33;I v34;v34=0;v32=v34;I v35;v35=2;v33=v35;for(;;){
I v36;v36=v32>=v33;if(v36)break;
{F v37;v37=0x0.0000000000000p-1022f;a5[v32]=v37;
}next2:;
I v38;v38=1;I v39;v39=(I)((U)v32+v38);v32=v39;}

I v40;I v41;I v42;v42=0;v40=v42;I v43;v43=4;v41=v43;
#if defined(__clang__) || defined(__GNUC__)
{typedef F V __attribute__((vector_size(16)));enum{L=4};
V p1=(V){0};for(I l=0;l<L;l++)p1[l]=0x0.0000000000000p-1022f;
for(;v40<4;v40+=L){
memcpy(a8+(I)((U)0+((U)v40)),&p1,16);
}}
#endif
for(;;){
I v44;v44=v40>=v41;if(v44)break;
{F v45;v45=0x0.0000000000000p-1022f;a8[v40]=v45;
}next3:;
I v46;v46=1;I v47;v47=(I)((U)v40+v46);v40=v47;}

}
static void f1(VState *ctx){
I v0;I v1;I v2;v2=0;v0=v2;I v3;v3=2;v1=v3;for(;;){
I v4;v4=v0>=v1;if(v4)break;
{I v5;I v6;v6=0;I v7;v7=1;I v8;v8=(I)((U)v0*v7);I v9;v9=(I)((U)v6+v8);v5=v9;
I v10;I v11;v11=0;I v12;v12=(I)((U)v11+v0);v10=v12;
F v13;I v14;v14=v5;I v15;I v16;v16=0;v15=v16;I v17;I v18;v18=0;v17=v18;F v19;F v20;v20=0x0.0000000000000p-1022f;v19=v20;I v21;v21=(I)((U)v14+v17);F v22;v22=a4[v21];I v23;v23=(I)((U)v15+v17);F v24;v24=a1[v23];F v25;v25=v22*v24;F v26;v26=v19+v25;v19=v26;F v27;v27=a5[v10];F v28;v28=v19+v27;v13=v28;
a0[v0]=v13;
a2[v0]=v13;
}next4:;
I v29;v29=1;I v30;v30=(I)((U)v0+v29);v0=v30;}

f9(ctx);
}
static F f2(VState *ctx){
D v0;D v1;v1=0x0.0000000000000p-1022;v0=v1;
I v2;I v3;I v4;v4=0;v2=v4;I v5;v5=2;v3=v5;for(;;){
I v6;v6=v2>=v3;if(v6)break;
{F v7;F v8;v8=a3[v2];v7=v8;
F v9;v9=0x0.0000000000000p-1022f;I v10;v10=v7>=v9;I v11;if(v10){
F v12;v12=0x1.0000000000000p0f;I v13;v13=v7<=v12;v11=v13;}else{
I v14;v14=0;v11=v14;}
I v15;v15=!(v11);if(v15){
stop(5);}

D v16;v16=(D)(v7);D v17;v17=v0+v16;v0=v17;
}next5:;
I v18;v18=1;I v19;v19=(I)((U)v2+v18);v2=v19;}

D v20;v20=0x1.0000000000000p0;D v21;v21=v0-v20;D v22;v22=fabs(v21);D v23;v23=0x1.4f8b588e368f1p-17;I v24;v24=v22<=v23;I v25;v25=!(v24);if(v25){
stop(5);}

F v26;I v27;v27=0;F v28;v28=a0[v27];v26=v28;
I v29;I v30;I v31;v31=1;v29=v31;I v32;v32=2;v30=v32;for(;;){
I v33;v33=v29>=v30;if(v33)break;
{F v34;v34=a0[v29];F v35;v35=rHigh(v26,v34);v26=v35;
}next6:;
I v36;v36=1;I v37;v37=(I)((U)v29+v36);v29=v37;}

D v38;D v39;v39=0x0.0000000000000p-1022;v38=v39;
D v40;D v41;v41=0x0.0000000000000p-1022;v40=v41;
I v42;I v43;I v44;v44=0;v42=v44;I v45;v45=2;v43=v45;for(;;){
I v46;v46=v42>=v43;if(v46)break;
{D v47;F v48;v48=a0[v42];D v49;v49=(D)(v48);D v50;v50=(D)(v26);D v51;v51=v49-v50;v47=v51;
D v52;v52=exp(v47);D v53;v53=v38+v52;v38=v53;
F v54;v54=a3[v42];D v55;v55=(D)(v54);D v56;v56=v55*v47;D v57;v57=v40+v56;v40=v57;
}next7:;
I v58;v58=1;I v59;v59=(I)((U)v42+v58);v42=v59;}

D v60;v60=log(v38);D v61;v61=v0*v60;D v62;v62=v61-v40;F v63;v63=(F)(v62);return v63;
stop(4);}
static void f3(VState *ctx){
D v0;D v1;v1=0x0.0000000000000p-1022;v0=v1;
I v2;I v3;I v4;v4=0;v2=v4;I v5;v5=2;v3=v5;for(;;){
I v6;v6=v2>=v3;if(v6)break;
{F v7;F v8;v8=a3[v2];v7=v8;
F v9;v9=0x0.0000000000000p-1022f;I v10;v10=v7>=v9;I v11;if(v10){
F v12;v12=0x1.0000000000000p0f;I v13;v13=v7<=v12;v11=v13;}else{
I v14;v14=0;v11=v14;}
I v15;v15=!(v11);if(v15){
stop(5);}

D v16;v16=(D)(v7);D v17;v17=v0+v16;v0=v17;
}next8:;
I v18;v18=1;I v19;v19=(I)((U)v2+v18);v2=v19;}

D v20;v20=0x1.0000000000000p0;D v21;v21=v0-v20;D v22;v22=fabs(v21);D v23;v23=0x1.4f8b588e368f1p-17;I v24;v24=v22<=v23;I v25;v25=!(v24);if(v25){
stop(5);}

I v26;I v27;I v28;v28=0;v26=v28;I v29;v29=2;v27=v29;for(;;){
I v30;v30=v26>=v27;if(v30)break;
{F v31;F v32;v32=a2[v26];v31=v32;
D v33;v33=(D)(v31);D v34;v34=v33*v0;F v35;v35=(F)(v34);F v36;v36=a3[v26];F v37;v37=v35-v36;a12[v26]=v37;
}next9:;
I v38;v38=1;I v39;v39=(I)((U)v26+v38);v26=v39;}

I v40;I v41;I v42;v42=0;v40=v42;I v43;v43=2;v41=v43;for(;;){
I v44;v44=v40>=v41;if(v44)break;
{F v45;F v46;v46=a12[v40];v45=v46;
I v47;v47=0;I v48;v48=(I)((U)v47+v40);a7[v48]=v45;
I v49;I v50;I v51;v51=0;v49=v51;I v52;v52=1;v50=v52;I v53;v53=0;I v54;v54=1;I v55;v55=(I)((U)v40*v54);I v56;v56=(I)((U)v53+v55);I v57;v57=(I)((U)v56+v49);F v58;v58=a1[v49];F v59;v59=v45*v58;a6[v57]=v59;

}next10:;
I v60;v60=1;I v61;v61=(I)((U)v40+v60);v40=v61;}

}
static void f4(VState *ctx,F v0,F v1){
I v2;I v3;I v4;v4=0;v2=v4;I v5;v5=2;v3=v5;for(;;){
I v6;v6=v2>=v3;if(v6)break;
{F v7;F v8;v8=a8[v2];F v9;v9=v1*v8;F v10;v10=a6[v2];F v11;v11=v0*v10;F v12;v12=v9-v11;v7=v12;
a8[v2]=v7;
F v13;v13=a4[v2];F v14;v14=v13+v7;a4[v2]=v14;
}next11:;
I v15;v15=1;I v16;v16=(I)((U)v2+v15);v2=v16;}

I v17;I v18;I v19;v19=0;v17=v19;I v20;v20=2;v18=v20;for(;;){
I v21;v21=v17>=v18;if(v21)break;
{F v22;I v23;v23=2;I v24;v24=(I)((U)v23+v17);F v25;v25=a8[v24];F v26;v26=v1*v25;F v27;v27=a7[v17];F v28;v28=v0*v27;F v29;v29=v26-v28;v22=v29;
I v30;v30=2;I v31;v31=(I)((U)v30+v17);a8[v31]=v22;
F v32;v32=a5[v17];F v33;v33=v32+v22;a5[v17]=v33;
}next12:;
I v34;v34=1;I v35;v35=(I)((U)v17+v34);v17=v35;}

}
static F f5(VState *ctx,F v0,F v1){
f1(ctx);
F v2;F v3;v3=f2(ctx);v2=v3;
f3(ctx);
f4(ctx,v0,v1);
return v2;
stop(4);}
static void f6(VState *ctx){
I v0;I v1;I v2;v2=0;v0=v2;I v3;v3=1;v1=v3;for(;;){
I v4;v4=v0>=v1;if(v4)break;
{I v5;v5=0;a9[v0]=v5;
}next13:;
I v6;v6=1;I v7;v7=(I)((U)v0+v6);v0=v7;}

I v8;I v9;I v10;v10=0;v8=v10;I v11;v11=2;v9=v11;for(;;){
I v12;v12=v8>=v9;if(v12)break;
{I v13;I v14;v14=0;I v15;v15=1;I v16;v16=(I)((U)v8*v15);I v17;v17=(I)((U)v14+v16);v13=v17;
F v18;F v19;v19=0x0.0000000000000p-1022f;v18=v19;
I v20;I v21;I v22;v22=0;v20=v22;I v23;v23=1;v21=v23;I v24;v24=(I)((U)v13+v20);F v25;v25=a4[v24];F v26;v26=fabs(v25);F v27;v27=rHigh(v18,v26);v18=v27;

F v28;F v29;v29=0x0.0000000000000p-1022f;I v30;v30=v18==v29;F v31;if(v30){
F v32;v32=0x1.0000000000000p0f;v31=v32;}else{
F v33;v33=0x1.1039d40000000p-123f;F v34;v34=0x1.fc00000000000p6f;F v35;v35=v18/v34;F v36;v36=rHigh(v33,v35);v31=v36;}
v28=v31;
I v37;v37=0;I v38;v38=(I)((U)v37+v8);a10[v38]=v28;
I v39;v39=0;I v40;v40=(I)((U)v39+v8);I v41;v41=0;I v42;v42=(I)((U)v41+v8);F v43;v43=a5[v42];a11[v40]=v43;
I v44;I v45;I v46;v46=0;v44=v46;I v47;v47=1;v45=v47;for(;;){
I v48;v48=v44>=v45;if(v48)break;
{I v49;I v50;v50=(I)((U)v13+v44);v49=v50;
I v51;F v52;v52=a4[v49];F v53;v53=v52/v28;F v54;v54=vyEvenF(v53);I v55;v55=toInt(v54);I v56;v56=-127;I v57;v57=high(v55,v56);I v58;v58=127;I v59;v59=low(v57,v58);v51=v59;
I v60;v60=2;I v61;v61=(I)((U)v49>>(v60&31));I v62;v62=indexOf(v61,1);I v63;v63=a9[v62];I v64;v64=255;I v65;v65=v51&v64;I v66;v66=3;I v67;v67=v49&v66;I v68;v68=3;I v69;v69=(I)((U)v67<<(v68&31));I v70;v70=(I)((U)v65<<(v69&31));I v71;v71=v63|v70;a9[v62]=v71;
}next15:;
I v72;v72=1;I v73;v73=(I)((U)v44+v72);v44=v73;}

}next14:;
I v74;v74=1;I v75;v75=(I)((U)v8+v74);v8=v75;}

}
static void f7(VState *ctx){
I v0;I v1;I v2;v2=0;v0=v2;I v3;v3=2;v1=v3;for(;;){
I v4;v4=v0>=v1;if(v4)break;
{I v5;I v6;v6=0;I v7;v7=1;I v8;v8=(I)((U)v0*v7);I v9;v9=(I)((U)v6+v8);v5=v9;
I v10;I v11;v11=0;I v12;v12=(I)((U)v11+v0);v10=v12;
F v13;F v14;v14=0x0.0000000000000p-1022f;v13=v14;
I v15;I v16;I v17;v17=0;v15=v17;I v18;v18=1;v16=v18;for(;;){
I v19;v19=v15>=v16;if(v19)break;
{I v20;I v21;v21=(I)((U)v5+v15);v20=v21;
I v22;I v23;v23=2;I v24;v24=(I)((U)v20>>(v23&31));I v25;v25=indexOf(v24,1);I v26;v26=a9[v25];v22=v26;
I v27;I v28;v28=24;I v29;v29=3;I v30;v30=v20&v29;I v31;v31=3;I v32;v32=(I)((U)v30<<(v31&31));I v33;v33=(I)((U)v28-v32);I v34;v34=(I)((U)v22<<(v33&31));I v35;v35=24;I v36;v36=v34>>(v35&31);v27=v36;
F v37;v37=(F)(v27);F v38;v38=a1[v15];F v39;v39=v37*v38;F v40;v40=v13+v39;v13=v40;
}next17:;
I v41;v41=1;I v42;v42=(I)((U)v15+v41);v15=v42;}

F v43;F v44;v44=a10[v10];F v45;v45=v13*v44;F v46;v46=a11[v10];F v47;v47=v45+v46;v43=v47;
a0[v0]=v43;
a2[v0]=v43;
}next16:;
I v48;v48=1;I v49;v49=(I)((U)v0+v48);v0=v49;}

f9(ctx);
}
static F f8(VState *ctx){
I v0;v0=0;F v1;v1=0x0.0000000000000p-1022f;a1[v0]=v1;
I v2;v2=0;F v3;v3=0x1.9000000000000p6f;a5[v2]=v3;
I v4;v4=1;F v5;v5=-0x1.9000000000000p6f;a5[v4]=v5;
I v6;v6=0;F v7;v7=0x0.0000000000000p-1022f;a3[v6]=v7;
I v8;v8=1;F v9;v9=0x1.0000000000000p0f;a3[v8]=v9;
f1(ctx);
f3(ctx);
F v10;v10=f2(ctx);return v10;
stop(4);}
static void f9(VState *ctx){
F v0;I v1;v1=0;F v2;v2=a2[v1];v0=v2;
I v3;I v4;I v5;v5=1;v3=v5;I v6;v6=2;v4=v6;for(;;){
I v7;v7=v3>=v4;if(v7)break;
{F v8;v8=a2[v3];F v9;v9=rHigh(v0,v8);v0=v9;
}next18:;
I v10;v10=1;I v11;v11=(I)((U)v3+v10);v3=v11;}

F v12;F v13;v13=0x0.0000000000000p-1022f;v12=v13;
I v14;I v15;I v16;v16=0;v14=v16;I v17;v17=2;v15=v17;for(;;){
I v18;v18=v14>=v15;if(v18)break;
{F v19;F v20;v20=a2[v14];F v21;v21=v20-v0;F v22;v22=exp(v21);v19=v22;
a2[v14]=v19;
F v23;v23=v12+v19;v12=v23;
}next19:;
I v24;v24=1;I v25;v25=(I)((U)v14+v24);v14=v25;}

I v26;I v27;I v28;v28=0;v26=v28;I v29;v29=2;v27=v29;for(;;){
I v30;v30=v26>=v27;if(v30)break;
{F v31;v31=a2[v26];F v32;v32=v31/v12;a2[v26]=v32;
}next20:;
I v33;v33=1;I v34;v34=(I)((U)v26+v33);v26=v34;}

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
if(!strcmp(name,"Label_logits")){if(bytes)*bytes=sizeof(a0);return a0;}
if(!strcmp(name,"Label_input")){if(bytes)*bytes=sizeof(a1);return a1;}
if(!strcmp(name,"Label_output")){if(bytes)*bytes=sizeof(a2);return a2;}
if(!strcmp(name,"Label_target")){if(bytes)*bytes=sizeof(a3);return a3;}
if(!strcmp(name,"Label_weights")){if(bytes)*bytes=sizeof(a4);return a4;}
if(!strcmp(name,"Label_bias")){if(bytes)*bytes=sizeof(a5);return a5;}
if(!strcmp(name,"Label_grad")){if(bytes)*bytes=sizeof(a6);return a6;}
if(!strcmp(name,"Label_gradBias")){if(bytes)*bytes=sizeof(a7);return a7;}
if(!strcmp(name,"Label_velocity")){if(bytes)*bytes=sizeof(a8);return a8;}
if(!strcmp(name,"Label_packed")){if(bytes)*bytes=sizeof(a9);return a9;}
if(!strcmp(name,"Label_scales")){if(bytes)*bytes=sizeof(a10);return a10;}
if(!strcmp(name,"Label_frozenBias")){if(bytes)*bytes=sizeof(a11);return a11;}
if(!strcmp(name,"Label_d0")){if(bytes)*bytes=sizeof(a12);return a12;}
return NULL;}
void *vy_global(VState *ctx,const char *name){if(!ctx||!name)return NULL;
return NULL;}
int vy_call_Label_seed(vy_state *ctx, int32_t v0){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(vy_setjmp(ctx->jump))return ctx->error;
f0(ctx,v0);return 0;}
int vy_call_Label_predict(vy_state *ctx){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(vy_setjmp(ctx->jump))return ctx->error;
f1(ctx);return 0;}
int vy_call_Label_loss(vy_state *ctx, float *out){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(!out)return 4;
if(vy_setjmp(ctx->jump))return ctx->error;
*out=f2(ctx);return 0;}
int vy_call_Label_backward(vy_state *ctx){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(vy_setjmp(ctx->jump))return ctx->error;
f3(ctx);return 0;}
int vy_call_Label_step(vy_state *ctx, float v0, float v1){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(vy_setjmp(ctx->jump))return ctx->error;
f4(ctx,v0,v1);return 0;}
int vy_call_Label_train(vy_state *ctx, float v0, float v1, float *out){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(!out)return 4;
if(vy_setjmp(ctx->jump))return ctx->error;
*out=f5(ctx,v0,v1);return 0;}
int vy_call_Label_pack(vy_state *ctx){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(vy_setjmp(ctx->jump))return ctx->error;
f6(ctx);return 0;}
int vy_call_Label_predict8(vy_state *ctx){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(vy_setjmp(ctx->jump))return ctx->error;
f7(ctx);return 0;}
int vy_call_main(vy_state *ctx, float *out){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(!out)return 4;
if(vy_setjmp(ctx->jump))return ctx->error;
*out=f8(ctx);return 0;}
const char *vy_manifest(void){return "{\042version\042:\0420.4.0\042,\042worlds\042:[],\042compute\042:[],\042networks\042:[{\042name\042:\042Label\042,\042input\042:1,\042layers\042:[{\042width\042:2,\042act\042:\042softmax\042}],\042weights\042:2,\042biases\042:2,\042parameters\042:4}],\042kernels\042:[\042softmax(Label_output)\042],\042optimizations\042:[{\042fn\042:\042Label_seed\042,\042kind\042:\042proved-bounds\042},{\042fn\042:\042Label_seed\042,\042kind\042:\042f32x4-rows\042},{\042fn\042:\042Label_predict\042,\042kind\042:\042proved-bounds\042},{\042fn\042:\042Label_loss\042,\042kind\042:\042proved-bounds\042},{\042fn\042:\042Label_backward\042,\042kind\042:\042proved-bounds\042},{\042fn\042:\042Label_backward\042,\042kind\042:\042unroll\042},{\042fn\042:\042Label_step\042,\042kind\042:\042proved-bounds\042},{\042fn\042:\042Label_pack\042,\042kind\042:\042proved-bounds\042},{\042fn\042:\042Label_pack\042,\042kind\042:\042unroll\042},{\042fn\042:\042Label_predict8\042,\042kind\042:\042proved-bounds\042},{\042fn\042:\042__vop0\042,\042kind\042:\042proved-bounds\042}],\042memory\042:65536,\042arrays\042:[{\042name\042:\042Label_logits\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042size\042:2,\042offset\042:0,\042bytes\042:8},{\042name\042:\042Label_input\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042size\042:1,\042offset\042:16,\042bytes\042:4},{\042name\042:\042Label_output\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042size\042:2,\042offset\042:32,\042bytes\042:8},{\042name\042:\042Label_target\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042size\042:2,\042offset\042:48,\042bytes\042:8},{\042name\042:\042Label_weights\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042size\042:2,\042offset\042:64,\042bytes\042:8},{\042name\042:\042Label_bias\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042size\042:2,\042offset\042:80,\042bytes\042:8},{\042name\042:\042Label_grad\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042size\042:2,\042offset\042:96,\042bytes\042:8},{\042name\042:\042Label_gradBias\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042size\042:2,\042offset\042:112,\042bytes\042:8},{\042name\042:\042Label_velocity\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042size\042:4,\042offset\042:128,\042bytes\042:16},{\042name\042:\042Label_packed\042,\042ty\042:\042int\042,\042kind\042:\042buffer\042,\042size\042:1,\042offset\042:144,\042bytes\042:4},{\042name\042:\042Label_scales\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042size\042:2,\042offset\042:160,\042bytes\042:8},{\042name\042:\042Label_frozenBias\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042size\042:2,\042offset\042:176,\042bytes\042:8},{\042name\042:\042Label_d0\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042size\042:2,\042offset\042:192,\042bytes\042:8}],\042globals\042:[],\042footprint\042:{\042payload\042:104,\042alignment\042:96,\042pages\042:1,\042unused\042:65336,\042globals\042:0},\042functions\042:[{\042name\042:\042Label_seed\042,\042result\042:\042void\042,\042params\042:[{\042name\042:\042seed\042,\042type\042:\042int\042}]},{\042name\042:\042Label_predict\042,\042result\042:\042void\042,\042params\042:[]},{\042name\042:\042Label_loss\042,\042result\042:\042real\042,\042params\042:[]},{\042name\042:\042Label_backward\042,\042result\042:\042void\042,\042params\042:[]},{\042name\042:\042Label_step\042,\042result\042:\042void\042,\042params\042:[{\042name\042:\042rate\042,\042type\042:\042real\042},{\042name\042:\042momentum\042,\042type\042:\042real\042,\042default\042:0}]},{\042name\042:\042Label_train\042,\042result\042:\042real\042,\042params\042:[{\042name\042:\042rate\042,\042type\042:\042real\042},{\042name\042:\042momentum\042,\042type\042:\042real\042,\042default\042:0}]},{\042name\042:\042Label_pack\042,\042result\042:\042void\042,\042params\042:[]},{\042name\042:\042Label_predict8\042,\042result\042:\042void\042,\042params\042:[]},{\042name\042:\042main\042,\042result\042:\042real\042,\042params\042:[]}],\042imports\042:[],\042packets\042:[],\042tests\042:[],\042library\042:{\042abi\042:1,\042prefix\042:\042vy\042,\042functions\042:[{\042name\042:\042Label_seed\042,\042cName\042:\042vy_call_Label_seed\042},{\042name\042:\042Label_predict\042,\042cName\042:\042vy_call_Label_predict\042},{\042name\042:\042Label_loss\042,\042cName\042:\042vy_call_Label_loss\042},{\042name\042:\042Label_backward\042,\042cName\042:\042vy_call_Label_backward\042},{\042name\042:\042Label_step\042,\042cName\042:\042vy_call_Label_step\042},{\042name\042:\042Label_train\042,\042cName\042:\042vy_call_Label_train\042},{\042name\042:\042Label_pack\042,\042cName\042:\042vy_call_Label_pack\042},{\042name\042:\042Label_predict8\042,\042cName\042:\042vy_call_Label_predict8\042},{\042name\042:\042main\042,\042cName\042:\042vy_call_main\042}]}}";}
