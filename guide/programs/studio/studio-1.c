#include <stdint.h>
#include <stdlib.h>
#include <stdio.h>
#include <string.h>
#include <errno.h>
#include <math.h>
typedef int32_t I;typedef uint32_t U;typedef float F;typedef double D;
_Static_assert(sizeof(F)==4 && sizeof(D)==8 && (-2>>1)==-1,"Unsupported numeric representation");
#include <setjmp.h>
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
F scalar8;
#define g8 (ctx->scalar8)
F scalar9;
#define g9 (ctx->scalar9)
F scalar10;
#define g10 (ctx->scalar10)
I scalar11;
#define g11 (ctx->scalar11)
I scalar12;
#define g12 (ctx->scalar12)
I scalar13;
#define g13 (ctx->scalar13)
I scalar14;
#define g14 (ctx->scalar14)
F scalar15;
#define g15 (ctx->scalar15)
F scalar16;
#define g16 (ctx->scalar16)
F scalar17;
#define g17 (ctx->scalar17)
F scalar18;
#define g18 (ctx->scalar18)
F scalar19;
#define g19 (ctx->scalar19)
F scalar20;
#define g20 (ctx->scalar20)
F scalar21;
#define g21 (ctx->scalar21)
F scalar22;
#define g22 (ctx->scalar22)
I scalar23;
#define g23 (ctx->scalar23)
I scalar24;
#define g24 (ctx->scalar24)
I scalar25;
#define g25 (ctx->scalar25)
I scalar26;
#define g26 (ctx->scalar26)
I scalar27;
#define g27 (ctx->scalar27)
I scalar28;
#define g28 (ctx->scalar28)
I scalar29;
#define g29 (ctx->scalar29)
I scalar30;
#define g30 (ctx->scalar30)
I scalar31;
#define g31 (ctx->scalar31)
I scalar32;
#define g32 (ctx->scalar32)
I scalar33;
#define g33 (ctx->scalar33)
I scalar34;
#define g34 (ctx->scalar34)
I scalar35;
#define g35 (ctx->scalar35)
_Alignas(16) I data0[32];
#define a0 (ctx->data0)
_Alignas(16) I data1[32];
#define a1 (ctx->data1)
_Alignas(16) I data2[32];
#define a2 (ctx->data2)
_Alignas(16) F data3[32];
#define a3 (ctx->data3)
_Alignas(16) F data4[32];
#define a4 (ctx->data4)
_Alignas(16) F data5[32];
#define a5 (ctx->data5)
_Alignas(16) F data6[32];
#define a6 (ctx->data6)
_Alignas(16) F data7[32];
#define a7 (ctx->data7)
_Alignas(16) F data8[32];
#define a8 (ctx->data8)
_Alignas(16) F data9[32];
#define a9 (ctx->data9)
_Alignas(16) F data10[32];
#define a10 (ctx->data10)
_Alignas(16) F data11[32];
#define a11 (ctx->data11)
_Alignas(16) F data12[32];
#define a12 (ctx->data12)
_Alignas(16) F data13[32];
#define a13 (ctx->data13)
_Alignas(16) F data14[32];
#define a14 (ctx->data14)
_Alignas(16) I data15[32];
#define a15 (ctx->data15)
_Alignas(16) F data16[32];
#define a16 (ctx->data16)
_Alignas(16) F data17[32];
#define a17 (ctx->data17)
_Alignas(16) F data18[32];
#define a18 (ctx->data18)
_Alignas(16) F data19[32];
#define a19 (ctx->data19)
_Alignas(16) I data20[32];
#define a20 (ctx->data20)
_Alignas(16) I data21[32];
#define a21 (ctx->data21)
_Alignas(16) I data22[32];
#define a22 (ctx->data22)
_Alignas(16) I data23[32];
#define a23 (ctx->data23)
_Alignas(16) I data24[32];
#define a24 (ctx->data24)
_Alignas(16) I data25[16];
#define a25 (ctx->data25)
_Alignas(16) I data26[32];
#define a26 (ctx->data26)
_Alignas(16) I data27[32];
#define a27 (ctx->data27)
_Alignas(16) I data28[32];
#define a28 (ctx->data28)
_Alignas(16) I data29[46];
#define a29 (ctx->data29)
};
static _Noreturn void stopped(VState *ctx,int n,int row,int col){
ctx->error=n;ctx->line=row;ctx->column=col;longjmp(ctx->jump,1);}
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
static void f2(VState *ctx,I v0);
static void f3(VState *ctx,I v0,I v1,I v2,F v3,F v4,F v5,F v6,F v7,F v8,I v9,F v10,F v11,F v12,I v13);
static void f4(VState *ctx,I v0,I v1);
static void f5(VState *ctx,I v0);
static void f6(VState *ctx);
static void f7(VState *ctx);
static void f8(VState *ctx);
static void f9(VState *ctx);
static void f10(VState *ctx);
static F f11(VState *ctx,I v0);
static I f12(VState *ctx,I v0);
static F f13(VState *ctx,I v0);
static F f14(VState *ctx,I v0);
static I f15(VState *ctx,I v0);
static I f16(VState *ctx,I v0);
static I f17(VState *ctx,I v0);
static I f18(VState *ctx,I v0);
static I f19(VState *ctx,F v0);
static I f20(VState *ctx,F v0);
static I f21(VState *ctx,F v0);
static I f22(VState *ctx,I v0);
static void f23(VState *ctx);
static void f24(VState *ctx,I v0);
static void f25(VState *ctx,I v0,I v1);
static void f26(VState *ctx);
static void f27(VState *ctx,I v0,I v1);
static void f28(VState *ctx,I v0,I v1);
static void f29(VState *ctx);
static void f30(VState *ctx);
static void f31(VState *ctx,I v0,I v1);
static I f32(VState *ctx);
static I f0(VState *ctx,I v0){
I v1;v1=2;I v2;v2=v0==v1;I v3;if(v2){
I v4;v4=1;v3=v4;}else{
I v5;v5=9;I v6;v6=v0==v5;v3=v6;}
I v7;if(v3){
I v8;v8=1;v7=v8;}else{
I v9;v9=12;I v10;v10=v0==v9;v7=v10;}
return v7;stop(4);}
static I f1(VState *ctx,I v0){
I v1;v1=3;I v2;v2=v0>=v1;I v3;if(v2){
I v4;v4=8;I v5;v5=v0<=v4;v3=v5;}else{
I v6;v6=0;v3=v6;}
return v3;stop(4);}
static void f2(VState *ctx,I v0){
I v1;I v2;v2=indexOf(v0,32);I v3;v3=a1[v2];v1=v3;
F v4;I v5;v5=indexOf(v0,32);F v6;v6=a3[v5];v4=v6;
F v7;I v8;v8=indexOf(v0,32);F v9;v9=a4[v8];v7=v9;
F v10;I v11;v11=indexOf(v0,32);F v12;v12=a5[v11];v10=v12;
I v13;v13=0;I v14;v14=v1>=v13;if(v14){
I v15;v15=indexOf(v1,32);F v16;v16=a6[v15];F v17;v17=v4+v16;v4=v17;
I v18;v18=indexOf(v1,32);F v19;v19=a7[v18];F v20;v20=v7+v19;v7=v20;
I v21;v21=indexOf(v1,32);F v22;v22=a8[v21];F v23;v23=v10+v22;v10=v23;
}

I v24;v24=indexOf(v0,32);I v25;v25=a15[v24];I v26;v26=0;I v27;v27=v25>v26;I v28;if(v27){
I v29;v29=indexOf(v0,32);I v30;v30=a15[v29];I v31;v31=4;I v32;v32=v30<v31;v28=v32;}else{
I v33;v33=0;v28=v33;}
if(v28){
F v34;I v35;v35=g5;F v36;v36=(F)(v35);F v37;v37=0x1.1111120000000p-7f;F v38;v38=v36*v37;I v39;v39=indexOf(v0,32);F v40;v40=a17[v39];F v41;v41=v38/v40;I v42;v42=indexOf(v0,32);F v43;v43=a18[v42];F v44;v44=v41+v43;v34=v44;
F v45;I v46;v46=indexOf(v0,32);F v47;v47=a16[v46];F v48;v48=0x1.921fb60000000p2f;F v49;v49=v34*v48;F v50;v50=sin(v49);F v51;v51=v47*v50;v45=v51;
I v52;v52=indexOf(v0,32);I v53;v53=a15[v52];I v54;v54=1;I v55;v55=v53==v54;if(v55){
F v56;v56=v4+v45;v4=v56;
}

I v57;v57=indexOf(v0,32);I v58;v58=a15[v57];I v59;v59=2;I v60;v60=v58==v59;if(v60){
F v61;v61=v7+v45;v7=v61;
}

I v62;v62=indexOf(v0,32);I v63;v63=a15[v62];I v64;v64=3;I v65;v65=v63==v64;if(v65){
F v66;v66=v10+v45;v10=v66;
}

}

I v67;v67=indexOf(v0,32);a6[v67]=v4;
I v68;v68=indexOf(v0,32);a7[v68]=v7;
I v69;v69=indexOf(v0,32);a8[v69]=v10;
I v70;v70=indexOf(v0,32);I v71;v71=a15[v70];I v72;v72=4;I v73;v73=v71==v72;if(v73){
I v74;v74=g5;f28(ctx,v0,v74);
}

}
static void f3(VState *ctx,I v0,I v1,I v2,F v3,F v4,F v5,F v6,F v7,F v8,I v9,F v10,F v11,F v12,I v13){
I v14;v14=!(v13);I v15;v15=!(v14);v13=v15;I v16;I v17;v17=g0;v16=v17;
I v18;v18=32;I v19;v19=v16<v18;I v20;if(v19){
I v21;v21=v1<v16;v20=v21;}else{
I v22;v22=0;v20=v22;}
I v23;v23=!(v20);if(v23){
stop(5);}

I v24;v24=indexOf(v16,32);a0[v24]=v0;
I v25;v25=indexOf(v16,32);a1[v25]=v1;
I v26;v26=indexOf(v16,32);a2[v26]=v2;
I v27;v27=indexOf(v16,32);a3[v27]=v3;
I v28;v28=indexOf(v16,32);a4[v28]=v4;
I v29;v29=indexOf(v16,32);a5[v29]=v5;
I v30;v30=indexOf(v16,32);a12[v30]=v6;
I v31;v31=indexOf(v16,32);a13[v31]=v7;
I v32;v32=indexOf(v16,32);a14[v32]=v8;
I v33;v33=indexOf(v16,32);F v34;v34=0x0.0000000000000p-1022f;a9[v33]=v34;
I v35;v35=indexOf(v16,32);F v36;v36=0x0.0000000000000p-1022f;a10[v35]=v36;
I v37;v37=indexOf(v16,32);F v38;v38=0x0.0000000000000p-1022f;a11[v37]=v38;
I v39;v39=indexOf(v16,32);I v40;v40=1;a20[v39]=v40;
I v41;v41=indexOf(v16,32);F v42;v42=0x1.a000000000000p3f;a19[v41]=v42;
I v43;v43=indexOf(v16,32);I v44;v44=0;a21[v43]=v44;
I v45;v45=indexOf(v16,32);a15[v45]=v9;
I v46;v46=indexOf(v16,32);a16[v46]=v10;
I v47;v47=indexOf(v16,32);a17[v47]=v11;
I v48;v48=indexOf(v16,32);a18[v48]=v12;
f2(ctx,v16);
I v49;v49=1;I v50;v50=v0==v49;if(v50){
g11=v16;
}

I v51;v51=3;I v52;v52=v0==v51;if(v52){
I v53;v53=g32;I v54;v54=1;I v55;v55=(I)((U)v53+v54);g32=v55;
}

I v56;v56=f0(ctx,v0);if(v56){
I v57;v57=g1;I v58;v58=indexOf(v57,32);a22[v58]=v16;
I v59;v59=g1;I v60;v60=1;I v61;v61=(I)((U)v59+v60);g1=v61;
}

I v62;v62=f1(ctx,v0);if(v62){
I v63;v63=g2;I v64;v64=indexOf(v63,32);a23[v64]=v16;
I v65;v65=g2;I v66;v66=1;I v67;v67=(I)((U)v65+v66);g2=v67;
}

if(v13){
I v68;v68=g3;I v69;v69=indexOf(v68,32);a24[v69]=v16;
I v70;v70=g3;I v71;v71=1;I v72;v72=(I)((U)v70+v71);g3=v72;
}

I v73;v73=g0;I v74;v74=1;I v75;v75=(I)((U)v73+v74);g0=v75;
}
static void f4(VState *ctx,I v0,I v1){
I v2;I v3;v3=g4;I v4;v4=31;I v5;v5=v3&v4;v2=v5;
I v6;v6=g5;a28[v2]=v6;
a26[v2]=v0;
a27[v2]=v1;
I v7;v7=g4;I v8;v8=1;I v9;v9=(I)((U)v7+v8);g4=v9;
f27(ctx,v0,v1);
f31(ctx,v0,v1);
}
static void f5(VState *ctx,I v0){
I v1;v1=indexOf(v0,16);I v2;v2=1;a25[v1]=v2;
I v3;I v4;I v5;v5=0;v3=v5;I v6;v6=g1;v4=v6;for(;;){
I v7;v7=v3>=v4;if(v7)break;
{I v8;I v9;v9=indexOf(v3,32);I v10;v10=a22[v9];v8=v10;
I v11;v11=indexOf(v8,32);I v12;v12=a0[v11];I v13;v13=9;I v14;v14=v12==v13;I v15;if(v14){
I v16;v16=indexOf(v8,32);I v17;v17=a2[v16];I v18;v18=v17==v0;v15=v18;}else{
I v19;v19=0;v15=v19;}
if(v15){
I v20;v20=indexOf(v8,32);I v21;v21=0;a20[v20]=v21;
}

}next1:;
I v22;v22=1;I v23;v23=(I)((U)v3+v22);v3=v23;}

}
static void f6(VState *ctx){
I v0;v0=g12;I v1;v1=indexOf(v0,32);F v2;v2=a6[v1];g15=v2;
I v3;v3=g12;I v4;v4=indexOf(v3,32);F v5;v5=a7[v4];g16=v5;
I v6;v6=g12;I v7;v7=indexOf(v6,32);F v8;v8=a8[v7];g17=v8;
F v9;v9=0x0.0000000000000p-1022f;g18=v9;
F v10;v10=0x0.0000000000000p-1022f;g19=v10;
F v11;v11=0x0.0000000000000p-1022f;g20=v11;
I v12;v12=0;g23=v12;
I v13;v13=-1;g24=v13;
I v14;v14=0;g26=v14;
I v15;v15=0;g25=v15;
}
static void f7(VState *ctx){
I v0;v0=-1;g13=v0;
I v1;I v2;I v3;v3=0;v1=v3;I v4;v4=g1;v2=v4;for(;;){
I v5;v5=v1>=v2;if(v5)break;
{I v6;I v7;v7=indexOf(v1,32);I v8;v8=a22[v7];v6=v8;
I v9;v9=indexOf(v6,32);I v10;v10=!!a20[v9];I v11;if(v10){
I v12;v12=g12;I v13;v13=indexOf(v12,32);F v14;v14=a7[v13];F v15;v15=f11(ctx,v6);F v16;v16=v14-v15;F v17;v17=fabs(v16);F v18;v18=0x1.a36e2e0000000p-13f;I v19;v19=v17<v18;v11=v19;}else{
I v20;v20=0;v11=v20;}
I v21;if(v11){
I v22;v22=g12;I v23;v23=indexOf(v22,32);F v24;v24=a6[v23];I v25;v25=indexOf(v6,32);F v26;v26=a6[v25];F v27;v27=v24-v26;F v28;v28=fabs(v27);F v29;v29=f13(ctx,v6);F v30;v30=0x1.a36e2e0000000p-13f;F v31;v31=v29-v30;I v32;v32=v28<v31;v21=v32;}else{
I v33;v33=0;v21=v33;}
I v34;if(v21){
I v35;v35=!!g6;I v36;if(v35){
I v37;v37=1;v36=v37;}else{
I v38;v38=g12;I v39;v39=indexOf(v38,32);F v40;v40=a8[v39];I v41;v41=indexOf(v6,32);F v42;v42=a8[v41];F v43;v43=v40-v42;F v44;v44=fabs(v43);F v45;v45=f14(ctx,v6);F v46;v46=0x1.a36e2e0000000p-13f;F v47;v47=v45-v46;I v48;v48=v44<v47;v36=v48;}
v34=v36;}else{
I v49;v49=0;v34=v49;}
if(v34){
g13=v6;
return;
}

}next2:;
I v50;v50=1;I v51;v51=(I)((U)v1+v50);v1=v51;}

}
static void f8(VState *ctx){
f6(ctx);
I v0;v0=g13;I v1;v1=0;I v2;v2=v0>=v1;I v3;if(v2){
I v4;v4=g13;I v5;v5=indexOf(v4,32);I v6;v6=!!a20[v5];v3=v6;}else{
I v7;v7=0;v3=v7;}
I v8;if(v3){
I v9;v9=g13;I v10;v10=f15(ctx,v9);v8=v10;}else{
I v11;v11=0;v8=v11;}
I v12;if(v8){
I v13;v13=g13;I v14;v14=f16(ctx,v13);v12=v14;}else{
I v15;v15=0;v12=v15;}
if(v12){
I v16;v16=g13;F v17;v17=f11(ctx,v16);g16=v17;
}

I v18;I v19;I v20;v20=0;v18=v20;I v21;v21=g1;v19=v21;for(;;){
I v22;v22=v18>=v19;if(v22)break;
{I v23;I v24;v24=indexOf(v18,32);I v25;v25=a22[v24];v23=v25;
I v26;v26=f15(ctx,v23);I v27;if(v26){
I v28;v28=f16(ctx,v23);v27=v28;}else{
I v29;v29=0;v27=v29;}
I v30;if(v27){
I v31;v31=f12(ctx,v23);v30=v31;}else{
I v32;v32=0;v30=v32;}
if(v30){
I v33;v33=1;g14=v33;
I v34;v34=g11;I v35;v35=indexOf(v34,32);I v36;v36=0;a20[v35]=v36;
F v37;v37=g10;F v38;v38=0x1.0000000000000p1f;F v39;v39=v37-v38;g16=v39;
return;
}

}next3:;
I v40;v40=1;I v41;v41=(I)((U)v18+v40);v18=v41;}

I v42;v42=0;g14=v42;
I v43;v43=g11;I v44;v44=indexOf(v43,32);I v45;v45=1;a20[v44]=v45;
I v46;v46=45;g28=v46;
I v47;v47=4;I v48;v48=g12;f4(ctx,v47,v48);
}
static void f9(VState *ctx){
I v0;v0=g30;I v1;v1=1;I v2;v2=(I)((U)v0+v1);g30=v2;
f8(ctx);
}
static void f10(VState *ctx){
I v0;v0=0;g0=v0;
I v1;v1=0;g1=v1;
I v2;v2=0;g2=v2;
I v3;v3=0;g3=v3;
I v4;v4=-1;g11=v4;
I v5;v5=0;g5=v5;
I v6;v6=0;g4=v6;
I v7;v7=0;g33=v7;
I v8;v8=0;g31=v8;
I v9;v9=0;g32=v9;
I v10;v10=0;g28=v10;
I v11;v11=0;g29=v11;
I v12;v12=0;g30=v12;
I v13;v13=0;g27=v13;
I v14;v14=0;g34=v14;
I v15;v15=0;g35=v15;
F v16;v16=0x0.0000000000000p-1022f;g21=v16;
F v17;v17=0x0.0000000000000p-1022f;g22=v17;
I v18;I v19;I v20;v20=0;v18=v20;I v21;v21=16;v19=v21;for(;;){
I v22;v22=v18>=v19;if(v22)break;
{I v23;v23=0;a25[v18]=v23;
}next4:;
I v24;v24=1;I v25;v25=(I)((U)v18+v24);v18=v25;}

f26(ctx);
I v26;v26=g11;I v27;v27=0;I v28;v28=v26>=v27;I v29;v29=!(v28);if(v29){
stop(5);}

I v30;v30=g11;g12=v30;
I v31;v31=0;g14=v31;
f7(ctx);
f6(ctx);
f29(ctx);
}
static F f11(VState *ctx,I v0){
I v1;v1=indexOf(v0,32);F v2;v2=a7[v1];I v3;v3=indexOf(v0,32);I v4;v4=a0[v3];I v5;v5=2;I v6;v6=v4==v5;F v7;if(v6){
F v8;v8=0x0.0000000000000p-1022f;v7=v8;}else{
I v9;v9=indexOf(v0,32);F v10;v10=a13[v9];v7=v10;}
F v11;v11=v2+v7;return v11;stop(4);}
static I f12(VState *ctx,I v0){
I v1;v1=indexOf(v0,32);I v2;v2=!!a20[v1];I v3;if(v2){
F v4;v4=g16;F v5;v5=f11(ctx,v0);F v6;v6=0x1.a36e2e0000000p-13f;F v7;v7=v5-v6;I v8;v8=v4<v7;v3=v8;}else{
I v9;v9=0;v3=v9;}
I v10;if(v3){
F v11;v11=g16;F v12;v12=0x1.11eb860000000p0f;F v13;v13=v11+v12;F v14;v14=f11(ctx,v0);I v15;v15=indexOf(v0,32);F v16;v16=a13[v15];F v17;v17=v14-v16;F v18;v18=0x1.a36e2e0000000p-13f;F v19;v19=v17+v18;I v20;v20=v13>v19;v10=v20;}else{
I v21;v21=0;v10=v21;}
return v10;stop(4);}
static F f13(VState *ctx,I v0){
I v1;v1=indexOf(v0,32);F v2;v2=a12[v1];F v3;v3=0x1.0000000000000p-1f;F v4;v4=v2*v3;F v5;v5=0x1.28f5c20000000p-2f;F v6;v6=v4+v5;return v6;stop(4);}
static F f14(VState *ctx,I v0){
I v1;v1=indexOf(v0,32);F v2;v2=a14[v1];F v3;v3=0x1.0000000000000p-1f;F v4;v4=v2*v3;F v5;v5=0x1.28f5c20000000p-2f;F v6;v6=v4+v5;return v6;stop(4);}
static I f15(VState *ctx,I v0){
F v1;v1=g15;I v2;v2=indexOf(v0,32);F v3;v3=a6[v2];F v4;v4=v1-v3;F v5;v5=fabs(v4);F v6;v6=f13(ctx,v0);F v7;v7=0x1.a36e2e0000000p-13f;F v8;v8=v6-v7;I v9;v9=v5<v8;return v9;stop(4);}
static I f16(VState *ctx,I v0){
I v1;v1=!!g6;I v2;if(v1){
I v3;v3=1;v2=v3;}else{
F v4;v4=g17;I v5;v5=indexOf(v0,32);F v6;v6=a8[v5];F v7;v7=v4-v6;F v8;v8=fabs(v7);F v9;v9=f14(ctx,v0);F v10;v10=0x1.a36e2e0000000p-13f;F v11;v11=v9-v10;I v12;v12=v8<v11;v2=v12;}
return v2;stop(4);}
static I f17(VState *ctx,I v0){
I v1;v1=indexOf(v0,32);I v2;v2=!!a20[v1];I v3;if(v2){
F v4;v4=g16;F v5;v5=f11(ctx,v0);I v6;v6=indexOf(v0,32);F v7;v7=a10[v6];F v8;v8=v5-v7;F v9;v9=0x1.a36e2e0000000p-13f;F v10;v10=v8-v9;I v11;v11=v4<v10;v3=v11;}else{
I v12;v12=0;v3=v12;}
I v13;if(v3){
F v14;v14=g16;F v15;v15=0x1.11eb860000000p0f;F v16;v16=v14+v15;F v17;v17=f11(ctx,v0);I v18;v18=indexOf(v0,32);F v19;v19=a10[v18];F v20;v20=v17-v19;I v21;v21=indexOf(v0,32);F v22;v22=a13[v21];F v23;v23=v20-v22;F v24;v24=0x1.a36e2e0000000p-13f;F v25;v25=v23+v24;I v26;v26=v16>v25;v13=v26;}else{
I v27;v27=0;v13=v27;}
return v13;stop(4);}
static I f18(VState *ctx,I v0){
I v1;v1=!!g6;I v2;if(v1){
I v3;v3=1;v2=v3;}else{
F v4;v4=g17;I v5;v5=indexOf(v0,32);F v6;v6=a8[v5];I v7;v7=indexOf(v0,32);F v8;v8=a11[v7];F v9;v9=v6-v8;F v10;v10=v4-v9;F v11;v11=fabs(v10);F v12;v12=f14(ctx,v0);F v13;v13=0x1.a36e2e0000000p-13f;F v14;v14=v12-v13;I v15;v15=v11<v14;v2=v15;}
return v2;stop(4);}
static I f19(VState *ctx,F v0){
F v1;F v2;v2=-0x1.dcd6500000000p29f;v1=v2;
F v3;F v4;v4=0x1.dcd6500000000p29f;v3=v4;
I v5;I v6;I v7;v7=0;v5=v7;I v8;v8=g1;v6=v8;for(;;){
I v9;v9=v5>=v6;if(v9)break;
{I v10;I v11;v11=indexOf(v5,32);I v12;v12=a22[v11];v10=v12;
I v13;v13=f18(ctx,v10);I v14;v14=!(v13);I v15;if(v14){
I v16;v16=1;v15=v16;}else{
I v17;v17=f17(ctx,v10);I v18;v18=!(v17);v15=v18;}
if(v15){
goto next5;
}

F v19;I v20;v20=indexOf(v10,32);F v21;v21=a6[v20];v19=v21;
F v22;I v23;v23=indexOf(v10,32);F v24;v24=a9[v23];F v25;v25=v19-v24;v22=v25;
F v26;F v27;v27=f13(ctx,v10);v26=v27;
F v28;v28=g15;F v29;v29=v22-v26;F v30;v30=0x1.a36e2e0000000p-13f;F v31;v31=v29+v30;I v32;v32=v28<=v31;if(v32){
F v33;v33=v19-v26;F v34;v34=rLow(v3,v33);v3=v34;
}else{
F v35;v35=g15;F v36;v36=v22+v26;F v37;v37=0x1.a36e2e0000000p-13f;F v38;v38=v36-v37;I v39;v39=v35>=v38;if(v39){
F v40;v40=v19+v26;F v41;v41=rHigh(v1,v40);v1=v41;
}
}

}next5:;
I v42;v42=1;I v43;v43=(I)((U)v5+v42);v5=v43;}

F v44;v44=0x1.a36e2e0000000p-13f;F v45;v45=v3+v44;I v46;v46=v1<=v45;I v47;v47=!(v46);if(v47){
I v48;v48=0;return v48;
}

F v49;F v50;v50=g15;F v51;v51=v50+v0;v49=v51;
F v52;v52=rHigh(v1,v49);F v53;v53=rLow(v3,v52);g15=v53;
F v54;v54=g15;I v55;v55=v54!=v49;if(v55){
F v56;v56=0x0.0000000000000p-1022f;g18=v56;
}

I v57;v57=1;return v57;
stop(4);}
static I f20(VState *ctx,F v0){
F v1;F v2;v2=-0x1.dcd6500000000p29f;v1=v2;
F v3;F v4;v4=0x1.dcd6500000000p29f;v3=v4;
I v5;I v6;I v7;v7=0;v5=v7;I v8;v8=g1;v6=v8;for(;;){
I v9;v9=v5>=v6;if(v9)break;
{I v10;I v11;v11=indexOf(v5,32);I v12;v12=a22[v11];v10=v12;
I v13;v13=f15(ctx,v10);I v14;v14=!(v13);I v15;if(v14){
I v16;v16=1;v15=v16;}else{
I v17;v17=f17(ctx,v10);I v18;v18=!(v17);v15=v18;}
if(v15){
goto next6;
}

F v19;I v20;v20=indexOf(v10,32);F v21;v21=a8[v20];v19=v21;
F v22;I v23;v23=indexOf(v10,32);F v24;v24=a11[v23];F v25;v25=v19-v24;v22=v25;
F v26;F v27;v27=f14(ctx,v10);v26=v27;
F v28;v28=g17;F v29;v29=v22-v26;F v30;v30=0x1.a36e2e0000000p-13f;F v31;v31=v29+v30;I v32;v32=v28<=v31;if(v32){
F v33;v33=v19-v26;F v34;v34=rLow(v3,v33);v3=v34;
}else{
F v35;v35=g17;F v36;v36=v22+v26;F v37;v37=0x1.a36e2e0000000p-13f;F v38;v38=v36-v37;I v39;v39=v35>=v38;if(v39){
F v40;v40=v19+v26;F v41;v41=rHigh(v1,v40);v1=v41;
}
}

}next6:;
I v42;v42=1;I v43;v43=(I)((U)v5+v42);v5=v43;}

F v44;v44=0x1.a36e2e0000000p-13f;F v45;v45=v3+v44;I v46;v46=v1<=v45;I v47;v47=!(v46);if(v47){
I v48;v48=0;return v48;
}

F v49;F v50;v50=g17;F v51;v51=v50+v0;v49=v51;
F v52;v52=rHigh(v1,v49);F v53;v53=rLow(v3,v52);g17=v53;
F v54;v54=g17;I v55;v55=v54!=v49;if(v55){
F v56;v56=0x0.0000000000000p-1022f;g20=v56;
}

I v57;v57=1;return v57;
stop(4);}
static I f21(VState *ctx,F v0){
I v1;I v2;v2=!!g23;v1=v2;
I v3;v3=0;g23=v3;
I v4;v4=-1;g24=v4;
F v5;F v6;v6=-0x1.dcd6500000000p29f;v5=v6;
F v7;F v8;v8=0x1.dcd6500000000p29f;v7=v8;
I v9;I v10;v10=-1;v9=v10;
I v11;I v12;I v13;v13=0;v11=v13;I v14;v14=g1;v12=v14;for(;;){
I v15;v15=v11>=v12;if(v15)break;
{I v16;I v17;v17=indexOf(v11,32);I v18;v18=a22[v17];v16=v18;
I v19;v19=indexOf(v16,32);I v20;v20=!!a20[v19];I v21;v21=!(v20);I v22;if(v21){
I v23;v23=1;v22=v23;}else{
I v24;v24=f15(ctx,v16);I v25;v25=!(v24);v22=v25;}
I v26;if(v22){
I v27;v27=1;v26=v27;}else{
I v28;v28=f16(ctx,v16);I v29;v29=!(v28);v26=v29;}
if(v26){
goto next7;
}

F v30;F v31;v31=f11(ctx,v16);v30=v31;
F v32;I v33;v33=indexOf(v16,32);F v34;v34=a13[v33];F v35;v35=v30-v34;v32=v35;
F v36;v36=g16;I v37;v37=indexOf(v16,32);F v38;v38=a10[v37];F v39;v39=v30-v38;F v40;v40=0x1.a36e2e0000000p-13f;F v41;v41=v39-v40;I v42;v42=v36>=v41;if(v42){
I v43;v43=v30>v5;if(v43){
v5=v30;
v9=v16;
}

}else{
F v44;v44=g16;F v45;v45=0x1.11eb860000000p0f;F v46;v46=v44+v45;I v47;v47=indexOf(v16,32);F v48;v48=a10[v47];F v49;v49=v32-v48;F v50;v50=0x1.a36e2e0000000p-13f;F v51;v51=v49+v50;I v52;v52=v46<=v51;if(v52){
F v53;v53=0x1.11eb860000000p0f;F v54;v54=v32-v53;F v55;v55=rLow(v7,v54);v7=v55;
}
}

}next7:;
I v56;v56=1;I v57;v57=(I)((U)v11+v56);v11=v57;}

F v58;v58=0x1.a36e2e0000000p-13f;F v59;v59=v7+v58;I v60;v60=v5<=v59;I v61;v61=!(v60);if(v61){
I v62;v62=0;return v62;
}

F v63;F v64;v64=g16;F v65;v65=v64+v0;v63=v65;
F v66;v66=rHigh(v5,v63);F v67;v67=rLow(v7,v66);g16=v67;
I v68;v68=0;I v69;v69=v9>=v68;I v70;if(v69){
F v71;v71=0x1.a36e2e0000000p-13f;F v72;v72=v5+v71;I v73;v73=v63<=v72;v70=v73;}else{
I v74;v74=0;v70=v74;}
if(v70){
g16=v5;
g24=v9;
I v75;v75=1;g23=v75;
F v76;v76=0x0.0000000000000p-1022f;g19=v76;
I v77;v77=12;g25=v77;
I v78;v78=!(v1);if(v78){
I v79;v79=2;I v80;v80=g24;f4(ctx,v79,v80);
}

}else{
F v81;v81=0x1.a36e2e0000000p-13f;F v82;v82=v7-v81;I v83;v83=v63>=v82;if(v83){
F v84;v84=0x0.0000000000000p-1022f;g19=v84;
}
}

I v85;v85=1;return v85;
stop(4);}
static I f22(VState *ctx,I v0){
I v1;v1=f15(ctx,v0);I v2;if(v1){
I v3;v3=f16(ctx,v0);v2=v3;}else{
I v4;v4=0;v2=v4;}
I v5;if(v2){
F v6;v6=g16;F v7;v7=0x1.11eb860000000p0f;F v8;v8=v6+v7;I v9;v9=indexOf(v0,32);F v10;v10=a7[v9];F v11;v11=0x1.eb851e0000000p-5f;F v12;v12=v10-v11;I v13;v13=v8>=v12;v5=v13;}else{
I v14;v14=0;v5=v14;}
I v15;if(v5){
F v16;v16=g16;I v17;v17=indexOf(v0,32);F v18;v18=a7[v17];I v19;v19=indexOf(v0,32);F v20;v20=a13[v19];F v21;v21=v18+v20;F v22;v22=0x1.a36e2e0000000p-13f;F v23;v23=v21+v22;I v24;v24=v16<=v23;v15=v24;}else{
I v25;v25=0;v15=v25;}
return v15;stop(4);}
static void f23(VState *ctx){
I v0;I v1;v1=0;v0=v1;
I v2;I v3;v3=-1;v2=v3;
I v4;I v5;I v6;v6=0;v4=v6;I v7;v7=g2;v5=v7;for(;;){
I v8;v8=v4>=v5;if(v8)break;
{I v9;I v10;v10=indexOf(v4,32);I v11;v11=a23[v10];v9=v11;
I v12;v12=indexOf(v9,32);I v13;v13=!!a20[v12];I v14;v14=!(v13);I v15;if(v14){
I v16;v16=1;v15=v16;}else{
I v17;v17=f22(ctx,v9);I v18;v18=!(v17);v15=v18;}
if(v15){
goto next8;
}

I v19;I v20;v20=indexOf(v9,32);I v21;v21=a0[v20];v19=v21;
I v22;v22=3;I v23;v23=v19==v22;if(v23){
I v24;v24=indexOf(v9,32);I v25;v25=0;a20[v24]=v25;
I v26;v26=g31;I v27;v27=1;I v28;v28=(I)((U)v26+v27);g31=v28;
I v29;v29=3;f4(ctx,v29,v9);
}else{
I v30;v30=4;I v31;v31=v19==v30;if(v31){
v2=v9;
}else{
I v32;v32=5;I v33;v33=v19==v32;I v34;if(v33){
I v35;v35=g28;I v36;v36=0;I v37;v37=v35==v36;v34=v37;}else{
I v38;v38=0;v34=v38;}
if(v34){
f9(ctx);
return;
}else{
I v39;v39=6;I v40;v40=v19==v39;I v41;if(v40){
F v42;v42=g19;F v43;v43=0x0.0000000000000p-1022f;I v44;v44=v42<=v43;v41=v44;}else{
I v45;v45=0;v41=v45;}
I v46;if(v41){
F v47;v47=g16;I v48;v48=indexOf(v9,32);F v49;v49=a7[v48];F v50;v50=0x1.47ae140000000p-4f;F v51;v51=v49-v50;I v52;v52=v47>=v51;v46=v52;}else{
I v53;v53=0;v46=v53;}
if(v46){
F v54;v54=g9;I v55;v55=indexOf(v9,32);F v56;v56=a19[v55];F v57;v57=rHigh(v54,v56);g19=v57;
I v58;v58=0;g23=v58;
I v59;v59=0;g25=v59;
I v60;v60=-1;g24=v60;
I v61;v61=5;f4(ctx,v61,v9);
}else{
I v62;v62=7;I v63;v63=v19==v62;I v64;if(v63){
I v65;v65=g12;I v66;v66=v65!=v9;v64=v66;}else{
I v67;v67=0;v64=v67;}
if(v64){
g12=v9;
f7(ctx);
I v68;v68=6;f4(ctx,v68,v9);
}else{
I v69;v69=8;I v70;v70=v19==v69;I v71;if(v70){
I v72;v72=indexOf(v9,32);I v73;v73=!!a21[v72];I v74;v74=!(v73);v71=v74;}else{
I v75;v75=0;v71=v75;}
if(v71){
I v76;v76=indexOf(v9,32);I v77;v77=1;a21[v76]=v77;
I v78;v78=indexOf(v9,32);I v79;v79=a2[v78];f5(ctx,v79);
I v80;v80=7;f4(ctx,v80,v9);
}
}
}
}
}
}

}next8:;
I v81;v81=1;I v82;v82=(I)((U)v4+v81);v4=v82;}

I v83;v83=0;I v84;v84=v2>=v83;if(v84){
I v85;v85=g31;I v86;v86=g32;I v87;v87=v85>=v86;if(v87){
I v88;v88=1;g34=v88;
I v89;v89=8;f4(ctx,v89,v2);
}else{
I v90;v90=1;v0=v90;
I v91;v91=!!g35;I v92;v92=!(v91);if(v92){
I v93;v93=9;f4(ctx,v93,v2);
}

}

}

g35=v0;
}
static void f24(VState *ctx,I v0){
I v1;v1=!!g34;if(v1){
return;
}

I v2;v2=g5;I v3;v3=1;I v4;v4=(I)((U)v2+v3);g5=v4;
I v5;v5=g28;I v6;v6=0;I v7;v7=v5>v6;if(v7){
I v8;v8=g28;I v9;v9=1;I v10;v10=(I)((U)v8-v9);g28=v10;
}

I v11;v11=g25;I v12;v12=0;I v13;v13=v11>v12;if(v13){
I v14;v14=g25;I v15;v15=1;I v16;v16=(I)((U)v14-v15);g25=v16;
}

I v17;v17=g26;I v18;v18=0;I v19;v19=v17>v18;if(v19){
I v20;v20=g26;I v21;v21=1;I v22;v22=(I)((U)v20-v21);g26=v22;
}

I v23;I v24;v24=16;I v25;v25=v0&v24;I v26;v26=0;I v27;v27=v25!=v26;v23=v27;
I v28;if(v23){
I v29;v29=!!g27;I v30;v30=!(v29);v28=v30;}else{
I v31;v31=0;v28=v31;}
if(v28){
I v32;v32=14;g26=v32;
}

g27=v23;
I v33;v33=1;I v34;v34=v0>>(v33&31);I v35;v35=1;I v36;v36=v34&v35;I v37;v37=1;I v38;v38=v0&v37;I v39;v39=(I)((U)v36-v38);F v40;v40=(F)(v39);g21=v40;
I v41;v41=!!g6;F v42;if(v41){
F v43;v43=0x0.0000000000000p-1022f;v42=v43;}else{
I v44;v44=3;I v45;v45=v0>>(v44&31);I v46;v46=1;I v47;v47=v45&v46;I v48;v48=2;I v49;v49=v0>>(v48&31);I v50;v50=1;I v51;v51=v49&v50;I v52;v52=(I)((U)v47-v51);F v53;v53=(F)(v52);v42=v53;}
g22=v42;
F v54;v54=g21;F v55;v55=0x0.0000000000000p-1022f;I v56;v56=v54!=v55;I v57;if(v56){
F v58;v58=g22;F v59;v59=0x0.0000000000000p-1022f;I v60;v60=v58!=v59;v57=v60;}else{
I v61;v61=0;v57=v61;}
if(v57){
F v62;v62=g21;F v63;v63=0x1.6a09e60000000p-1f;F v64;v64=v62*v63;g21=v64;
F v65;v65=g22;F v66;v66=0x1.6a09e60000000p-1f;F v67;v67=v65*v66;g22=v67;
}

F v68;F v69;v69=0x0.0000000000000p-1022f;v68=v69;
F v70;F v71;v71=0x0.0000000000000p-1022f;v70=v71;
F v72;F v73;v73=0x0.0000000000000p-1022f;v72=v73;
I v74;I v75;I v76;v76=0;v74=v76;I v77;v77=g3;v75=v77;for(;;){
I v78;v78=v74>=v75;if(v78)break;
{I v79;I v80;v80=indexOf(v74,32);I v81;v81=a24[v80];v79=v81;
F v82;I v83;v83=indexOf(v79,32);F v84;v84=a6[v83];v82=v84;
F v85;I v86;v86=indexOf(v79,32);F v87;v87=a7[v86];v85=v87;
F v88;I v89;v89=indexOf(v79,32);F v90;v90=a8[v89];v88=v90;
f2(ctx,v79);
I v91;v91=indexOf(v79,32);I v92;v92=indexOf(v79,32);F v93;v93=a6[v92];F v94;v94=v93-v82;a9[v91]=v94;
I v95;v95=indexOf(v79,32);I v96;v96=indexOf(v79,32);F v97;v97=a7[v96];F v98;v98=v97-v85;a10[v95]=v98;
I v99;v99=indexOf(v79,32);I v100;v100=indexOf(v79,32);F v101;v101=a8[v100];F v102;v102=v101-v88;a11[v99]=v102;
I v103;v103=g24;I v104;v104=v103==v79;I v105;if(v104){
I v106;v106=indexOf(v79,32);I v107;v107=!!a20[v106];v105=v107;}else{
I v108;v108=0;v105=v108;}
if(v105){
I v109;v109=indexOf(v79,32);F v110;v110=a9[v109];v68=v110;
I v111;v111=indexOf(v79,32);F v112;v112=a10[v111];v70=v112;
I v113;v113=indexOf(v79,32);F v114;v114=a11[v113];v72=v114;
}

}next9:;
I v115;v115=1;I v116;v116=(I)((U)v74+v115);v74=v116;}

I v117;v117=!!g14;if(v117){
f8(ctx);
return;
}

F v118;I v119;v119=!!g23;F v120;if(v119){
F v121;v121=0x1.ae147a0000000p-3f;v120=v121;}else{
F v122;v122=0x1.ae147a0000000p-4f;v120=v122;}
v118=v120;
F v123;v123=g18;F v124;v124=g8;F v125;v125=g21;F v126;v126=v124*v125;F v127;v127=g18;F v128;v128=v126-v127;F v129;v129=v128*v118;F v130;v130=v123+v129;g18=v130;
F v131;v131=g20;F v132;v132=g8;F v133;v133=g22;F v134;v134=v132*v133;F v135;v135=g20;F v136;v136=v134-v135;F v137;v137=v136*v118;F v138;v138=v131+v137;g20=v138;
I v139;v139=g26;I v140;v140=0;I v141;v141=v139>v140;I v142;if(v141){
I v143;v143=g25;I v144;v144=0;I v145;v145=v143>v144;v142=v145;}else{
I v146;v146=0;v142=v146;}
if(v142){
F v147;v147=g9;g19=v147;
I v148;v148=0;g23=v148;
I v149;v149=g29;I v150;v150=1;I v151;v151=(I)((U)v149+v150);g29=v151;
I v152;v152=0;g26=v152;
I v153;v153=0;g25=v153;
I v154;v154=1;I v155;v155=g11;f4(ctx,v154,v155);
}

f30(ctx);
F v156;v156=g18;F v157;v157=0x0.0000000000000p-1022f;I v158;v158=v156!=v157;I v159;if(v158){
I v160;v160=1;v159=v160;}else{
I v161;v161=g3;I v162;v162=0;I v163;v163=v161>v162;v159=v163;}
I v164;if(v159){
F v165;v165=g18;F v166;v166=0x1.1111120000000p-7f;F v167;v167=v165*v166;F v168;v168=v167+v68;I v169;v169=f19(ctx,v168);I v170;v170=!(v169);v164=v170;}else{
I v171;v171=0;v164=v171;}
if(v164){
f9(ctx);
return;
}

I v172;v172=!!g6;I v173;v173=!(v172);I v174;if(v173){
F v175;v175=g20;F v176;v176=0x0.0000000000000p-1022f;I v177;v177=v175!=v176;I v178;if(v177){
I v179;v179=1;v178=v179;}else{
I v180;v180=g3;I v181;v181=0;I v182;v182=v180>v181;v178=v182;}
v174=v178;}else{
I v183;v183=0;v174=v183;}
I v184;if(v174){
F v185;v185=g20;F v186;v186=0x1.1111120000000p-7f;F v187;v187=v185*v186;F v188;v188=v187+v72;I v189;v189=f20(ctx,v188);I v190;v190=!(v189);v184=v190;}else{
I v191;v191=0;v184=v191;}
if(v184){
f9(ctx);
return;
}

F v192;v192=-0x1.4000000000000p5f;F v193;v193=g19;F v194;v194=g7;F v195;v195=0x1.1111120000000p-7f;F v196;v196=v194*v195;F v197;v197=v193-v196;F v198;v198=rHigh(v192,v197);g19=v198;
F v199;v199=g19;F v200;v200=0x1.1111120000000p-7f;F v201;v201=v199*v200;F v202;v202=v201+v70;I v203;v203=f21(ctx,v202);I v204;v204=!(v203);I v205;if(v204){
I v206;v206=1;v205=v206;}else{
F v207;v207=g16;F v208;v208=g10;I v209;v209=v207<v208;v205=v209;}
if(v205){
f9(ctx);
}else{
f23(ctx);
}

}
static void f25(VState *ctx,I v0,I v1){
I v2;I v3;I v4;v4=0;v2=v4;v3=v1;for(;;){
I v5;v5=v2>=v3;if(v5)break;
{f24(ctx,v0);
}next10:;
I v6;v6=1;I v7;v7=(I)((U)v2+v6);v2=v7;}

}
static void f26(VState *ctx){
I v0;v0=0;g6=v0;
F v1;v1=0x1.6000000000000p4f;g7=v1;
F v2;v2=0x1.59999a0000000p2f;g8=v2;
F v3;v3=0x1.19999a0000000p3f;g9=v3;
F v4;v4=-0x1.8000000000000p2f;g10=v4;
I v5;v5=1;I v6;v6=-1;I v7;v7=0;F v8;v8=-0x1.0000000000000p3f;F v9;v9=0x0.0000000000000p-1022f;F v10;v10=0x0.0000000000000p-1022f;F v11;v11=0x1.28f5c20000000p-1f;F v12;v12=0x1.11eb860000000p0f;F v13;v13=0x1.28f5c20000000p-1f;I v14;v14=0;F v15;v15=0x1.cccccc0000000p0f;F v16;v16=0x1.0000000000000p2f;F v17;v17=0x0.0000000000000p-1022f;I v18;v18=0;f3(ctx,v5,v6,v7,v8,v9,v10,v11,v12,v13,v14,v15,v16,v17,v18);
I v19;v19=0;I v20;v20=-1;I v21;v21=0;F v22;v22=-0x1.a000000000000p2f;F v23;v23=0x0.0000000000000p-1022f;F v24;v24=0x0.0000000000000p-1022f;F v25;v25=0x1.0000000000000p0f;F v26;v26=0x1.0000000000000p0f;F v27;v27=0x1.0000000000000p0f;I v28;v28=0;F v29;v29=0x1.cccccc0000000p0f;F v30;v30=0x1.0000000000000p2f;F v31;v31=0x0.0000000000000p-1022f;I v32;v32=0;f3(ctx,v19,v20,v21,v22,v23,v24,v25,v26,v27,v28,v29,v30,v31,v32);
I v33;v33=2;I v34;v34=1;I v35;v35=0;F v36;v36=0x0.0000000000000p-1022f;F v37;v37=0x0.0000000000000p-1022f;F v38;v38=0x0.0000000000000p-1022f;F v39;v39=0x1.c000000000000p2f;F v40;v40=0x1.4ccccc0000000p1f;F v41;v41=0x1.4000000000000p2f;I v42;v42=0;F v43;v43=0x1.cccccc0000000p0f;F v44;v44=0x1.0000000000000p2f;F v45;v45=0x0.0000000000000p-1022f;I v46;v46=0;f3(ctx,v33,v34,v35,v36,v37,v38,v39,v40,v41,v42,v43,v44,v45,v46);
I v47;v47=10;I v48;v48=1;I v49;v49=0;F v50;v50=-0x1.3333340000000p1f;F v51;v51=0x0.0000000000000p-1022f;F v52;v52=-0x1.b0a3d80000000p0f;F v53;v53=0x1.4000000000000p1f;F v54;v54=0x1.eccccc0000000p1f;F v55;v55=0x1.e666660000000p0f;I v56;v56=0;F v57;v57=0x1.cccccc0000000p0f;F v58;v58=0x1.0000000000000p2f;F v59;v59=0x0.0000000000000p-1022f;I v60;v60=0;f3(ctx,v47,v48,v49,v50,v51,v52,v53,v54,v55,v56,v57,v58,v59,v60);
I v61;v61=10;I v62;v62=1;I v63;v63=0;F v64;v64=0x1.8000000000000p-1f;F v65;v65=0x0.0000000000000p-1022f;F v66;v66=-0x1.b5c2900000000p0f;F v67;v67=0x1.8ccccc0000000p0f;F v68;v68=0x1.99999a0000000p1f;F v69;v69=0x1.e666660000000p0f;I v70;v70=0;F v71;v71=0x1.cccccc0000000p0f;F v72;v72=0x1.0000000000000p2f;F v73;v73=0x0.0000000000000p-1022f;I v74;v74=0;f3(ctx,v61,v62,v63,v64,v65,v66,v67,v68,v69,v70,v71,v72,v73,v74);
I v75;v75=11;I v76;v76=1;I v77;v77=0;F v78;v78=-0x1.99999a0000000p0f;F v79;v79=0x0.0000000000000p-1022f;F v80;v80=0x1.ab851e0000000p0f;F v81;v81=0x1.99999a0000000p-1f;F v82;v82=0x1.1eb8520000000p-1f;F v83;v83=0x1.99999a0000000p-1f;I v84;v84=0;F v85;v85=0x1.cccccc0000000p0f;F v86;v86=0x1.0000000000000p2f;F v87;v87=0x0.0000000000000p-1022f;I v88;v88=0;f3(ctx,v75,v76,v77,v78,v79,v80,v81,v82,v83,v84,v85,v86,v87,v88);
I v89;v89=3;I v90;v90=1;I v91;v91=0;F v92;v92=0x1.cccccc0000000p-1f;F v93;v93=0x1.0a3d700000000p-2f;F v94;v94=0x0.0000000000000p-1022f;F v95;v95=0x1.1eb8520000000p-1f;F v96;v96=0x1.0000000000000p0f;F v97;v97=0x1.1eb8520000000p-1f;I v98;v98=0;F v99;v99=0x1.cccccc0000000p0f;F v100;v100=0x1.0000000000000p2f;F v101;v101=0x0.0000000000000p-1022f;I v102;v102=0;f3(ctx,v89,v90,v91,v92,v93,v94,v95,v96,v97,v98,v99,v100,v101,v102);
I v103;v103=13;I v104;v104=1;I v105;v105=0;F v106;v106=0x1.4666660000000p1f;F v107;v107=0x0.0000000000000p-1022f;F v108;v108=0x1.6666660000000p0f;F v109;v109=0x1.99999a0000000p-1f;F v110;v110=0x1.3333340000000p0f;F v111;v111=0x1.99999a0000000p-1f;I v112;v112=0;F v113;v113=0x1.cccccc0000000p0f;F v114;v114=0x1.0000000000000p2f;F v115;v115=0x0.0000000000000p-1022f;I v116;v116=0;f3(ctx,v103,v104,v105,v106,v107,v108,v109,v110,v111,v112,v113,v114,v115,v116);
I v117;v117=0;I v118;v118=-1;I v119;v119=0;F v120;v120=0x1.4000000000000p0f;F v121;v121=0x1.99999a0000000p-2f;F v122;v122=0x0.0000000000000p-1022f;F v123;v123=0x1.0000000000000p0f;F v124;v124=0x1.0000000000000p0f;F v125;v125=0x1.0000000000000p0f;I v126;v126=0;F v127;v127=0x1.cccccc0000000p0f;F v128;v128=0x1.0000000000000p2f;F v129;v129=0x0.0000000000000p-1022f;I v130;v130=0;f3(ctx,v117,v118,v119,v120,v121,v122,v123,v124,v125,v126,v127,v128,v129,v130);
I v131;v131=2;I v132;v132=8;I v133;v133=0;F v134;v134=0x0.0000000000000p-1022f;F v135;v135=0x0.0000000000000p-1022f;F v136;v136=0x0.0000000000000p-1022f;F v137;v137=0x1.4000000000000p2f;F v138;v138=0x1.2ccccc0000000p1f;F v139;v139=0x1.0000000000000p2f;I v140;v140=0;F v141;v141=0x1.cccccc0000000p0f;F v142;v142=0x1.0000000000000p2f;F v143;v143=0x0.0000000000000p-1022f;I v144;v144=0;f3(ctx,v131,v132,v133,v134,v135,v136,v137,v138,v139,v140,v141,v142,v143,v144);
I v145;v145=7;I v146;v146=8;I v147;v147=0;F v148;v148=-0x1.9eb8520000000p0f;F v149;v149=0x0.0000000000000p-1022f;F v150;v150=-0x1.19999a0000000p-1f;F v151;v151=0x1.0000000000000p0f;F v152;v152=0x1.7333340000000p0f;F v153;v153=0x1.0000000000000p0f;I v154;v154=0;F v155;v155=0x1.cccccc0000000p0f;F v156;v156=0x1.0000000000000p2f;F v157;v157=0x0.0000000000000p-1022f;I v158;v158=0;f3(ctx,v145,v146,v147,v148,v149,v150,v151,v152,v153,v154,v155,v156,v157,v158);
I v159;v159=3;I v160;v160=8;I v161;v161=0;F v162;v162=0x0.0000000000000p-1022f;F v163;v163=0x1.1eb8520000000p-2f;F v164;v164=0x0.0000000000000p-1022f;F v165;v165=0x1.1eb8520000000p-1f;F v166;v166=0x1.0000000000000p0f;F v167;v167=0x1.1eb8520000000p-1f;I v168;v168=0;F v169;v169=0x1.cccccc0000000p0f;F v170;v170=0x1.0000000000000p2f;F v171;v171=0x0.0000000000000p-1022f;I v172;v172=0;f3(ctx,v159,v160,v161,v162,v163,v164,v165,v166,v167,v168,v169,v170,v171,v172);
I v173;v173=6;I v174;v174=8;I v175;v175=0;F v176;v176=0x1.c7ae140000000p0f;F v177;v177=0x0.0000000000000p-1022f;F v178;v178=0x0.0000000000000p-1022f;F v179;v179=0x1.0000000000000p0f;F v180;v180=0x1.70a3d80000000p-3f;F v181;v181=0x1.3333340000000p1f;I v182;v182=0;F v183;v183=0x1.cccccc0000000p0f;F v184;v184=0x1.0000000000000p2f;F v185;v185=0x0.0000000000000p-1022f;I v186;v186=0;f3(ctx,v173,v174,v175,v176,v177,v178,v179,v180,v181,v182,v183,v184,v185,v186);
I v187;v187=12;F v188;v188=0x1.6666660000000p3f;a19[v187]=v188;
I v189;v189=11;I v190;v190=8;I v191;v191=0;F v192;v192=-0x1.4ccccc0000000p-1f;F v193;v193=0x0.0000000000000p-1022f;F v194;v194=0x1.8a3d700000000p0f;F v195;v195=0x1.99999a0000000p-1f;F v196;v196=0x1.1eb8520000000p-1f;F v197;v197=0x1.99999a0000000p-1f;I v198;v198=0;F v199;v199=0x1.cccccc0000000p0f;F v200;v200=0x1.0000000000000p2f;F v201;v201=0x0.0000000000000p-1022f;I v202;v202=0;f3(ctx,v189,v190,v191,v192,v193,v194,v195,v196,v197,v198,v199,v200,v201,v202);
I v203;v203=0;I v204;v204=-1;I v205;v205=0;F v206;v206=0x1.f9999a0000000p2f;F v207;v207=0x1.59999a0000000p0f;F v208;v208=0x0.0000000000000p-1022f;F v209;v209=0x1.0000000000000p0f;F v210;v210=0x1.0000000000000p0f;F v211;v211=0x1.0000000000000p0f;I v212;v212=0;F v213;v213=0x1.cccccc0000000p0f;F v214;v214=0x1.0000000000000p2f;F v215;v215=0x0.0000000000000p-1022f;I v216;v216=0;f3(ctx,v203,v204,v205,v206,v207,v208,v209,v210,v211,v212,v213,v214,v215,v216);
I v217;v217=2;I v218;v218=14;I v219;v219=0;F v220;v220=0x0.0000000000000p-1022f;F v221;v221=0x0.0000000000000p-1022f;F v222;v222=0x0.0000000000000p-1022f;F v223;v223=0x1.6666660000000p2f;F v224;v224=0x1.cccccc0000000p1f;F v225;v225=0x1.6000000000000p2f;I v226;v226=0;F v227;v227=0x1.cccccc0000000p0f;F v228;v228=0x1.0000000000000p2f;F v229;v229=0x0.0000000000000p-1022f;I v230;v230=0;f3(ctx,v217,v218,v219,v220,v221,v222,v223,v224,v225,v226,v227,v228,v229,v230);
I v231;v231=3;I v232;v232=14;I v233;v233=0;F v234;v234=-0x1.0000000000000p-2f;F v235;v235=0x1.28f5c20000000p-2f;F v236;v236=0x0.0000000000000p-1022f;F v237;v237=0x1.1eb8520000000p-1f;F v238;v238=0x1.0000000000000p0f;F v239;v239=0x1.1eb8520000000p-1f;I v240;v240=0;F v241;v241=0x1.cccccc0000000p0f;F v242;v242=0x1.0000000000000p2f;F v243;v243=0x0.0000000000000p-1022f;I v244;v244=0;f3(ctx,v231,v232,v233,v234,v235,v236,v237,v238,v239,v240,v241,v242,v243,v244);
I v245;v245=4;I v246;v246=14;I v247;v247=0;F v248;v248=0x1.6666660000000p0f;F v249;v249=0x0.0000000000000p-1022f;F v250;v250=0x0.0000000000000p-1022f;F v251;v251=0x1.8ccccc0000000p0f;F v252;v252=0x1.19999a0000000p1f;F v253;v253=0x1.2666660000000p0f;I v254;v254=0;F v255;v255=0x1.cccccc0000000p0f;F v256;v256=0x1.0000000000000p2f;F v257;v257=0x0.0000000000000p-1022f;I v258;v258=0;f3(ctx,v245,v246,v247,v248,v249,v250,v251,v252,v253,v254,v255,v256,v257,v258);
I v259;v259=10;I v260;v260=14;I v261;v261=0;F v262;v262=0x1.6666660000000p-2f;F v263;v263=0x0.0000000000000p-1022f;F v264;v264=-0x1.eb851e0000000p0f;F v265;v265=0x1.3333340000000p1f;F v266;v266=0x1.cccccc0000000p1f;F v267;v267=0x1.e666660000000p0f;I v268;v268=0;F v269;v269=0x1.cccccc0000000p0f;F v270;v270=0x1.0000000000000p2f;F v271;v271=0x0.0000000000000p-1022f;I v272;v272=0;f3(ctx,v259,v260,v261,v262,v263,v264,v265,v266,v267,v268,v269,v270,v271,v272);
I v273;v273=10;I v274;v274=14;I v275;v275=0;F v276;v276=-0x1.b333340000000p0f;F v277;v277=0x0.0000000000000p-1022f;F v278;v278=-0x1.d47ae20000000p0f;F v279;v279=0x1.99999a0000000p0f;F v280;v280=0x1.79999a0000000p1f;F v281;v281=0x1.e666660000000p0f;I v282;v282=0;F v283;v283=0x1.cccccc0000000p0f;F v284;v284=0x1.0000000000000p2f;F v285;v285=0x0.0000000000000p-1022f;I v286;v286=0;f3(ctx,v273,v274,v275,v276,v277,v278,v279,v280,v281,v282,v283,v284,v285,v286);
I v287;v287=11;I v288;v288=14;I v289;v289=0;F v290;v290=0x1.b851ec0000000p0f;F v291;v291=0x0.0000000000000p-1022f;F v292;v292=0x1.0ccccc0000000p1f;F v293;v293=0x1.99999a0000000p-1f;F v294;v294=0x1.1eb8520000000p-1f;F v295;v295=0x1.99999a0000000p-1f;I v296;v296=0;F v297;v297=0x1.cccccc0000000p0f;F v298;v298=0x1.0000000000000p2f;F v299;v299=0x0.0000000000000p-1022f;I v300;v300=0;f3(ctx,v287,v288,v289,v290,v291,v292,v293,v294,v295,v296,v297,v298,v299,v300);
I v301;v301=13;I v302;v302=14;I v303;v303=0;F v304;v304=-0x1.851eb80000000p0f;F v305;v305=0x0.0000000000000p-1022f;F v306;v306=0x1.0ccccc0000000p1f;F v307;v307=0x1.99999a0000000p-1f;F v308;v308=0x1.3333340000000p0f;F v309;v309=0x1.99999a0000000p-1f;I v310;v310=0;F v311;v311=0x1.cccccc0000000p0f;F v312;v312=0x1.0000000000000p2f;F v313;v313=0x0.0000000000000p-1022f;I v314;v314=0;f3(ctx,v301,v302,v303,v304,v305,v306,v307,v308,v309,v310,v311,v312,v313,v314);
}
static void f27(VState *ctx,I v0,I v1){
I v2;v2=8;I v3;v3=v0==v2;if(v3){
I v4;v4=g33;I v5;v5=200;I v6;v6=(I)((U)v4+v5);g33=v6;
}

}
static void f28(VState *ctx,I v0,I v1){
}
static void f29(VState *ctx){
I v0;v0=0;g33=v0;
}
static void f30(VState *ctx){
I v0;v0=!!g27;I v1;v1=!(v0);I v2;if(v1){
F v3;v3=g19;F v4;v4=0x0.0000000000000p-1022f;I v5;v5=v3>v4;v2=v5;}else{
I v6;v6=0;v2=v6;}
I v7;if(v2){
F v8;v8=g19;F v9;v9=g9;I v10;v10=v8<v9;v7=v10;}else{
I v11;v11=0;v7=v11;}
if(v7){
F v12;v12=g19;F v13;v13=0x1.f333340000000p-1f;F v14;v14=v12*v13;g19=v14;
}

}
static void f31(VState *ctx,I v0,I v1){
I v2;v2=3;I v3;v3=v0==v2;if(v3){
I v4;v4=g33;I v5;v5=100;I v6;v6=(I)((U)v4+v5);g33=v6;
I v7;v7=6;I v8;v8=v1==v7;if(v8){
I v9;v9=g33;I v10;v10=37;I v11;v11=(I)((U)v9+v10);g33=v11;
}

}

I v12;v12=4;I v13;v13=v0==v12;if(v13){
I v14;v14=0;I v15;v15=g33;I v16;v16=10;I v17;v17=(I)((U)v15-v16);I v18;v18=high(v14,v17);g33=v18;
}

}
static I f32(VState *ctx){
f10(ctx);
I v0;v0=0;I v1;v1=g33;a29[v0]=v1;
I v2;I v3;I v4;v4=1;v2=v4;I v5;v5=46;v3=v5;for(;;){
I v6;v6=v2>=v3;if(v6)break;
{I v7;v7=2;f24(ctx,v7);
I v8;v8=g33;a29[v2]=v8;
}next11:;
I v9;v9=1;I v10;v10=(I)((U)v2+v9);v2=v10;}

I v11;v11=g33;return v11;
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
g7=0x1.6000000000000p4f;
g8=0x1.59999a0000000p2f;
g9=0x1.19999a0000000p3f;
g10=-0x1.4000000000000p2f;
g11=-1;
g12=-1;
g13=-1;
g14=0;
g15=0x0.0000000000000p-1022f;
g16=0x0.0000000000000p-1022f;
g17=0x0.0000000000000p-1022f;
g18=0x0.0000000000000p-1022f;
g19=0x0.0000000000000p-1022f;
g20=0x0.0000000000000p-1022f;
g21=0x0.0000000000000p-1022f;
g22=0x0.0000000000000p-1022f;
g23=0;
g24=-1;
g25=0;
g26=0;
g27=0;
g28=0;
g29=0;
g30=0;
g31=0;
g32=0;
g33=0;
g34=0;
g35=0;
}
VState *vy_new(void){VState *ctx=calloc(1,sizeof *ctx);if(ctx)vy_reset(ctx);return ctx;}
void vy_free(VState *ctx){if(ctx){releaseData(ctx);free(ctx);}}
int vy_error_line(const VState *ctx){return ctx?ctx->line:0;}
int vy_error_column(const VState *ctx){return ctx?ctx->column:0;}
void *vy_buffer(VState *ctx,const char *name,size_t *bytes){
if(bytes)*bytes=0;if(!ctx||!name)return NULL;
if(!strcmp(name,"item.kind")){if(bytes)*bytes=sizeof(a0);return a0;}
if(!strcmp(name,"item.parent")){if(bytes)*bytes=sizeof(a1);return a1;}
if(!strcmp(name,"item.channel")){if(bytes)*bytes=sizeof(a2);return a2;}
if(!strcmp(name,"item.localX")){if(bytes)*bytes=sizeof(a3);return a3;}
if(!strcmp(name,"item.localY")){if(bytes)*bytes=sizeof(a4);return a4;}
if(!strcmp(name,"item.localZ")){if(bytes)*bytes=sizeof(a5);return a5;}
if(!strcmp(name,"item.x")){if(bytes)*bytes=sizeof(a6);return a6;}
if(!strcmp(name,"item.y")){if(bytes)*bytes=sizeof(a7);return a7;}
if(!strcmp(name,"item.z")){if(bytes)*bytes=sizeof(a8);return a8;}
if(!strcmp(name,"item.shiftX")){if(bytes)*bytes=sizeof(a9);return a9;}
if(!strcmp(name,"item.rise")){if(bytes)*bytes=sizeof(a10);return a10;}
if(!strcmp(name,"item.shiftZ")){if(bytes)*bytes=sizeof(a11);return a11;}
if(!strcmp(name,"item.width")){if(bytes)*bytes=sizeof(a12);return a12;}
if(!strcmp(name,"item.height")){if(bytes)*bytes=sizeof(a13);return a13;}
if(!strcmp(name,"item.depth")){if(bytes)*bytes=sizeof(a14);return a14;}
if(!strcmp(name,"item.axis")){if(bytes)*bytes=sizeof(a15);return a15;}
if(!strcmp(name,"item.travel")){if(bytes)*bytes=sizeof(a16);return a16;}
if(!strcmp(name,"item.duration")){if(bytes)*bytes=sizeof(a17);return a17;}
if(!strcmp(name,"item.phase")){if(bytes)*bytes=sizeof(a18);return a18;}
if(!strcmp(name,"item.force")){if(bytes)*bytes=sizeof(a19);return a19;}
if(!strcmp(name,"item.enabled")){if(bytes)*bytes=sizeof(a20);return a20;}
if(!strcmp(name,"item.active")){if(bytes)*bytes=sizeof(a21);return a21;}
if(!strcmp(name,"solids")){if(bytes)*bytes=sizeof(a22);return a22;}
if(!strcmp(name,"sensors")){if(bytes)*bytes=sizeof(a23);return a23;}
if(!strcmp(name,"animated")){if(bytes)*bytes=sizeof(a24);return a24;}
if(!strcmp(name,"gates")){if(bytes)*bytes=sizeof(a25);return a25;}
if(!strcmp(name,"messages.kind")){if(bytes)*bytes=sizeof(a26);return a26;}
if(!strcmp(name,"messages.node")){if(bytes)*bytes=sizeof(a27);return a27;}
if(!strcmp(name,"messages.at")){if(bytes)*bytes=sizeof(a28);return a28;}
if(!strcmp(name,"pointsByTick")){if(bytes)*bytes=sizeof(a29);return a29;}
return NULL;}
void *vy_global(VState *ctx,const char *name){if(!ctx||!name)return NULL;
if(!strcmp(name,"nodeCount"))return &g0;
if(!strcmp(name,"solidCount"))return &g1;
if(!strcmp(name,"sensorCount"))return &g2;
if(!strcmp(name,"movingCount"))return &g3;
if(!strcmp(name,"messageCount"))return &g4;
if(!strcmp(name,"tick"))return &g5;
if(!strcmp(name,"sideView"))return &g6;
if(!strcmp(name,"gravity"))return &g7;
if(!strcmp(name,"speed"))return &g8;
if(!strcmp(name,"jumpSpeed"))return &g9;
if(!strcmp(name,"fallLimit"))return &g10;
if(!strcmp(name,"playerId"))return &g11;
if(!strcmp(name,"home"))return &g12;
if(!strcmp(name,"homeDeck"))return &g13;
if(!strcmp(name,"waitingForRoom"))return &g14;
if(!strcmp(name,"playerX"))return &g15;
if(!strcmp(name,"playerY"))return &g16;
if(!strcmp(name,"playerZ"))return &g17;
if(!strcmp(name,"vx"))return &g18;
if(!strcmp(name,"vy"))return &g19;
if(!strcmp(name,"vz"))return &g20;
if(!strcmp(name,"axisX"))return &g21;
if(!strcmp(name,"axisZ"))return &g22;
if(!strcmp(name,"grounded"))return &g23;
if(!strcmp(name,"ride"))return &g24;
if(!strcmp(name,"coyote"))return &g25;
if(!strcmp(name,"pendingJump"))return &g26;
if(!strcmp(name,"held"))return &g27;
if(!strcmp(name,"shield"))return &g28;
if(!strcmp(name,"jumps"))return &g29;
if(!strcmp(name,"falls"))return &g30;
if(!strcmp(name,"lights"))return &g31;
if(!strcmp(name,"required"))return &g32;
if(!strcmp(name,"score"))return &g33;
if(!strcmp(name,"won"))return &g34;
if(!strcmp(name,"closed"))return &g35;
return NULL;}
int vy_call_open(vy_state *ctx, int32_t v0){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(setjmp(ctx->jump))return ctx->error;
f5(ctx,v0);return 0;}
int vy_call_start(vy_state *ctx){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(setjmp(ctx->jump))return ctx->error;
f10(ctx);return 0;}
int vy_call_advance(vy_state *ctx, int32_t v0){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(setjmp(ctx->jump))return ctx->error;
f24(ctx,v0);return 0;}
int vy_call_hold(vy_state *ctx, int32_t v0, int32_t v1){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(setjmp(ctx->jump))return ctx->error;
f25(ctx,v0,v1);return 0;}
int vy_call_main(vy_state *ctx, int32_t *out){
if(!ctx)return 4;ctx->line=ctx->column=ctx->site=ctx->error=0;
if(!out)return 4;
if(setjmp(ctx->jump))return ctx->error;
*out=f32(ctx);return 0;}
const char *vy_manifest(void){return "{\042version\042:\0420.2.1\042,\042worlds\042:[],\042views\042:[{\042kind\042:\042plot\042,\042title\042:\042Score by tick\042,\042count\042:46,\042channels\042:[{\042key\042:\042pointsByTick\042,\042label\042:\042pointsByTick\042}]}],\042compute\042:[],\042networks\042:[],\042kernels\042:[],\042optimizations\042:[{\042fn\042:\042send\042,\042kind\042:\042proved-bounds\042},{\042fn\042:\042start\042,\042kind\042:\042proved-bounds\042},{\042fn\042:\042main\042,\042kind\042:\042proved-bounds\042}],\042memory\042:65536,\042arrays\042:[{\042name\042:\042item.kind\042,\042ty\042:\042int\042,\042kind\042:\042buffer\042,\042size\042:32,\042offset\042:0,\042bytes\042:128},{\042name\042:\042item.parent\042,\042ty\042:\042int\042,\042kind\042:\042buffer\042,\042size\042:32,\042offset\042:128,\042bytes\042:128},{\042name\042:\042item.channel\042,\042ty\042:\042int\042,\042kind\042:\042buffer\042,\042size\042:32,\042offset\042:256,\042bytes\042:128},{\042name\042:\042item.localX\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042size\042:32,\042offset\042:384,\042bytes\042:128},{\042name\042:\042item.localY\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042size\042:32,\042offset\042:512,\042bytes\042:128},{\042name\042:\042item.localZ\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042size\042:32,\042offset\042:640,\042bytes\042:128},{\042name\042:\042item.x\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042size\042:32,\042offset\042:768,\042bytes\042:128},{\042name\042:\042item.y\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042size\042:32,\042offset\042:896,\042bytes\042:128},{\042name\042:\042item.z\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042size\042:32,\042offset\042:1024,\042bytes\042:128},{\042name\042:\042item.shiftX\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042size\042:32,\042offset\042:1152,\042bytes\042:128},{\042name\042:\042item.rise\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042size\042:32,\042offset\042:1280,\042bytes\042:128},{\042name\042:\042item.shiftZ\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042size\042:32,\042offset\042:1408,\042bytes\042:128},{\042name\042:\042item.width\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042size\042:32,\042offset\042:1536,\042bytes\042:128},{\042name\042:\042item.height\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042size\042:32,\042offset\042:1664,\042bytes\042:128},{\042name\042:\042item.depth\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042size\042:32,\042offset\042:1792,\042bytes\042:128},{\042name\042:\042item.axis\042,\042ty\042:\042int\042,\042kind\042:\042buffer\042,\042size\042:32,\042offset\042:1920,\042bytes\042:128},{\042name\042:\042item.travel\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042size\042:32,\042offset\042:2048,\042bytes\042:128},{\042name\042:\042item.duration\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042size\042:32,\042offset\042:2176,\042bytes\042:128},{\042name\042:\042item.phase\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042size\042:32,\042offset\042:2304,\042bytes\042:128},{\042name\042:\042item.force\042,\042ty\042:\042real\042,\042kind\042:\042buffer\042,\042size\042:32,\042offset\042:2432,\042bytes\042:128},{\042name\042:\042item.enabled\042,\042ty\042:\042bool\042,\042kind\042:\042buffer\042,\042size\042:32,\042offset\042:2560,\042bytes\042:128},{\042name\042:\042item.active\042,\042ty\042:\042bool\042,\042kind\042:\042buffer\042,\042size\042:32,\042offset\042:2688,\042bytes\042:128},{\042name\042:\042solids\042,\042ty\042:\042int\042,\042kind\042:\042buffer\042,\042size\042:32,\042offset\042:2816,\042bytes\042:128},{\042name\042:\042sensors\042,\042ty\042:\042int\042,\042kind\042:\042buffer\042,\042size\042:32,\042offset\042:2944,\042bytes\042:128},{\042name\042:\042animated\042,\042ty\042:\042int\042,\042kind\042:\042buffer\042,\042size\042:32,\042offset\042:3072,\042bytes\042:128},{\042name\042:\042gates\042,\042ty\042:\042bool\042,\042kind\042:\042buffer\042,\042size\042:16,\042offset\042:3200,\042bytes\042:64},{\042name\042:\042messages.kind\042,\042ty\042:\042int\042,\042kind\042:\042buffer\042,\042size\042:32,\042offset\042:3264,\042bytes\042:128},{\042name\042:\042messages.node\042,\042ty\042:\042int\042,\042kind\042:\042buffer\042,\042size\042:32,\042offset\042:3392,\042bytes\042:128},{\042name\042:\042messages.at\042,\042ty\042:\042int\042,\042kind\042:\042buffer\042,\042size\042:32,\042offset\042:3520,\042bytes\042:128},{\042name\042:\042pointsByTick\042,\042ty\042:\042int\042,\042kind\042:\042buffer\042,\042size\042:46,\042offset\042:3648,\042bytes\042:184}],\042globals\042:[{\042name\042:\042nodeCount\042,\042ty\042:\042int\042},{\042name\042:\042solidCount\042,\042ty\042:\042int\042},{\042name\042:\042sensorCount\042,\042ty\042:\042int\042},{\042name\042:\042movingCount\042,\042ty\042:\042int\042},{\042name\042:\042messageCount\042,\042ty\042:\042int\042},{\042name\042:\042tick\042,\042ty\042:\042int\042},{\042name\042:\042sideView\042,\042ty\042:\042bool\042},{\042name\042:\042gravity\042,\042ty\042:\042real\042},{\042name\042:\042speed\042,\042ty\042:\042real\042},{\042name\042:\042jumpSpeed\042,\042ty\042:\042real\042},{\042name\042:\042fallLimit\042,\042ty\042:\042real\042},{\042name\042:\042playerId\042,\042ty\042:\042int\042},{\042name\042:\042home\042,\042ty\042:\042int\042},{\042name\042:\042homeDeck\042,\042ty\042:\042int\042},{\042name\042:\042waitingForRoom\042,\042ty\042:\042bool\042},{\042name\042:\042playerX\042,\042ty\042:\042real\042},{\042name\042:\042playerY\042,\042ty\042:\042real\042},{\042name\042:\042playerZ\042,\042ty\042:\042real\042},{\042name\042:\042vx\042,\042ty\042:\042real\042},{\042name\042:\042vy\042,\042ty\042:\042real\042},{\042name\042:\042vz\042,\042ty\042:\042real\042},{\042name\042:\042axisX\042,\042ty\042:\042real\042},{\042name\042:\042axisZ\042,\042ty\042:\042real\042},{\042name\042:\042grounded\042,\042ty\042:\042bool\042},{\042name\042:\042ride\042,\042ty\042:\042int\042},{\042name\042:\042coyote\042,\042ty\042:\042int\042},{\042name\042:\042pendingJump\042,\042ty\042:\042int\042},{\042name\042:\042held\042,\042ty\042:\042bool\042},{\042name\042:\042shield\042,\042ty\042:\042int\042},{\042name\042:\042jumps\042,\042ty\042:\042int\042},{\042name\042:\042falls\042,\042ty\042:\042int\042},{\042name\042:\042lights\042,\042ty\042:\042int\042},{\042name\042:\042required\042,\042ty\042:\042int\042},{\042name\042:\042score\042,\042ty\042:\042int\042},{\042name\042:\042won\042,\042ty\042:\042bool\042},{\042name\042:\042closed\042,\042ty\042:\042bool\042}],\042footprint\042:{\042payload\042:3832,\042alignment\042:0,\042pages\042:1,\042unused\042:61704,\042globals\042:144},\042functions\042:[{\042name\042:\042open\042,\042result\042:\042void\042,\042params\042:[{\042name\042:\042channel\042,\042type\042:\042int\042}]},{\042name\042:\042start\042,\042result\042:\042void\042,\042params\042:[]},{\042name\042:\042advance\042,\042result\042:\042void\042,\042params\042:[{\042name\042:\042buttons\042,\042type\042:\042int\042}]},{\042name\042:\042hold\042,\042result\042:\042void\042,\042params\042:[{\042name\042:\042buttons\042,\042type\042:\042int\042},{\042name\042:\042frames\042,\042type\042:\042int\042}]},{\042name\042:\042main\042,\042result\042:\042int\042,\042params\042:[]}],\042imports\042:[],\042packets\042:[],\042tests\042:[],\042library\042:{\042abi\042:1,\042prefix\042:\042vy\042,\042functions\042:[{\042name\042:\042open\042,\042cName\042:\042vy_call_open\042},{\042name\042:\042start\042,\042cName\042:\042vy_call_start\042},{\042name\042:\042advance\042,\042cName\042:\042vy_call_advance\042},{\042name\042:\042hold\042,\042cName\042:\042vy_call_hold\042},{\042name\042:\042main\042,\042cName\042:\042vy_call_main\042}]}}";}
