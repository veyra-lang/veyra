#include <stdint.h>
#include <stdlib.h>
#include <stdio.h>
#include <string.h>
#include <errno.h>
#include <math.h>
typedef int32_t I;typedef uint32_t U;typedef float F;typedef double D;
_Static_assert(sizeof(F)==4 && sizeof(D)==8 && (-2>>1)==-1,"Unsupported numeric representation");
static _Noreturn void stop(int n){fprintf(stderr,"Veyra trap %d\n",n);exit(1);}
static I indexOf(I a,U n){if((U)a>=n)stop(1);return a;}
static I divide(I a,I b){if(!b||(a==INT32_MIN&&b==-1))stop(2);return a/b;}
static I remain(I a,I b){if(!b)stop(2);return b==-1?0:a%b;}
static I toInt(D a){return isnan(a)?0:a>=2147483647.?INT32_MAX:a<=-2147483648.?INT32_MIN:(I)a;}
static I iabs(I a){return a<0?(I)(0u-(U)a):a;}
static I low(I a,I b){return a<b?a:b;}static I high(I a,I b){return a>b?a:b;}
static D fLow(D a,D b){return isnan(a)||isnan(b)?NAN:a==b?(signbit(a)?a:b):a<b?a:b;}
static D fHigh(D a,D b){return isnan(a)||isnan(b)?NAN:a==b?(signbit(a)?b:a):a>b?a:b;}
static I top(U a){return a?__builtin_clz(a):32;}static I bottom(U a){return a?__builtin_ctz(a):32;}
static I bitsOf(F a){I b;memcpy(&b,&a,4);return b;}static F fromInt(I a){F b;memcpy(&b,&a,4);return b;}
static uint8_t a0[1048576];
static uint8_t a1[8388608];
static I a2[196608];
static I a3[196608];
static I a4[196608];
static I a5[196608];
static I a6[196608];
static uint8_t a7[1048576];
static I a8[32768];
static I a9[32768];
static I a10[32768];
static I a11[32768];
static I a12[32768];
static D a13[32768];
static I a14[32768];
static I a15[32768];
static I a16[65536];
static I a17[32768];
static I a18[8192];
static I a19[8192];
static I a20[8192];
static I a21[8192];
static I a22[8192];
static I a23[8192];
static I a24[8192];
static I a25[8192];
static I a26[8192];
static I a27[8192];
static I a28[32768];
static I a29[32768];
static I a30[32768];
static D a31[32768];
static I a32[8192];
static I a33[8192];
static I a34[8192];
static I a35[8192];
static I a36[8192];
static I a37[8192];
static I a38[8192];
static I a39[32768];
static I a40[512];
static I a41[8192];
static I a42[8192];
static I a43[8192];
static I a44[8192];
static I a45[8192];
static I a46[8192];
static I a47[8192];
static D a48[8192];
static I a49[8192];
static I a50[8192];
static I a51[8192];
static I a52[8192];
static I a53[8192];
static I a54[128];
static I a55[16384];
static I a56[13];
static I a57[13];
static uint8_t a58[32768];
static I a59[8192];
static I a60[8192];
static I a61[8192];
static I a62[8192];
static I a63[8192];
static I a64[8192];
static I a65[8192];
static uint8_t a66[4096];
static I a67[4];
static I a68[8192];
static I a69[8192];
static I a70[8192];
static I a71[8192];
static I a72[8192];
static I a73[8192];
static I a74[256];
static I a75[256];
static I a76[256];
static I a77[256];
static I a78[256];
static I a79[256];
static I a80[256];
static I a81[256];
static I a82[256];
static I a83[256];
static I a84[256];
static I a85[256];
static I a86[256];
static I a87[256];
static I a88[1024];
static I a89[1024];
static I a90[1024];
static I a91[1024];
static I a92[8192];
static I a93[8192];
static I a94[8192];
static I a95[8192];
static I a96[2048];
static I a97[262144];
static I a98[16385];
static I a99[196608];
static I a100[7];
static I a101[512];
static I a102[512];
static I a103[512];
static I a104[512];
static I a105[512];
static I a106[512];
static I a107[512];
static I a108[512];
static I a109[512];
static I a110[512];
static I a111[512];
static I a112[512];
static I a113[512];
static I a114[2048];
static I a115[2048];
static I a116[2048];
static I a117[2048];
static F a118[2048];
static F a119[2048];
static I a120[2048];
static F a121[4096];
static F a122[4096];
static I a123[4096];
static I a124[4096];
static I a125[32];
static I a126[32];
static I a127[32];
static I a128[32];
static I a129[32];
static I a130[32];
static I a131[32];
static I a132[32];
static I a133[32];
static I a134[32];
static I a135[64];
static I a136[64];
static I a137[64];
static uint8_t a138[32768];
static I a139[128];
static I a140[128];
static I a141[128];
static I a142[128];
static I a143[256];
static I a144[96];
static I a145[96];
static I a146[132];
static I g0=0;
static I g1=0;
static I g2=0;
static I g3=0;
static I g4=0;
static I g5=0;
static I g6=0;
static I g7=0;
static I g8=0;
static I g9=0;
static I g10=0;
static I g11=0;
static I g12=0;
static I g13=0;
static I g14=0;
static I g15=0;
static I g16=-1;
static I g17=0;
static I g18=0;
static I g19=0;
static I g20=0;
static I g21=0;
static I g22=0;
static I g23=0;
static I g24=0;
static I g25=0;
static I g26=0;
static I g27=0;
static I g28=0;
static I g29=0;
static I g30=0;
static I g31=0;
static I g32=0;
static I g33=0;
static I g34=0;
static I g35=0;
static I g36=0;
static I g37=0;
static I g38=0;
static I g39=0;
static I g40=0;
static I g41=0;
static I g42=0;
static I g43=0;
static I g44=0;
static I g45=0;
static I g46=0;
static I g47=0;
static I g48=3;
static I g49=0;
static I g50=0;
static I g51=0;
static I g52=0;
static I g53=0;
static I g54=0;
static I g55=0;
static I g56=0;
static I g57=0;
static I g58=0;
static I g59=0;
static I g60=0;
static I g61=0;
static I g62=0;
static I g63=0;
static I g64=0;
static I g65=0;
static I g66=0;
static I f0(I v0,I v1);
static I f1(I v0,I v1);
static I f2(I v0);
static I f3(I v0);
static I f4(void);
static I f5(I v0);
static void f6(I v0);
static I f7(void);
static I f8(I v0,I v1);
static I f9(I v0);
static I f10(I v0);
static I f11(I v0);
static I f12(I v0,I v1);
static I f13(I v0);
static I f14(I v0);
static void f15(I v0);
static I f16(I v0);
static I f17(I v0);
static I f18(I v0);
static I f19(I v0,I v1,I v2,I v3,I v4);
static void f20(I v0);
static I f21(I v0);
static I f22(I v0,I v1);
static void f23(I v0,I v1,I v2,I v3);
static I f24(I v0,I v1,I v2,I v3);
static I f25(I v0,I v1,I v2);
static I f26(I v0,I v1,I v2);
static I f27(I v0,I v1);
static I f28(I v0,I v1);
static D f29(I v0,I v1,I v2);
static I f30(I v0,I v1,I v2,I v3,I v4,I v5);
static I f31(I v0,I v1,D v2);
static I f32(I v0,I v1);
static I f33(I v0,I v1);
static I f34(I v0);
static I f35(I v0);
static I f36(I v0);
static I f37(I v0);
static I f38(I v0,I v1);
static I f39(I v0,I v1,I v2);
static I f40(I v0);
static I f41(I v0,I v1,I v2,I v3);
static I f42(I v0);
static I f43(void);
static I f44(I v0);
static D f45(I v0,D v1);
static void f46(I v0,D v1);
static I f47(I v0,I v1,I v2);
static void f48(I v0,I v1);
static I f49(I v0,I v1,I v2);
static I f50(I v0,I v1);
static I f51(I v0,I v1,I v2);
static I f52(I v0,I v1);
static I f53(I v0);
static void f54(I v0);
static void f55(I v0);
static void f56(I v0);
static void f57(I v0);
static void f58(I v0,I v1);
static void f59(void);
static void f60(void);
static void f61(void);
static void f62(I v0);
static void f63(I v0);
static void f64(I v0);
static void f65(I v0);
static I f66(void);
static void f67(I v0);
static void f68(I v0,I v1);
static I f69(I v0,I v1);
static I f70(I v0);
static void f71(I v0);
static void f72(D v0);
static void f73(I v0,D v1);
static void f74(I v0,I v1,I v2);
static I f75(void);
static I f76(I v0);
static I f77(I v0);
static void f78(I v0);
static void f79(I v0);
static void f80(I v0);
static void f81(I v0,I v1);
static void f82(I v0,I v1,I v2);
static void f83(I v0,I v1);
static void f84(I v0,I v1);
static void f85(I v0,I v1,I v2);
static void f86(I v0,I v1,I v2,I v3,I v4);
static void f87(void);
static void f88(I v0);
static void f89(void);
static void f90(I v0);
static void f91(I v0,I v1);
static void f92(I v0);
static void f93(I v0);
static void f94(I v0,I v1);
static void f95(I v0);
static void f96(I v0,D v1);
static void f97(I v0);
static void f98(I v0,I v1);
static void f99(void);
static void f100(void);
static void f101(void);
static I f102(I v0,I v1,I v2,I v3);
static I f103(I v0,I v1,I v2,I v3);
static I f104(I v0,I v1,I v2,I v3);
static I f105(I v0);
static void f106(void);
static void f107(void);
static void f108(void);
static I f109(I v0);
static I f110(I v0);
static void f111(void);
static I f112(I v0,I v1);
static I f113(I v0,I v1,I v2);
static I f114(I v0,I v1,I v2);
static void f115(I v0);
static I f116(I v0);
static I f117(I v0);
static void f118(void);
static void f119(void);
static I f120(I v0,I v1,I v2);
static I f121(I v0,I v1);
static I f122(I v0,I v1,I v2);
static I f123(I v0);
static void f124(void);
static I f125(I v0,I v1);
static I f126(I v0,I v1);
static I f127(I v0);
static I f128(I v0);
static I f129(I v0);
static I f130(I v0);
static I f131(I v0,I v1);
static I f132(I v0,I v1);
static I f133(I v0,I v1);
static I f134(I v0);
static void f135(I v0,I v1);
static void f136(void);
static void f137(void);
static void f138(I v0);
static I f139(I v0);
static I f140(I v0,I v1,I v2);
static I f141(I v0);
static I f142(I v0,I v1,I v2,I v3);
static void f143(I v0,I v1);
static void f144(I v0,I v1);
static void f145(I v0,I v1,I v2);
static void f146(I v0);
static void f147(I v0);
static void f148(I v0);
static void f149(I v0,I v1);
static I f150(I v0,I v1);
static I f151(I v0);
static void f152(I v0);
static void f153(void);
static I f154(I v0);
static I f155(I v0,I v1);
static void f156(I v0,I v1);
static I f157(I v0,I v1);
static I f158(I v0);
static I f159(void);
static I f160(I v0);
static I f161(I v0);
static I f162(I v0,I v1);
static I f163(I v0,I v1,I v2,I v3);
static I f164(I v0,I v1,I v2,I v3,I v4);
static I f165(I v0);
static I f166(I v0);
static I f167(I v0);
static I f168(I v0,I v1);
static void f169(I v0);
static void f170(I v0,I v1,I v2);
static void f171(I v0,I v1);
static void f172(void);
static void f173(I v0);
static I f174(I v0);
static I f175(void);
static void f176(I v0);
static void f177(I v0);
static void f178(I v0);
static void f179(I v0);
static void f180(void);
static void f181(I v0);
static void f182(void);
static void f183(I v0);
static void f184(I v0);
static void f185(I v0);
static void f186(void);
static void f187(void);
static void f188(void);
static void f189(I v0);
static void f190(I v0,I v1,I v2);
static I f191(void);
static I f192(I v0,I v1);
static void f193(I v0);
static I f194(I v0,I v1);
static void f195(I v0,I v1);
static I f196(I v0);
static I f197(I v0,I v1,I v2);
static void f198(I v0);
static void f199(I v0);
static void f200(void);
static I f201(I v0,I v1);
static I f202(I v0,I v1,I v2);
static I f203(I v0,I v1);
static void f204(void);
static void f205(I v0);
static void f206(void);
static void f207(void);
static void f208(I v0,I v1,I v2,I v3);
static I f209(I v0,I v1,I v2,I v3,I v4,I v5);
static I f210(I v0,I v1);
static I f211(I v0);
static I f212(I v0);
static I f213(I v0,I v1,I v2,I v3);
static I f214(I v0);
static I f215(I v0,I v1,I v2,I v3,I v4,I v5);
static void f216(I v0,I v1);
static I f217(I v0);
static I f218(I v0,I v1);
static void f219(void);
static void f220(void);
static void f221(void);
static I f222(I v0);
static I f223(I v0);
static void f224(I v0);
static void f225(I v0);
static void f226(I v0);
static void f227(I v0);
static void f228(void);
static void f229(I v0);
static I f230(I v0,I v1);
static I f231(I v0,I v1,I v2);
static I f232(I v0,I v1);
static I f233(I v0,I v1);
static void f234(I v0,I v1,I v2);
static void f235(void);
static I f236(I v0);
static void f237(I v0);
static void f238(I v0,I v1,I v2);
static void f239(I v0,I v1);
static void f240(void);
static void f241(void);
static void f242(I v0);
static void f243(I v0);
static void f244(I v0);
static void f245(I v0);
static void f246(I v0);
static void f247(void);
static void f248(I v0);
static I f249(I v0);
static I f250(I v0);
static I f251(I v0);
static F f252(void);
static void f253(void);
static void f254(void);
static I f255(I v0,I v1);
static I f256(F v0);
static I f257(I v0,I v1);
static I f258(I v0,I v1);
static I f259(I v0,I v1);
static void f260(I v0);
static I f261(I v0,I v1,I v2);
static void f262(I v0,I v1,I v2,I v3,I v4);
static void f263(I v0);
static void f264(void);
static I f265(I v0);
static I f266(I v0);
static I f267(I v0);
static I f268(I v0,I v1,I v2);
static I f269(I v0);
static I f270(I v0);
static void f271(I v0,I v1);
static I f272(I v0);
static void f273(void);
static I f274(I v0,I v1);
static I f275(I v0,I v1);
static void f276(I v0,I v1);
static I f277(I v0,I v1);
static void f278(I v0,I v1);
static I f279(I v0);
static void f280(void);
static void f281(I v0,I v1);
static void f282(void);
static void f283(I v0,I v1);
static I f284(I v0,I v1,I v2);
static void f285(I v0);
static void f286(I v0);
static void f287(I v0,I v1,I v2,I v3);
static void f288(void);
static I f289(I v0,D v1);
static I f290(I v0);
static void f291(I v0,I v1);
static I f292(I v0);
static void f293(I v0,I v1);
static I f294(I v0);
static void f295(I v0,I v1);
static I f296(I v0,I v1);
static void f297(I v0,I v1,I v2);
static void f298(I v0);
static I f299(I v0,I v1,I v2,I v3);
static I f300(I v0,I v1,I v2,I v3);
static void f301(I v0,I v1);
static void f302(void);
static void f303(void);
static I f304(I v0);
static I f305(I v0);
static I f306(I v0);
static I f307(I v0);
static I f308(I v0);
static void f309(I v0);
static I f310(void);
static I f311(I v0);
static void f312(I v0);
static void f313(void);
static void f314(I v0);
static I f315(I v0);
static void f316(void);
static void f317(I v0);
static void f318(void);
static void f319(void);
static void f320(I v0);
static void f321(I v0);
static I f322(void);
static I f323(void);
static I f324(void);
static void f325(I v0);
static void f326(I v0);
static void f327(I v0);
static void f328(I v0);
static void f329(I v0);
static I f330(I v0,I v1,I v2);
static void f331(I v0,D v1);
static void f332(I v0);
static I f333(I v0,I v1);
static void f334(I v0);
static void f335(void);
static I f336(I v0,I v1,I v2);
static I f337(void);
static I f338(void);
static I f339(void);
static I f340(void);
static I f0(I v0,I v1){
I v2;v2=g0;I v3;v3=0;I v4;v4=v2==v3;if(v4){
g0=v0;
I v5;v5=g30;I v6;v6=low(v1,v5);g1=v6;
}

I v7;v7=0;return v7;
stop(4);}
static I f1(I v0,I v1){
I v2;I v3;v3=0;I v4;v4=v1>v3;I v5;if(v4){
I v6;v6=g8;I v7;v7=v1<=v6;v5=v7;}else{
I v8;v8=0;v5=v8;}
I v9;if(v5){
I v10;v10=indexOf(v1,196608);I v11;v11=a3[v10];v9=v11;}else{
I v12;v12=g2;v9=v12;}
v2=v9;
I v13;v13=f0(v0,v2);return v13;
stop(4);}
static I f2(I v0){
I v1;v1=g7;I v2;v2=f1(v0,v1);return v2;stop(4);}
static I f3(I v0){
I v1;v1=0;I v2;v2=v0<v1;I v3;if(v2){
I v4;v4=1;v3=v4;}else{
I v5;v5=g2;I v6;v6=v0>=v5;v3=v6;}
if(v3){
I v7;v7=-1;return v7;
}

I v8;v8=indexOf(v0,1048576);I v9;v9=a0[v8];return v9;
stop(4);}
static I f4(void){
I v0;v0=g7;I v1;v1=indexOf(v0,196608);I v2;v2=a2[v1];return v2;stop(4);}
static I f5(I v0){
I v1;v1=f4();I v2;v2=v1!=v0;if(v2){
I v3;v3=0;return v3;
}

I v4;v4=g7;I v5;v5=1;I v6;v6=(I)((U)v4+v5);g7=v6;
I v7;v7=1;return v7;
stop(4);}
static void f6(I v0){
I v1;v1=f5(v0);I v2;v2=!(v1);if(v2){
I v3;v3=8004;I v4;v4=f2(v3);
}

}
static I f7(void){
I v0;v0=f4();I v1;v1=256;I v2;v2=v0!=v1;if(v2){
I v3;v3=8004;I v4;v4=f2(v3);return v4;
}

I v5;v5=g7;I v6;v6=1;I v7;v7=(I)((U)v5+v6);g7=v7;
I v8;v8=g7;I v9;v9=1;I v10;v10=(I)((U)v8-v9);return v10;
stop(4);}
static I f8(I v0,I v1){
I v2;v2=v0==v1;if(v2){
I v3;v3=1;return v3;
}

I v4;v4=indexOf(v0,196608);I v5;v5=a5[v4];I v6;v6=indexOf(v1,196608);I v7;v7=a5[v6];I v8;v8=v5!=v7;if(v8){
I v9;v9=0;return v9;
}

I v10;I v11;v11=indexOf(v0,196608);I v12;v12=a3[v11];v10=v12;
I v13;I v14;v14=indexOf(v1,196608);I v15;v15=a3[v14];v13=v15;
I v16;I v17;v17=indexOf(v0,196608);I v18;v18=a4[v17];I v19;v19=(I)((U)v18-v10);v16=v19;
I v20;v20=indexOf(v1,196608);I v21;v21=a4[v20];I v22;v22=(I)((U)v21-v13);I v23;v23=v16!=v22;if(v23){
I v24;v24=0;return v24;
}

I v25;I v26;I v27;v27=0;v25=v27;v26=v16;for(;;){
I v28;v28=v25>=v26;if(v28)break;
{I v29;v29=(I)((U)v10+v25);I v30;v30=indexOf(v29,1048576);I v31;v31=a0[v30];I v32;v32=(I)((U)v13+v25);I v33;v33=indexOf(v32,1048576);I v34;v34=a0[v33];I v35;v35=v31!=v34;if(v35){
I v36;v36=0;return v36;
}

}next1:;
I v37;v37=1;I v38;v38=(I)((U)v25+v37);v25=v38;}

I v39;v39=1;return v39;
stop(4);}
static I f9(I v0){
I v1;v1=97;I v2;v2=v0>=v1;I v3;if(v2){
I v4;v4=122;I v5;v5=v0<=v4;v3=v5;}else{
I v6;v6=0;v3=v6;}
I v7;if(v3){
I v8;v8=1;v7=v8;}else{
I v9;v9=65;I v10;v10=v0>=v9;I v11;if(v10){
I v12;v12=90;I v13;v13=v0<=v12;v11=v13;}else{
I v14;v14=0;v11=v14;}
v7=v11;}
I v15;if(v7){
I v16;v16=1;v15=v16;}else{
I v17;v17=95;I v18;v18=v0==v17;v15=v18;}
return v15;stop(4);}
static I f10(I v0){
I v1;v1=48;I v2;v2=v0>=v1;I v3;if(v2){
I v4;v4=57;I v5;v5=v0<=v4;v3=v5;}else{
I v6;v6=0;v3=v6;}
return v3;stop(4);}
static I f11(I v0){
I v1;v1=f10(v0);if(v1){
I v2;v2=48;I v3;v3=(I)((U)v0-v2);return v3;
}

I v4;v4=65;I v5;v5=v0>=v4;I v6;if(v5){
I v7;v7=70;I v8;v8=v0<=v7;v6=v8;}else{
I v9;v9=0;v6=v9;}
if(v6){
I v10;v10=55;I v11;v11=(I)((U)v0-v10);return v11;
}

I v12;v12=97;I v13;v13=v0>=v12;I v14;if(v13){
I v15;v15=102;I v16;v16=v0<=v15;v14=v16;}else{
I v17;v17=0;v14=v17;}
if(v14){
I v18;v18=87;I v19;v19=(I)((U)v0-v18);return v19;
}

I v20;v20=-1;return v20;
stop(4);}
static I f12(I v0,I v1){
I v2;v2=2;I v3;v3=v1==v2;if(v3){
I v4;v4=(U)v0>1048574?0:!memcmp(a0+v0,(const uint8_t[]){102,110,0},2);if(v4){
I v5;v5=300;return v5;
}

I v6;v6=(U)v0>1048574?0:!memcmp(a0+v0,(const uint8_t[]){105,102,0},2);if(v6){
I v7;v7=310;return v7;
}

I v8;v8=(U)v0>1048574?0:!memcmp(a0+v0,(const uint8_t[]){105,110,0},2);if(v8){
I v9;v9=317;return v9;
}

}

I v10;v10=3;I v11;v11=v1==v10;if(v11){
I v12;v12=(U)v0>1048573?0:!memcmp(a0+v0,(const uint8_t[]){114,110,103,0},3);if(v12){
I v13;v13=298;return v13;
}

I v14;v14=(U)v0>1048573?0:!memcmp(a0+v0,(const uint8_t[]){108,101,116,0},3);if(v14){
I v15;v15=308;return v15;
}

I v16;v16=(U)v0>1048573?0:!memcmp(a0+v0,(const uint8_t[]){118,97,114,0},3);if(v16){
I v17;v17=309;return v17;
}

I v18;v18=(U)v0>1048573?0:!memcmp(a0+v0,(const uint8_t[]){102,111,114,0},3);if(v18){
I v19;v19=316;return v19;
}

I v20;v20=(U)v0>1048573?0:!memcmp(a0+v0,(const uint8_t[]){112,117,98,0},3);if(v20){
I v21;v21=301;return v21;
}

I v22;v22=(U)v0>1048573?0:!memcmp(a0+v0,(const uint8_t[]){98,105,103,0},3);if(v22){
I v23;v23=291;return v23;
}

I v24;v24=(U)v0>1048573?0:!memcmp(a0+v0,(const uint8_t[]){110,101,116,0},3);if(v24){
I v25;v25=294;return v25;
}

}

I v26;v26=4;I v27;v27=v1==v26;if(v27){
I v28;v28=(U)v0>1048572?0:!memcmp(a0+v0,(const uint8_t[]){116,114,117,101,0},4);if(v28){
I v29;v29=322;return v29;
}

I v30;v30=(U)v0>1048572?0:!memcmp(a0+v0,(const uint8_t[]){101,108,115,101,0},4);if(v30){
I v31;v31=312;return v31;
}

I v32;v32=(U)v0>1048572?0:!memcmp(a0+v0,(const uint8_t[]){101,97,99,104,0},4);if(v32){
I v33;v33=319;return v33;
}

I v34;v34=(U)v0>1048572?0:!memcmp(a0+v0,(const uint8_t[]){116,101,115,116,0},4);if(v34){
I v35;v35=299;return v35;
}

I v36;v36=(U)v0>1048572?0:!memcmp(a0+v0,(const uint8_t[]){109,97,115,107,0},4);if(v36){
I v37;v37=297;return v37;
}

}

I v38;v38=5;I v39;v39=v1==v38;if(v39){
I v40;v40=(U)v0>1048571?0:!memcmp(a0+v0,(const uint8_t[]){99,111,110,115,116,0},5);if(v40){
I v41;v41=302;return v41;
}

I v42;v42=(U)v0>1048571?0:!memcmp(a0+v0,(const uint8_t[]){115,116,97,116,101,0},5);if(v42){
I v43;v43=303;return v43;
}

I v44;v44=(U)v0>1048571?0:!memcmp(a0+v0,(const uint8_t[]){102,97,108,115,101,0},5);if(v44){
I v45;v45=323;return v45;
}

I v46;v46=(U)v0>1048571?0:!memcmp(a0+v0,(const uint8_t[]){102,105,101,108,100,0},5);if(v46){
I v47;v47=305;return v47;
}

I v48;v48=(U)v0>1048571?0:!memcmp(a0+v0,(const uint8_t[]){119,104,105,108,101,0},5);if(v48){
I v49;v49=315;return v49;
}

I v50;v50=(U)v0>1048571?0:!memcmp(a0+v0,(const uint8_t[]){98,114,101,97,107,0},5);if(v50){
I v51;v51=320;return v51;
}

I v52;v52=(U)v0>1048571?0:!memcmp(a0+v0,(const uint8_t[]){103,117,97,114,100,0},5);if(v52){
I v53;v53=313;return v53;
}

I v54;v54=(U)v0>1048571?0:!memcmp(a0+v0,(const uint8_t[]){109,97,116,99,104,0},5);if(v54){
I v55;v55=325;return v55;
}

I v56;v56=(U)v0>1048571?0:!memcmp(a0+v0,(const uint8_t[]){119,111,114,108,100,0},5);if(v56){
I v57;v57=293;return v57;
}

}

I v58;v58=6;I v59;v59=v1==v58;if(v59){
I v60;v60=(U)v0>1048570?0:!memcmp(a0+v0,(const uint8_t[]){98,117,102,102,101,114,0},6);if(v60){
I v61;v61=304;return v61;
}

I v62;v62=(U)v0>1048570?0:!memcmp(a0+v0,(const uint8_t[]){114,101,116,117,114,110,0},6);if(v62){
I v63;v63=314;return v63;
}

I v64;v64=(U)v0>1048570?0:!memcmp(a0+v0,(const uint8_t[]){114,101,112,101,97,116,0},6);if(v64){
I v65;v65=318;return v65;
}

I v66;v66=(U)v0>1048570?0:!memcmp(a0+v0,(const uint8_t[]){117,110,108,101,115,115,0},6);if(v66){
I v67;v67=311;return v67;
}

I v68;v68=(U)v0>1048570?0:!memcmp(a0+v0,(const uint8_t[]){97,115,115,101,114,116,0},6);if(v68){
I v69;v69=324;return v69;
}

I v70;v70=(U)v0>1048570?0:!memcmp(a0+v0,(const uint8_t[]){107,101,114,110,101,108,0},6);if(v70){
I v71;v71=306;return v71;
}

I v72;v72=(U)v0>1048570?0:!memcmp(a0+v0,(const uint8_t[]){118,111,108,117,109,101,0},6);if(v72){
I v73;v73=292;return v73;
}

I v74;v74=(U)v0>1048570?0:!memcmp(a0+v0,(const uint8_t[]){112,97,99,107,101,116,0},6);if(v74){
I v75;v75=296;return v75;
}

I v76;v76=(U)v0>1048570?0:!memcmp(a0+v0,(const uint8_t[]){116,101,110,115,111,114,0},6);if(v76){
I v77;v77=295;return v77;
}

}

I v78;v78=8;I v79;v79=v1==v78;I v80;if(v79){
I v81;v81=(U)v0>1048568?0:!memcmp(a0+v0,(const uint8_t[]){99,111,110,116,105,110,117,101,0},8);v80=v81;}else{
I v82;v82=0;v80=v82;}
if(v80){
I v83;v83=321;return v83;
}

I v84;v84=256;return v84;
stop(4);}
static I f13(I v0){
I v1;v1=v0;
I v2;I v3;v3=1;I v4;v4=(I)((U)v1+v3);I v5;v5=f3(v4);v2=v5;
I v6;v6=f3(v1);I v7;v7=48;I v8;v8=v6==v7;I v9;if(v8){
I v10;v10=120;I v11;v11=v2==v10;I v12;if(v11){
I v13;v13=1;v12=v13;}else{
I v14;v14=88;I v15;v15=v2==v14;v12=v15;}
I v16;if(v12){
I v17;v17=1;v16=v17;}else{
I v18;v18=98;I v19;v19=v2==v18;v16=v19;}
I v20;if(v16){
I v21;v21=1;v20=v21;}else{
I v22;v22=66;I v23;v23=v2==v22;v20=v23;}
v9=v20;}else{
I v24;v24=0;v9=v24;}
if(v9){
I v25;I v26;v26=120;I v27;v27=v2==v26;I v28;if(v27){
I v29;v29=1;v28=v29;}else{
I v30;v30=88;I v31;v31=v2==v30;v28=v31;}
I v32;if(v28){
I v33;v33=16;v32=v33;}else{
I v34;v34=2;v32=v34;}
v25=v32;
I v35;v35=2;I v36;v36=(I)((U)v1+v35);v1=v36;
for(;;){
I v37;v37=1;I v38;v38=!(v37);if(v38)break;
{I v39;I v40;v40=f3(v1);I v41;v41=f11(v40);v39=v41;
I v42;v42=0;I v43;v43=v39<v42;I v44;if(v43){
I v45;v45=1;v44=v45;}else{
I v46;v46=v39>=v25;v44=v46;}
if(v44){
I v47;v47=8015;I v48;v48=f0(v47,v1);return v48;
}

I v49;v49=1;I v50;v50=(I)((U)v1+v49);v1=v50;
I v51;v51=f3(v1);I v52;v52=95;I v53;v53=v51==v52;if(v53){
I v54;v54=1;I v55;v55=(I)((U)v1+v54);v1=v55;
}else{
I v56;v56=f3(v1);I v57;v57=f11(v56);I v58;v58=0;I v59;v59=v57<v58;if(v59){
break;
}
}

}next2:;
}

I v60;v60=f3(v1);I v61;v61=f9(v60);if(v61){
I v62;v62=8015;I v63;v63=f0(v62,v1);return v63;
}

return v1;
}

I v64;I v65;v65=0;v64=v65;
I v66;I v67;v67=0;v66=v67;
for(;;){
I v68;v68=1;I v69;v69=!(v68);if(v69)break;
{I v70;I v71;v71=f3(v1);v70=v71;
I v72;v72=f10(v70);if(v72){
I v73;v73=1;I v74;v74=(I)((U)v1+v73);v1=v74;
I v75;v75=f3(v1);I v76;v76=95;I v77;v77=v75==v76;if(v77){
I v78;v78=1;I v79;v79=(I)((U)v1+v78);I v80;v80=f3(v79);I v81;v81=f10(v80);I v82;v82=!(v81);if(v82){
I v83;v83=8015;I v84;v84=f0(v83,v1);return v84;
}

I v85;v85=1;I v86;v86=(I)((U)v1+v85);v1=v86;
}

}else{
I v87;v87=46;I v88;v88=v70==v87;I v89;if(v88){
I v90;v90=!(v64);v89=v90;}else{
I v91;v91=0;v89=v91;}
I v92;if(v89){
I v93;v93=!(v66);v92=v93;}else{
I v94;v94=0;v92=v94;}
I v95;if(v92){
I v96;v96=1;I v97;v97=(I)((U)v1+v96);I v98;v98=f3(v97);I v99;v99=f10(v98);v95=v99;}else{
I v100;v100=0;v95=v100;}
if(v95){
I v101;v101=1;v64=v101;
I v102;v102=1;I v103;v103=(I)((U)v1+v102);v1=v103;
}else{
I v104;v104=101;I v105;v105=v70==v104;I v106;if(v105){
I v107;v107=1;v106=v107;}else{
I v108;v108=69;I v109;v109=v70==v108;v106=v109;}
I v110;if(v106){
I v111;v111=!(v66);v110=v111;}else{
I v112;v112=0;v110=v112;}
if(v110){
I v113;v113=1;v66=v113;
I v114;v114=1;I v115;v115=(I)((U)v1+v114);v1=v115;
I v116;v116=f3(v1);I v117;v117=43;I v118;v118=v116==v117;I v119;if(v118){
I v120;v120=1;v119=v120;}else{
I v121;v121=f3(v1);I v122;v122=45;I v123;v123=v121==v122;v119=v123;}
if(v119){
I v124;v124=1;I v125;v125=(I)((U)v1+v124);v1=v125;
}

I v126;v126=f3(v1);I v127;v127=f10(v126);I v128;v128=!(v127);if(v128){
I v129;v129=8015;I v130;v130=f0(v129,v1);return v130;
}

}else{
break;
}
}
}

}next3:;
}

I v131;v131=f3(v1);I v132;v132=f9(v131);if(v132){
I v133;v133=3;I v134;v134=(I)((U)v1+v133);I v135;v135=g2;I v136;v136=v134<=v135;I v137;if(v136){
I v138;v138=(U)v1>1048573?0:!memcmp(a0+v1,(const uint8_t[]){102,51,50,0},3);I v139;if(v138){
I v140;v140=1;v139=v140;}else{
I v141;v141=(U)v1>1048573?0:!memcmp(a0+v1,(const uint8_t[]){102,54,52,0},3);v139=v141;}
I v142;if(v139){
I v143;v143=1;v142=v143;}else{
I v144;v144=(U)v1>1048573?0:!memcmp(a0+v1,(const uint8_t[]){100,101,103,0},3);v142=v144;}
v137=v142;}else{
I v145;v145=0;v137=v145;}
if(v137){
I v146;v146=3;I v147;v147=(I)((U)v1+v146);v1=v147;
}else{
I v148;v148=2;I v149;v149=(I)((U)v1+v148);I v150;v150=g2;I v151;v151=v149<=v150;I v152;if(v151){
I v153;v153=(U)v1>1048574?0:!memcmp(a0+v1,(const uint8_t[]){109,115,0},2);v152=v153;}else{
I v154;v154=0;v152=v154;}
if(v152){
I v155;v155=2;I v156;v156=(I)((U)v1+v155);v1=v156;
}else{
I v157;v157=f3(v1);I v158;v158=110;I v159;v159=v157==v158;I v160;if(v159){
I v161;v161=!(v66);v160=v161;}else{
I v162;v162=0;v160=v162;}
I v163;if(v160){
I v164;v164=!(v64);v163=v164;}else{
I v165;v165=0;v163=v165;}
if(v163){
I v166;v166=1;I v167;v167=(I)((U)v1+v166);v1=v167;
}else{
I v168;v168=f3(v1);I v169;v169=115;I v170;v170=v168==v169;if(v170){
I v171;v171=1;I v172;v172=(I)((U)v1+v171);v1=v172;
}else{
I v173;v173=8015;I v174;v174=f0(v173,v1);return v174;
}
}
}
}

I v175;v175=f3(v1);I v176;v176=f9(v175);I v177;if(v176){
I v178;v178=1;v177=v178;}else{
I v179;v179=f3(v1);I v180;v180=f10(v179);v177=v180;}
if(v177){
I v181;v181=8015;I v182;v182=f0(v181,v1);return v182;
}

}

return v1;
stop(4);}
static I f14(I v0){
I v1;v1=34;I v2;v2=v0==v1;I v3;if(v2){
I v4;v4=1;v3=v4;}else{
I v5;v5=92;I v6;v6=v0==v5;v3=v6;}
I v7;if(v3){
I v8;v8=1;v7=v8;}else{
I v9;v9=47;I v10;v10=v0==v9;v7=v10;}
if(v7){
return v0;
}

I v11;v11=110;I v12;v12=v0==v11;if(v12){
I v13;v13=10;return v13;
}

I v14;v14=114;I v15;v15=v0==v14;if(v15){
I v16;v16=13;return v16;
}

I v17;v17=116;I v18;v18=v0==v17;if(v18){
I v19;v19=9;return v19;
}

I v20;v20=98;I v21;v21=v0==v20;if(v21){
I v22;v22=8;return v22;
}

I v23;v23=102;I v24;v24=v0==v23;if(v24){
I v25;v25=12;return v25;
}

I v26;v26=-1;return v26;
stop(4);}
static void f15(I v0){
I v1;v1=v0;
I v2;I v3;v3=0;v2=v3;
for(;;){
I v4;v4=g2;I v5;v5=v1<v4;I v6;if(v5){
I v7;v7=g0;I v8;v8=0;I v9;v9=v7==v8;v6=v9;}else{
I v10;v10=0;v6=v10;}
I v11;v11=!(v6);if(v11)break;
{I v12;v12=v1;
I v13;I v14;v14=indexOf(v1,1048576);I v15;v15=a0[v14];v13=v15;
I v16;I v17;v17=1;I v18;v18=(I)((U)v1+v17);I v19;v19=f3(v18);v16=v19;
I v20;v20=32;I v21;v21=v13==v20;I v22;if(v21){
I v23;v23=1;v22=v23;}else{
I v24;v24=9;I v25;v25=v13>=v24;I v26;if(v25){
I v27;v27=13;I v28;v28=v13<=v27;v26=v28;}else{
I v29;v29=0;v26=v29;}
v22=v26;}
if(v22){
I v30;v30=10;I v31;v31=v13==v30;I v32;if(v31){
I v33;v33=1;v32=v33;}else{
I v34;v34=13;I v35;v35=v13==v34;v32=v35;}
if(v32){
I v36;v36=1;v2=v36;
}

I v37;v37=1;I v38;v38=(I)((U)v1+v37);v1=v38;
goto next4;
}

I v39;v39=35;I v40;v40=v13==v39;I v41;if(v40){
I v42;v42=1;v41=v42;}else{
I v43;v43=47;I v44;v44=v13==v43;I v45;if(v44){
I v46;v46=47;I v47;v47=v16==v46;v45=v47;}else{
I v48;v48=0;v45=v48;}
v41=v45;}
if(v41){
for(;;){
I v49;v49=g2;I v50;v50=v1<v49;I v51;if(v50){
I v52;v52=indexOf(v1,1048576);I v53;v53=a0[v52];I v54;v54=10;I v55;v55=v53!=v54;v51=v55;}else{
I v56;v56=0;v51=v56;}
I v57;if(v51){
I v58;v58=indexOf(v1,1048576);I v59;v59=a0[v58];I v60;v60=13;I v61;v61=v59!=v60;v57=v61;}else{
I v62;v62=0;v57=v62;}
I v63;v63=!(v57);if(v63)break;
{I v64;v64=1;I v65;v65=(I)((U)v1+v64);v1=v65;
}next5:;
}

goto next4;
}

I v66;v66=47;I v67;v67=v13==v66;I v68;if(v67){
I v69;v69=42;I v70;v70=v16==v69;v68=v70;}else{
I v71;v71=0;v68=v71;}
if(v68){
I v72;v72=2;I v73;v73=(I)((U)v1+v72);v1=v73;
I v74;I v75;v75=1;v74=v75;
for(;;){
I v76;v76=g2;I v77;v77=v1<v76;I v78;if(v77){
I v79;v79=0;I v80;v80=v74>v79;v78=v80;}else{
I v81;v81=0;v78=v81;}
I v82;v82=!(v78);if(v82)break;
{I v83;I v84;v84=indexOf(v1,1048576);I v85;v85=a0[v84];v83=v85;
I v86;v86=10;I v87;v87=v83==v86;I v88;if(v87){
I v89;v89=1;v88=v89;}else{
I v90;v90=13;I v91;v91=v83==v90;v88=v91;}
if(v88){
I v92;v92=1;v2=v92;
}

I v93;v93=47;I v94;v94=v83==v93;I v95;if(v94){
I v96;v96=1;I v97;v97=(I)((U)v1+v96);I v98;v98=f3(v97);I v99;v99=42;I v100;v100=v98==v99;v95=v100;}else{
I v101;v101=0;v95=v101;}
if(v95){
I v102;v102=1;I v103;v103=(I)((U)v74+v102);v74=v103;
I v104;v104=2;I v105;v105=(I)((U)v1+v104);v1=v105;
}else{
I v106;v106=42;I v107;v107=v83==v106;I v108;if(v107){
I v109;v109=1;I v110;v110=(I)((U)v1+v109);I v111;v111=f3(v110);I v112;v112=47;I v113;v113=v111==v112;v108=v113;}else{
I v114;v114=0;v108=v114;}
if(v108){
I v115;v115=1;I v116;v116=(I)((U)v74-v115);v74=v116;
I v117;v117=2;I v118;v118=(I)((U)v1+v117);v1=v118;
}else{
I v119;v119=1;I v120;v120=(I)((U)v1+v119);v1=v120;
}
}

}next6:;
}

I v121;v121=0;I v122;v122=v74!=v121;if(v122){
I v123;v123=8003;I v124;v124=f0(v123,v12);
}

goto next4;
}

I v125;v125=v13;
I v126;I v127;v127=0;v126=v127;
I v128;v128=f9(v13);if(v128){
I v129;v129=-2128831035;v126=v129;
for(;;){
I v130;v130=g2;I v131;v131=v1<v130;I v132;if(v131){
I v133;v133=indexOf(v1,1048576);I v134;v134=a0[v133];I v135;v135=f9(v134);I v136;if(v135){
I v137;v137=1;v136=v137;}else{
I v138;v138=indexOf(v1,1048576);I v139;v139=a0[v138];I v140;v140=f10(v139);v136=v140;}
v132=v136;}else{
I v141;v141=0;v132=v141;}
I v142;v142=!(v132);if(v142)break;
{I v143;v143=indexOf(v1,1048576);I v144;v144=a0[v143];I v145;v145=v126^v144;I v146;v146=16777619;I v147;v147=(I)((U)v145*v146);v126=v147;
I v148;v148=1;I v149;v149=(I)((U)v1+v148);v1=v149;
}next7:;
}

I v150;v150=(I)((U)v1-v12);I v151;v151=f12(v12,v150);v125=v151;
}else{
I v152;v152=f10(v13);I v153;if(v152){
I v154;v154=1;v153=v154;}else{
I v155;v155=46;I v156;v156=v13==v155;I v157;if(v156){
I v158;v158=f10(v16);v157=v158;}else{
I v159;v159=0;v157=v159;}
v153=v157;}
if(v153){
I v160;v160=f13(v12);v1=v160;
I v161;v161=g0;I v162;v162=0;I v163;v163=v161!=v162;if(v163){
return;
}

I v164;v164=1;I v165;v165=(I)((U)v1-v164);I v166;v166=indexOf(v165,1048576);I v167;v167=a0[v166];I v168;v168=110;I v169;v169=v167==v168;I v170;if(v169){
I v171;v171=274;v170=v171;}else{
I v172;v172=257;v170=v172;}
v125=v170;
}else{
I v173;v173=34;I v174;v174=v13==v173;if(v174){
I v175;v175=258;v125=v175;
I v176;I v177;v177=g8;I v178;v178=f265(v177);v176=v178;
if(v176){
I v179;v179=1;g62=v179;
}

I v180;v180=1;I v181;v181=(I)((U)v1+v180);v1=v181;
for(;;){
I v182;v182=g2;I v183;v183=v1<v182;I v184;if(v183){
I v185;v185=indexOf(v1,1048576);I v186;v186=a0[v185];I v187;v187=34;I v188;v188=v186!=v187;v184=v188;}else{
I v189;v189=0;v184=v189;}
I v190;v190=!(v184);if(v190)break;
{I v191;I v192;v192=indexOf(v1,1048576);I v193;v193=a0[v192];v191=v193;
I v194;v194=32;I v195;v195=v191<v194;if(v195){
I v196;v196=8003;I v197;v197=f0(v196,v1);
return;
}

I v198;v198=92;I v199;v199=v191==v198;if(v199){
I v200;v200=1;I v201;v201=(I)((U)v1+v200);v1=v201;
I v202;if(v176){
I v203;v203=f3(v1);I v204;v204=117;I v205;v205=v203==v204;v202=v205;}else{
I v206;v206=0;v202=v206;}
if(v202){
I v207;I v208;v208=(I)((U)v12+v126);I v209;v209=f268(v1,v208,v12);v207=v209;
I v210;v210=g0;I v211;v211=0;I v212;v212=v210!=v211;if(v212){
return;
}

I v213;v213=(I)((U)v126+v207);v126=v213;
I v214;v214=4;I v215;v215=v207==v214;I v216;if(v215){
I v217;v217=11;v216=v217;}else{
I v218;v218=5;v216=v218;}
I v219;v219=(I)((U)v1+v216);v1=v219;
goto next8;
}

I v220;v220=f3(v1);I v221;v221=f14(v220);v191=v221;
I v222;v222=0;I v223;v223=v191<v222;if(v223){
I v224;v224=8001;I v225;v225=f0(v224,v1);
return;
}

}

I v226;v226=(I)((U)v12+v126);I v227;v227=indexOf(v226,1048576);a7[v227]=v191;
I v228;v228=1;I v229;v229=(I)((U)v126+v228);v126=v229;
I v230;v230=1;I v231;v231=(I)((U)v1+v230);v1=v231;
}next8:;
}

I v232;v232=g2;I v233;v233=v1>=v232;if(v233){
I v234;v234=8003;I v235;v235=f0(v234,v12);
return;
}

I v236;v236=1;I v237;v237=(I)((U)v1+v236);v1=v237;
}else{
I v238;v238=128;I v239;v239=v13>=v238;if(v239){
I v240;v240=8001;I v241;v241=f0(v240,v12);
return;
}

I v242;v242=33;I v243;v243=v13<v242;I v244;if(v243){
I v245;v245=1;v244=v245;}else{
I v246;v246=36;I v247;v247=v13==v246;v244=v247;}
I v248;if(v244){
I v249;v249=1;v248=v249;}else{
I v250;v250=39;I v251;v251=v13==v250;v248=v251;}
I v252;if(v248){
I v253;v253=1;v252=v253;}else{
I v254;v254=64;I v255;v255=v13==v254;v252=v255;}
I v256;if(v252){
I v257;v257=1;v256=v257;}else{
I v258;v258=92;I v259;v259=v13==v258;v256=v259;}
I v260;if(v256){
I v261;v261=1;v260=v261;}else{
I v262;v262=96;I v263;v263=v13==v262;v260=v263;}
I v264;if(v260){
I v265;v265=1;v264=v265;}else{
I v266;v266=127;I v267;v267=v13==v266;v264=v267;}
if(v264){
I v268;v268=8003;I v269;v269=f0(v268,v12);
return;
}

I v270;v270=1;I v271;v271=(I)((U)v1+v270);v1=v271;
I v272;v272=45;I v273;v273=v13==v272;I v274;if(v273){
I v275;v275=62;I v276;v276=v16==v275;v274=v276;}else{
I v277;v277=0;v274=v277;}
if(v274){
I v278;v278=268;v125=v278;
I v279;v279=1;I v280;v280=(I)((U)v1+v279);v1=v280;
}else{
I v281;v281=61;I v282;v282=v13==v281;I v283;if(v282){
I v284;v284=62;I v285;v285=v16==v284;v283=v285;}else{
I v286;v286=0;v283=v286;}
if(v283){
I v287;v287=272;v125=v287;
I v288;v288=1;I v289;v289=(I)((U)v1+v288);v1=v289;
}else{
I v290;v290=124;I v291;v291=v13==v290;I v292;if(v291){
I v293;v293=62;I v294;v294=v16==v293;v292=v294;}else{
I v295;v295=0;v292=v295;}
if(v292){
I v296;v296=271;v125=v296;
I v297;v297=1;I v298;v298=(I)((U)v1+v297);v1=v298;
}else{
I v299;v299=46;I v300;v300=v13==v299;I v301;if(v300){
I v302;v302=46;I v303;v303=v16==v302;v301=v303;}else{
I v304;v304=0;v301=v304;}
if(v301){
I v305;v305=1;I v306;v306=(I)((U)v1+v305);v1=v306;
I v307;v307=269;v125=v307;
I v308;v308=f3(v1);I v309;v309=61;I v310;v310=v308==v309;if(v310){
I v311;v311=270;v125=v311;
I v312;v312=1;I v313;v313=(I)((U)v1+v312);v1=v313;
}

}else{
I v314;v314=38;I v315;v315=v13==v314;I v316;if(v315){
I v317;v317=38;I v318;v318=v16==v317;v316=v318;}else{
I v319;v319=0;v316=v319;}
if(v316){
I v320;v320=266;v125=v320;
I v321;v321=1;I v322;v322=(I)((U)v1+v321);v1=v322;
}else{
I v323;v323=124;I v324;v324=v13==v323;I v325;if(v324){
I v326;v326=124;I v327;v327=v16==v326;v325=v327;}else{
I v328;v328=0;v325=v328;}
if(v325){
I v329;v329=267;v125=v329;
I v330;v330=1;I v331;v331=(I)((U)v1+v330);v1=v331;
}else{
I v332;v332=v13==v16;I v333;if(v332){
I v334;v334=60;I v335;v335=v13==v334;I v336;if(v335){
I v337;v337=1;v336=v337;}else{
I v338;v338=62;I v339;v339=v13==v338;v336=v339;}
v333=v336;}else{
I v340;v340=0;v333=v340;}
if(v333){
I v341;v341=1;I v342;v342=(I)((U)v1+v341);v1=v342;
I v343;v343=60;I v344;v344=v13==v343;I v345;if(v344){
I v346;v346=263;v345=v346;}else{
I v347;v347=264;v345=v347;}
v125=v345;
I v348;v348=62;I v349;v349=v13==v348;I v350;if(v349){
I v351;v351=f3(v1);I v352;v352=62;I v353;v353=v351==v352;v350=v353;}else{
I v354;v354=0;v350=v354;}
if(v350){
I v355;v355=265;v125=v355;
I v356;v356=1;I v357;v357=(I)((U)v1+v356);v1=v357;
}

I v358;v358=f3(v1);I v359;v359=61;I v360;v360=v358==v359;if(v360){
I v361;v361=512;I v362;v362=(I)((U)v125+v361);v125=v362;
I v363;v363=1;I v364;v364=(I)((U)v1+v363);v1=v364;
}

}else{
I v365;v365=61;I v366;v366=v16==v365;if(v366){
I v367;v367=61;I v368;v368=v13==v367;if(v368){
I v369;v369=259;v125=v369;
}else{
I v370;v370=33;I v371;v371=v13==v370;if(v371){
I v372;v372=260;v125=v372;
}else{
I v373;v373=60;I v374;v374=v13==v373;if(v374){
I v375;v375=261;v125=v375;
}else{
I v376;v376=62;I v377;v377=v13==v376;if(v377){
I v378;v378=262;v125=v378;
}else{
I v379;v379=43;I v380;v380=v13==v379;I v381;if(v380){
I v382;v382=1;v381=v382;}else{
I v383;v383=45;I v384;v384=v13==v383;v381=v384;}
I v385;if(v381){
I v386;v386=1;v385=v386;}else{
I v387;v387=42;I v388;v388=v13==v387;v385=v388;}
I v389;if(v385){
I v390;v390=1;v389=v390;}else{
I v391;v391=47;I v392;v392=v13==v391;v389=v392;}
I v393;if(v389){
I v394;v394=1;v393=v394;}else{
I v395;v395=37;I v396;v396=v13==v395;v393=v396;}
I v397;if(v393){
I v398;v398=1;v397=v398;}else{
I v399;v399=38;I v400;v400=v13==v399;v397=v400;}
I v401;if(v397){
I v402;v402=1;v401=v402;}else{
I v403;v403=124;I v404;v404=v13==v403;v401=v404;}
I v405;if(v401){
I v406;v406=1;v405=v406;}else{
I v407;v407=94;I v408;v408=v13==v407;v405=v408;}
if(v405){
I v409;v409=512;I v410;v410=(I)((U)v125+v409);v125=v410;
}
}
}
}
}

I v411;v411=v125!=v13;if(v411){
I v412;v412=1;I v413;v413=(I)((U)v1+v412);v1=v413;
}

}
}
}
}
}
}
}
}

}
}
}

I v414;v414=g8;I v415;v415=196605;I v416;v416=v414>=v415;if(v416){
I v417;v417=8002;I v418;v418=f0(v417,v12);
return;
}

I v419;v419=g8;I v420;v420=1;I v421;v421=(I)((U)v419+v420);g8=v421;
I v422;v422=258;I v423;v423=v125==v422;I v424;if(v423){
I v425;v425=64;I v426;v426=v126>=v425;v424=v426;}else{
I v427;v427=0;v424=v427;}
if(v424){
I v428;v428=1;g26=v428;
}

I v429;v429=g8;I v430;v430=indexOf(v429,196608);a2[v430]=v125;
I v431;v431=g8;I v432;v432=indexOf(v431,196608);a3[v432]=v12;
I v433;v433=g8;I v434;v434=indexOf(v433,196608);a4[v434]=v1;
I v435;v435=g8;I v436;v436=indexOf(v435,196608);a5[v436]=v126;
I v437;v437=g8;I v438;v438=indexOf(v437,196608);a6[v438]=v2;
I v439;v439=0;v2=v439;
}next4:;
}

I v440;v440=g8;I v441;v441=1;I v442;v442=(I)((U)v440+v441);g8=v442;
I v443;v443=g8;I v444;v444=indexOf(v443,196608);I v445;v445=0;a2[v444]=v445;
I v446;v446=g8;I v447;v447=indexOf(v446,196608);I v448;v448=g2;a3[v447]=v448;
I v449;v449=g8;I v450;v450=indexOf(v449,196608);I v451;v451=g2;a4[v450]=v451;
I v452;v452=g8;I v453;v453=indexOf(v452,196608);a6[v453]=v2;
}
static I f16(I v0){
I v1;I v2;v2=indexOf(v0,196608);I v3;v3=a3[v2];v1=v3;
I v4;I v5;v5=indexOf(v0,196608);I v6;v6=a4[v5];I v7;v7=(I)((U)v6-v1);v4=v7;
I v8;v8=2;I v9;v9=v4==v8;I v10;if(v9){
I v11;v11=(U)v1>1048574?0:!memcmp(a0+v1,(const uint8_t[]){112,105,0},2);v10=v11;}else{
I v12;v12=0;v10=v12;}
if(v10){
I v13;v13=433;return v13;
}

I v14;v14=3;I v15;v15=v4==v14;if(v15){
I v16;v16=(U)v1>1048573?0:!memcmp(a0+v1,(const uint8_t[]){105,110,116,0},3);if(v16){
I v17;v17=410;return v17;
}

I v18;v18=(U)v1>1048573?0:!memcmp(a0+v1,(const uint8_t[]){97,98,115,0},3);if(v18){
I v19;v19=414;return v19;
}

I v20;v20=(U)v1>1048573?0:!memcmp(a0+v1,(const uint8_t[]){109,105,110,0},3);if(v20){
I v21;v21=415;return v21;
}

I v22;v22=(U)v1>1048573?0:!memcmp(a0+v1,(const uint8_t[]){109,97,120,0},3);if(v22){
I v23;v23=416;return v23;
}

I v24;v24=(U)v1>1048573?0:!memcmp(a0+v1,(const uint8_t[]){115,113,114,0},3);if(v24){
I v25;v25=418;return v25;
}

I v26;v26=(U)v1>1048573?0:!memcmp(a0+v1,(const uint8_t[]){99,108,122,0},3);if(v26){
I v27;v27=419;return v27;
}

I v28;v28=(U)v1>1048573?0:!memcmp(a0+v1,(const uint8_t[]){99,116,122,0},3);if(v28){
I v29;v29=420;return v29;
}

I v30;v30=(U)v1>1048573?0:!memcmp(a0+v1,(const uint8_t[]){115,105,110,0},3);if(v30){
I v31;v31=470;return v31;
}

I v32;v32=(U)v1>1048573?0:!memcmp(a0+v1,(const uint8_t[]){99,111,115,0},3);if(v32){
I v33;v33=471;return v33;
}

I v34;v34=(U)v1>1048573?0:!memcmp(a0+v1,(const uint8_t[]){116,97,110,0},3);if(v34){
I v35;v35=472;return v35;
}

I v36;v36=(U)v1>1048573?0:!memcmp(a0+v1,(const uint8_t[]){112,111,119,0},3);if(v36){
I v37;v37=478;return v37;
}

I v38;v38=(U)v1>1048573?0:!memcmp(a0+v1,(const uint8_t[]){101,120,112,0},3);if(v38){
I v39;v39=479;return v39;
}

I v40;v40=(U)v1>1048573?0:!memcmp(a0+v1,(const uint8_t[]){108,111,103,0},3);if(v40){
I v41;v41=480;return v41;
}

I v42;v42=(U)v1>1048573?0:!memcmp(a0+v1,(const uint8_t[]){109,105,120,0},3);if(v42){
I v43;v43=434;return v43;
}

I v44;v44=(U)v1>1048573?0:!memcmp(a0+v1,(const uint8_t[]){115,97,116,0},3);if(v44){
I v45;v45=435;return v45;
}

I v46;v46=(U)v1>1048573?0:!memcmp(a0+v1,(const uint8_t[]){100,111,116,0},3);if(v46){
I v47;v47=456;return v47;
}

I v48;v48=(U)v1>1048573?0:!memcmp(a0+v1,(const uint8_t[]){116,97,117,0},3);if(v48){
I v49;v49=433;return v49;
}

}

I v50;v50=4;I v51;v51=v4==v50;if(v51){
I v52;v52=(U)v1>1048572?0:!memcmp(a0+v1,(const uint8_t[]){114,101,97,108,0},4);if(v52){
I v53;v53=412;return v53;
}

I v54;v54=(U)v1>1048572?0:!memcmp(a0+v1,(const uint8_t[]){98,111,111,108,0},4);if(v54){
I v55;v55=411;return v55;
}

I v56;v56=(U)v1>1048572?0:!memcmp(a0+v1,(const uint8_t[]){115,113,114,116,0},4);if(v56){
I v57;v57=424;return v57;
}

I v58;v58=(U)v1>1048572?0:!memcmp(a0+v1,(const uint8_t[]){99,101,105,108,0},4);if(v58){
I v59;v59=426;return v59;
}

I v60;v60=(U)v1>1048572?0:!memcmp(a0+v1,(const uint8_t[]){97,115,105,110,0},4);if(v60){
I v61;v61=474;return v61;
}

I v62;v62=(U)v1>1048572?0:!memcmp(a0+v1,(const uint8_t[]){97,99,111,115,0},4);if(v62){
I v63;v63=475;return v63;
}

I v64;v64=(U)v1>1048572?0:!memcmp(a0+v1,(const uint8_t[]){97,116,97,110,0},4);if(v64){
I v65;v65=476;return v65;
}

I v66;v66=(U)v1>1048572?0:!memcmp(a0+v1,(const uint8_t[]){116,97,110,104,0},4);if(v66){
I v67;v67=473;return v67;
}

I v68;v68=(U)v1>1048572?0:!memcmp(a0+v1,(const uint8_t[]){108,111,103,50,0},4);if(v68){
I v69;v69=481;return v69;
}

}

I v70;v70=5;I v71;v71=v4==v70;if(v71){
I v72;v72=(U)v1>1048571?0:!memcmp(a0+v1,(const uint8_t[]){99,108,97,109,112,0},5);if(v72){
I v73;v73=417;return v73;
}

I v74;v74=(U)v1>1048571?0:!memcmp(a0+v1,(const uint8_t[]){102,108,111,111,114,0},5);if(v74){
I v75;v75=425;return v75;
}

I v76;v76=(U)v1>1048571?0:!memcmp(a0+v1,(const uint8_t[]){114,111,117,110,100,0},5);if(v76){
I v77;v77=428;return v77;
}

I v78;v78=(U)v1>1048571?0:!memcmp(a0+v1,(const uint8_t[]){116,114,117,110,99,0},5);if(v78){
I v79;v79=427;return v79;
}

I v80;v80=(U)v1>1048571?0:!memcmp(a0+v1,(const uint8_t[]){97,116,97,110,50,0},5);if(v80){
I v81;v81=477;return v81;
}

I v82;v82=(U)v1>1048571?0:!memcmp(a0+v1,(const uint8_t[]){108,111,103,49,48,0},5);if(v82){
I v83;v83=482;return v83;
}

I v84;v84=(U)v1>1048571?0:!memcmp(a0+v1,(const uint8_t[]){102,114,97,99,116,0},5);if(v84){
I v85;v85=437;return v85;
}

I v86;v86=(U)v1>1048571?0:!memcmp(a0+v1,(const uint8_t[]){99,111,117,110,116,0},5);if(v86){
I v87;v87=438;return v87;
}

}

I v88;v88=6;I v89;v89=v4==v88;if(v89){
I v90;v90=(U)v1>1048570?0:!memcmp(a0+v1,(const uint8_t[]){100,111,117,98,108,101,0},6);if(v90){
I v91;v91=413;return v91;
}

I v92;v92=(U)v1>1048570?0:!memcmp(a0+v1,(const uint8_t[]){112,111,112,99,110,116,0},6);if(v92){
I v93;v93=421;return v93;
}

I v94;v94=(U)v1>1048570?0:!memcmp(a0+v1,(const uint8_t[]){98,121,116,101,65,116,0},6);if(v94){
I v95;v95=430;return v95;
}

I v96;v96=(U)v1>1048570?0:!memcmp(a0+v1,(const uint8_t[]){116,101,120,116,65,116,0},6);if(v96){
I v97;v97=431;return v97;
}

I v98;v98=(U)v1>1048570?0:!memcmp(a0+v1,(const uint8_t[]){115,109,111,111,116,104,0},6);if(v98){
I v99;v99=436;return v99;
}

I v100;v100=(U)v1>1048570?0:!memcmp(a0+v1,(const uint8_t[]){109,101,109,111,114,121,0},6);if(v100){
I v101;v101=433;return v101;
}

}

I v102;v102=7;I v103;v103=v4==v102;I v104;if(v103){
I v105;v105=(U)v1>1048569?0:!memcmp(a0+v1,(const uint8_t[]){117,116,102,56,108,101,110,0},7);v104=v105;}else{
I v106;v106=0;v104=v106;}
if(v104){
I v107;v107=429;return v107;
}

I v108;v108=8;I v109;v109=v4==v108;I v110;if(v109){
I v111;v111=(U)v1>1048568?0:!memcmp(a0+v1,(const uint8_t[]){102,114,111,109,66,105,116,115,0},8);v110=v111;}else{
I v112;v112=0;v110=v112;}
if(v110){
I v113;v113=423;return v113;
}

I v114;v114=9;I v115;v115=v4==v114;if(v115){
I v116;v116=(U)v1>1048567?0:!memcmp(a0+v1,(const uint8_t[]){102,108,111,97,116,66,105,116,115,0},9);if(v116){
I v117;v117=422;return v117;
}

I v118;v118=(U)v1>1048567?0:!memcmp(a0+v1,(const uint8_t[]){119,114,105,116,101,84,101,120,116,0},9);if(v118){
I v119;v119=432;return v119;
}

}

I v120;v120=0;return v120;
stop(4);}
static I f17(I v0){
I v1;v1=!(v0);I v2;v2=!(v1);v0=v2;I v3;I v4;v4=f7();v3=v4;
I v5;I v6;v6=indexOf(v3,196608);I v7;v7=a3[v6];v5=v7;
I v8;I v9;v9=indexOf(v3,196608);I v10;v10=a4[v9];I v11;v11=(I)((U)v10-v5);v8=v11;
I v12;v12=3;I v13;v13=v8==v12;if(v13){
I v14;v14=(U)v5>1048573?0:!memcmp(a0+v5,(const uint8_t[]){105,110,116,0},3);I v15;if(v14){
I v16;v16=1;v15=v16;}else{
I v17;v17=(U)v5>1048573?0:!memcmp(a0+v5,(const uint8_t[]){105,51,50,0},3);v15=v17;}
if(v15){
I v18;v18=1;return v18;
}

I v19;v19=(U)v5>1048573?0:!memcmp(a0+v5,(const uint8_t[]){102,51,50,0},3);if(v19){
I v20;v20=3;return v20;
}

I v21;v21=(U)v5>1048573?0:!memcmp(a0+v5,(const uint8_t[]){102,54,52,0},3);if(v21){
I v22;v22=4;return v22;
}

}

I v23;v23=4;I v24;v24=v8==v23;if(v24){
I v25;v25=(U)v5>1048572?0:!memcmp(a0+v5,(const uint8_t[]){114,101,97,108,0},4);if(v25){
I v26;v26=3;return v26;
}

I v27;v27=(U)v5>1048572?0:!memcmp(a0+v5,(const uint8_t[]){98,111,111,108,0},4);if(v27){
I v28;v28=2;return v28;
}

I v29;if(v0){
I v30;v30=(U)v5>1048572?0:!memcmp(a0+v5,(const uint8_t[]){118,111,105,100,0},4);v29=v30;}else{
I v31;v31=0;v29=v31;}
if(v29){
I v32;v32=5;return v32;
}

}

I v33;v33=6;I v34;v34=v8==v33;I v35;if(v34){
I v36;v36=(U)v5>1048570?0:!memcmp(a0+v5,(const uint8_t[]){100,111,117,98,108,101,0},6);v35=v36;}else{
I v37;v37=0;v35=v37;}
if(v35){
I v38;v38=4;return v38;
}

I v39;v39=8007;I v40;v40=f1(v39,v3);return v40;
stop(4);}
static I f18(I v0){
I v1;I v2;v2=indexOf(v0,196608);I v3;v3=a5[v2];I v4;v4=65535;I v5;v5=v3&v4;I v6;v6=indexOf(v5,65536);I v7;v7=a16[v6];v1=v7;
for(;;){
I v8;v8=0;I v9;v9=v1!=v8;I v10;v10=!(v9);if(v10)break;
{I v11;v11=indexOf(v1,32768);I v12;v12=a8[v11];I v13;v13=f8(v0,v12);if(v13){
return v1;
}

I v14;v14=indexOf(v1,32768);I v15;v15=a9[v14];v1=v15;
}next9:;
}

I v16;v16=0;return v16;
stop(4);}
static I f19(I v0,I v1,I v2,I v3,I v4){
I v5;v5=!(v4);I v6;v6=!(v5);v4=v6;I v7;v7=g0;I v8;v8=0;I v9;v9=v7!=v8;if(v9){
I v10;v10=0;return v10;
}

I v11;I v12;v12=indexOf(v0,196608);I v13;v13=a3[v12];v11=v13;
I v14;I v15;v15=indexOf(v0,196608);I v16;v16=a4[v15];I v17;v17=(I)((U)v16-v11);v14=v17;
I v18;v18=g30;I v19;v19=v11<v18;I v20;if(v19){
I v21;v21=6;I v22;v22=v14>=v21;I v23;if(v22){
I v24;v24=(U)v11>1048570?0:!memcmp(a0+v11,(const uint8_t[]){95,119,105,100,101,95,0},6);v23=v24;}else{
I v25;v25=0;v23=v25;}
I v26;if(v23){
I v27;v27=1;v26=v27;}else{
I v28;v28=5;I v29;v29=v14>=v28;I v30;if(v29){
I v31;v31=(U)v11>1048571?0:!memcmp(a0+v11,(const uint8_t[]){95,114,110,100,95,0},5);v30=v31;}else{
I v32;v32=0;v30=v32;}
v26=v30;}
I v33;if(v26){
I v34;v34=1;v33=v34;}else{
I v35;v35=3;I v36;v36=v14>=v35;I v37;if(v36){
I v38;v38=(U)v11>1048573?0:!memcmp(a0+v11,(const uint8_t[]){95,95,118,0},3);v37=v38;}else{
I v39;v39=0;v37=v39;}
v33=v37;}
I v40;if(v33){
I v41;v41=1;v40=v41;}else{
I v42;v42=5;I v43;v43=v14>=v42;I v44;if(v43){
I v45;v45=(U)v11>1048571?0:!memcmp(a0+v11,(const uint8_t[]){95,115,101,113,95,0},5);v44=v45;}else{
I v46;v46=0;v44=v46;}
v40=v44;}
I v47;if(v40){
I v48;v48=1;v47=v48;}else{
I v49;v49=7;I v50;v50=v14>=v49;I v51;if(v50){
I v52;v52=(U)v11>1048569?0:!memcmp(a0+v11,(const uint8_t[]){95,116,101,120,116,79,112,0},7);v51=v52;}else{
I v53;v53=0;v51=v53;}
v47=v51;}
v20=v47;}else{
I v54;v54=0;v20=v54;}
if(v20){
I v55;v55=8001;I v56;v56=f1(v55,v0);return v56;
}

I v57;I v58;v58=f18(v0);v57=v58;
I v59;v59=g10;I v60;v60=0;I v61;v61=v59==v60;I v62;if(v61){
I v63;v63=291;I v64;v64=v1!=v63;v62=v64;}else{
I v65;v65=0;v62=v65;}
I v66;if(v62){
I v67;v67=f16(v0);I v68;v68=0;I v69;v69=v67!=v68;I v70;if(v69){
I v71;v71=1;v70=v71;}else{
I v72;v72=f166(v0);I v73;v73=0;I v74;v74=v72!=v73;v70=v74;}
v66=v70;}else{
I v75;v75=0;v66=v75;}
I v76;if(v66){
I v77;v77=1;v76=v77;}else{
I v78;v78=g10;I v79;v79=v57>v78;v76=v79;}
I v80;if(v76){
I v81;v81=1;v80=v81;}else{
I v82;v82=g10;I v83;v83=0;I v84;v84=v82==v83;I v85;if(v84){
I v86;v86=1;v85=v86;}else{
I v87;v87=g30;I v88;v88=v11<v87;v85=v88;}
I v89;if(v85){
I v90;v90=indexOf(v57,32768);I v91;v91=a10[v90];I v92;v92=298;I v93;v93=v91==v92;I v94;if(v93){
I v95;v95=1;v94=v95;}else{
I v96;v96=indexOf(v57,32768);I v97;v97=a10[v96];I v98;v98=296;I v99;v99=v97==v98;v94=v99;}
I v100;if(v94){
I v101;v101=1;v100=v101;}else{
I v102;v102=indexOf(v57,32768);I v103;v103=a10[v102];I v104;v104=295;I v105;v105=v103==v104;v100=v105;}
I v106;if(v100){
I v107;v107=1;v106=v107;}else{
I v108;v108=indexOf(v57,32768);I v109;v109=a10[v108];I v110;v110=294;I v111;v111=v109==v110;v106=v111;}
I v112;if(v106){
I v113;v113=1;v112=v113;}else{
I v114;v114=indexOf(v57,32768);I v115;v115=a10[v114];I v116;v116=293;I v117;v117=v115==v116;v112=v117;}
I v118;if(v112){
I v119;v119=1;v118=v119;}else{
I v120;v120=indexOf(v57,32768);I v121;v121=a10[v120];I v122;v122=292;I v123;v123=v121==v122;v118=v123;}
I v124;if(v118){
I v125;v125=1;v124=v125;}else{
I v126;v126=indexOf(v57,32768);I v127;v127=a10[v126];I v128;v128=291;I v129;v129=v127==v128;v124=v129;}
I v130;if(v124){
I v131;v131=1;v130=v131;}else{
I v132;v132=indexOf(v57,32768);I v133;v133=a10[v132];I v134;v134=287;I v135;v135=v133==v134;v130=v135;}
I v136;if(v130){
I v137;v137=1;v136=v137;}else{
I v138;v138=f223(v57);v136=v138;}
I v139;if(v136){
I v140;v140=1;v139=v140;}else{
I v141;v141=indexOf(v57,32768);I v142;v142=a10[v141];I v143;v143=304;I v144;v144=v142==v143;I v145;if(v144){
I v146;v146=indexOf(v57,32768);I v147;v147=a15[v146];I v148;v148=0;I v149;v149=v147==v148;v145=v149;}else{
I v150;v150=0;v145=v150;}
v139=v145;}
v89=v139;}else{
I v151;v151=0;v89=v151;}
v80=v89;}
if(v80){
I v152;v152=8005;I v153;v153=f1(v152,v0);return v153;
}

I v154;v154=g9;I v155;v155=1;I v156;v156=(I)((U)v154+v155);I v157;v157=32768;I v158;v158=v156>=v157;if(v158){
I v159;v159=8002;I v160;v160=f1(v159,v0);return v160;
}

I v161;v161=g9;I v162;v162=1;I v163;v163=(I)((U)v161+v162);g9=v163;
I v164;I v165;v165=indexOf(v0,196608);I v166;v166=a5[v165];I v167;v167=65535;I v168;v168=v166&v167;v164=v168;
I v169;v169=g9;I v170;v170=indexOf(v169,32768);I v171;v171=indexOf(v164,65536);I v172;v172=a16[v171];a9[v170]=v172;
I v173;v173=indexOf(v164,65536);I v174;v174=g9;a16[v173]=v174;
I v175;v175=g9;I v176;v176=indexOf(v175,32768);a8[v176]=v0;
I v177;v177=g9;I v178;v178=indexOf(v177,32768);a10[v178]=v1;
I v179;v179=g9;I v180;v180=indexOf(v179,32768);a11[v180]=v2;
I v181;v181=g9;I v182;v182=indexOf(v181,32768);a12[v182]=v3;
I v183;v183=g9;I v184;v184=indexOf(v183,32768);a14[v184]=v4;
I v185;v185=g9;I v186;v186=indexOf(v185,32768);I v187;v187=0;a15[v186]=v187;
I v188;v188=g9;return v188;
stop(4);}
static void f20(I v0){
for(;;){
I v1;v1=g9;I v2;v2=v1>v0;I v3;v3=!(v2);if(v3)break;
{I v4;I v5;v5=g9;I v6;v6=indexOf(v5,32768);I v7;v7=a8[v6];v4=v7;
I v8;v8=indexOf(v4,196608);I v9;v9=a5[v8];I v10;v10=65535;I v11;v11=v9&v10;I v12;v12=indexOf(v11,65536);I v13;v13=g9;I v14;v14=indexOf(v13,32768);I v15;v15=a9[v14];a16[v12]=v15;
I v16;v16=g9;I v17;v17=1;I v18;v18=(I)((U)v16-v17);g9=v18;
}next10:;
}

}
static I f21(I v0){
I v1;v1=g18;I v2;v2=32768;I v3;v3=v1==v2;if(v3){
I v4;v4=8002;I v5;v5=f2(v4);return v5;
}

I v6;I v7;v7=g18;v6=v7;
I v8;v8=g18;I v9;v9=1;I v10;v10=(I)((U)v8+v9);g18=v10;
I v11;v11=indexOf(v6,32768);a39[v11]=v0;
I v12;v12=!!g4;if(v12){
f94(v0,v6);
}

return v6;
stop(4);}
static I f22(I v0,I v1){
I v2;I v3;v3=indexOf(v0,32768);I v4;v4=a12[v3];v2=v4;
I v5;I v6;v5=v2;I v7;v7=indexOf(v0,32768);I v8;v8=a15[v7];I v9;v9=(I)((U)v2+v8);v6=v9;for(;;){
I v10;v10=v5>=v6;if(v10)break;
{I v11;v11=indexOf(v5,8192);I v12;v12=a32[v11];I v13;v13=f8(v12,v1);if(v13){
return v5;
}

}next11:;
I v14;v14=1;I v15;v15=(I)((U)v5+v14);v5=v15;}

I v16;v16=8006;I v17;v17=f1(v16,v1);return v17;
stop(4);}
static void f23(I v0,I v1,I v2,I v3){
I v4;v4=!(v3);I v5;v5=!(v4);v3=v5;I v6;v6=g0;I v7;v7=0;I v8;v8=v6!=v7;if(v8){
return;
}

I v9;v9=g13;I v10;v10=8192;I v11;v11=v9>=v10;if(v11){
I v12;v12=8002;I v13;v13=f1(v12,v0);
return;
}

I v14;I v15;v15=g6;I v16;v16=15;I v17;v17=(I)((U)v15+v16);I v18;v18=-16;I v19;v19=v17&v18;v14=v19;
I v20;I v21;if(v3){
I v22;v22=0;v21=v22;}else{
I v23;v23=4;I v24;v24=v1==v23;I v25;if(v24){
I v26;v26=3;v25=v26;}else{
I v27;v27=2;v25=v27;}
v21=v25;}
v20=v21;
I v28;v28=g5;I v29;v29=v14>v28;I v30;if(v29){
I v31;v31=1;v30=v31;}else{
I v32;v32=g5;I v33;v33=(I)((U)v32-v14);I v34;v34=v33>>(v20&31);I v35;v35=v2>v34;v30=v35;}
if(v30){
I v36;v36=8013;I v37;v37=f1(v36,v0);
return;
}

I v38;v38=g13;I v39;v39=indexOf(v38,8192);a32[v39]=v0;
I v40;v40=g13;I v41;v41=indexOf(v40,8192);a33[v41]=v1;
I v42;v42=g13;I v43;v43=indexOf(v42,8192);a34[v43]=v2;
I v44;v44=g13;I v45;v45=indexOf(v44,8192);I v46;v46=0;a37[v45]=v46;
I v47;v47=g13;I v48;v48=indexOf(v47,8192);I v49;v49=0;a38[v48]=v49;
I v50;v50=g13;I v51;v51=indexOf(v50,8192);a35[v51]=v20;
I v52;v52=g13;I v53;v53=indexOf(v52,8192);a36[v53]=v14;
I v54;v54=g13;I v55;v55=1;I v56;v56=(I)((U)v54+v55);g13=v56;
I v57;v57=(I)((U)v2<<(v20&31));I v58;v58=(I)((U)v14+v57);g6=v58;
}
static I f24(I v0,I v1,I v2,I v3){
I v4;v4=v3;
I v5;I v6;v5=v0;I v7;v7=(I)((U)v0+v1);v6=v7;for(;;){
I v8;v8=v5>=v6;if(v8)break;
{I v9;I v10;v10=indexOf(v5,512);I v11;v11=a40[v10];I v12;v12=(I)((U)v11*v2);I v13;v13=(I)((U)v12+v4);v9=v13;
I v14;v14=indexOf(v5,512);I v15;v15=1048575;I v16;v16=v9&v15;a40[v14]=v16;
I v17;v17=20;I v18;v18=(I)((U)v9>>(v17&31));v4=v18;
}next12:;
I v19;v19=1;I v20;v20=(I)((U)v5+v19);v5=v20;}

I v21;v21=0;I v22;v22=v4==v21;if(v22){
return v1;
}

I v23;v23=256;I v24;v24=v1>=v23;if(v24){
I v25;v25=8002;I v26;v26=f2(v25);return v26;
}

I v27;v27=(I)((U)v0+v1);I v28;v28=indexOf(v27,512);a40[v28]=v4;
I v29;v29=1;I v30;v30=(I)((U)v1+v29);return v30;
stop(4);}
static I f25(I v0,I v1,I v2){
I v3;v3=v1;
I v4;I v5;I v6;v6=0;v4=v6;I v7;v7=3;I v8;v8=divide(v2,v7);v5=v8;for(;;){
I v9;v9=v4>=v5;if(v9)break;
{I v10;v10=1000;I v11;v11=0;I v12;v12=f24(v0,v3,v10,v11);v3=v12;
}next13:;
I v13;v13=1;I v14;v14=(I)((U)v4+v13);v4=v14;}

I v15;I v16;I v17;v17=0;v15=v17;I v18;v18=3;I v19;v19=remain(v2,v18);v16=v19;for(;;){
I v20;v20=v15>=v16;if(v20)break;
{I v21;v21=10;I v22;v22=0;I v23;v23=f24(v0,v3,v21,v22);v3=v23;
}next14:;
I v24;v24=1;I v25;v25=(I)((U)v15+v24);v15=v25;}

return v3;
stop(4);}
static I f26(I v0,I v1,I v2){
I v3;I v4;v4=20;I v5;v5=divide(v2,v4);v3=v5;
I v6;I v7;v7=20;I v8;v8=remain(v2,v7);v6=v8;
I v9;v9=(I)((U)v1+v3);I v10;v10=256;I v11;v11=v9>=v10;if(v11){
I v12;v12=8002;I v13;v13=f2(v12);return v13;
}

I v14;v14=v1;
for(;;){
I v15;v15=0;I v16;v16=v14>v15;I v17;v17=!(v16);if(v17)break;
{I v18;v18=1;I v19;v19=(I)((U)v14-v18);v14=v19;
I v20;v20=(I)((U)v0+v3);I v21;v21=(I)((U)v20+v14);I v22;v22=indexOf(v21,512);I v23;v23=(I)((U)v0+v14);I v24;v24=indexOf(v23,512);I v25;v25=a40[v24];a40[v22]=v25;
}next15:;
}

I v26;I v27;I v28;v28=0;v26=v28;v27=v3;for(;;){
I v29;v29=v26>=v27;if(v29)break;
{I v30;v30=(I)((U)v0+v26);I v31;v31=indexOf(v30,512);I v32;v32=0;a40[v31]=v32;
}next16:;
I v33;v33=1;I v34;v34=(I)((U)v26+v33);v26=v34;}

I v35;I v36;v36=0;v35=v36;
I v37;I v38;I v39;v39=(I)((U)v0+v3);v37=v39;I v40;v40=(I)((U)v0+v3);I v41;v41=(I)((U)v40+v1);v38=v41;for(;;){
I v42;v42=v37>=v38;if(v42)break;
{I v43;I v44;v44=indexOf(v37,512);I v45;v45=a40[v44];v43=v45;
I v46;v46=indexOf(v37,512);I v47;v47=(I)((U)v43<<(v6&31));I v48;v48=1048575;I v49;v49=v47&v48;I v50;v50=v49|v35;a40[v46]=v50;
I v51;v51=20;I v52;v52=(I)((U)v51-v6);I v53;v53=(I)((U)v43>>(v52&31));v35=v53;
}next17:;
I v54;v54=1;I v55;v55=(I)((U)v37+v54);v37=v55;}

I v56;v56=0;I v57;v57=v35==v56;if(v57){
I v58;v58=(I)((U)v1+v3);return v58;
}

I v59;v59=(I)((U)v0+v1);I v60;v60=(I)((U)v59+v3);I v61;v61=indexOf(v60,512);a40[v61]=v35;
I v62;v62=(I)((U)v1+v3);I v63;v63=1;I v64;v64=(I)((U)v62+v63);return v64;
stop(4);}
static I f27(I v0,I v1){
I v2;v2=v0!=v1;if(v2){
I v3;v3=(I)((U)v0-v1);return v3;
}

I v4;v4=v0;
for(;;){
I v5;v5=0;I v6;v6=v4>v5;I v7;v7=!(v6);if(v7)break;
{I v8;v8=1;I v9;v9=(I)((U)v4-v8);v4=v9;
I v10;I v11;v11=indexOf(v4,512);I v12;v12=a40[v11];I v13;v13=256;I v14;v14=(I)((U)v13+v4);I v15;v15=indexOf(v14,512);I v16;v16=a40[v15];I v17;v17=(I)((U)v12-v16);v10=v17;
I v18;v18=0;I v19;v19=v10!=v18;if(v19){
return v10;
}

}next18:;
}

I v20;v20=0;return v20;
stop(4);}
static I f28(I v0,I v1){
I v2;I v3;v3=0;v2=v3;
I v4;I v5;I v6;v6=0;v4=v6;v5=v0;for(;;){
I v7;v7=v4>=v5;if(v7)break;
{I v8;I v9;v9=indexOf(v4,512);I v10;v10=a40[v9];I v11;v11=v4<v1;I v12;if(v11){
I v13;v13=256;I v14;v14=(I)((U)v13+v4);I v15;v15=indexOf(v14,512);I v16;v16=a40[v15];v12=v16;}else{
I v17;v17=0;v12=v17;}
I v18;v18=(I)((U)v10-v12);I v19;v19=(I)((U)v18-v2);v8=v19;
I v20;v20=indexOf(v4,512);I v21;v21=1048575;I v22;v22=v8&v21;a40[v20]=v22;
I v23;v23=0;I v24;v24=v8<v23;I v25;v25=toInt(v24);v2=v25;
}next19:;
I v26;v26=1;I v27;v27=(I)((U)v4+v26);v4=v27;}

I v28;v28=v0;
for(;;){
I v29;v29=1;I v30;v30=v28>v29;I v31;if(v30){
I v32;v32=1;I v33;v33=(I)((U)v28-v32);I v34;v34=indexOf(v33,512);I v35;v35=a40[v34];I v36;v36=0;I v37;v37=v35==v36;v31=v37;}else{
I v38;v38=0;v31=v38;}
I v39;v39=!(v31);if(v39)break;
{I v40;v40=1;I v41;v41=(I)((U)v28-v40);v28=v41;
}next20:;
}

return v28;
stop(4);}
static D f29(I v0,I v1,I v2){
I v3;I v4;v4=indexOf(v0,196608);I v5;v5=a3[v4];v3=v5;
I v6;I v7;v7=0;v6=v7;
I v8;I v9;v9=0;v8=v9;
I v10;v10=v3;
I v11;I v12;v11=v3;v12=v1;for(;;){
I v13;v13=v11>=v12;if(v13)break;
{I v14;I v15;v15=indexOf(v11,1048576);I v16;v16=a0[v15];v14=v16;
I v17;v17=f10(v14);I v18;if(v17){
I v19;v19=0;I v20;v20=v6>v19;I v21;if(v20){
I v22;v22=1;v21=v22;}else{
I v23;v23=48;I v24;v24=v14!=v23;v21=v24;}
v18=v21;}else{
I v25;v25=0;v18=v25;}
if(v18){
I v26;v26=1;I v27;v27=(I)((U)v6+v26);v6=v27;
I v28;v28=48;I v29;v29=v14!=v28;if(v29){
v8=v6;
I v30;v30=1;I v31;v31=(I)((U)v11+v30);v10=v31;
}

}

}next21:;
I v32;v32=1;I v33;v33=(I)((U)v11+v32);v11=v33;}

I v34;v34=0;I v35;v35=v6==v34;I v36;if(v35){
I v37;v37=1;v36=v37;}else{
I v38;v38=(I)((U)v6+v2);I v39;v39=-323;I v40;v40=v38<v39;v36=v40;}
if(v36){
D v41;v41=0x0.0000000000000p-1022;return v41;
}

I v42;v42=(I)((U)v6+v2);I v43;v43=309;I v44;v44=v42>v43;if(v44){
I v45;v45=8015;I v46;v46=f1(v45,v0);D v47;v47=(D)(v46);return v47;
}

I v48;v48=1100;I v49;v49=v8>v48;if(v49){
I v50;v50=8001;I v51;v51=f1(v50,v0);D v52;v52=(D)(v51);return v52;
}

I v53;I v54;v54=(I)((U)v2+v6);I v55;v55=(I)((U)v54-v8);v53=v55;
I v56;I v57;v57=1;v56=v57;
I v58;v58=0;I v59;v59=0;a40[v58]=v59;
I v60;v60=256;I v61;v61=1;a40[v60]=v61;
I v62;I v63;v62=v3;v63=v10;for(;;){
I v64;v64=v62>=v63;if(v64)break;
{I v65;I v66;v66=indexOf(v62,1048576);I v67;v67=a0[v66];v65=v67;
I v68;v68=f10(v65);if(v68){
I v69;v69=0;I v70;v70=10;I v71;v71=48;I v72;v72=(I)((U)v65-v71);I v73;v73=f24(v69,v56,v70,v72);v56=v73;
}

}next22:;
I v74;v74=1;I v75;v75=(I)((U)v62+v74);v62=v75;}

I v76;v76=0;I v77;v77=0;I v78;v78=high(v77,v53);I v79;v79=f25(v76,v56,v78);v56=v79;
I v80;I v81;v81=256;I v82;v82=1;I v83;v83=0;I v84;v84=(I)(0u-(U)v53);I v85;v85=high(v83,v84);I v86;v86=f25(v81,v82,v85);v80=v86;
I v87;I v88;v88=(I)((U)v56-v80);I v89;v89=20;I v90;v90=(I)((U)v88*v89);I v91;v91=256;I v92;v92=(I)((U)v91+v80);I v93;v93=1;I v94;v94=(I)((U)v92-v93);I v95;v95=indexOf(v94,512);I v96;v96=a40[v95];I v97;v97=top(v96);I v98;v98=(I)((U)v90+v97);I v99;v99=1;I v100;v100=(I)((U)v56-v99);I v101;v101=indexOf(v100,512);I v102;v102=a40[v101];I v103;v103=top(v102);I v104;v104=(I)((U)v98-v103);v87=v104;
I v105;v105=-1022;I v106;v106=high(v87,v105);v87=v106;
I v107;v107=0;I v108;v108=v87>=v107;if(v108){
I v109;v109=256;I v110;v110=f26(v109,v80,v87);v80=v110;
}else{
I v111;v111=0;I v112;v112=(I)(0u-(U)v87);I v113;v113=f26(v111,v56,v112);v56=v113;
}

I v114;v114=f27(v56,v80);I v115;v115=0;I v116;v116=v114<v115;I v117;if(v116){
I v118;v118=-1022;I v119;v119=v87>v118;v117=v119;}else{
I v120;v120=0;v117=v120;}
if(v117){
I v121;v121=0;I v122;v122=2;I v123;v123=0;I v124;v124=f24(v121,v56,v122,v123);v56=v124;
I v125;v125=1;I v126;v126=(I)((U)v87-v125);v87=v126;
}

I v127;v127=1023;I v128;v128=v87>v127;if(v128){
I v129;v129=8015;I v130;v130=f1(v129,v0);D v131;v131=(D)(v130);return v131;
}

D v132;D v133;v133=0x0.0000000000000p-1022;v132=v133;
I v134;I v135;v135=0;v134=v135;
I v136;I v137;I v138;v138=0;v136=v138;I v139;v139=53;v137=v139;for(;;){
I v140;v140=v136>=v137;if(v140)break;
{I v141;v141=f27(v56,v80);I v142;v142=0;I v143;v143=v141>=v142;v134=v143;
D v144;v144=0x1.0000000000000p1;D v145;v145=v132*v144;v132=v145;
if(v134){
I v146;v146=f28(v56,v80);v56=v146;
D v147;v147=0x1.0000000000000p0;D v148;v148=v132+v147;v132=v148;
}

I v149;v149=0;I v150;v150=2;I v151;v151=0;I v152;v152=f24(v149,v56,v150,v151);v56=v152;
}next23:;
I v153;v153=1;I v154;v154=(I)((U)v136+v153);v136=v154;}

I v155;I v156;v156=f27(v56,v80);v155=v156;
I v157;v157=0;I v158;v158=v155>v157;I v159;if(v158){
I v160;v160=1;v159=v160;}else{
I v161;v161=0;I v162;v162=v155==v161;I v163;if(v162){
v163=v134;}else{
I v164;v164=0;v163=v164;}
v159=v163;}
if(v159){
D v165;v165=0x1.0000000000000p0;D v166;v166=v132+v165;v132=v166;
}

I v167;I v168;v168=52;I v169;v169=(I)((U)v87-v168);v167=v169;
I v170;I v171;I v172;v172=0;v170=v172;I v173;v173=iabs(v167);I v174;v174=30;I v175;v175=divide(v173,v174);v171=v175;for(;;){
I v176;v176=v170>=v171;if(v176)break;
{I v177;v177=0;I v178;v178=v167<v177;D v179;if(v178){
D v180;v180=0x1.0000000000000p30;D v181;v181=v132/v180;v179=v181;}else{
D v182;v182=0x1.0000000000000p30;D v183;v183=v132*v182;v179=v183;}
v132=v179;
}next24:;
I v184;v184=1;I v185;v185=(I)((U)v170+v184);v170=v185;}

D v186;I v187;v187=1;I v188;v188=iabs(v167);I v189;v189=30;I v190;v190=remain(v188,v189);I v191;v191=(I)((U)v187<<(v190&31));D v192;v192=(D)(v191);v186=v192;
I v193;v193=0;I v194;v194=v167<v193;D v195;if(v194){
D v196;v196=v132/v186;v195=v196;}else{
D v197;v197=v132*v186;v195=v197;}
return v195;
stop(4);}
static I f30(I v0,I v1,I v2,I v3,I v4,I v5){
I v6;v6=g0;I v7;v7=0;I v8;v8=v6!=v7;if(v8){
I v9;v9=0;return v9;
}

I v10;v10=g19;I v11;v11=1;I v12;v12=(I)((U)v10+v11);I v13;v13=8192;I v14;v14=v12==v13;if(v14){
I v15;v15=8002;I v16;v16=f1(v15,v1);return v16;
}

I v17;v17=g19;I v18;v18=1;I v19;v19=(I)((U)v17+v18);g19=v19;
I v20;v20=g19;I v21;v21=indexOf(v20,8192);a41[v21]=v0;
I v22;v22=g19;I v23;v23=indexOf(v22,8192);a42[v23]=v1;
I v24;v24=g19;I v25;v25=indexOf(v24,8192);a43[v25]=v2;
I v26;v26=g19;I v27;v27=indexOf(v26,8192);a44[v27]=v3;
I v28;v28=g19;I v29;v29=indexOf(v28,8192);a45[v29]=v4;
I v30;v30=g19;I v31;v31=indexOf(v30,8192);a46[v31]=v5;
I v32;v32=g19;I v33;v33=indexOf(v32,8192);I v34;v34=0;a49[v33]=v34;
I v35;v35=g19;I v36;v36=indexOf(v35,8192);I v37;v37=0;a50[v36]=v37;
I v38;v38=g19;I v39;v39=indexOf(v38,8192);I v40;v40=0;a51[v39]=v40;
I v41;v41=g19;I v42;v42=indexOf(v41,8192);I v43;v43=0;a53[v42]=v43;
I v44;v44=g19;return v44;
stop(4);}
static I f31(I v0,I v1,D v2){
I v3;I v4;v4=257;I v5;v5=0;I v6;v6=0;I v7;v7=0;I v8;v8=f30(v4,v0,v5,v6,v7,v1);v3=v8;
I v9;v9=indexOf(v3,8192);a48[v9]=v2;
return v3;
stop(4);}
static I f32(I v0,I v1){
I v2;v2=0;I v3;v3=v0!=v2;I v4;if(v3){
I v5;v5=6;I v6;v6=v0!=v5;v4=v6;}else{
I v7;v7=0;v4=v7;}
if(v4){
return v0;
}

I v8;v8=0;I v9;v9=v1!=v8;I v10;if(v9){
I v11;v11=6;I v12;v12=v1!=v11;v10=v12;}else{
I v13;v13=0;v10=v13;}
if(v10){
return v1;
}

I v14;v14=high(v0,v1);return v14;
stop(4);}
static I f33(I v0,I v1){
I v2;v2=6;I v3;v3=v0==v2;if(v3){
I v4;v4=4;I v5;v5=v1==v4;I v6;if(v5){
I v7;v7=4;v6=v7;}else{
I v8;v8=3;v6=v8;}
return v6;
}

I v9;v9=0;I v10;v10=v0==v9;if(v10){
I v11;v11=4;I v12;v12=v1==v11;I v13;if(v12){
I v14;v14=1;v13=v14;}else{
I v15;v15=3;I v16;v16=v1==v15;v13=v16;}
I v17;if(v13){
v17=v1;}else{
I v18;v18=1;v17=v18;}
return v17;
}

return v0;
stop(4);}
static I f34(I v0){
I v1;I v2;v2=indexOf(v0,196608);I v3;v3=a3[v2];v1=v3;
I v4;I v5;v5=indexOf(v0,196608);I v6;v6=a4[v5];v4=v6;
D v7;D v8;v8=0x0.0000000000000p-1022;v7=v8;
I v9;I v10;v10=1;I v11;v11=(I)((U)v1+v10);I v12;v12=f3(v11);v9=v12;
I v13;v13=indexOf(v1,1048576);I v14;v14=a0[v13];I v15;v15=48;I v16;v16=v14==v15;I v17;if(v16){
I v18;v18=120;I v19;v19=v9==v18;I v20;if(v19){
I v21;v21=1;v20=v21;}else{
I v22;v22=88;I v23;v23=v9==v22;v20=v23;}
I v24;if(v20){
I v25;v25=1;v24=v25;}else{
I v26;v26=98;I v27;v27=v9==v26;v24=v27;}
I v28;if(v24){
I v29;v29=1;v28=v29;}else{
I v30;v30=66;I v31;v31=v9==v30;v28=v31;}
v17=v28;}else{
I v32;v32=0;v17=v32;}
if(v17){
D v33;I v34;v34=120;I v35;v35=v9==v34;I v36;if(v35){
I v37;v37=1;v36=v37;}else{
I v38;v38=88;I v39;v39=v9==v38;v36=v39;}
D v40;if(v36){
D v41;v41=0x1.0000000000000p4;v40=v41;}else{
D v42;v42=0x1.0000000000000p1;v40=v42;}
v33=v40;
I v43;I v44;I v45;v45=2;I v46;v46=(I)((U)v1+v45);v43=v46;v44=v4;for(;;){
I v47;v47=v43>=v44;if(v47)break;
{I v48;v48=indexOf(v43,1048576);I v49;v49=a0[v48];I v50;v50=95;I v51;v51=v49!=v50;if(v51){
D v52;v52=v7*v33;I v53;v53=indexOf(v43,1048576);I v54;v54=a0[v53];I v55;v55=f11(v54);D v56;v56=(D)(v55);D v57;v57=v52+v56;v7=v57;
D v58;v58=0x1.fffffffe00000p31;I v59;v59=v7>v58;if(v59){
I v60;v60=8001;I v61;v61=f1(v60,v0);return v61;
}

}

}next25:;
I v62;v62=1;I v63;v63=(I)((U)v43+v62);v43=v63;}

I v64;I v65;v65=0;I v66;v66=f31(v0,v65,v7);v64=v66;
I v67;v67=indexOf(v64,8192);I v68;v68=1;a43[v67]=v68;
return v64;
}

I v69;I v70;v70=0;v69=v70;
I v71;I v72;v72=0;v71=v72;
I v73;I v74;v74=0;v73=v74;
for(;;){
I v75;v75=v1<v4;I v76;v76=!(v75);if(v76)break;
{I v77;I v78;v78=indexOf(v1,1048576);I v79;v79=a0[v78];v77=v79;
I v80;v80=f10(v77);if(v80){
D v81;v81=0x1.4000000000000p3;D v82;v82=v7*v81;I v83;v83=48;I v84;v84=(I)((U)v77-v83);D v85;v85=(D)(v84);D v86;v86=v82+v85;v7=v86;
if(v69){
I v87;v87=1;I v88;v88=(I)((U)v71-v87);v71=v88;
}

}else{
I v89;v89=46;I v90;v90=v77==v89;if(v90){
I v91;v91=6;v73=v91;
I v92;v92=1;v69=v92;
}else{
I v93;v93=95;I v94;v94=v77!=v93;if(v94){
break;
}
}
}

I v95;v95=1;I v96;v96=(I)((U)v1+v95);v1=v96;
}next26:;
}

I v97;v97=v1;
I v98;v98=v1<v4;I v99;if(v98){
I v100;v100=indexOf(v1,1048576);I v101;v101=a0[v100];I v102;v102=101;I v103;v103=v101==v102;I v104;if(v103){
I v105;v105=1;v104=v105;}else{
I v106;v106=indexOf(v1,1048576);I v107;v107=a0[v106];I v108;v108=69;I v109;v109=v107==v108;v104=v109;}
v99=v104;}else{
I v110;v110=0;v99=v110;}
if(v99){
I v111;v111=6;v73=v111;
I v112;v112=1;I v113;v113=(I)((U)v1+v112);v1=v113;
I v114;I v115;v115=indexOf(v1,1048576);I v116;v116=a0[v115];I v117;v117=45;I v118;v118=v116==v117;I v119;if(v118){
I v120;v120=-1;v119=v120;}else{
I v121;v121=1;v119=v121;}
v114=v119;
I v122;v122=indexOf(v1,1048576);I v123;v123=a0[v122];I v124;v124=43;I v125;v125=v123==v124;I v126;if(v125){
I v127;v127=1;v126=v127;}else{
I v128;v128=indexOf(v1,1048576);I v129;v129=a0[v128];I v130;v130=45;I v131;v131=v129==v130;v126=v131;}
if(v126){
I v132;v132=1;I v133;v133=(I)((U)v1+v132);v1=v133;
}

I v134;I v135;v135=0;v134=v135;
for(;;){
I v136;v136=v1<v4;I v137;if(v136){
I v138;v138=indexOf(v1,1048576);I v139;v139=a0[v138];I v140;v140=f10(v139);I v141;if(v140){
I v142;v142=1;v141=v142;}else{
I v143;v143=indexOf(v1,1048576);I v144;v144=a0[v143];I v145;v145=95;I v146;v146=v144==v145;v141=v146;}
v137=v141;}else{
I v147;v147=0;v137=v147;}
I v148;v148=!(v137);if(v148)break;
{I v149;v149=indexOf(v1,1048576);I v150;v150=a0[v149];I v151;v151=95;I v152;v152=v150!=v151;if(v152){
I v153;v153=10;I v154;v154=(I)((U)v134*v153);I v155;v155=indexOf(v1,1048576);I v156;v156=a0[v155];I v157;v157=48;I v158;v158=(I)((U)v156-v157);I v159;v159=(I)((U)v154+v158);v134=v159;
I v160;v160=1048576;I v161;v161=v134>v160;if(v161){
I v162;v162=8001;I v163;v163=f1(v162,v0);return v163;
}

}

I v164;v164=1;I v165;v165=(I)((U)v1+v164);v1=v165;
}next27:;
}

I v166;v166=(I)((U)v114*v134);I v167;v167=(I)((U)v71+v166);v71=v167;
}

I v168;v168=iabs(v71);I v169;v169=22;I v170;v170=v168>v169;I v171;if(v170){
I v172;v172=1;v171=v172;}else{
D v173;v173=0x1.fffffffffffffp52;I v174;v174=v7>v173;v171=v174;}
if(v171){
D v175;v175=f29(v0,v97,v71);v7=v175;
}else{
D v176;D v177;v177=0x1.0000000000000p0;v176=v177;
I v178;I v179;I v180;v180=0;v178=v180;I v181;v181=iabs(v71);v179=v181;for(;;){
I v182;v182=v178>=v179;if(v182)break;
{D v183;v183=0x1.4000000000000p3;D v184;v184=v176*v183;v176=v184;
}next28:;
I v185;v185=1;I v186;v186=(I)((U)v178+v185);v178=v186;}

I v187;v187=0;I v188;v188=v71<v187;D v189;if(v188){
D v190;v190=v7/v176;v189=v190;}else{
D v191;v191=v7*v176;v189=v191;}
v7=v189;
}

I v192;v192=v1<v4;if(v192){
I v193;v193=6;v73=v193;
I v194;v194=indexOf(v1,1048576);I v195;v195=a0[v194];I v196;v196=102;I v197;v197=v195==v196;if(v197){
I v198;v198=1;I v199;v199=(I)((U)v1+v198);I v200;v200=indexOf(v199,1048576);I v201;v201=a0[v200];I v202;v202=51;I v203;v203=v201==v202;I v204;if(v203){
I v205;v205=3;v204=v205;}else{
I v206;v206=4;v204=v206;}
v73=v204;
}

I v207;v207=indexOf(v1,1048576);I v208;v208=a0[v207];I v209;v209=109;I v210;v210=v208==v209;if(v210){
D v211;v211=0x1.f400000000000p9;D v212;v212=v7/v211;v7=v212;
}

I v213;v213=indexOf(v1,1048576);I v214;v214=a0[v213];I v215;v215=100;I v216;v216=v214==v215;if(v216){
D v217;v217=0x1.921fb54442d18p1;D v218;v218=v7*v217;D v219;v219=0x1.6800000000000p7;D v220;v220=v218/v219;v7=v220;
}

}

I v221;v221=f31(v0,v73,v7);return v221;
stop(4);}
static I f35(I v0){
I v1;v1=271;I v2;v2=v0==v1;if(v2){
I v3;v3=1;return v3;
}

I v4;v4=267;I v5;v5=v0==v4;if(v5){
I v6;v6=2;return v6;
}

I v7;v7=266;I v8;v8=v0==v7;if(v8){
I v9;v9=3;return v9;
}

I v10;v10=124;I v11;v11=v0==v10;if(v11){
I v12;v12=4;return v12;
}

I v13;v13=94;I v14;v14=v0==v13;if(v14){
I v15;v15=5;return v15;
}

I v16;v16=38;I v17;v17=v0==v16;if(v17){
I v18;v18=6;return v18;
}

I v19;v19=259;I v20;v20=v0==v19;I v21;if(v20){
I v22;v22=1;v21=v22;}else{
I v23;v23=260;I v24;v24=v0==v23;v21=v24;}
if(v21){
I v25;v25=7;return v25;
}

I v26;v26=60;I v27;v27=v0==v26;I v28;if(v27){
I v29;v29=1;v28=v29;}else{
I v30;v30=62;I v31;v31=v0==v30;v28=v31;}
I v32;if(v28){
I v33;v33=1;v32=v33;}else{
I v34;v34=261;I v35;v35=v0==v34;v32=v35;}
I v36;if(v32){
I v37;v37=1;v36=v37;}else{
I v38;v38=262;I v39;v39=v0==v38;v36=v39;}
if(v36){
I v40;v40=8;return v40;
}

I v41;v41=263;I v42;v42=v0==v41;I v43;if(v42){
I v44;v44=1;v43=v44;}else{
I v45;v45=264;I v46;v46=v0==v45;v43=v46;}
I v47;if(v43){
I v48;v48=1;v47=v48;}else{
I v49;v49=265;I v50;v50=v0==v49;v47=v50;}
if(v47){
I v51;v51=9;return v51;
}

I v52;v52=43;I v53;v53=v0==v52;I v54;if(v53){
I v55;v55=1;v54=v55;}else{
I v56;v56=45;I v57;v57=v0==v56;v54=v57;}
if(v54){
I v58;v58=10;return v58;
}

I v59;v59=42;I v60;v60=v0==v59;I v61;if(v60){
I v62;v62=1;v61=v62;}else{
I v63;v63=47;I v64;v64=v0==v63;v61=v64;}
I v65;if(v61){
I v66;v66=1;v65=v66;}else{
I v67;v67=37;I v68;v68=v0==v67;v65=v68;}
if(v65){
I v69;v69=11;return v69;
}

I v70;v70=0;return v70;
stop(4);}
static I f36(I v0){
I v1;v1=259;I v2;v2=v0==v1;I v3;if(v2){
I v4;v4=1;v3=v4;}else{
I v5;v5=260;I v6;v6=v0==v5;v3=v6;}
I v7;if(v3){
I v8;v8=1;v7=v8;}else{
I v9;v9=60;I v10;v10=v0==v9;v7=v10;}
I v11;if(v7){
I v12;v12=1;v11=v12;}else{
I v13;v13=62;I v14;v14=v0==v13;v11=v14;}
I v15;if(v11){
I v16;v16=1;v15=v16;}else{
I v17;v17=261;I v18;v18=v0==v17;v15=v18;}
I v19;if(v15){
I v20;v20=1;v19=v20;}else{
I v21;v21=262;I v22;v22=v0==v21;v19=v22;}
return v19;stop(4);}
static I f37(I v0){
I v1;v1=124;I v2;v2=v0==v1;I v3;if(v2){
I v4;v4=1;v3=v4;}else{
I v5;v5=94;I v6;v6=v0==v5;v3=v6;}
I v7;if(v3){
I v8;v8=1;v7=v8;}else{
I v9;v9=38;I v10;v10=v0==v9;v7=v10;}
I v11;if(v7){
I v12;v12=1;v11=v12;}else{
I v13;v13=37;I v14;v14=v0==v13;v11=v14;}
I v15;if(v11){
I v16;v16=1;v15=v16;}else{
I v17;v17=263;I v18;v18=v0==v17;v15=v18;}
I v19;if(v15){
I v20;v20=1;v19=v20;}else{
I v21;v21=264;I v22;v22=v0==v21;v19=v22;}
I v23;if(v19){
I v24;v24=1;v23=v24;}else{
I v25;v25=265;I v26;v26=v0==v25;v23=v26;}
return v23;stop(4);}
static I f38(I v0,I v1){
I v2;I v3;v3=0;v2=v3;
I v4;I v5;v5=0;v4=v5;
I v6;v6=431;I v7;v7=v1==v6;I v8;if(v7){
I v9;v9=1;v8=v9;}else{
I v10;v10=432;I v11;v11=v1==v10;v8=v11;}
if(v8){
I v12;I v13;v13=f7();v12=v13;
I v14;I v15;v15=f18(v12);v14=v15;
I v16;v16=indexOf(v14,32768);I v17;v17=a10[v16];I v18;v18=304;I v19;v19=v17!=v18;I v20;if(v19){
I v21;v21=1;v20=v21;}else{
I v22;v22=indexOf(v14,32768);I v23;v23=a12[v22];I v24;v24=indexOf(v23,8192);I v25;v25=a35[v24];I v26;v26=0;I v27;v27=v25!=v26;v20=v27;}
if(v20){
I v28;v28=8007;I v29;v29=f1(v28,v12);return v29;
}

I v30;v30=indexOf(v14,32768);I v31;v31=a12[v30];v2=v31;
I v32;v32=44;f6(v32);
I v33;v33=0;I v34;v34=f44(v33);v4=v34;
I v35;v35=44;f6(v35);
}

I v36;I v37;v37=0;v36=v37;
for(;;){
I v38;v38=40;I v39;v39=f5(v38);I v40;v40=!(v39);if(v40)break;
{I v41;v41=1;I v42;v42=(I)((U)v36+v41);v36=v42;
I v43;v43=96;I v44;v44=v36>v43;if(v44){
I v45;v45=8002;I v46;v46=f2(v45);return v46;
}

}next29:;
}

I v47;I v48;v48=g7;v47=v48;
I v49;v49=258;I v50;v50=f5(v49);I v51;v51=!(v50);if(v51){
I v52;v52=8004;I v53;v53=f2(v52);return v53;
}

I v54;I v55;v55=indexOf(v47,196608);I v56;v56=a5[v55];v54=v56;
I v57;I v58;I v59;v59=0;v57=v59;v58=v36;for(;;){
I v60;v60=v57>=v58;if(v60)break;
{I v61;v61=41;f6(v61);
}next30:;
I v62;v62=1;I v63;v63=(I)((U)v57+v62);v57=v63;}

I v64;v64=44;I v65;v65=f5(v64);
I v66;v66=41;f6(v66);
I v67;v67=430;I v68;v68=v1==v67;if(v68){
I v69;v69=1;I v70;v70=v54!=v69;if(v70){
I v71;v71=8007;I v72;v72=f1(v71,v47);return v72;
}

I v73;v73=1;I v74;v74=indexOf(v47,196608);I v75;v75=a3[v74];I v76;v76=indexOf(v75,1048576);I v77;v77=a7[v76];D v78;v78=(D)(v77);I v79;v79=f31(v0,v73,v78);return v79;
}

I v80;v80=429;I v81;v81=v1==v80;if(v81){
I v82;v82=1;D v83;v83=(D)(v54);I v84;v84=f31(v0,v82,v83);return v84;
}

I v85;v85=4096;I v86;v86=v54>v85;if(v86){
I v87;v87=8002;I v88;v88=f1(v87,v47);return v88;
}

I v89;v89=431;I v90;v90=v1==v89;I v91;if(v90){
I v92;v92=2;v91=v92;}else{
I v93;v93=1;v91=v93;}
I v94;v94=f30(v1,v0,v4,v2,v47,v91);return v94;
stop(4);}
static I f39(I v0,I v1,I v2){
I v3;v3=!(v2);I v4;v4=!(v3);v2=v4;I v5;I v6;v6=f16(v0);v5=v6;
I v7;v7=456;I v8;v8=v5==v7;if(v8){
I v9;v9=0;I v10;v10=v1!=v9;I v11;if(v10){
I v12;v12=1;v11=v12;}else{
I v13;v13=!(v2);v11=v13;}
if(v11){
I v14;v14=8001;I v15;v15=f1(v14,v0);return v15;
}

I v16;v16=f160(v0);return v16;
}

I v17;v17=438;I v18;v18=v5==v17;if(v18){
I v19;v19=0;I v20;v20=v1!=v19;I v21;if(v20){
v21=v2;}else{
I v22;v22=0;v21=v22;}
if(v21){
I v23;v23=41;f6(v23);
}

I v24;v24=f126(v0,v1);return v24;
}

I v25;v25=433;I v26;v26=v5==v25;if(v26){
I v27;v27=8001;I v28;v28=f1(v27,v0);return v28;
}

I v29;v29=429;I v30;v30=v5>=v29;I v31;if(v30){
I v32;v32=432;I v33;v33=v5<=v32;v31=v33;}else{
I v34;v34=0;v31=v34;}
if(v31){
I v35;v35=!(v2);I v36;if(v35){
I v37;v37=1;v36=v37;}else{
I v38;v38=0;I v39;v39=v1!=v38;v36=v39;}
if(v36){
I v40;v40=8001;I v41;v41=f1(v40,v0);return v41;
}

I v42;v42=f38(v0,v5);return v42;
}

I v43;I v44;v44=0;v43=v44;
I v45;v45=0;I v46;v46=v5==v45;if(v46){
I v47;I v48;v48=f18(v0);v47=v48;
I v49;v49=0;I v50;v50=v47==v49;if(v50){
I v51;v51=8006;I v52;v52=f1(v51,v0);return v52;
}

I v53;v53=indexOf(v47,32768);I v54;v54=a10[v53];I v55;v55=300;I v56;v56=v54!=v55;if(v56){
I v57;v57=8007;I v58;v58=f1(v57,v0);return v58;
}

I v59;v59=indexOf(v47,32768);I v60;v60=a12[v59];v43=v60;
}

I v61;v61=v1;
I v62;v62=v1;
I v63;I v64;v64=0;I v65;v65=v1!=v64;I v66;v66=toInt(v65);v63=v66;
I v67;I v68;v68=0;v67=v68;
I v69;I v70;v70=indexOf(v1,8192);I v71;v71=a46[v70];v69=v71;
if(v2){
for(;;){
I v72;v72=g0;I v73;v73=0;I v74;v74=v72==v73;I v75;if(v74){
I v76;v76=f4();I v77;v77=41;I v78;v78=v76!=v77;v75=v78;}else{
I v79;v79=0;v75=v79;}
I v80;v80=!(v75);if(v80)break;
{I v81;v81=128;I v82;v82=v63==v81;if(v82){
I v83;v83=8002;I v84;v84=f2(v83);return v84;
}

I v85;v85=v63;
I v86;v86=f4();I v87;v87=256;I v88;v88=v86==v87;I v89;if(v88){
I v90;v90=g7;I v91;v91=1;I v92;v92=(I)((U)v90+v91);I v93;v93=indexOf(v92,196608);I v94;v94=a2[v93];I v95;v95=58;I v96;v96=v94==v95;v89=v96;}else{
I v97;v97=0;v89=v97;}
if(v89){
I v98;v98=0;I v99;v99=v5!=v98;if(v99){
I v100;v100=8009;I v101;v101=f2(v100);return v101;
}

I v102;I v103;v103=f7();v102=v103;
I v104;v104=g7;I v105;v105=1;I v106;v106=(I)((U)v104+v105);g7=v106;
I v107;v107=1;v67=v107;
I v108;v108=0;v85=v108;
for(;;){
I v109;v109=indexOf(v43,8192);I v110;v110=a20[v109];I v111;v111=v85<v110;I v112;if(v111){
I v113;v113=indexOf(v43,8192);I v114;v114=a19[v113];I v115;v115=(I)((U)v114+v85);I v116;v116=indexOf(v115,32768);I v117;v117=a28[v116];I v118;v118=f8(v117,v102);I v119;v119=!(v118);v112=v119;}else{
I v120;v120=0;v112=v120;}
I v121;v121=!(v112);if(v121)break;
{I v122;v122=1;I v123;v123=(I)((U)v85+v122);v85=v123;
}next32:;
}

I v124;v124=indexOf(v43,8192);I v125;v125=a20[v124];I v126;v126=v85==v125;if(v126){
I v127;v127=8009;I v128;v128=f1(v127,v102);return v128;
}

}else{
if(v67){
I v129;v129=8009;I v130;v130=f2(v129);return v130;
}
}

I v131;I v132;v132=0;I v133;v133=f44(v132);v131=v133;
I v134;v134=g0;I v135;v135=0;I v136;v136=v134!=v135;if(v136){
I v137;v137=0;return v137;
}

I v138;v138=indexOf(v131,8192);a51[v138]=v85;
I v139;v139=indexOf(v131,8192);I v140;v140=a46[v139];I v141;v141=f32(v69,v140);v69=v141;
I v142;v142=0;I v143;v143=v62!=v142;if(v143){
I v144;v144=indexOf(v62,8192);a50[v144]=v131;
}else{
v61=v131;
}

v62=v131;
I v145;v145=1;I v146;v146=(I)((U)v63+v145);v63=v146;
I v147;v147=44;I v148;v148=f5(v147);I v149;v149=!(v148);if(v149){
break;
}

}next31:;
}

I v150;v150=41;f6(v150);
}

I v151;v151=0;I v152;v152=v5!=v151;if(v152){
I v153;I v154;v154=f105(v5);v153=v154;
I v155;v155=v63!=v153;if(v155){
I v156;v156=8009;I v157;v157=f1(v156,v0);return v157;
}

I v158;v158=413;I v159;v159=v5<=v158;if(v159){
I v160;v160=410;I v161;v161=(I)((U)v5-v160);I v162;v162=1;I v163;v163=(I)((U)v161+v162);v69=v163;
}

I v164;v164=419;I v165;v165=v5>=v164;I v166;if(v165){
I v167;v167=422;I v168;v168=v5<=v167;v166=v168;}else{
I v169;v169=0;v166=v169;}
if(v166){
I v170;v170=1;v69=v170;
}

I v171;v171=423;I v172;v172=v5==v171;if(v172){
I v173;v173=3;v69=v173;
}

I v174;v174=424;I v175;v175=v5>=v174;I v176;if(v175){
I v177;v177=0;I v178;v178=v69==v177;v176=v178;}else{
I v179;v179=0;v176=v179;}
if(v176){
I v180;v180=6;v69=v180;
}

I v181;I v182;v182=indexOf(v61,8192);I v183;v183=a50[v182];v181=v183;
I v184;v184=indexOf(v181,8192);I v185;v185=a50[v184];I v186;v186=f30(v5,v0,v61,v181,v185,v69);return v186;
}

I v187;I v188;v188=indexOf(v43,8192);I v189;v189=a20[v188];v187=v189;
I v190;I v191;I v192;v192=0;v190=v192;v191=v187;for(;;){
I v193;v193=v190>=v191;if(v193)break;
{I v194;v194=indexOf(v190,128);I v195;v195=0;a54[v194]=v195;
}next33:;
I v196;v196=1;I v197;v197=(I)((U)v190+v196);v190=v197;}

I v198;v198=v61;
for(;;){
I v199;v199=0;I v200;v200=v198!=v199;I v201;v201=!(v200);if(v201)break;
{I v202;I v203;v203=indexOf(v198,8192);I v204;v204=a51[v203];v202=v204;
I v205;v205=v202>=v187;I v206;if(v205){
I v207;v207=1;v206=v207;}else{
I v208;v208=indexOf(v202,128);I v209;v209=a54[v208];I v210;v210=0;I v211;v211=v209!=v210;v206=v211;}
if(v206){
I v212;v212=8009;I v213;v213=f1(v212,v0);return v213;
}

I v214;v214=indexOf(v202,128);a54[v214]=v198;
I v215;v215=indexOf(v198,8192);I v216;v216=a50[v215];v198=v216;
}next34:;
}

I v217;I v218;I v219;v219=0;v217=v219;v218=v187;for(;;){
I v220;v220=v217>=v218;if(v220)break;
{I v221;v221=indexOf(v217,128);I v222;v222=a54[v221];I v223;v223=0;I v224;v224=v222==v223;I v225;if(v224){
I v226;v226=indexOf(v43,8192);I v227;v227=a19[v226];I v228;v228=(I)((U)v227+v217);I v229;v229=indexOf(v228,32768);I v230;v230=!!a30[v229];I v231;v231=!(v230);v225=v231;}else{
I v232;v232=0;v225=v232;}
if(v225){
I v233;v233=8009;I v234;v234=f1(v233,v0);return v234;
}

}next35:;
I v235;v235=1;I v236;v236=(I)((U)v217+v235);v217=v236;}

I v237;v237=452;I v238;v238=toInt(v67);I v239;v239=indexOf(v43,8192);I v240;v240=a21[v239];I v241;v241=f30(v237,v0,v61,v43,v238,v240);return v241;
stop(4);}
static I f40(I v0){
I v1;v1=40;I v2;v2=f5(v1);if(v2){
I v3;v3=0;I v4;v4=1;I v5;v5=f39(v0,v3,v4);return v5;
}

I v6;I v7;v7=f18(v0);v6=v7;
I v8;v8=0;I v9;v9=v6==v8;if(v9){
I v10;I v11;v11=indexOf(v0,196608);I v12;v12=a3[v11];v10=v12;
I v13;I v14;v14=indexOf(v0,196608);I v15;v15=a4[v14];I v16;v16=(I)((U)v15-v10);v13=v16;
I v17;v17=2;I v18;v18=v13==v17;I v19;if(v18){
I v20;v20=(U)v10>1048574?0:!memcmp(a0+v10,(const uint8_t[]){112,105,0},2);v19=v20;}else{
I v21;v21=0;v19=v21;}
if(v19){
I v22;v22=3;D v23;v23=0x1.921fb60000000p1;I v24;v24=f31(v0,v22,v23);return v24;
}

I v25;v25=3;I v26;v26=v13==v25;I v27;if(v26){
I v28;v28=(U)v10>1048573?0:!memcmp(a0+v10,(const uint8_t[]){116,97,117,0},3);v27=v28;}else{
I v29;v29=0;v27=v29;}
if(v27){
I v30;v30=3;D v31;v31=0x1.921fb60000000p2;I v32;v32=f31(v0,v30,v31);return v32;
}

I v33;v33=8006;I v34;v34=f1(v33,v0);return v34;
}

I v35;I v36;v36=indexOf(v6,32768);I v37;v37=a10[v36];v35=v37;
I v38;v38=287;I v39;v39=v35==v38;if(v39){
I v40;v40=f255(v0,v6);return v40;
}

I v41;v41=f223(v6);if(v41){
I v42;v42=f233(v0,v6);return v42;
}

I v43;v43=291;I v44;v44=v35==v43;if(v44){
I v45;v45=f218(v0,v6);return v45;
}

I v46;v46=293;I v47;v47=v35==v46;I v48;if(v47){
I v49;v49=1;v48=v49;}else{
I v50;v50=292;I v51;v51=v35==v50;v48=v51;}
if(v48){
I v52;v52=f194(v0,v6);return v52;
}

I v53;v53=295;I v54;v54=v35==v53;if(v54){
I v55;v55=f155(v0,v6);return v55;
}

I v56;v56=296;I v57;v57=v35==v56;I v58;if(v57){
I v59;v59=1;v58=v59;}else{
I v60;v60=294;I v61;v61=v35==v60;v58=v61;}
if(v58){
I v62;v62=f151(v6);return v62;
}

I v63;v63=297;I v64;v64=v35==v63;if(v64){
I v65;v65=f125(v0,v6);return v65;
}

I v66;v66=298;I v67;v67=v35==v66;if(v67){
I v68;v68=f112(v0,v6);return v68;
}

I v69;I v70;v70=indexOf(v6,32768);I v71;v71=a12[v70];v69=v71;
I v72;v72=302;I v73;v73=v35==v72;if(v73){
I v74;v74=indexOf(v6,32768);I v75;v75=a11[v74];I v76;v76=indexOf(v6,32768);D v77;v77=a13[v76];I v78;v78=f31(v0,v75,v77);return v78;
}

I v79;v79=400;I v80;v80=v35==v79;I v81;if(v80){
I v82;v82=1;v81=v82;}else{
I v83;v83=303;I v84;v84=v35==v83;v81=v84;}
if(v81){
I v85;v85=450;I v86;v86=0;I v87;v87=0;I v88;v88=indexOf(v6,32768);I v89;v89=a11[v88];I v90;v90=f30(v85,v0,v6,v86,v87,v89);return v90;
}

I v91;v91=401;I v92;v92=v35==v91;if(v92){
I v93;v93=46;f6(v93);
I v94;I v95;v95=f7();v94=v95;
I v96;I v97;v97=indexOf(v94,196608);I v98;v98=a3[v97];v96=v98;
I v99;I v100;v100=450;I v101;v101=0;I v102;v102=0;I v103;v103=1;I v104;v104=f30(v100,v0,v6,v101,v102,v103);v99=v104;
I v105;v105=indexOf(v94,196608);I v106;v106=a4[v105];I v107;v107=(I)((U)v106-v96);I v108;v108=5;I v109;v109=v107==v108;I v110;if(v109){
I v111;v111=(U)v96>1048571?0:!memcmp(a0+v96,(const uint8_t[]){105,110,100,101,120,0},5);v110=v111;}else{
I v112;v112=0;v110=v112;}
if(v110){
return v99;
}

I v113;I v114;v114=indexOf(v6,32768);I v115;v115=a15[v114];I v116;v116=f22(v115,v94);v113=v116;
I v117;v117=451;I v118;v118=0;I v119;v119=indexOf(v113,8192);I v120;v120=a33[v119];I v121;v121=f30(v117,v0,v99,v113,v118,v120);return v121;
}

I v122;v122=304;I v123;v123=v35!=v122;I v124;if(v123){
I v125;v125=305;I v126;v126=v35!=v125;v124=v126;}else{
I v127;v127=0;v124=v127;}
if(v124){
I v128;v128=8007;I v129;v129=f1(v128,v0);return v129;
}

I v130;v130=46;I v131;v131=f5(v130);if(v131){
I v132;I v133;v133=f7();v132=v133;
I v134;I v135;v135=indexOf(v132,196608);I v136;v136=a3[v135];v134=v136;
I v137;v137=indexOf(v132,196608);I v138;v138=a4[v137];I v139;v139=(I)((U)v138-v134);I v140;v140=3;I v141;v141=v139!=v140;I v142;if(v141){
I v143;v143=1;v142=v143;}else{
I v144;v144=(U)v134>1048573?0:!memcmp(a0+v134,(const uint8_t[]){108,101,110,0},3);I v145;v145=!(v144);v142=v145;}
if(v142){
I v146;v146=8001;I v147;v147=f1(v146,v132);return v147;
}

I v148;v148=1;I v149;v149=indexOf(v69,8192);I v150;v150=a34[v149];D v151;v151=(D)(v150);I v152;v152=f31(v0,v148,v151);return v152;
}

I v153;v153=91;f6(v153);
I v154;I v155;v155=0;I v156;v156=f44(v155);v154=v156;
I v157;v157=f4();I v158;v158=44;I v159;v159=v157==v158;if(v159){
I v160;v160=8001;I v161;v161=f2(v160);return v161;
}

I v162;v162=93;f6(v162);
I v163;v163=v69;
I v164;v164=305;I v165;v165=v35==v164;if(v165){
I v166;v166=46;f6(v166);
I v167;v167=f7();I v168;v168=f22(v6,v167);v163=v168;
}

I v169;v169=451;I v170;v170=0;I v171;v171=indexOf(v163,8192);I v172;v172=a33[v171];I v173;v173=f30(v169,v0,v154,v163,v170,v172);return v173;
stop(4);}
static I f41(I v0,I v1,I v2,I v3){
I v4;v4=453;I v5;v5=indexOf(v2,8192);I v6;v6=a46[v5];I v7;v7=indexOf(v3,8192);I v8;v8=a46[v7];I v9;v9=f32(v6,v8);I v10;v10=f30(v4,v0,v1,v2,v3,v9);return v10;stop(4);}
static I f42(I v0){
I v1;I v2;v2=0;I v3;v3=f44(v2);v1=v3;
I v4;v4=123;f6(v4);
I v5;I v6;v6=0;v5=v6;
I v7;I v8;v8=0;v7=v8;
I v9;I v10;v10=0;v9=v10;
I v11;I v12;v12=0;v11=v12;
I v13;I v14;v14=0;v13=v14;
for(;;){
I v15;v15=g0;I v16;v16=0;I v17;v17=v15==v16;I v18;if(v17){
I v19;v19=f4();I v20;v20=125;I v21;v21=v19!=v20;v18=v21;}else{
I v22;v22=0;v18=v22;}
I v23;v23=!(v18);if(v23)break;
{I v24;v24=96;I v25;v25=v11==v24;if(v25){
I v26;v26=8002;I v27;v27=f2(v26);return v27;
}

if(v13){
I v28;v28=8004;I v29;v29=f2(v28);return v29;
}

I v30;I v31;v31=g7;v30=v31;
I v32;I v33;v33=indexOf(v30,196608);I v34;v34=a3[v33];v32=v34;
I v35;v35=f4();I v36;v36=256;I v37;v37=v35==v36;I v38;if(v37){
I v39;v39=indexOf(v30,196608);I v40;v40=a4[v39];I v41;v41=(I)((U)v40-v32);I v42;v42=1;I v43;v43=v41==v42;v38=v43;}else{
I v44;v44=0;v38=v44;}
I v45;if(v38){
I v46;v46=indexOf(v32,1048576);I v47;v47=a0[v46];I v48;v48=95;I v49;v49=v47==v48;v45=v49;}else{
I v50;v50=0;v45=v50;}
v13=v45;
I v51;I v52;v52=0;v51=v52;
if(v13){
I v53;v53=g7;I v54;v54=1;I v55;v55=(I)((U)v53+v54);g7=v55;
}else{
I v56;v56=0;I v57;v57=f44(v56);v51=v57;
}

I v58;v58=272;f6(v58);
I v59;I v60;v60=0;I v61;v61=f44(v60);v59=v61;
I v62;I v63;v63=272;I v64;v64=0;I v65;v65=0;I v66;v66=f30(v63,v30,v51,v59,v64,v65);v62=v66;
I v67;v67=indexOf(v59,8192);I v68;v68=a46[v67];I v69;v69=f32(v9,v68);v9=v69;
I v70;v70=0;I v71;v71=v7!=v70;if(v71){
I v72;v72=indexOf(v7,8192);a50[v72]=v62;
}else{
v5=v62;
}

v7=v62;
I v73;v73=1;I v74;v74=(I)((U)v11+v73);v11=v74;
I v75;v75=44;I v76;v76=f5(v75);I v77;v77=!(v76);if(v77){
break;
}

}next36:;
}

I v78;v78=125;f6(v78);
I v79;v79=2;I v80;v80=v11<v79;I v81;if(v80){
I v82;v82=1;v81=v82;}else{
I v83;v83=!(v13);v81=v83;}
if(v81){
I v84;v84=8004;I v85;v85=f1(v84,v0);return v85;
}

I v86;v86=325;I v87;v87=f30(v86,v0,v1,v5,v11,v9);return v87;
stop(4);}
static I f43(void){
I v0;I v1;v1=g7;v0=v1;
I v2;I v3;v3=f4();v2=v3;
I v4;v4=g46;I v5;v5=0;I v6;v6=v4!=v5;I v7;if(v6){
I v8;v8=274;I v9;v9=f5(v8);I v10;if(v9){
I v11;v11=1;v10=v11;}else{
I v12;v12=258;I v13;v13=f5(v12);v10=v13;}
v7=v10;}else{
I v14;v14=0;v7=v14;}
if(v7){
I v15;v15=502;I v16;v16=0;I v17;v17=0;I v18;v18=0;I v19;v19=1;I v20;v20=f30(v15,v0,v16,v17,v18,v19);return v20;
}

I v21;v21=257;I v22;v22=f5(v21);if(v22){
I v23;v23=f34(v0);return v23;
}

I v24;v24=275;I v25;v25=f5(v24);if(v25){
I v26;I v27;v27=indexOf(v0,196608);I v28;v28=a5[v27];v26=v28;
I v29;v29=1;I v30;v30=(I)((U)v0+v29);I v31;v31=indexOf(v30,196608);I v32;v32=a5[v31];g7=v32;
I v33;v33=452;I v34;v34=0;I v35;v35=0;I v36;v36=indexOf(v26,8192);I v37;v37=a21[v36];I v38;v38=f30(v33,v0,v34,v26,v35,v37);return v38;
}

I v39;v39=273;I v40;v40=f5(v39);if(v40){
I v41;I v42;v42=indexOf(v0,196608);I v43;v43=a5[v42];I v44;v44=indexOf(v43,8192);I v45;v45=a65[v44];v41=v45;
I v46;v46=1;I v47;v47=(I)((U)v0+v46);I v48;v48=indexOf(v47,196608);I v49;v49=a5[v48];g7=v49;
I v50;v50=452;I v51;v51=0;I v52;v52=0;I v53;v53=indexOf(v41,8192);I v54;v54=a21[v53];I v55;v55=f30(v50,v0,v51,v41,v52,v54);return v55;
}

I v56;v56=256;I v57;v57=f5(v56);if(v57){
I v58;I v59;v59=indexOf(v0,196608);I v60;v60=a3[v59];v58=v60;
I v61;v61=g30;I v62;v62=v58<v61;I v63;if(v62){
I v64;v64=indexOf(v0,196608);I v65;v65=a4[v64];I v66;v66=(I)((U)v65-v58);I v67;v67=3;I v68;v68=v66>=v67;I v69;if(v68){
I v70;v70=(U)v58>1048573?0:!memcmp(a0+v58,(const uint8_t[]){95,95,118,0},3);v69=v70;}else{
I v71;v71=0;v69=v71;}
I v72;if(v69){
I v73;v73=1;v72=v73;}else{
I v74;v74=indexOf(v0,196608);I v75;v75=a4[v74];I v76;v76=(I)((U)v75-v58);I v77;v77=6;I v78;v78=v76>=v77;I v79;if(v78){
I v80;v80=(U)v58>1048570?0:!memcmp(a0+v58,(const uint8_t[]){95,119,105,100,101,95,0},6);v79=v80;}else{
I v81;v81=0;v79=v81;}
v72=v79;}
I v82;if(v72){
I v83;v83=1;v82=v83;}else{
I v84;v84=indexOf(v0,196608);I v85;v85=a4[v84];I v86;v86=(I)((U)v85-v58);I v87;v87=5;I v88;v88=v86>=v87;I v89;if(v88){
I v90;v90=(U)v58>1048571?0:!memcmp(a0+v58,(const uint8_t[]){95,115,101,113,95,0},5);v89=v90;}else{
I v91;v91=0;v89=v91;}
v82=v89;}
v63=v82;}else{
I v92;v92=0;v63=v92;}
if(v63){
I v93;v93=8001;I v94;v94=f1(v93,v0);return v94;
}

I v95;v95=f40(v0);return v95;
}

I v96;v96=322;I v97;v97=f5(v96);I v98;if(v97){
I v99;v99=1;v98=v99;}else{
I v100;v100=323;I v101;v101=f5(v100);v98=v101;}
if(v98){
I v102;v102=2;I v103;v103=322;I v104;v104=v2==v103;D v105;v105=(D)(v104);I v106;v106=f31(v0,v102,v105);return v106;
}

I v107;v107=40;I v108;v108=f5(v107);if(v108){
I v109;I v110;v110=0;I v111;v111=f44(v110);v109=v111;
I v112;v112=41;f6(v112);
return v109;
}

I v113;v113=45;I v114;v114=f5(v113);I v115;if(v114){
I v116;v116=1;v115=v116;}else{
I v117;v117=43;I v118;v118=f5(v117);v115=v118;}
I v119;if(v115){
I v120;v120=1;v119=v120;}else{
I v121;v121=33;I v122;v122=f5(v121);v119=v122;}
I v123;if(v119){
I v124;v124=1;v123=v124;}else{
I v125;v125=126;I v126;v126=f5(v125);v123=v126;}
if(v123){
I v127;I v128;v128=12;I v129;v129=f44(v128);v127=v129;
I v130;I v131;v131=45;I v132;v132=v2==v131;I v133;if(v132){
I v134;v134=454;v133=v134;}else{
I v135;v135=43;I v136;v136=v2==v135;I v137;if(v136){
I v138;v138=455;v137=v138;}else{
v137=v2;}
v133=v137;}
v130=v133;
I v139;I v140;v140=33;I v141;v141=v2==v140;I v142;if(v141){
I v143;v143=2;v142=v143;}else{
I v144;v144=126;I v145;v145=v2==v144;I v146;if(v145){
I v147;v147=1;v146=v147;}else{
I v148;v148=indexOf(v127,8192);I v149;v149=a46[v148];v146=v149;}
v142=v146;}
v139=v142;
I v150;v150=0;I v151;v151=0;I v152;v152=f30(v130,v0,v127,v150,v151,v139);return v152;
}

I v153;v153=310;I v154;v154=f5(v153);if(v154){
I v155;I v156;v156=0;I v157;v157=f44(v156);v155=v157;
I v158;v158=123;f6(v158);
I v159;I v160;v160=0;I v161;v161=f44(v160);v159=v161;
I v162;v162=125;f6(v162);
I v163;v163=312;f6(v163);
I v164;v164=123;f6(v164);
I v165;I v166;v166=0;I v167;v167=f44(v166);v165=v167;
I v168;v168=125;f6(v168);
I v169;v169=f41(v0,v155,v159,v165);return v169;
}

I v170;v170=325;I v171;v171=f5(v170);if(v171){
I v172;v172=f42(v0);return v172;
}

I v173;v173=258;I v174;v174=v2==v173;I v175;if(v174){
I v176;v176=1;v175=v176;}else{
I v177;v177=307;I v178;v178=v2==v177;v175=v178;}
if(v175){
I v179;v179=8001;I v180;v180=f2(v179);return v180;
}

I v181;v181=8004;I v182;v182=f2(v181);return v182;
stop(4);}
static I f44(I v0){
I v1;v1=g0;I v2;v2=0;I v3;v3=v1!=v2;if(v3){
I v4;v4=0;return v4;
}

I v5;v5=g20;I v6;v6=96;I v7;v7=v5>=v6;if(v7){
I v8;v8=8002;I v9;v9=f2(v8);return v9;
}

I v10;v10=g20;I v11;v11=1;I v12;v12=(I)((U)v10+v11);g20=v12;
I v13;I v14;v14=f43();v13=v14;
for(;;){
I v15;v15=g0;I v16;v16=0;I v17;v17=v15==v16;I v18;v18=!(v17);if(v18)break;
{I v19;I v20;v20=g7;v19=v20;
I v21;I v22;v22=f4();v21=v22;
I v23;I v24;v24=f35(v21);v23=v24;
I v25;v25=0;I v26;v26=v23==v25;I v27;if(v26){
I v28;v28=1;v27=v28;}else{
I v29;v29=v23<v0;v27=v29;}
if(v27){
break;
}

I v30;v30=g7;I v31;v31=1;I v32;v32=(I)((U)v30+v31);g7=v32;
I v33;v33=271;I v34;v34=v21==v33;if(v34){
I v35;I v36;v36=f7();v35=v36;
I v37;v37=40;I v38;v38=f5(v37);I v39;v39=f39(v35,v13,v38);v13=v39;
I v40;v40=f4();I v41;v41=f35(v40);I v42;v42=1;I v43;v43=v41>v42;if(v43){
I v44;v44=8004;I v45;v45=f2(v44);
}

}else{
I v46;I v47;v47=1;I v48;v48=(I)((U)v23+v47);I v49;v49=f44(v48);v46=v49;
I v50;I v51;v51=indexOf(v13,8192);I v52;v52=a46[v51];I v53;v53=indexOf(v46,8192);I v54;v54=a46[v53];I v55;v55=f32(v52,v54);v50=v55;
I v56;v56=f36(v21);I v57;if(v56){
I v58;v58=1;v57=v58;}else{
I v59;v59=266;I v60;v60=v21==v59;v57=v60;}
I v61;if(v57){
I v62;v62=1;v61=v62;}else{
I v63;v63=267;I v64;v64=v21==v63;v61=v64;}
if(v61){
I v65;v65=2;v50=v65;
}

I v66;v66=f37(v21);if(v66){
I v67;v67=1;v50=v67;
}

I v68;v68=g46;I v69;v69=0;I v70;v70=v68!=v69;I v71;if(v70){
I v72;v72=f36(v21);v71=v72;}else{
I v73;v73=0;v71=v73;}
I v74;if(v71){
I v75;v75=f211(v13);I v76;if(v75){
I v77;v77=1;v76=v77;}else{
I v78;v78=f211(v46);v76=v78;}
v74=v76;}else{
I v79;v79=0;v74=v79;}
if(v74){
I v80;v80=f213(v19,v21,v13,v46);v13=v80;
}else{
I v81;v81=0;I v82;v82=f30(v21,v19,v13,v46,v81,v50);v13=v82;
}

}

}next37:;
}

I v83;v83=0;I v84;v84=v0==v83;I v85;if(v84){
I v86;v86=g0;I v87;v87=0;I v88;v88=v86==v87;v85=v88;}else{
I v89;v89=0;v85=v89;}
I v90;if(v85){
I v91;v91=63;I v92;v92=f5(v91);v90=v92;}else{
I v93;v93=0;v90=v93;}
if(v90){
I v94;I v95;v95=0;I v96;v96=f44(v95);v94=v96;
I v97;v97=58;f6(v97);
I v98;I v99;v99=0;I v100;v100=f44(v99);v98=v100;
I v101;v101=indexOf(v13,8192);I v102;v102=a42[v101];I v103;v103=f41(v102,v13,v94,v98);v13=v103;
}

I v104;v104=g20;I v105;v105=1;I v106;v106=(I)((U)v104-v105);g20=v106;
return v13;
stop(4);}
static D f45(I v0,D v1){
I v2;v2=2;I v3;v3=v0==v2;if(v3){
D v4;v4=0x0.0000000000000p-1022;I v5;v5=v1!=v4;D v6;v6=(D)(v5);return v6;
}

I v7;v7=1;I v8;v8=v0==v7;if(v8){
I v9;v9=toInt(v1);D v10;v10=(D)(v9);return v10;
}

I v11;v11=3;I v12;v12=v0==v11;if(v12){
F v13;v13=(F)(v1);D v14;v14=(D)(v13);return v14;
}

return v1;
stop(4);}
static void f46(I v0,D v1){
I v2;v2=indexOf(v0,8192);I v3;v3=1;a49[v2]=v3;
I v4;v4=indexOf(v0,8192);a48[v4]=v1;
}
static I f47(I v0,I v1,I v2){
I v3;v3=43;I v4;v4=v0==v3;if(v4){
I v5;v5=(I)((U)v1+v2);return v5;
}

I v6;v6=45;I v7;v7=v0==v6;if(v7){
I v8;v8=(I)((U)v1-v2);return v8;
}

I v9;v9=42;I v10;v10=v0==v9;if(v10){
I v11;v11=(I)((U)v1*v2);return v11;
}

I v12;v12=47;I v13;v13=v0==v12;if(v13){
I v14;v14=divide(v1,v2);return v14;
}

I v15;v15=37;I v16;v16=v0==v15;if(v16){
I v17;v17=remain(v1,v2);return v17;
}

I v18;v18=38;I v19;v19=v0==v18;I v20;if(v19){
I v21;v21=1;v20=v21;}else{
I v22;v22=266;I v23;v23=v0==v22;v20=v23;}
if(v20){
I v24;v24=v1&v2;return v24;
}

I v25;v25=124;I v26;v26=v0==v25;I v27;if(v26){
I v28;v28=1;v27=v28;}else{
I v29;v29=267;I v30;v30=v0==v29;v27=v30;}
if(v27){
I v31;v31=v1|v2;return v31;
}

I v32;v32=94;I v33;v33=v0==v32;if(v33){
I v34;v34=v1^v2;return v34;
}

I v35;v35=263;I v36;v36=v0==v35;if(v36){
I v37;v37=(I)((U)v1<<(v2&31));return v37;
}

I v38;v38=264;I v39;v39=v0==v38;if(v39){
I v40;v40=v1>>(v2&31);return v40;
}

I v41;v41=(I)((U)v1>>(v2&31));return v41;
stop(4);}
static void f48(I v0,I v1){
I v2;I v3;v3=indexOf(v0,8192);I v4;v4=a43[v3];v2=v4;
I v5;I v6;v6=indexOf(v0,8192);I v7;v7=a44[v6];v5=v7;
I v8;v8=indexOf(v2,8192);I v9;v9=!!a49[v8];I v10;v10=!(v9);I v11;if(v10){
I v12;v12=1;v11=v12;}else{
I v13;v13=indexOf(v5,8192);I v14;v14=!!a49[v13];I v15;v15=!(v14);v11=v15;}
if(v11){
return;
}

D v16;I v17;v17=indexOf(v2,8192);D v18;v18=a48[v17];v16=v18;
D v19;I v20;v20=indexOf(v5,8192);D v21;v21=a48[v20];v19=v21;
I v22;I v23;v23=indexOf(v0,8192);I v24;v24=a41[v23];v22=v24;
I v25;v25=259;I v26;v26=v22==v25;if(v26){
I v27;v27=v16==v19;D v28;v28=(D)(v27);f46(v0,v28);
}else{
I v29;v29=260;I v30;v30=v22==v29;if(v30){
I v31;v31=v16!=v19;D v32;v32=(D)(v31);f46(v0,v32);
}else{
I v33;v33=60;I v34;v34=v22==v33;if(v34){
I v35;v35=v16<v19;D v36;v36=(D)(v35);f46(v0,v36);
}else{
I v37;v37=62;I v38;v38=v22==v37;if(v38){
I v39;v39=v16>v19;D v40;v40=(D)(v39);f46(v0,v40);
}else{
I v41;v41=261;I v42;v42=v22==v41;if(v42){
I v43;v43=v16<=v19;D v44;v44=(D)(v43);f46(v0,v44);
}else{
I v45;v45=262;I v46;v46=v22==v45;if(v46){
I v47;v47=v16>=v19;D v48;v48=(D)(v47);f46(v0,v48);
}else{
I v49;v49=1;I v50;v50=v1==v49;I v51;if(v50){
I v52;v52=1;v51=v52;}else{
I v53;v53=2;I v54;v54=v1==v53;v51=v54;}
if(v51){
I v55;v55=47;I v56;v56=v22==v55;I v57;if(v56){
I v58;v58=1;v57=v58;}else{
I v59;v59=37;I v60;v60=v22==v59;v57=v60;}
I v61;if(v57){
D v62;v62=0x0.0000000000000p-1022;I v63;v63=v19==v62;v61=v63;}else{
I v64;v64=0;v61=v64;}
if(v61){
return;
}

I v65;v65=47;I v66;v66=v22==v65;I v67;if(v66){
D v68;v68=-0x1.0000000000000p31;I v69;v69=v16==v68;v67=v69;}else{
I v70;v70=0;v67=v70;}
I v71;if(v67){
D v72;v72=-0x1.0000000000000p0;I v73;v73=v19==v72;v71=v73;}else{
I v74;v74=0;v71=v74;}
if(v71){
return;
}

I v75;v75=toInt(v16);I v76;v76=toInt(v19);I v77;v77=f47(v22,v75,v76);D v78;v78=(D)(v77);f46(v0,v78);
}else{
D v79;D v80;v80=0x0.0000000000000p-1022;v79=v80;
I v81;v81=43;I v82;v82=v22==v81;if(v82){
D v83;v83=v16+v19;v79=v83;
}else{
I v84;v84=45;I v85;v85=v22==v84;if(v85){
D v86;v86=v16-v19;v79=v86;
}else{
I v87;v87=42;I v88;v88=v22==v87;if(v88){
D v89;v89=v16*v19;v79=v89;
}else{
D v90;v90=v16/v19;v79=v90;
}
}
}

D v91;v91=f45(v1,v79);f46(v0,v91);
}
}
}
}
}
}
}

}
static I f49(I v0,I v1,I v2){
I v3;v3=266;I v4;v4=v0==v3;I v5;if(v4){
I v6;v6=1;v5=v6;}else{
I v7;v7=267;I v8;v8=v0==v7;v5=v8;}
if(v5){
I v9;v9=2;I v10;v10=v1!=v9;if(v10){
I v11;v11=8007;I v12;v12=f1(v11,v2);return v12;
}

}else{
I v13;v13=f37(v0);if(v13){
I v14;v14=1;I v15;v15=v1!=v14;if(v15){
I v16;v16=8007;I v17;v17=f1(v16,v2);return v17;
}

}else{
I v18;v18=2;I v19;v19=v1==v18;I v20;if(v19){
I v21;v21=259;I v22;v22=v0!=v21;v20=v22;}else{
I v23;v23=0;v20=v23;}
I v24;if(v20){
I v25;v25=260;I v26;v26=v0!=v25;v24=v26;}else{
I v27;v27=0;v24=v27;}
if(v24){
I v28;v28=8007;I v29;v29=f1(v28,v2);return v29;
}
}
}

I v30;v30=f36(v0);I v31;if(v30){
I v32;v32=2;v31=v32;}else{
v31=v1;}
return v31;
stop(4);}
static I f50(I v0,I v1){
I v2;I v3;v3=indexOf(v0,8192);I v4;v4=a41[v3];v2=v4;
I v5;I v6;v6=indexOf(v0,8192);I v7;v7=a42[v6];v5=v7;
I v8;I v9;v9=indexOf(v0,8192);I v10;v10=a43[v9];v8=v10;
I v11;I v12;v12=indexOf(v0,8192);I v13;v13=a44[v12];v11=v13;
I v14;I v15;v15=indexOf(v0,8192);I v16;v16=a45[v15];v14=v16;
I v17;I v18;v18=indexOf(v0,8192);I v19;v19=a46[v18];I v20;v20=f33(v19,v1);v17=v20;
I v21;v21=503;I v22;v22=v2==v21;if(v22){
return v17;
}

I v23;v23=501;I v24;v24=v2==v23;I v25;if(v24){
I v26;v26=1;v25=v26;}else{
I v27;v27=502;I v28;v28=v2==v27;v25=v28;}
if(v25){
I v29;v29=8007;I v30;v30=f1(v29,v5);return v30;
}

I v31;v31=257;I v32;v32=v2==v31;if(v32){
D v33;I v34;v34=indexOf(v0,8192);D v35;v35=a48[v34];v33=v35;
I v36;v36=1;I v37;v37=v17==v36;I v38;if(v37){
D v39;v39=0x1.fffffffc00000p30;I v40;v40=v33>v39;v38=v40;}else{
I v41;v41=0;v38=v41;}
if(v38){
I v42;v42=1;I v43;v43=v8!=v42;if(v43){
I v44;v44=8015;I v45;v45=f1(v44,v5);return v45;
}

D v46;v46=0x1.0000000000000p32;D v47;v47=v33-v46;v33=v47;
}

D v48;v48=f45(v17,v33);v33=v48;
D v49;v49=v33-v33;D v50;v50=0x0.0000000000000p-1022;I v51;v51=v49!=v50;if(v51){
I v52;v52=8015;I v53;v53=f1(v52,v5);return v53;
}

f46(v0,v33);
return v17;
}

I v54;v54=450;I v55;v55=v2==v54;if(v55){
return v17;
}

I v56;v56=439;I v57;v57=v2==v56;if(v57){
I v58;v58=8007;I v59;v59=f1(v58,v5);return v59;
}

I v60;v60=438;I v61;v61=v2==v60;if(v61){
I v62;v62=1;return v62;
}

I v63;v63=440;I v64;v64=v2==v63;if(v64){
I v65;v65=1;I v66;v66=f52(v8,v65);
I v67;v67=indexOf(v8,8192);I v68;v68=!!a49[v67];I v69;if(v68){
I v70;v70=indexOf(v8,8192);D v71;v71=a48[v70];D v72;v72=0x0.0000000000000p-1022;I v73;v73=v71<v72;I v74;if(v73){
I v75;v75=1;v74=v75;}else{
I v76;v76=indexOf(v8,8192);D v77;v77=a48[v76];I v78;v78=f127(v11);D v79;v79=(D)(v78);I v80;v80=v77>=v79;v74=v80;}
v69=v74;}else{
I v81;v81=0;v69=v81;}
if(v69){
I v82;v82=8012;I v83;v83=indexOf(v8,8192);I v84;v84=a42[v83];I v85;v85=f1(v82,v84);return v85;
}

I v86;v86=2;return v86;
}

I v87;v87=456;I v88;v88=v2==v87;if(v88){
I v89;v89=f161(v0);return v89;
}

I v90;v90=451;I v91;v91=v2==v90;if(v91){
I v92;v92=0;I v93;v93=v14!=v92;if(v93){
I v94;I v95;v95=indexOf(v11,8192);I v96;v96=a37[v95];v94=v96;
I v97;v97=indexOf(v11,8192);I v98;v98=a34[v97];I v99;v99=divide(v98,v94);f156(v8,v99);
f156(v14,v94);
return v17;
}

I v100;v100=1;I v101;v101=f52(v8,v100);
I v102;v102=indexOf(v8,8192);I v103;v103=!!a49[v102];I v104;if(v103){
I v105;v105=indexOf(v8,8192);D v106;v106=a48[v105];D v107;v107=0x0.0000000000000p-1022;I v108;v108=v106<v107;I v109;if(v108){
I v110;v110=1;v109=v110;}else{
I v111;v111=indexOf(v8,8192);D v112;v112=a48[v111];I v113;v113=indexOf(v11,8192);I v114;v114=a34[v113];D v115;v115=(D)(v114);I v116;v116=v112>=v115;v109=v116;}
v104=v109;}else{
I v117;v117=0;v104=v117;}
if(v104){
I v118;v118=8012;I v119;v119=indexOf(v8,8192);I v120;v120=a42[v119];I v121;v121=f1(v118,v120);return v121;
}

return v17;
}

I v122;v122=452;I v123;v123=v2==v122;if(v123){
I v124;v124=v8;
for(;;){
I v125;v125=0;I v126;v126=v124!=v125;I v127;if(v126){
I v128;v128=g0;I v129;v129=0;I v130;v130=v128==v129;v127=v130;}else{
I v131;v131=0;v127=v131;}
I v132;v132=!(v127);if(v132)break;
{I v133;I v134;v134=indexOf(v11,8192);I v135;v135=a19[v134];I v136;v136=indexOf(v124,8192);I v137;v137=a51[v136];I v138;v138=(I)((U)v135+v137);v133=v138;
I v139;v139=indexOf(v133,32768);I v140;v140=a29[v139];I v141;v141=f52(v124,v140);
I v142;v142=indexOf(v124,8192);I v143;v143=a50[v142];v124=v143;
}next38:;
}

return v17;
}

I v144;v144=490;I v145;v145=v2>=v144;I v146;if(v145){
I v147;v147=498;I v148;v148=v2<=v147;v146=v148;}else{
I v149;v149=0;v146=v149;}
if(v146){
I v150;v150=497;I v151;v151=v2==v150;I v152;if(v151){
I v153;v153=1;v152=v153;}else{
I v154;v154=498;I v155;v155=v2==v154;v152=v155;}
if(v152){
return v17;
}

I v156;v156=0;I v157;v157=v8!=v156;if(v157){
I v158;v158=494;I v159;v159=v2==v158;I v160;if(v159){
I v161;v161=3;v160=v161;}else{
I v162;v162=1;v160=v162;}
I v163;v163=f52(v8,v160);
}

I v164;v164=0;I v165;v165=v11!=v164;if(v165){
I v166;v166=1;I v167;v167=f52(v11,v166);
}

return v17;
}

I v168;v168=431;I v169;v169=v2==v168;I v170;if(v169){
I v171;v171=1;v170=v171;}else{
I v172;v172=432;I v173;v173=v2==v172;v170=v173;}
if(v170){
I v174;v174=1;I v175;v175=f52(v8,v174);
return v17;
}

I v176;v176=410;I v177;v177=v2>=v176;I v178;if(v177){
I v179;v179=413;I v180;v180=v2<=v179;v178=v180;}else{
I v181;v181=0;v178=v181;}
if(v178){
I v182;v182=0;I v183;v183=f52(v8,v182);
I v184;v184=indexOf(v8,8192);I v185;v185=!!a49[v184];if(v185){
I v186;v186=indexOf(v8,8192);D v187;v187=a48[v186];D v188;v188=f45(v17,v187);f46(v0,v188);
}

return v17;
}

I v189;v189=422;I v190;v190=v2==v189;I v191;if(v190){
I v192;v192=1;v191=v192;}else{
I v193;v193=423;I v194;v194=v2==v193;v191=v194;}
if(v191){
I v195;v195=422;I v196;v196=v2==v195;I v197;if(v196){
I v198;v198=3;v197=v198;}else{
I v199;v199=1;v197=v199;}
I v200;v200=f52(v8,v197);
return v17;
}

I v201;v201=414;I v202;v202=v2>=v201;I v203;if(v202){
I v204;v204=428;I v205;v205=v2<=v204;v203=v205;}else{
I v206;v206=0;v203=v206;}
I v207;if(v203){
I v208;v208=1;v207=v208;}else{
I v209;v209=434;I v210;v210=v2>=v209;I v211;if(v210){
I v212;v212=437;I v213;v213=v2<=v212;v211=v213;}else{
I v214;v214=0;v211=v214;}
v207=v211;}
I v215;if(v207){
I v216;v216=1;v215=v216;}else{
I v217;v217=470;I v218;v218=v2>=v217;I v219;if(v218){
I v220;v220=482;I v221;v221=v2<=v220;v219=v221;}else{
I v222;v222=0;v219=v222;}
v215=v219;}
if(v215){
I v223;v223=2;I v224;v224=v17==v223;I v225;if(v224){
I v226;v226=1;v225=v226;}else{
I v227;v227=424;I v228;v228=v2>=v227;I v229;if(v228){
I v230;v230=1;I v231;v231=v17==v230;v229=v231;}else{
I v232;v232=0;v229=v232;}
v225=v229;}
if(v225){
I v233;v233=8007;I v234;v234=f1(v233,v5);return v234;
}

I v235;v235=f52(v8,v17);
I v236;v236=0;I v237;v237=v11!=v236;if(v237){
I v238;v238=f52(v11,v17);
}

I v239;v239=0;I v240;v240=v14!=v239;if(v240){
I v241;v241=f52(v14,v17);
}

return v17;
}

I v242;v242=325;I v243;v243=v2==v242;if(v243){
I v244;I v245;v245=0;I v246;v246=f52(v8,v245);v244=v246;
I v247;v247=v11;
for(;;){
I v248;v248=0;I v249;v249=v247!=v248;I v250;if(v249){
I v251;v251=g0;I v252;v252=0;I v253;v253=v251==v252;v250=v253;}else{
I v254;v254=0;v250=v254;}
I v255;v255=!(v250);if(v255)break;
{I v256;I v257;v257=indexOf(v247,8192);I v258;v258=a43[v257];v256=v258;
I v259;v259=0;I v260;v260=v256!=v259;if(v260){
I v261;v261=f52(v256,v244);
I v262;v262=indexOf(v256,8192);I v263;v263=!!a49[v262];I v264;v264=!(v263);if(v264){
I v265;v265=8011;I v266;v266=indexOf(v247,8192);I v267;v267=a42[v266];I v268;v268=f1(v265,v267);return v268;
}

D v269;I v270;v270=indexOf(v256,8192);D v271;v271=a48[v270];v269=v271;
I v272;v272=v11;
for(;;){
I v273;v273=v272!=v247;I v274;v274=!(v273);if(v274)break;
{D v275;I v276;v276=indexOf(v272,8192);I v277;v277=a43[v276];I v278;v278=indexOf(v277,8192);D v279;v279=a48[v278];v275=v279;
I v280;v280=v275==v269;I v281;if(v280){
I v282;v282=1;v281=v282;}else{
I v283;v283=v275!=v275;I v284;if(v283){
I v285;v285=v269!=v269;v284=v285;}else{
I v286;v286=0;v284=v286;}
v281=v284;}
if(v281){
I v287;v287=8005;I v288;v288=indexOf(v247,8192);I v289;v289=a42[v288];I v290;v290=f1(v287,v289);return v290;
}

I v291;v291=indexOf(v272,8192);I v292;v292=a50[v291];v272=v292;
}next40:;
}

}

I v293;v293=indexOf(v247,8192);I v294;v294=a44[v293];I v295;v295=f52(v294,v17);
I v296;v296=indexOf(v247,8192);I v297;v297=a50[v296];v247=v297;
}next39:;
}

return v17;
}

I v298;v298=453;I v299;v299=v2==v298;if(v299){
I v300;v300=2;I v301;v301=f52(v8,v300);
I v302;v302=f52(v11,v17);
I v303;v303=f52(v14,v17);
I v304;v304=indexOf(v8,8192);I v305;v305=!!a49[v304];if(v305){
I v306;I v307;v307=indexOf(v8,8192);D v308;v308=a48[v307];D v309;v309=0x0.0000000000000p-1022;I v310;v310=v308!=v309;I v311;if(v310){
v311=v11;}else{
v311=v14;}
v306=v311;
I v312;v312=indexOf(v306,8192);I v313;v313=!!a49[v312];if(v313){
I v314;v314=indexOf(v306,8192);D v315;v315=a48[v314];f46(v0,v315);
}

}

return v17;
}

I v316;v316=454;I v317;v317=v2==v316;I v318;if(v317){
I v319;v319=1;v318=v319;}else{
I v320;v320=455;I v321;v321=v2==v320;v318=v321;}
I v322;if(v318){
I v323;v323=1;v322=v323;}else{
I v324;v324=33;I v325;v325=v2==v324;v322=v325;}
I v326;if(v322){
I v327;v327=1;v326=v327;}else{
I v328;v328=126;I v329;v329=v2==v328;v326=v329;}
if(v326){
I v330;v330=454;I v331;v331=v2==v330;I v332;if(v331){
I v333;v333=indexOf(v8,8192);I v334;v334=a41[v333];I v335;v335=257;I v336;v336=v334==v335;v332=v336;}else{
I v337;v337=0;v332=v337;}
I v338;if(v332){
I v339;v339=indexOf(v8,8192);I v340;v340=a46[v339];I v341;v341=0;I v342;v342=v340==v341;v338=v342;}else{
I v343;v343=0;v338=v343;}
I v344;if(v338){
I v345;v345=indexOf(v8,8192);D v346;v346=a48[v345];D v347;v347=0x1.0000000000000p31;I v348;v348=v346==v347;v344=v348;}else{
I v349;v349=0;v344=v349;}
I v350;if(v344){
I v351;v351=1;I v352;v352=v17==v351;v350=v352;}else{
I v353;v353=0;v350=v353;}
if(v350){
D v354;v354=-0x1.0000000000000p31;f46(v0,v354);
I v355;v355=1;return v355;
}

I v356;v356=f52(v8,v17);
I v357;v357=2;I v358;v358=v17==v357;I v359;if(v358){
I v360;v360=33;I v361;v361=v2!=v360;v359=v361;}else{
I v362;v362=0;v359=v362;}
if(v359){
I v363;v363=8007;I v364;v364=f1(v363,v5);return v364;
}

I v365;v365=indexOf(v8,8192);I v366;v366=!!a49[v365];if(v366){
D v367;I v368;v368=indexOf(v8,8192);D v369;v369=a48[v368];v367=v369;
I v370;v370=455;I v371;v371=v2==v370;if(v371){
f46(v0,v367);
}

I v372;v372=454;I v373;v373=v2==v372;if(v373){
I v374;v374=1;I v375;v375=v17==v374;D v376;if(v375){
I v377;v377=toInt(v367);I v378;v378=(I)(0u-(U)v377);D v379;v379=(D)(v378);v376=v379;}else{
D v380;v380=-(v367);v376=v380;}
f46(v0,v376);
}

I v381;v381=33;I v382;v382=v2==v381;if(v382){
D v383;v383=0x0.0000000000000p-1022;I v384;v384=v367==v383;D v385;v385=(D)(v384);f46(v0,v385);
}

I v386;v386=126;I v387;v387=v2==v386;if(v387){
I v388;v388=toInt(v367);I v389;v389=~(v388);D v390;v390=(D)(v389);f46(v0,v390);
}

}

return v17;
}

I v391;I v392;v392=indexOf(v8,8192);I v393;v393=a46[v392];I v394;v394=indexOf(v11,8192);I v395;v395=a46[v394];I v396;v396=f32(v393,v395);v391=v396;
I v397;I v398;v398=f36(v2);I v399;if(v398){
I v400;v400=0;v399=v400;}else{
v399=v1;}
I v401;v401=f33(v391,v399);v397=v401;
I v402;v402=266;I v403;v403=v2==v402;I v404;if(v403){
I v405;v405=1;v404=v405;}else{
I v406;v406=267;I v407;v407=v2==v406;v404=v407;}
if(v404){
I v408;v408=2;v397=v408;
}

I v409;v409=f37(v2);if(v409){
I v410;v410=1;v397=v410;
}

I v411;v411=f52(v8,v397);
I v412;v412=f52(v11,v397);
I v413;I v414;v414=f49(v2,v397,v5);v413=v414;
I v415;v415=g0;I v416;v416=0;I v417;v417=v415==v416;if(v417){
f48(v0,v397);
}

return v413;
stop(4);}
static I f51(I v0,I v1,I v2){
I v3;v3=!(v2);I v4;v4=!(v3);v2=v4;I v5;v5=g0;I v6;v6=0;I v7;v7=v5!=v6;if(v7){
I v8;v8=0;return v8;
}

I v9;v9=g21;I v10;v10=96;I v11;v11=v9>=v10;if(v11){
I v12;v12=8002;I v13;v13=indexOf(v0,8192);I v14;v14=a42[v13];I v15;v15=f1(v12,v14);return v15;
}

I v16;v16=g21;I v17;v17=1;I v18;v18=(I)((U)v16+v17);g21=v18;
I v19;I v20;v20=f50(v0,v1);v19=v20;
I v21;v21=g21;I v22;v22=1;I v23;v23=(I)((U)v21-v22);g21=v23;
I v24;v24=5;I v25;v25=v19==v24;I v26;if(v25){
I v27;v27=!(v2);v26=v27;}else{
I v28;v28=0;v26=v28;}
I v29;if(v26){
I v30;v30=1;v29=v30;}else{
I v31;v31=0;I v32;v32=v1!=v31;I v33;if(v32){
I v34;v34=v1!=v19;v33=v34;}else{
I v35;v35=0;v33=v35;}
v29=v33;}
if(v29){
I v36;v36=8007;I v37;v37=indexOf(v0,8192);I v38;v38=a42[v37];I v39;v39=f1(v36,v38);return v39;
}

I v40;v40=indexOf(v0,8192);a47[v40]=v19;
return v19;
stop(4);}
static I f52(I v0,I v1){
I v2;v2=0;I v3;v3=f51(v0,v1,v2);return v3;stop(4);}
static I f53(I v0){
I v1;v1=0;g19=v1;
I v2;I v3;v3=0;I v4;v4=f44(v3);v2=v4;
I v5;v5=f52(v2,v0);
I v6;v6=indexOf(v2,8192);I v7;v7=!!a49[v6];I v8;v8=!(v7);if(v8){
I v9;v9=8011;I v10;v10=indexOf(v2,8192);I v11;v11=a42[v10];I v12;v12=f1(v9,v11);return v12;
}

return v2;
stop(4);}
static void f54(I v0){
I v1;v1=indexOf(v0,8192);I v2;v2=g7;a22[v1]=v2;
I v3;v3=indexOf(v0,8192);I v4;v4=!!a25[v3];if(v4){
for(;;){
I v5;v5=f4();I v6;v6=0;I v7;v7=v5!=v6;I v8;if(v7){
I v9;v9=f4();I v10;v10=59;I v11;v11=v9!=v10;v8=v11;}else{
I v12;v12=0;v8=v12;}
I v13;if(v8){
I v14;v14=g7;I v15;v15=f222(v14);I v16;v16=0;I v17;v17=v15==v16;v13=v17;}else{
I v18;v18=0;v13=v18;}
I v19;if(v13){
I v20;v20=g7;I v21;v21=f266(v20);I v22;v22=!(v21);v19=v22;}else{
I v23;v23=0;v19=v23;}
I v24;if(v19){
I v25;v25=g7;I v26;v26=f249(v25);I v27;v27=!(v26);v24=v27;}else{
I v28;v28=0;v24=v28;}
I v29;if(v24){
I v30;v30=f4();I v31;v31=280;I v32;v32=v30<v31;I v33;if(v32){
I v34;v34=1;v33=v34;}else{
I v35;v35=f4();I v36;v36=307;I v37;v37=v35>v36;v33=v37;}
I v38;if(v33){
I v39;v39=1;v38=v39;}else{
I v40;v40=g7;I v41;v41=1;I v42;v42=(I)((U)v40-v41);I v43;v43=indexOf(v42,196608);I v44;v44=a2[v43];I v45;v45=46;I v46;v46=v44==v45;v38=v46;}
v29=v38;}else{
I v47;v47=0;v29=v47;}
I v48;v48=!(v29);if(v48)break;
{I v49;v49=g7;I v50;v50=1;I v51;v51=(I)((U)v49+v50);g7=v51;
}next41:;
}

}else{
I v52;v52=123;f6(v52);
I v53;I v54;v54=1;v53=v54;
for(;;){
I v55;v55=g0;I v56;v56=0;I v57;v57=v55==v56;I v58;if(v57){
I v59;v59=0;I v60;v60=v53!=v59;v58=v60;}else{
I v61;v61=0;v58=v61;}
I v62;v62=!(v58);if(v62)break;
{I v63;I v64;v64=f4();v63=v64;
I v65;v65=0;I v66;v66=v63==v65;if(v66){
I v67;v67=8004;I v68;v68=f2(v67);
return;
}

I v69;v69=123;I v70;v70=v63==v69;if(v70){
I v71;v71=1;I v72;v72=(I)((U)v53+v71);v53=v72;
}

I v73;v73=125;I v74;v74=v63==v73;if(v74){
I v75;v75=1;I v76;v76=(I)((U)v53-v75);v53=v76;
}

I v77;v77=g7;I v78;v78=1;I v79;v79=(I)((U)v77+v78);g7=v79;
}next42:;
}

}

I v80;v80=indexOf(v0,8192);I v81;v81=g7;a23[v80]=v81;
}
static void f55(I v0){
I v1;v1=!(v0);I v2;v2=!(v1);v0=v2;I v3;I v4;v4=g11;v3=v4;
I v5;v5=g22;I v6;v6=(I)((U)v3+v5);I v7;v7=8192;I v8;v8=v6==v7;if(v8){
I v9;v9=8002;I v10;v10=f2(v9);
return;
}

I v11;I v12;v12=f7();v11=v12;
I v13;I v14;v14=g12;v13=v14;
I v15;v15=40;f6(v15);
I v16;I v17;v17=0;v16=v17;
for(;;){
I v18;v18=f4();I v19;v19=41;I v20;v20=v18!=v19;I v21;if(v20){
I v22;v22=g0;I v23;v23=0;I v24;v24=v22==v23;v21=v24;}else{
I v25;v25=0;v21=v25;}
I v26;v26=!(v21);if(v26)break;
{I v27;v27=g12;I v28;v28=32768;I v29;v29=v27==v28;I v30;if(v29){
I v31;v31=1;v30=v31;}else{
I v32;v32=g12;I v33;v33=(I)((U)v32-v13);I v34;v34=128;I v35;v35=v33==v34;v30=v35;}
if(v30){
I v36;v36=8002;I v37;v37=f2(v36);
return;
}

I v38;I v39;v39=f7();v38=v39;
I v40;v40=58;f6(v40);
I v41;I v42;v42=0;I v43;v43=f17(v42);v41=v43;
I v44;v44=g12;I v45;v45=indexOf(v44,32768);a28[v45]=v38;
I v46;v46=g12;I v47;v47=indexOf(v46,32768);a29[v47]=v41;
I v48;v48=g12;I v49;v49=indexOf(v48,32768);I v50;v50=61;I v51;v51=f5(v50);a30[v49]=v51;
I v52;v52=g12;I v53;v53=indexOf(v52,32768);I v54;v54=!!a30[v53];if(v54){
I v55;v55=1;v16=v55;
I v56;I v57;v57=f53(v41);v56=v57;
I v58;v58=g12;I v59;v59=indexOf(v58,32768);I v60;v60=indexOf(v56,8192);D v61;v61=a48[v60];a31[v59]=v61;
}else{
if(v16){
I v62;v62=8009;I v63;v63=f1(v62,v38);
return;
}
}

I v64;v64=g12;I v65;v65=1;I v66;v66=(I)((U)v64+v65);g12=v66;
I v67;v67=44;I v68;v68=f5(v67);I v69;v69=!(v68);if(v69){
break;
}

}next43:;
}

I v70;v70=41;f6(v70);
I v71;I v72;v72=268;I v73;v73=f5(v72);I v74;if(v73){
I v75;v75=1;I v76;v76=f17(v75);v74=v76;}else{
I v77;v77=5;v74=v77;}
v71=v74;
I v78;v78=300;I v79;v79=0;I v80;v80=f19(v11,v78,v71,v3,v79);
I v81;v81=indexOf(v3,8192);a18[v81]=v11;
I v82;v82=indexOf(v3,8192);I v83;v83=0;a26[v82]=v83;
I v84;v84=indexOf(v3,8192);I v85;v85=0;a27[v84]=v85;
I v86;v86=indexOf(v3,8192);a19[v86]=v13;
I v87;v87=indexOf(v3,8192);I v88;v88=g12;I v89;v89=(I)((U)v88-v13);a20[v87]=v89;
I v90;v90=indexOf(v3,8192);a24[v90]=v0;
I v91;v91=indexOf(v3,8192);a21[v91]=v71;
I v92;v92=indexOf(v3,8192);I v93;v93=61;I v94;v94=f5(v93);a25[v92]=v94;
if(v0){
I v95;v95=g15;I v96;v96=1;I v97;v97=(I)((U)v95+v96);g15=v97;
I v98;I v99;v99=indexOf(v11,196608);I v100;v100=a3[v99];v98=v100;
I v101;v101=indexOf(v11,196608);I v102;v102=a4[v101];I v103;v103=(I)((U)v102-v98);I v104;v104=4;I v105;v105=v103==v104;I v106;if(v105){
I v107;v107=(U)v98>1048572?0:!memcmp(a0+v98,(const uint8_t[]){109,97,105,110,0},4);v106=v107;}else{
I v108;v108=0;v106=v108;}
if(v106){
g16=v3;
}

}

I v109;v109=g11;I v110;v110=1;I v111;v111=(I)((U)v109+v110);g11=v111;
f54(v3);
}
static void f56(I v0){
I v1;I v2;v2=f7();v1=v2;
I v3;I v4;v4=1;v3=v4;
I v5;I v6;v6=0;v5=v6;
I v7;v7=304;I v8;v8=v0==v7;if(v8){
I v9;v9=58;f6(v9);
I v10;I v11;v11=g7;I v12;v12=indexOf(v11,196608);I v13;v13=a3[v12];v10=v13;
I v14;v14=g7;I v15;v15=indexOf(v14,196608);I v16;v16=a4[v15];I v17;v17=(I)((U)v16-v10);I v18;v18=4;I v19;v19=v17==v18;I v20;if(v19){
I v21;v21=(U)v10>1048572?0:!memcmp(a0+v10,(const uint8_t[]){98,121,116,101,0},4);v20=v21;}else{
I v22;v22=0;v20=v22;}
v5=v20;
if(v5){
I v23;v23=g7;I v24;v24=1;I v25;v25=(I)((U)v23+v24);g7=v25;
}else{
I v26;v26=0;I v27;v27=f17(v26);v3=v27;
}

}

I v28;v28=91;f6(v28);
I v29;I v30;v30=1;I v31;v31=f53(v30);v29=v31;
I v32;I v33;v33=indexOf(v29,8192);D v34;v34=a48[v33];I v35;v35=toInt(v34);v32=v35;
I v36;v36=93;f6(v36);
I v37;v37=0;I v38;v38=v32<=v37;if(v38){
I v39;v39=8012;I v40;v40=f1(v39,v1);
return;
}

I v41;I v42;v42=g13;v41=v42;
I v43;I v44;v44=0;I v45;v45=f19(v1,v0,v3,v41,v44);v43=v45;
I v46;v46=304;I v47;v47=v0==v46;if(v47){
f23(v1,v3,v32,v5);
}else{
I v48;v48=123;f6(v48);
for(;;){
I v49;v49=g0;I v50;v50=0;I v51;v51=v49==v50;I v52;if(v51){
I v53;v53=f4();I v54;v54=125;I v55;v55=v53!=v54;v52=v55;}else{
I v56;v56=0;v52=v56;}
I v57;v57=!(v52);if(v57)break;
{I v58;I v59;v59=f7();v58=v59;
I v60;I v61;v61=indexOf(v58,196608);I v62;v62=a3[v61];v60=v62;
I v63;v63=indexOf(v58,196608);I v64;v64=a4[v63];I v65;v65=(I)((U)v64-v60);I v66;v66=5;I v67;v67=v65==v66;I v68;if(v67){
I v69;v69=(U)v60>1048571?0:!memcmp(a0+v60,(const uint8_t[]){105,110,100,101,120,0},5);v68=v69;}else{
I v70;v70=0;v68=v70;}
if(v68){
I v71;v71=8005;I v72;v72=f1(v71,v58);
return;
}

I v73;I v74;v73=v41;I v75;v75=g13;v74=v75;for(;;){
I v76;v76=v73>=v74;if(v76)break;
{I v77;v77=indexOf(v73,8192);I v78;v78=a32[v77];I v79;v79=f8(v58,v78);if(v79){
I v80;v80=8005;I v81;v81=f1(v80,v58);
return;
}

}next45:;
I v82;v82=1;I v83;v83=(I)((U)v73+v82);v73=v83;}

I v84;v84=58;f6(v84);
I v85;v85=0;I v86;v86=f17(v85);I v87;v87=0;f23(v58,v86,v32,v87);
I v88;v88=44;I v89;v89=f5(v88);I v90;v90=!(v89);if(v90){
break;
}

}next44:;
}

I v91;v91=g13;I v92;v92=v41==v91;if(v92){
I v93;v93=8004;I v94;v94=f1(v93,v1);
}

I v95;v95=125;f6(v95);
}

I v96;v96=indexOf(v43,32768);I v97;v97=g13;I v98;v98=(I)((U)v97-v41);a15[v96]=v98;
}
static void f57(I v0){
I v1;I v2;v2=f7();v1=v2;
I v3;I v4;v4=58;I v5;v5=f5(v4);I v6;if(v5){
I v7;v7=0;I v8;v8=f17(v7);v6=v8;}else{
I v9;v9=0;v6=v9;}
v3=v6;
I v10;v10=61;f6(v10);
I v11;I v12;v12=f53(v3);v11=v12;
I v13;I v14;v14=indexOf(v11,8192);I v15;v15=a47[v14];I v16;v16=g14;I v17;v17=303;I v18;v18=v0==v17;I v19;v19=f19(v1,v0,v15,v16,v18);v13=v19;
I v20;v20=indexOf(v13,32768);I v21;v21=indexOf(v11,8192);D v22;v22=a48[v21];a13[v20]=v22;
I v23;v23=303;I v24;v24=v0==v23;I v25;if(v24){
I v26;v26=g0;I v27;v27=0;I v28;v28=v26==v27;v25=v28;}else{
I v29;v29=0;v25=v29;}
if(v25){
I v30;v30=g14;I v31;v31=indexOf(v30,32768);a17[v31]=v13;
I v32;v32=g14;I v33;v33=1;I v34;v34=(I)((U)v32+v33);g14=v34;
}

}
static void f58(I v0,I v1){
I v2;I v3;v3=g7;v2=v3;
I v4;v4=257;I v5;v5=f5(v4);I v6;v6=!(v5);if(v6){
I v7;v7=8004;I v8;v8=f2(v7);
return;
}

I v9;v9=0;g19=v9;
I v10;I v11;v11=f34(v2);v10=v11;
I v12;v12=indexOf(v10,8192);I v13;v13=a46[v12];I v14;v14=0;I v15;v15=v13!=v14;I v16;if(v15){
I v17;v17=1;v16=v17;}else{
I v18;v18=indexOf(v10,8192);D v19;v19=a48[v18];D v20;v20=(D)(v0);I v21;v21=v19<v20;v16=v21;}
I v22;if(v16){
I v23;v23=1;v22=v23;}else{
I v24;v24=indexOf(v10,8192);D v25;v25=a48[v24];D v26;v26=(D)(v1);I v27;v27=v25>v26;v22=v27;}
if(v22){
I v28;v28=8015;I v29;v29=f1(v28,v2);
}

}
static void f59(void){
I v0;v0=g11;I v1;v1=g22;I v2;v2=(I)((U)v0+v1);I v3;v3=8192;I v4;v4=v2==v3;if(v4){
I v5;v5=8002;I v6;v6=f2(v5);
return;
}

I v7;v7=g22;I v8;v8=1;I v9;v9=(I)((U)v7+v8);g22=v9;
I v10;I v11;v11=8192;I v12;v12=g22;I v13;v13=(I)((U)v11-v12);v10=v13;
I v14;I v15;v15=g7;v14=v15;
I v16;v16=258;f6(v16);
I v17;I v18;v18=g12;v17=v18;
I v19;v19=316;I v20;v20=f5(v19);if(v20){
for(;;){
I v21;v21=g0;I v22;v22=0;I v23;v23=v21==v22;I v24;v24=!(v23);if(v24)break;
{I v25;v25=g12;I v26;v26=32768;I v27;v27=v25==v26;I v28;if(v27){
I v29;v29=1;v28=v29;}else{
I v30;v30=g12;I v31;v31=(I)((U)v30-v17);I v32;v32=16;I v33;v33=v31==v32;v28=v33;}
if(v28){
I v34;v34=8002;I v35;v35=f2(v34);
return;
}

I v36;v36=g12;I v37;v37=indexOf(v36,32768);I v38;v38=f7();a28[v37]=v38;
I v39;v39=g12;I v40;v40=indexOf(v39,32768);I v41;v41=1;a29[v40]=v41;
I v42;v42=g12;I v43;v43=indexOf(v42,32768);I v44;v44=0;a30[v43]=v44;
I v45;v45=g12;I v46;v46=1;I v47;v47=(I)((U)v45+v46);g12=v47;
I v48;v48=44;I v49;v49=f5(v48);I v50;v50=!(v49);if(v50){
break;
}

}next46:;
}

I v51;v51=317;f6(v51);
I v52;I v53;v53=f7();v52=v53;
I v54;I v55;v55=indexOf(v52,196608);I v56;v56=a3[v55];v54=v56;
I v57;v57=indexOf(v52,196608);I v58;v58=a4[v57];I v59;v59=(I)((U)v58-v54);I v60;v60=7;I v61;v61=v59!=v60;I v62;if(v61){
I v63;v63=1;v62=v63;}else{
I v64;v64=(U)v54>1048569?0:!memcmp(a0+v54,(const uint8_t[]){115,97,109,112,108,101,115,0},7);I v65;v65=!(v64);v62=v65;}
if(v62){
I v66;v66=8004;I v67;v67=f1(v66,v52);
return;
}

I v68;v68=40;f6(v68);
I v69;v69=1;I v70;v70=65536;f58(v69,v70);
I v71;v71=44;I v72;v72=f5(v71);if(v72){
I v73;I v74;v74=f7();v73=v74;
I v75;I v76;v76=indexOf(v73,196608);I v77;v77=a3[v76];v75=v77;
I v78;v78=indexOf(v73,196608);I v79;v79=a4[v78];I v80;v80=(I)((U)v79-v75);I v81;v81=4;I v82;v82=v80!=v81;I v83;if(v82){
I v84;v84=1;v83=v84;}else{
I v85;v85=(U)v75>1048572?0:!memcmp(a0+v75,(const uint8_t[]){115,101,101,100,0},4);I v86;v86=!(v85);v83=v86;}
if(v83){
I v87;v87=8004;I v88;v88=f1(v87,v73);
return;
}

I v89;v89=58;f6(v89);
I v90;v90=0;I v91;v91=2147483647;f58(v90,v91);
}

I v92;v92=41;f6(v92);
}

I v93;v93=indexOf(v10,8192);a18[v93]=v14;
I v94;v94=indexOf(v10,8192);I v95;v95=0;a26[v94]=v95;
I v96;v96=indexOf(v10,8192);I v97;v97=0;a27[v96]=v97;
I v98;v98=indexOf(v10,8192);a19[v98]=v17;
I v99;v99=indexOf(v10,8192);I v100;v100=g12;I v101;v101=(I)((U)v100-v17);a20[v99]=v101;
I v102;v102=indexOf(v10,8192);I v103;v103=0;a24[v102]=v103;
I v104;v104=indexOf(v10,8192);I v105;v105=5;a21[v104]=v105;
I v106;v106=indexOf(v10,8192);I v107;v107=0;a25[v106]=v107;
f54(v10);
}
static void f60(void){
I v0;v0=1;g23=v0;
I v1;I v2;I v3;v3=1;v1=v3;I v4;v4=g22;v2=v4;for(;;){
I v5;v5=v1>v2;if(v5)break;
{I v6;v6=8192;I v7;v7=(I)((U)v6-v1);f325(v7);
I v8;v8=g0;I v9;v9=0;I v10;v10=v8!=v9;if(v10){
break;
}

I v11;v11=0;g3=v11;
I v12;v12=0;g65=v12;
}next47:;
I v13;v13=v1==v2;if(v13)break;
I v14;v14=1;I v15;v15=(I)((U)v1+v14);v1=v15;}

I v16;v16=0;g23=v16;
}
static void f61(void){
for(;;){
I v0;v0=g0;I v1;v1=0;I v2;v2=v0==v1;I v3;if(v2){
I v4;v4=f4();I v5;v5=0;I v6;v6=v4!=v5;v3=v6;}else{
I v7;v7=0;v3=v7;}
I v8;v8=!(v3);if(v8)break;
{I v9;v9=59;I v10;v10=f5(v9);if(v10){
goto next48;
}

I v11;I v12;v12=g9;I v13;v13=1;I v14;v14=(I)((U)v12+v13);v11=v14;
I v15;I v16;v16=301;I v17;v17=f5(v16);v15=v17;
I v18;I v19;v19=306;I v20;v20=f5(v19);v18=v20;
I v21;I v22;v22=f4();v21=v22;
I v23;v23=300;I v24;v24=f5(v23);if(v24){
I v25;if(v15){
I v26;v26=1;v25=v26;}else{
v25=v18;}
f55(v25);
}else{
I v27;if(v15){
I v28;v28=1;v27=v28;}else{
v27=v18;}
if(v27){
I v29;v29=8004;I v30;v30=f2(v29);
}else{
I v31;v31=g7;I v32;v32=f265(v31);if(v32){
f273();
}else{
I v33;v33=g7;I v34;v34=f249(v33);if(v34){
f253();
}else{
I v35;v35=g7;I v36;v36=f222(v35);I v37;v37=0;I v38;v38=v36!=v37;if(v38){
I v39;v39=g7;I v40;v40=f222(v39);f229(v40);
}else{
I v41;v41=291;I v42;v42=f5(v41);if(v42){
f204();
}else{
I v43;v43=293;I v44;v44=f5(v43);I v45;if(v44){
I v46;v46=1;v45=v46;}else{
I v47;v47=292;I v48;v48=f5(v47);v45=v48;}
if(v45){
f193(v21);
}else{
I v49;v49=294;I v50;v50=f5(v49);if(v50){
f188();
}else{
I v51;v51=295;I v52;v52=f5(v51);if(v52){
f153();
}else{
I v53;v53=296;I v54;v54=f5(v53);if(v54){
f288();
}else{
I v55;v55=297;I v56;v56=f5(v55);if(v56){
f124();
}else{
I v57;v57=298;I v58;v58=f5(v57);if(v58){
f111();
}else{
I v59;v59=299;I v60;v60=f5(v59);if(v60){
f59();
}else{
I v61;v61=302;I v62;v62=f5(v61);I v63;if(v62){
I v64;v64=1;v63=v64;}else{
I v65;v65=303;I v66;v66=f5(v65);v63=v66;}
if(v63){
f57(v21);
}else{
I v67;v67=304;I v68;v68=f5(v67);I v69;if(v68){
I v70;v70=1;v69=v70;}else{
I v71;v71=305;I v72;v72=f5(v71);v69=v72;}
if(v69){
f56(v21);
}else{
I v73;v73=256;I v74;v74=v21==v73;I v75;if(v74){
I v76;v76=1;v75=v76;}else{
I v77;v77=307;I v78;v78=v21==v77;v75=v78;}
if(v75){
I v79;v79=8001;I v80;v80=f2(v79);
}else{
I v81;v81=8004;I v82;v82=f2(v81);
}
}
}
}
}
}
}
}
}
}
}
}
}
}
}
}

I v83;v83=!!g62;I v84;if(v83){
I v85;v85=!!g31;I v86;v86=!(v85);v84=v86;}else{
I v87;v87=0;v84=v87;}
I v88;if(v84){
I v89;v89=g0;I v90;v90=0;I v91;v91=v89==v90;v88=v91;}else{
I v92;v92=0;v88=v92;}
I v93;if(v88){
I v94;v94=g9;I v95;v95=v11<=v94;v93=v95;}else{
I v96;v96=0;v93=v96;}
if(v93){
I v97;v97=g7;f278(v11,v97);
}

}next48:;
}

}
static void f62(I v0){
I v1;v1=g3;I v2;v2=8388608;I v3;v3=v1>=v2;if(v3){
I v4;v4=8002;I v5;v5=f2(v4);
return;
}

I v6;v6=g3;I v7;v7=indexOf(v6,8388608);a1[v7]=v0;
I v8;v8=g3;I v9;v9=1;I v10;v10=(I)((U)v8+v9);g3=v10;
}
static void f63(I v0){
I v1;v1=v0;
for(;;){
I v2;v2=-128;I v3;v3=v1&v2;I v4;v4=0;I v5;v5=v3!=v4;I v6;v6=!(v5);if(v6)break;
{I v7;v7=127;I v8;v8=v1&v7;I v9;v9=128;I v10;v10=v8|v9;f62(v10);
I v11;v11=7;I v12;v12=(I)((U)v1>>(v11&31));v1=v12;
}next49:;
}

f62(v1);
}
static void f64(I v0){
I v1;v1=v0;
for(;;){
I v2;v2=-64;I v3;v3=v1<v2;I v4;if(v3){
I v5;v5=1;v4=v5;}else{
I v6;v6=63;I v7;v7=v1>v6;v4=v7;}
I v8;v8=!(v4);if(v8)break;
{I v9;v9=127;I v10;v10=v1&v9;I v11;v11=128;I v12;v12=v10|v11;f62(v12);
I v13;v13=7;I v14;v14=v1>>(v13&31);v1=v14;
}next50:;
}

I v15;v15=127;I v16;v16=v1&v15;f62(v16);
}
static void f65(I v0){
f62(v0);
I v1;v1=8;I v2;v2=(I)((U)v0>>(v1&31));f62(v2);
I v3;v3=16;I v4;v4=(I)((U)v0>>(v3&31));f62(v4);
I v5;v5=24;I v6;v6=(I)((U)v0>>(v5&31));f62(v6);
}
static I f66(void){
I v0;v0=g3;I v1;v1=8388604;I v2;v2=v0>v1;if(v2){
I v3;v3=8002;I v4;v4=f2(v3);return v4;
}

I v5;v5=g3;I v6;v6=4;I v7;v7=(I)((U)v5+v6);g3=v7;
I v8;v8=g3;I v9;v9=4;I v10;v10=(I)((U)v8-v9);return v10;
stop(4);}
static void f67(I v0){
I v1;v1=g0;I v2;v2=0;I v3;v3=v1!=v2;if(v3){
return;
}

I v4;v4=g3;I v5;v5=(I)((U)v4-v0);I v6;v6=4;I v7;v7=(I)((U)v5-v6);f68(v0,v7);
}
static void f68(I v0,I v1){
I v2;v2=indexOf(v0,8388608);I v3;v3=127;I v4;v4=v1&v3;I v5;v5=128;I v6;v6=v4|v5;a1[v2]=v6;
I v7;v7=1;I v8;v8=(I)((U)v0+v7);I v9;v9=indexOf(v8,8388608);I v10;v10=7;I v11;v11=(I)((U)v1>>(v10&31));I v12;v12=127;I v13;v13=v11&v12;I v14;v14=128;I v15;v15=v13|v14;a1[v9]=v15;
I v16;v16=2;I v17;v17=(I)((U)v0+v16);I v18;v18=indexOf(v17,8388608);I v19;v19=14;I v20;v20=(I)((U)v1>>(v19&31));I v21;v21=127;I v22;v22=v20&v21;I v23;v23=128;I v24;v24=v22|v23;a1[v18]=v24;
I v25;v25=3;I v26;v26=(I)((U)v0+v25);I v27;v27=indexOf(v26,8388608);I v28;v28=21;I v29;v29=(I)((U)v1>>(v28&31));a1[v27]=v29;
}
static I f69(I v0,I v1){
f62(v0);
I v2;I v3;v3=f66();v2=v3;
f63(v1);
return v2;
stop(4);}
static I f70(I v0){
I v1;v1=3;I v2;v2=v0==v1;if(v2){
I v3;v3=125;return v3;
}

I v4;v4=4;I v5;v5=v0==v4;if(v5){
I v6;v6=124;return v6;
}

I v7;v7=5;I v8;v8=v0==v7;if(v8){
I v9;v9=64;return v9;
}

I v10;v10=127;return v10;
stop(4);}
static void f71(I v0){
I v1;v1=65;f62(v1);
f64(v0);
}
static void f72(D v0){
I v1;D v2;v2=0x0.0000000000000p-1022;I v3;v3=v0<v2;I v4;if(v3){
I v5;v5=1;v4=v5;}else{
D v6;v6=0x0.0000000000000p-1022;I v7;v7=v0==v6;I v8;if(v7){
D v9;v9=0x1.0000000000000p0;D v10;v10=v9/v0;D v11;v11=0x0.0000000000000p-1022;I v12;v12=v10<v11;v8=v12;}else{
I v13;v13=0;v8=v13;}
v4=v8;}
I v14;if(v4){
I v15;v15=(-2147483647-1);v14=v15;}else{
I v16;v16=0;v14=v16;}
v1=v14;
D v17;D v18;v18=fabs(v0);v17=v18;
g24=v1;
I v19;v19=0;g25=v19;
D v20;v20=0x0.0000000000000p-1022;I v21;v21=v17==v20;if(v21){
return;
}

D v22;v22=v17-v17;D v23;v23=0x0.0000000000000p-1022;I v24;v24=v22!=v23;if(v24){
I v25;v25=v17!=v17;I v26;if(v25){
I v27;v27=2146959360;v26=v27;}else{
I v28;v28=2146435072;v26=v28;}
I v29;v29=v1|v26;g24=v29;
return;
}

I v30;I v31;v31=1023;v30=v31;
for(;;){
D v32;v32=0x1.0000000000000p1;I v33;v33=v17>=v32;I v34;v34=!(v33);if(v34)break;
{D v35;v35=0x1.0000000000000p-1;D v36;v36=v17*v35;v17=v36;
I v37;v37=1;I v38;v38=(I)((U)v30+v37);v30=v38;
}next51:;
}

for(;;){
D v39;v39=0x1.0000000000000p0;I v40;v40=v17<v39;I v41;if(v40){
I v42;v42=1;I v43;v43=v30>v42;v41=v43;}else{
I v44;v44=0;v41=v44;}
I v45;v45=!(v41);if(v45)break;
{D v46;v46=0x1.0000000000000p1;D v47;v47=v17*v46;v17=v47;
I v48;v48=1;I v49;v49=(I)((U)v30-v48);v30=v49;
}next52:;
}

D v50;v50=0x1.0000000000000p0;I v51;v51=v17<v50;if(v51){
I v52;v52=0;v30=v52;
}else{
D v53;v53=0x1.0000000000000p0;D v54;v54=v17-v53;v17=v54;
}

D v55;v55=0x1.0000000000000p20;D v56;v56=v17*v55;v17=v56;
I v57;I v58;v58=toInt(v17);v57=v58;
I v59;v59=20;I v60;v60=(I)((U)v30<<(v59&31));I v61;v61=v1|v60;I v62;v62=v61|v57;g24=v62;
D v63;D v64;v64=(D)(v57);D v65;v65=v17-v64;D v66;v66=0x1.0000000000000p32;D v67;v67=v65*v66;v63=v67;
D v68;v68=0x1.0000000000000p31;I v69;v69=v63>=v68;D v70;if(v69){
D v71;v71=0x1.0000000000000p32;D v72;v72=v63-v71;v70=v72;}else{
v70=v63;}
I v73;v73=toInt(v70);g25=v73;
}
static void f73(I v0,D v1){
I v2;v2=3;I v3;v3=v0==v2;if(v3){
I v4;v4=67;f62(v4);
F v5;v5=(F)(v1);I v6;v6=bitsOf(v5);f65(v6);
}else{
I v7;v7=4;I v8;v8=v0==v7;if(v8){
I v9;v9=68;f62(v9);
f72(v1);
I v10;v10=g25;f65(v10);
I v11;v11=g24;f65(v11);
}else{
I v12;v12=toInt(v1);f71(v12);
}
}

}
static void f74(I v0,I v1,I v2){
I v3;v3=indexOf(v0,196608);I v4;v4=a4[v3];I v5;v5=indexOf(v0,196608);I v6;v6=a3[v5];I v7;v7=(I)((U)v4-v6);f63(v7);
I v8;I v9;I v10;v10=indexOf(v0,196608);I v11;v11=a3[v10];v8=v11;I v12;v12=indexOf(v0,196608);I v13;v13=a4[v12];v9=v13;for(;;){
I v14;v14=v8>=v9;if(v14)break;
{I v15;v15=indexOf(v8,1048576);I v16;v16=a0[v15];f62(v16);
}next53:;
I v17;v17=1;I v18;v18=(I)((U)v8+v17);v8=v18;}

f62(v1);
f63(v2);
}
static I f75(void){
I v0;v0=1836278016;f65(v0);
I v1;v1=1;f65(v1);
I v2;v2=g11;I v3;v3=0;I v4;v4=v2!=v3;if(v4){
f106();
I v5;I v6;v6=1;I v7;v7=g29;I v8;v8=g11;I v9;v9=(I)((U)v7+v8);I v10;v10=f69(v6,v9);v5=v10;
f107();
I v11;I v12;I v13;v13=0;v11=v13;I v14;v14=g11;v12=v14;for(;;){
I v15;v15=v11>=v12;if(v15)break;
{I v16;v16=96;f62(v16);
I v17;v17=indexOf(v11,8192);I v18;v18=a20[v17];f63(v18);
I v19;I v20;I v21;v21=0;v19=v21;I v22;v22=indexOf(v11,8192);I v23;v23=a20[v22];v20=v23;for(;;){
I v24;v24=v19>=v20;if(v24)break;
{I v25;v25=indexOf(v11,8192);I v26;v26=a19[v25];I v27;v27=(I)((U)v26+v19);I v28;v28=indexOf(v27,32768);I v29;v29=a29[v28];I v30;v30=f70(v29);f62(v30);
}next55:;
I v31;v31=1;I v32;v32=(I)((U)v19+v31);v19=v32;}

I v33;I v34;v34=indexOf(v11,8192);I v35;v35=a21[v34];v33=v35;
I v36;v36=5;I v37;v37=v33!=v36;I v38;v38=toInt(v37);f62(v38);
I v39;v39=5;I v40;v40=v33!=v39;if(v40){
I v41;v41=f70(v33);f62(v41);
}

}next54:;
I v42;v42=1;I v43;v43=(I)((U)v11+v42);v11=v43;}

f67(v5);
f108();
I v44;I v45;v45=3;I v46;v46=g11;I v47;v47=f69(v45,v46);v44=v47;
I v48;I v49;I v50;v50=0;v48=v50;I v51;v51=g11;v49=v51;for(;;){
I v52;v52=v48>=v49;if(v52)break;
{I v53;v53=g29;I v54;v54=(I)((U)v53+v48);f63(v54);
}next56:;
I v55;v55=1;I v56;v56=(I)((U)v48+v55);v48=v56;}

f67(v44);
}

I v57;v57=g6;I v58;v58=0;I v59;v59=v57>v58;if(v59){
I v60;I v61;v61=5;I v62;v62=1;I v63;v63=f69(v61,v62);v60=v63;
I v64;I v65;v65=g6;I v66;v66=65535;I v67;v67=(I)((U)v65+v66);I v68;v68=16;I v69;v69=(I)((U)v67>>(v68&31));v64=v69;
I v70;v70=1;f62(v70);
I v71;v71=g56;I v72;v72=65535;I v73;v73=(I)((U)v71+v72);I v74;v74=16;I v75;v75=(I)((U)v73>>(v74&31));f63(v75);
f63(v64);
f67(v60);
}

I v76;v76=g14;I v77;v77=0;I v78;v78=v76!=v77;if(v78){
I v79;I v80;v80=6;I v81;v81=g14;I v82;v82=f69(v80,v81);v79=v82;
I v83;I v84;I v85;v85=0;v83=v85;I v86;v86=g14;v84=v86;for(;;){
I v87;v87=v83>=v84;if(v87)break;
{I v88;I v89;v89=indexOf(v83,32768);I v90;v90=a17[v89];v88=v90;
I v91;v91=indexOf(v88,32768);I v92;v92=a11[v91];I v93;v93=f70(v92);f62(v93);
I v94;v94=1;f62(v94);
I v95;v95=indexOf(v88,32768);I v96;v96=a11[v95];I v97;v97=indexOf(v88,32768);D v98;v98=a13[v97];f73(v96,v98);
I v99;v99=11;f62(v99);
}next57:;
I v100;v100=1;I v101;v101=(I)((U)v83+v100);v83=v101;}

f67(v79);
}

I v102;I v103;v103=g15;I v104;v104=g14;I v105;v105=(I)((U)v103+v104);I v106;v106=g6;I v107;v107=0;I v108;v108=v106>v107;I v109;v109=toInt(v108);I v110;v110=(I)((U)v105+v109);v102=v110;
I v111;v111=0;I v112;v112=v102>v111;if(v112){
I v113;I v114;v114=7;I v115;v115=f69(v114,v102);v113=v115;
I v116;v116=g6;I v117;v117=0;I v118;v118=v116>v117;if(v118){
I v119;v119=6;f62(v119);
I v120;v120=g3;I v121;v121=(U)v120>8388602?-1:(memcpy(a1+v120,(const uint8_t[]){109,101,109,111,114,121,0},6),v120+6);f88(v121);
I v122;v122=2;f62(v122);
I v123;v123=0;f62(v123);
}

I v124;I v125;I v126;v126=0;v124=v126;I v127;v127=g14;v125=v127;for(;;){
I v128;v128=v124>=v125;if(v128)break;
{I v129;v129=indexOf(v124,32768);I v130;v130=a17[v129];I v131;v131=indexOf(v130,32768);I v132;v132=a8[v131];I v133;v133=3;f74(v132,v133,v124);
}next58:;
I v134;v134=1;I v135;v135=(I)((U)v124+v134);v124=v135;}

I v136;I v137;I v138;v138=0;v136=v138;I v139;v139=g11;v137=v139;for(;;){
I v140;v140=v136>=v137;if(v140)break;
{I v141;v141=indexOf(v136,8192);I v142;v142=!!a24[v141];if(v142){
I v143;v143=indexOf(v136,8192);I v144;v144=a18[v143];I v145;v145=0;I v146;v146=g29;I v147;v147=(I)((U)v146+v136);f74(v144,v145,v147);
}

}next59:;
I v148;v148=1;I v149;v149=(I)((U)v136+v148);v136=v149;}

f67(v113);
}

I v150;v150=!!g26;if(v150){
I v151;v151=12;f62(v151);
I v152;v152=4;f62(v152);
I v153;v153=f66();g28=v153;
}

I v154;v154=10;I v155;v155=g11;I v156;v156=f69(v154,v155);return v156;
stop(4);}
static I f76(I v0){
I v1;v1=128;I v2;v2=v0<v1;I v3;if(v2){
I v4;v4=1;v3=v4;}else{
I v5;v5=16384;I v6;v6=v0<v5;I v7;if(v6){
I v8;v8=2;v7=v8;}else{
I v9;v9=3;v7=v9;}
v3=v7;}
return v3;stop(4);}
static I f77(I v0){
I v1;I v2;v2=indexOf(v0,32768);I v3;v3=a39[v2];I v4;v4=f70(v3);v1=v4;
I v5;I v6;v6=1;I v7;v7=(I)((U)v0+v6);v5=v7;
for(;;){
I v8;v8=g18;I v9;v9=v5<v8;I v10;if(v9){
I v11;v11=indexOf(v5,32768);I v12;v12=a39[v11];I v13;v13=f70(v12);I v14;v14=v13==v1;v10=v14;}else{
I v15;v15=0;v10=v15;}
I v16;v16=!(v10);if(v16)break;
{I v17;v17=1;I v18;v18=(I)((U)v5+v17);v5=v18;
}next60:;
}

return v5;
stop(4);}
static void f78(I v0){
I v1;v1=g0;I v2;v2=0;I v3;v3=v1!=v2;if(v3){
return;
}

I v4;v4=g17;I v5;v5=indexOf(v4,8192);I v6;v6=a21[v5];I v7;v7=5;I v8;v8=v6!=v7;if(v8){
I v9;v9=0;f62(v9);
}

I v10;v10=11;f62(v10);
I v11;I v12;v12=g17;I v13;v13=indexOf(v12,8192);I v14;v14=a20[v13];v11=v14;
I v15;I v16;v16=0;v15=v16;
I v17;I v18;v18=0;v17=v18;
I v19;v19=v11;
for(;;){
I v20;v20=g18;I v21;v21=v19<v20;I v22;v22=!(v21);if(v22)break;
{I v23;I v24;v24=f77(v19);v23=v24;
I v25;v25=1;I v26;v26=(I)((U)v23-v19);I v27;v27=f76(v26);I v28;v28=(I)((U)v25+v27);I v29;v29=(I)((U)v17+v28);v17=v29;
I v30;v30=1;I v31;v31=(I)((U)v15+v30);v15=v31;
v19=v23;
}next61:;
}

I v32;v32=f76(v15);I v33;v33=(I)((U)v17+v32);v17=v33;
I v34;v34=g3;I v35;v35=8388608;I v36;v36=(I)((U)v35-v17);I v37;v37=v34>v36;if(v37){
I v38;v38=8002;I v39;v39=f2(v38);
return;
}

I v40;I v41;v41=g3;I v42;v42=(I)((U)v41-v0);I v43;v43=4;I v44;v44=(I)((U)v42-v43);v40=v44;
I v45;I v46;I v47;v47=0;v45=v47;v46=v40;for(;;){
I v48;v48=v45>=v46;if(v48)break;
{I v49;v49=g3;I v50;v50=(I)((U)v49+v17);I v51;v51=(I)((U)v50-v45);I v52;v52=1;I v53;v53=(I)((U)v51-v52);I v54;v54=indexOf(v53,8388608);I v55;v55=g3;I v56;v56=(I)((U)v55-v45);I v57;v57=1;I v58;v58=(I)((U)v56-v57);I v59;v59=indexOf(v58,8388608);I v60;v60=a1[v59];a1[v54]=v60;
}next62:;
I v61;v61=1;I v62;v62=(I)((U)v45+v61);v45=v62;}

I v63;v63=4;I v64;v64=(I)((U)v0+v63);g3=v64;
f63(v15);
v19=v11;
for(;;){
I v65;v65=g18;I v66;v66=v19<v65;I v67;v67=!(v66);if(v67)break;
{I v68;I v69;v69=f77(v19);v68=v69;
I v70;v70=(I)((U)v68-v19);f63(v70);
I v71;v71=indexOf(v19,32768);I v72;v72=a39[v71];I v73;v73=f70(v72);f62(v73);
v19=v68;
}next63:;
}

I v74;v74=g3;I v75;v75=(I)((U)v74+v40);g3=v75;
f67(v0);
}
static void f79(I v0){
I v1;v1=32;f62(v1);
f63(v0);
}
static void f80(I v0){
I v1;v1=33;f62(v1);
f63(v0);
}
static void f81(I v0,I v1){
I v2;v2=1;I v3;v3=v1==v2;I v4;if(v3){
I v5;v5=1;v4=v5;}else{
I v6;v6=2;I v7;v7=v1==v6;v4=v7;}
if(v4){
I v8;v8=43;I v9;v9=v0==v8;if(v9){
I v10;v10=106;f62(v10);
}else{
I v11;v11=45;I v12;v12=v0==v11;if(v12){
I v13;v13=107;f62(v13);
}else{
I v14;v14=42;I v15;v15=v0==v14;if(v15){
I v16;v16=108;f62(v16);
}else{
I v17;v17=47;I v18;v18=v0==v17;if(v18){
I v19;v19=109;f62(v19);
}else{
I v20;v20=37;I v21;v21=v0==v20;if(v21){
I v22;v22=111;f62(v22);
}else{
I v23;v23=38;I v24;v24=v0==v23;if(v24){
I v25;v25=113;f62(v25);
}else{
I v26;v26=124;I v27;v27=v0==v26;if(v27){
I v28;v28=114;f62(v28);
}else{
I v29;v29=94;I v30;v30=v0==v29;if(v30){
I v31;v31=115;f62(v31);
}else{
I v32;v32=263;I v33;v33=v0==v32;if(v33){
I v34;v34=116;f62(v34);
}else{
I v35;v35=264;I v36;v36=v0==v35;if(v36){
I v37;v37=117;f62(v37);
}else{
I v38;v38=265;I v39;v39=v0==v38;if(v39){
I v40;v40=118;f62(v40);
}else{
I v41;v41=259;I v42;v42=v0==v41;if(v42){
I v43;v43=70;f62(v43);
}else{
I v44;v44=260;I v45;v45=v0==v44;if(v45){
I v46;v46=71;f62(v46);
}else{
I v47;v47=60;I v48;v48=v0==v47;if(v48){
I v49;v49=72;f62(v49);
}else{
I v50;v50=62;I v51;v51=v0==v50;if(v51){
I v52;v52=74;f62(v52);
}else{
I v53;v53=261;I v54;v54=v0==v53;if(v54){
I v55;v55=76;f62(v55);
}else{
I v56;v56=262;I v57;v57=v0==v56;if(v57){
I v58;v58=78;f62(v58);
}else{
I v59;v59=8001;I v60;v60=f2(v59);
}
}
}
}
}
}
}
}
}
}
}
}
}
}
}
}
}

return;
}

I v61;I v62;v62=3;I v63;v63=v1==v62;I v64;if(v63){
I v65;v65=146;v64=v65;}else{
I v66;v66=160;v64=v66;}
v61=v64;
I v67;I v68;v68=3;I v69;v69=v1==v68;I v70;if(v69){
I v71;v71=91;v70=v71;}else{
I v72;v72=97;v70=v72;}
v67=v70;
I v73;v73=43;I v74;v74=v0==v73;if(v74){
f62(v61);
}else{
I v75;v75=45;I v76;v76=v0==v75;if(v76){
I v77;v77=1;I v78;v78=(I)((U)v61+v77);f62(v78);
}else{
I v79;v79=42;I v80;v80=v0==v79;if(v80){
I v81;v81=2;I v82;v82=(I)((U)v61+v81);f62(v82);
}else{
I v83;v83=47;I v84;v84=v0==v83;if(v84){
I v85;v85=3;I v86;v86=(I)((U)v61+v85);f62(v86);
}else{
I v87;v87=415;I v88;v88=v0==v87;if(v88){
I v89;v89=4;I v90;v90=(I)((U)v61+v89);f62(v90);
}else{
I v91;v91=416;I v92;v92=v0==v91;if(v92){
I v93;v93=5;I v94;v94=(I)((U)v61+v93);f62(v94);
}else{
I v95;v95=259;I v96;v96=v0==v95;if(v96){
f62(v67);
}else{
I v97;v97=260;I v98;v98=v0==v97;if(v98){
I v99;v99=1;I v100;v100=(I)((U)v67+v99);f62(v100);
}else{
I v101;v101=60;I v102;v102=v0==v101;if(v102){
I v103;v103=2;I v104;v104=(I)((U)v67+v103);f62(v104);
}else{
I v105;v105=62;I v106;v106=v0==v105;if(v106){
I v107;v107=3;I v108;v108=(I)((U)v67+v107);f62(v108);
}else{
I v109;v109=261;I v110;v110=v0==v109;if(v110){
I v111;v111=4;I v112;v112=(I)((U)v67+v111);f62(v112);
}else{
I v113;v113=262;I v114;v114=v0==v113;if(v114){
I v115;v115=5;I v116;v116=(I)((U)v67+v115);f62(v116);
}else{
I v117;v117=8001;I v118;v118=f2(v117);
}
}
}
}
}
}
}
}
}
}
}
}

}
static void f82(I v0,I v1,I v2){
I v3;v3=33;I v4;v4=v0==v3;if(v4){
I v5;v5=69;f62(v5);
}else{
I v6;v6=126;I v7;v7=v0==v6;if(v7){
I v8;v8=-1;f71(v8);
I v9;v9=115;f62(v9);
}else{
I v10;v10=454;I v11;v11=v0==v10;I v12;if(v11){
I v13;v13=1;I v14;v14=v1==v13;v12=v14;}else{
I v15;v15=0;v12=v15;}
if(v12){
I v16;v16=-1;f71(v16);
I v17;v17=108;f62(v17);
}else{
I v18;v18=410;I v19;v19=v0>=v18;I v20;if(v19){
I v21;v21=413;I v22;v22=v0<=v21;v20=v22;}else{
I v23;v23=0;v20=v23;}
if(v20){
I v24;v24=v1==v2;if(v24){
return;
}

I v25;v25=2;I v26;v26=v2==v25;if(v26){
D v27;v27=0x0.0000000000000p-1022;f73(v1,v27);
I v28;v28=260;f81(v28,v1);
}else{
I v29;v29=1;I v30;v30=v2==v29;if(v30){
I v31;v31=2;I v32;v32=v1!=v31;if(v32){
I v33;v33=252;f62(v33);
I v34;v34=3;I v35;v35=v1==v34;I v36;if(v35){
I v37;v37=0;v36=v37;}else{
I v38;v38=2;v36=v38;}
f62(v36);
}

}else{
I v39;v39=3;I v40;v40=v2==v39;if(v40){
I v41;v41=4;I v42;v42=v1==v41;I v43;if(v42){
I v44;v44=182;v43=v44;}else{
I v45;v45=178;v43=v45;}
f62(v43);
}else{
I v46;v46=3;I v47;v47=v1==v46;I v48;if(v47){
I v49;v49=187;v48=v49;}else{
I v50;v50=183;v48=v50;}
f62(v48);
}
}
}

}else{
I v51;v51=422;I v52;v52=v0==v51;if(v52){
I v53;v53=188;f62(v53);
}else{
I v54;v54=423;I v55;v55=v0==v54;if(v55){
I v56;v56=190;f62(v56);
}else{
I v57;v57=421;I v58;v58=v0==v57;if(v58){
I v59;v59=105;f62(v59);
}else{
I v60;v60=419;I v61;v61=v0==v60;if(v61){
I v62;v62=103;f62(v62);
}else{
I v63;v63=420;I v64;v64=v0==v63;if(v64){
I v65;v65=104;f62(v65);
}else{
I v66;I v67;v67=3;I v68;v68=v1==v67;I v69;if(v68){
I v70;v70=139;v69=v70;}else{
I v71;v71=153;v69=v71;}
v66=v69;
I v72;v72=414;I v73;v73=v0==v72;if(v73){
f62(v66);
}else{
I v74;v74=454;I v75;v75=v0==v74;if(v75){
I v76;v76=1;I v77;v77=(I)((U)v66+v76);f62(v77);
}else{
I v78;v78=426;I v79;v79=v0==v78;if(v79){
I v80;v80=2;I v81;v81=(I)((U)v66+v80);f62(v81);
}else{
I v82;v82=425;I v83;v83=v0==v82;if(v83){
I v84;v84=3;I v85;v85=(I)((U)v66+v84);f62(v85);
}else{
I v86;v86=427;I v87;v87=v0==v86;if(v87){
I v88;v88=4;I v89;v89=(I)((U)v66+v88);f62(v89);
}else{
I v90;v90=428;I v91;v91=v0==v90;if(v91){
I v92;v92=5;I v93;v93=(I)((U)v66+v92);f62(v93);
}else{
I v94;v94=424;I v95;v95=v0==v94;if(v95){
I v96;v96=6;I v97;v97=(I)((U)v66+v96);f62(v97);
}else{
I v98;v98=8001;I v99;v99=f2(v98);
}
}
}
}
}
}
}

}
}
}
}
}
}
}
}
}

}
static void f83(I v0,I v1){
I v2;v2=!(v1);I v3;v3=!(v2);v1=v3;I v4;v4=!(v1);I v5;if(v4){
I v6;v6=1;v5=v6;}else{
I v7;v7=indexOf(v0,8192);I v8;v8=a38[v7];I v9;v9=0;I v10;v10=v8!=v9;v5=v10;}
if(v5){
I v11;I v12;v12=1;I v13;v13=f21(v12);v11=v13;
I v14;v14=34;f62(v14);
f63(v11);
I v15;v15=indexOf(v0,8192);I v16;v16=a38[v15];I v17;v17=0;I v18;v18=v16!=v17;if(v18){
I v19;v19=indexOf(v0,8192);I v20;v20=a38[v19];I v21;v21=1;I v22;v22=(I)((U)v20-v21);I v23;v23=indexOf(v22,512);I v24;v24=a109[v23];I v25;v25=f292(v24);
}else{
I v26;v26=indexOf(v0,8192);I v27;v27=a34[v26];f71(v27);
}

I v28;v28=79;f62(v28);
I v29;v29=4;f62(v29);
I v30;v30=64;f62(v30);
I v31;v31=0;f62(v31);
I v32;v32=11;f62(v32);
f79(v11);
}

I v33;I v34;v34=indexOf(v0,8192);I v35;v35=a35[v34];v33=v35;
I v36;v36=0;I v37;v37=v33!=v36;if(v37){
f71(v33);
I v38;v38=116;f62(v38);
}

}
static void f84(I v0,I v1){
I v2;v2=!(v1);I v3;v3=!(v2);v1=v3;I v4;I v5;v5=indexOf(v0,8192);I v6;v6=a33[v5];v4=v6;
I v7;I v8;v8=indexOf(v0,8192);I v9;v9=a35[v8];v7=v9;
I v10;v10=indexOf(v0,8192);I v11;v11=a38[v10];I v12;v12=0;I v13;v13=v11!=v12;if(v13){
I v14;I v15;if(v1){
I v16;v16=f21(v4);v15=v16;}else{
I v17;v17=0;v15=v17;}
v14=v15;
if(v1){
f80(v14);
}

I v18;v18=indexOf(v0,8192);I v19;v19=a38[v18];I v20;v20=1;I v21;v21=(I)((U)v19-v20);I v22;v22=indexOf(v21,512);I v23;v23=a110[v22];I v24;v24=f292(v23);
I v25;v25=106;f62(v25);
if(v1){
f79(v14);
}

}

if(v1){
I v26;v26=0;I v27;v27=v7==v26;I v28;if(v27){
I v29;v29=58;v28=v29;}else{
I v30;v30=4;I v31;v31=v4==v30;I v32;if(v31){
I v33;v33=57;v32=v33;}else{
I v34;v34=3;I v35;v35=v4==v34;I v36;if(v35){
I v37;v37=56;v36=v37;}else{
I v38;v38=54;v36=v38;}
v32=v36;}
v28=v32;}
f62(v28);
}else{
I v39;v39=0;I v40;v40=v7==v39;I v41;if(v40){
I v42;v42=45;v41=v42;}else{
I v43;v43=4;I v44;v44=v4==v43;I v45;if(v44){
I v46;v46=43;v45=v46;}else{
I v47;v47=3;I v48;v48=v4==v47;I v49;if(v48){
I v50;v50=42;v49=v50;}else{
I v51;v51=40;v49=v51;}
v45=v49;}
v41=v45;}
f62(v41);
}

f62(v7);
I v52;v52=indexOf(v0,8192);I v53;v53=a36[v52];f63(v53);
I v54;v54=!(v1);I v55;if(v54){
I v56;v56=2;I v57;v57=v4==v56;v55=v57;}else{
I v58;v58=0;v55=v58;}
if(v55){
I v59;v59=69;f62(v59);
I v60;v60=69;f62(v60);
}

}
static void f85(I v0,I v1,I v2){
I v3;v3=!(v2);I v4;v4=!(v3);v2=v4;I v5;I v6;v6=indexOf(v1,196608);I v7;v7=a3[v6];v5=v7;
I v8;I v9;v9=indexOf(v1,196608);I v10;v10=a5[v9];v8=v10;
I v11;I v12;v12=indexOf(v0,8192);I v13;v13=a36[v12];v11=v13;
I v14;I v15;v15=1;I v16;v16=f21(v15);v14=v16;
f80(v14);
I v17;v17=indexOf(v0,8192);I v18;v18=a34[v17];I v19;v19=v8>v18;if(v19){
I v20;if(v2){
I v21;v21=-1;v20=v21;}else{
I v22;v22=0;v20=v22;}
f71(v20);
return;
}

f79(v14);
I v23;v23=indexOf(v0,8192);I v24;v24=a34[v23];I v25;v25=(I)((U)v24-v8);f71(v25);
I v26;v26=75;f62(v26);
I v27;v27=4;f62(v27);
I v28;v28=127;f62(v28);
I v29;if(v2){
I v30;v30=-1;v29=v30;}else{
I v31;v31=0;v29=v31;}
f71(v29);
I v32;v32=5;f62(v32);
I v33;v33=v14;
I v34;v34=indexOf(v0,8192);I v35;v35=a38[v34];I v36;v36=0;I v37;v37=v35!=v36;if(v37){
I v38;I v39;v39=1;I v40;v40=f21(v39);v38=v40;
f79(v14);
f80(v38);
f79(v14);
I v41;v41=indexOf(v0,8192);I v42;v42=a38[v41];I v43;v43=1;I v44;v44=(I)((U)v42-v43);I v45;v45=indexOf(v44,512);I v46;v46=a110[v45];I v47;v47=f292(v46);
I v48;v48=106;f62(v48);
f80(v14);
v33=v38;
}

I v49;if(v2){
I v50;v50=64;I v51;v51=v8>=v50;v49=v51;}else{
I v52;v52=0;v49=v52;}
if(v49){
f86(v1,v14,v11,v8,v33);
I v53;v53=11;f62(v53);
return;
}

I v54;I v55;v55=0;v54=v55;
I v56;v56=!(v2);if(v56){
I v57;v57=1;f71(v57);
}

for(;;){
I v58;v58=v54<v8;I v59;v59=!(v58);if(v59)break;
{I v60;I v61;v61=4;I v62;v62=(I)((U)v54+v61);I v63;v63=v62<=v8;v60=v63;
I v64;I v65;v65=(I)((U)v5+v54);I v66;v66=indexOf(v65,1048576);I v67;v67=a7[v66];v64=v67;
if(v60){
I v68;v68=(I)((U)v5+v54);I v69;v69=1;I v70;v70=(I)((U)v68+v69);I v71;v71=indexOf(v70,1048576);I v72;v72=a7[v71];I v73;v73=8;I v74;v74=(I)((U)v72<<(v73&31));I v75;v75=v64|v74;v64=v75;
I v76;v76=(I)((U)v5+v54);I v77;v77=2;I v78;v78=(I)((U)v76+v77);I v79;v79=indexOf(v78,1048576);I v80;v80=a7[v79];I v81;v81=16;I v82;v82=(I)((U)v80<<(v81&31));I v83;v83=v64|v82;v64=v83;
I v84;v84=(I)((U)v5+v54);I v85;v85=3;I v86;v86=(I)((U)v84+v85);I v87;v87=indexOf(v86,1048576);I v88;v88=a7[v87];I v89;v89=24;I v90;v90=(I)((U)v88<<(v89&31));I v91;v91=v64|v90;v64=v91;
}

f79(v14);
if(v2){
f71(v64);
I v92;if(v60){
I v93;v93=54;v92=v93;}else{
I v94;v94=58;v92=v94;}
f62(v92);
}else{
I v95;if(v60){
I v96;v96=40;v95=v96;}else{
I v97;v97=45;v95=v97;}
f62(v95);
}

I v98;v98=0;f62(v98);
I v99;v99=(I)((U)v11+v54);f63(v99);
I v100;v100=!(v2);if(v100){
f71(v64);
I v101;v101=70;f62(v101);
I v102;v102=113;f62(v102);
}

I v103;if(v60){
I v104;v104=4;v103=v104;}else{
I v105;v105=1;v103=v105;}
I v106;v106=(I)((U)v54+v103);v54=v106;
}next64:;
}

if(v2){
f79(v33);
f71(v8);
I v107;v107=106;f62(v107);
}

I v108;v108=11;f62(v108);
}
static void f86(I v0,I v1,I v2,I v3,I v4){
I v5;v5=g27;I v6;v6=16384;I v7;v7=v5>=v6;if(v7){
I v8;v8=8002;I v9;v9=f1(v8,v0);
return;
}

I v10;v10=g27;I v11;v11=indexOf(v10,16384);a55[v11]=v0;
f79(v1);
I v12;v12=0;I v13;v13=v2!=v12;if(v13){
f71(v2);
I v14;v14=106;f62(v14);
}

I v15;v15=0;f71(v15);
f71(v3);
I v16;v16=252;f62(v16);
I v17;v17=8;f62(v17);
I v18;v18=g27;f63(v18);
I v19;v19=0;f62(v19);
I v20;v20=g27;I v21;v21=1;I v22;v22=(I)((U)v20+v21);g27=v22;
f79(v4);
f71(v3);
I v23;v23=106;f62(v23);
}
static void f87(void){
I v0;v0=g0;I v1;v1=0;I v2;v2=v0!=v1;if(v2){
return;
}

I v3;v3=!!g26;if(v3){
I v4;v4=g28;I v5;v5=g27;I v6;v6=g50;I v7;v7=(I)((U)v5+v6);f68(v4,v7);
}

I v8;v8=g27;I v9;v9=g50;I v10;v10=(I)((U)v8+v9);I v11;v11=0;I v12;v12=v10==v11;if(v12){
return;
}

I v13;I v14;v14=11;I v15;v15=g27;I v16;v16=g50;I v17;v17=(I)((U)v15+v16);I v18;v18=f69(v14,v17);v13=v18;
I v19;I v20;I v21;v21=0;v19=v21;I v22;v22=g27;v20=v22;for(;;){
I v23;v23=v19>=v20;if(v23)break;
{I v24;I v25;v25=indexOf(v19,16384);I v26;v26=a55[v25];v24=v26;
I v27;I v28;v28=indexOf(v24,196608);I v29;v29=a5[v28];v27=v29;
I v30;v30=1;f62(v30);
f63(v27);
I v31;I v32;I v33;v33=0;v31=v33;v32=v27;for(;;){
I v34;v34=v31>=v32;if(v34)break;
{I v35;v35=indexOf(v24,196608);I v36;v36=a3[v35];I v37;v37=(I)((U)v36+v31);I v38;v38=indexOf(v37,1048576);I v39;v39=a7[v38];f62(v39);
}next66:;
I v40;v40=1;I v41;v41=(I)((U)v31+v40);v31=v41;}

}next65:;
I v42;v42=1;I v43;v43=(I)((U)v19+v42);v19=v43;}

f221();
f67(v13);
}
static void f88(I v0){
I v1;v1=0;I v2;v2=v0<v1;if(v2){
I v3;v3=8002;I v4;v4=f2(v3);
return;
}

g3=v0;
}
static void f89(void){
I v0;v0=10;f62(v0);
}
static void f90(I v0){
I v1;v1=0;I v2;v2=v0<v1;if(v2){
I v3;v3=(-2147483647-1);I v4;v4=v0==v3;if(v4){
I v5;v5=g3;I v6;v6=(U)v5>8388593?-1:(memcpy(a1+v5,(const uint8_t[]){40,45,50,49,52,55,52,56,51,54,52,55,45,49,41,0},15),v5+15);f88(v6);
return;
}

I v7;v7=45;f62(v7);
I v8;v8=(I)(0u-(U)v0);f90(v8);
return;
}

I v9;v9=10;I v10;v10=v0>=v9;if(v10){
I v11;v11=10;I v12;v12=divide(v0,v11);f90(v12);
}

I v13;v13=48;I v14;v14=10;I v15;v15=remain(v0,v14);I v16;v16=(I)((U)v13+v15);f62(v16);
}
static void f91(I v0,I v1){
I v2;I v3;I v4;v4=0;v2=v4;v3=v1;for(;;){
I v5;v5=v2>=v3;if(v5)break;
{I v6;I v7;v7=(I)((U)v1-v2);I v8;v8=1;I v9;v9=(I)((U)v7-v8);I v10;v10=4;I v11;v11=(I)((U)v9*v10);I v12;v12=(I)((U)v0>>(v11&31));I v13;v13=15;I v14;v14=v12&v13;v6=v14;
I v15;v15=10;I v16;v16=v6<v15;I v17;if(v16){
I v18;v18=48;I v19;v19=(I)((U)v6+v18);v17=v19;}else{
I v20;v20=87;I v21;v21=(I)((U)v6+v20);v17=v21;}
f62(v17);
}next67:;
I v22;v22=1;I v23;v23=(I)((U)v2+v22);v2=v23;}

}
static void f92(I v0){
I v1;v1=5;I v2;v2=v0==v1;if(v2){
I v3;v3=g3;I v4;v4=(U)v3>8388604?-1:(memcpy(a1+v3,(const uint8_t[]){118,111,105,100,0},4),v3+4);f88(v4);
}else{
I v5;v5=3;I v6;v6=v0==v5;I v7;if(v6){
I v8;v8=70;v7=v8;}else{
I v9;v9=4;I v10;v10=v0==v9;I v11;if(v10){
I v12;v12=68;v11=v12;}else{
I v13;v13=73;v11=v13;}
v7=v11;}
f62(v7);
}

}
static void f93(I v0){
I v1;v1=118;f62(v1);
f90(v0);
}
static void f94(I v0,I v1){
f92(v0);
I v2;v2=32;f62(v2);
f93(v1);
I v3;v3=59;f62(v3);
}
static void f95(I v0){
f93(v0);
I v1;v1=61;f62(v1);
}
static void f96(I v0,D v1){
I v2;v2=1;I v3;v3=v0==v2;I v4;if(v3){
I v5;v5=1;v4=v5;}else{
I v6;v6=2;I v7;v7=v0==v6;v4=v7;}
if(v4){
I v8;v8=toInt(v1);f90(v8);
return;
}

f72(v1);
I v9;v9=g24;I v10;v10=0;I v11;v11=v9<v10;if(v11){
I v12;v12=45;f62(v12);
}

I v13;I v14;v14=g24;I v15;v15=20;I v16;v16=(I)((U)v14>>(v15&31));I v17;v17=2047;I v18;v18=v16&v17;v13=v18;
I v19;v19=2047;I v20;v20=v13==v19;if(v20){
I v21;v21=v1==v1;if(v21){
I v22;v22=g3;I v23;v23=(U)v22>8388600?-1:(memcpy(a1+v22,(const uint8_t[]){73,78,70,73,78,73,84,89,0},8),v22+8);f88(v23);
}else{
I v24;v24=g3;I v25;v25=(U)v24>8388605?-1:(memcpy(a1+v24,(const uint8_t[]){78,65,78,0},3),v24+3);f88(v25);
}

return;
}

I v26;v26=g3;I v27;v27=(U)v26>8388606?-1:(memcpy(a1+v26,(const uint8_t[]){48,120,0},2),v26+2);f88(v27);
I v28;v28=0;I v29;v29=v13==v28;I v30;if(v29){
I v31;v31=48;v30=v31;}else{
I v32;v32=49;v30=v32;}
f62(v30);
I v33;v33=46;f62(v33);
I v34;v34=g24;I v35;v35=5;f91(v34,v35);
I v36;v36=g25;I v37;v37=8;f91(v36,v37);
I v38;v38=112;f62(v38);
I v39;v39=1;I v40;v40=high(v39,v13);I v41;v41=1023;I v42;v42=(I)((U)v40-v41);f90(v42);
I v43;v43=3;I v44;v44=v0==v43;if(v44){
I v45;v45=102;f62(v45);
}

}
static void f97(I v0){
I v1;v1=g3;I v2;v2=(U)v1>8388605?-1:(memcpy(a1+v1,(const uint8_t[]){118,120,95,0},3),v1+3);f88(v2);
I v3;I v4;I v5;v5=indexOf(v0,196608);I v6;v6=a3[v5];v3=v6;I v7;v7=indexOf(v0,196608);I v8;v8=a4[v7];v4=v8;for(;;){
I v9;v9=v3>=v4;if(v9)break;
{I v10;v10=indexOf(v3,1048576);I v11;v11=a0[v10];f62(v11);
}next68:;
I v12;v12=1;I v13;v13=(I)((U)v3+v12);v3=v13;}

}
static void f98(I v0,I v1){
I v2;v2=!(v1);I v3;v3=!(v2);v1=v3;I v4;v4=!(v1);if(v4){
I v5;v5=g3;I v6;v6=(U)v5>8388601?-1:(memcpy(a1+v5,(const uint8_t[]){115,116,97,116,105,99,32,0},7),v5+7);f88(v6);
}

I v7;v7=indexOf(v0,8192);I v8;v8=a21[v7];f92(v8);
I v9;v9=32;f62(v9);
if(v1){
I v10;v10=indexOf(v0,8192);I v11;v11=a18[v10];f97(v11);
}else{
I v12;v12=102;f62(v12);
f90(v0);
}

I v13;v13=40;f62(v13);
I v14;v14=indexOf(v0,8192);I v15;v15=a20[v14];I v16;v16=0;I v17;v17=v15==v16;if(v17){
I v18;v18=g3;I v19;v19=(U)v18>8388604?-1:(memcpy(a1+v18,(const uint8_t[]){118,111,105,100,0},4),v18+4);f88(v19);
}

I v20;I v21;I v22;v22=0;v20=v22;I v23;v23=indexOf(v0,8192);I v24;v24=a20[v23];v21=v24;for(;;){
I v25;v25=v20>=v21;if(v25)break;
{I v26;v26=0;I v27;v27=v20!=v26;if(v27){
I v28;v28=44;f62(v28);
}

I v29;v29=indexOf(v0,8192);I v30;v30=a19[v29];I v31;v31=(I)((U)v30+v20);I v32;v32=indexOf(v31,32768);I v33;v33=a29[v32];f92(v33);
I v34;v34=32;f62(v34);
f93(v20);
}next69:;
I v35;v35=1;I v36;v36=(I)((U)v20+v35);v20=v36;}

I v37;v37=41;f62(v37);
}
static void f99(void){
I v0;v0=g3;I v1;v1=(U)v0>8388492?-1:(memcpy(a1+v0,(const uint8_t[]){35,105,110,99,108,117,100,101,32,60,115,116,100,105,110,116,46,104,62,10,35,105,110,99,108,117,100,101,32,60,115,116,100,108,105,98,46,104,62,10,35,105,110,99,108,117,100,101,32,60,115,116,100,105,111,46,104,62,10,35,105,110,99,108,117,100,101,32,60,115,116,114,105,110,103,46,104,62,10,35,105,110,99,108,117,100,101,32,60,101,114,114,110,111,46,104,62,10,35,105,110,99,108,117,100,101,32,60,109,97,116,104,46,104,62,10,0},116),v0+116);f88(v1);
I v2;v2=g3;I v3;v3=(U)v2>8388537?-1:(memcpy(a1+v2,(const uint8_t[]){116,121,112,101,100,101,102,32,105,110,116,51,50,95,116,32,73,59,116,121,112,101,100,101,102,32,117,105,110,116,51,50,95,116,32,85,59,116,121,112,101,100,101,102,32,102,108,111,97,116,32,70,59,116,121,112,101,100,101,102,32,100,111,117,98,108,101,32,68,59,10,0},71),v2+71);f88(v3);
I v4;v4=g3;I v5;v5=(U)v4>8388510?-1:(memcpy(a1+v4,(const uint8_t[]){95,83,116,97,116,105,99,95,97,115,115,101,114,116,40,115,105,122,101,111,102,40,70,41,61,61,52,32,38,38,32,115,105,122,101,111,102,40,68,41,61,61,56,32,38,38,32,40,45,50,62,62,49,41,61,61,45,49,44,34,85,110,115,117,112,112,111,114,116,101,100,32,110,117,109,101,114,105,99,32,114,101,112,114,101,115,101,110,116,97,116,105,111,110,34,41,59,10,0},98),v4+98);f88(v5);
I v6;v6=g3;I v7;v7=(U)v6>8388528?-1:(memcpy(a1+v6,(const uint8_t[]){115,116,97,116,105,99,32,95,78,111,114,101,116,117,114,110,32,118,111,105,100,32,115,116,111,112,40,105,110,116,32,110,41,123,102,112,114,105,110,116,102,40,115,116,100,101,114,114,44,34,86,101,121,114,97,32,116,114,97,112,32,37,100,92,110,34,44,110,41,59,101,120,105,116,40,49,41,59,125,10,0},80),v6+80);f88(v7);
I v8;v8=g3;I v9;v9=(U)v8>8388552?-1:(memcpy(a1+v8,(const uint8_t[]){115,116,97,116,105,99,32,73,32,105,110,100,101,120,79,102,40,73,32,97,44,85,32,110,41,123,105,102,40,40,85,41,97,62,61,110,41,115,116,111,112,40,49,41,59,114,101,116,117,114,110,32,97,59,125,10,0},56),v8+56);f88(v9);
I v10;v10=g3;I v11;v11=(U)v10>8388533?-1:(memcpy(a1+v10,(const uint8_t[]){115,116,97,116,105,99,32,73,32,100,105,118,105,100,101,40,73,32,97,44,73,32,98,41,123,105,102,40,33,98,124,124,40,97,61,61,73,78,84,51,50,95,77,73,78,38,38,98,61,61,45,49,41,41,115,116,111,112,40,50,41,59,114,101,116,117,114,110,32,97,47,98,59,125,10,0},75),v10+75);f88(v11);
I v12;v12=g3;I v13;v13=(U)v12>8388548?-1:(memcpy(a1+v12,(const uint8_t[]){115,116,97,116,105,99,32,73,32,114,101,109,97,105,110,40,73,32,97,44,73,32,98,41,123,105,102,40,33,98,41,115,116,111,112,40,50,41,59,114,101,116,117,114,110,32,98,61,61,45,49,63,48,58,97,37,98,59,125,10,0},60),v12+60);f88(v13);
I v14;v14=g3;I v15;v15=(U)v14>8388512?-1:(memcpy(a1+v14,(const uint8_t[]){115,116,97,116,105,99,32,73,32,116,111,73,110,116,40,68,32,97,41,123,114,101,116,117,114,110,32,105,115,110,97,110,40,97,41,63,48,58,97,62,61,50,49,52,55,52,56,51,54,52,55,46,63,73,78,84,51,50,95,77,65,88,58,97,60,61,45,50,49,52,55,52,56,51,54,52,56,46,63,73,78,84,51,50,95,77,73,78,58,40,73,41,97,59,125,10,0},96),v14+96);f88(v15);
I v16;v16=g3;I v17;v17=(U)v16>8388561?-1:(memcpy(a1+v16,(const uint8_t[]){115,116,97,116,105,99,32,73,32,105,97,98,115,40,73,32,97,41,123,114,101,116,117,114,110,32,97,60,48,63,40,73,41,40,48,117,45,40,85,41,97,41,58,97,59,125,10,0},47),v16+47);f88(v17);
I v18;v18=g3;I v19;v19=(U)v18>8388530?-1:(memcpy(a1+v18,(const uint8_t[]){115,116,97,116,105,99,32,73,32,108,111,119,40,73,32,97,44,73,32,98,41,123,114,101,116,117,114,110,32,97,60,98,63,97,58,98,59,125,115,116,97,116,105,99,32,73,32,104,105,103,104,40,73,32,97,44,73,32,98,41,123,114,101,116,117,114,110,32,97,62,98,63,97,58,98,59,125,10,0},78),v18+78);f88(v19);
I v20;v20=g3;I v21;v21=(U)v20>8388523?-1:(memcpy(a1+v20,(const uint8_t[]){115,116,97,116,105,99,32,68,32,102,76,111,119,40,68,32,97,44,68,32,98,41,123,114,101,116,117,114,110,32,105,115,110,97,110,40,97,41,124,124,105,115,110,97,110,40,98,41,63,78,65,78,58,97,61,61,98,63,40,115,105,103,110,98,105,116,40,97,41,63,97,58,98,41,58,97,60,98,63,97,58,98,59,125,10,0},85),v20+85);f88(v21);
I v22;v22=g3;I v23;v23=(U)v22>8388522?-1:(memcpy(a1+v22,(const uint8_t[]){115,116,97,116,105,99,32,68,32,102,72,105,103,104,40,68,32,97,44,68,32,98,41,123,114,101,116,117,114,110,32,105,115,110,97,110,40,97,41,124,124,105,115,110,97,110,40,98,41,63,78,65,78,58,97,61,61,98,63,40,115,105,103,110,98,105,116,40,97,41,63,98,58,97,41,58,97,62,98,63,97,58,98,59,125,10,0},86),v22+86);f88(v23);
I v24;v24=g3;I v25;v25=(U)v24>8388508?-1:(memcpy(a1+v24,(const uint8_t[]){115,116,97,116,105,99,32,73,32,116,111,112,40,85,32,97,41,123,114,101,116,117,114,110,32,97,63,95,95,98,117,105,108,116,105,110,95,99,108,122,40,97,41,58,51,50,59,125,115,116,97,116,105,99,32,73,32,98,111,116,116,111,109,40,85,32,97,41,123,114,101,116,117,114,110,32,97,63,95,95,98,117,105,108,116,105,110,95,99,116,122,40,97,41,58,51,50,59,125,10,0},100),v24+100);f88(v25);
I v26;v26=g3;I v27;v27=(U)v26>8388504?-1:(memcpy(a1+v26,(const uint8_t[]){115,116,97,116,105,99,32,73,32,98,105,116,115,79,102,40,70,32,97,41,123,73,32,98,59,109,101,109,99,112,121,40,38,98,44,38,97,44,52,41,59,114,101,116,117,114,110,32,98,59,125,115,116,97,116,105,99,32,70,32,102,114,111,109,73,110,116,40,73,32,97,41,123,70,32,98,59,109,101,109,99,112,121,40,38,98,44,38,97,44,52,41,59,114,101,116,117,114,110,32,98,59,125,10,0},104),v26+104);f88(v27);
I v28;I v29;I v30;v30=0;v28=v30;I v31;v31=g13;v29=v31;for(;;){
I v32;v32=v28>=v29;if(v32)break;
{I v33;v33=g3;I v34;v34=(U)v33>8388601?-1:(memcpy(a1+v33,(const uint8_t[]){115,116,97,116,105,99,32,0},7),v33+7);f88(v34);
I v35;v35=indexOf(v28,8192);I v36;v36=a35[v35];I v37;v37=0;I v38;v38=v36==v37;if(v38){
I v39;v39=g3;I v40;v40=(U)v39>8388601?-1:(memcpy(a1+v39,(const uint8_t[]){117,105,110,116,56,95,116,0},7),v39+7);f88(v40);
}else{
I v41;v41=indexOf(v28,8192);I v42;v42=a33[v41];f92(v42);
}

I v43;v43=indexOf(v28,8192);I v44;v44=a38[v43];I v45;v45=0;I v46;v46=v44!=v45;if(v46){
I v47;v47=g3;I v48;v48=(U)v47>8388605?-1:(memcpy(a1+v47,(const uint8_t[]){32,42,97,0},3),v47+3);f88(v48);
f90(v28);
I v49;v49=g3;I v50;v50=(U)v49>8388606?-1:(memcpy(a1+v49,(const uint8_t[]){59,10,0},2),v49+2);f88(v50);
goto next70;
}

I v51;v51=g3;I v52;v52=(U)v51>8388606?-1:(memcpy(a1+v51,(const uint8_t[]){32,97,0},2),v51+2);f88(v52);
f90(v28);
I v53;v53=91;f62(v53);
I v54;v54=indexOf(v28,8192);I v55;v55=a34[v54];f90(v55);
I v56;v56=93;f62(v56);
I v57;v57=g50;I v58;v58=0;I v59;v59=v57>v58;I v60;if(v59){
I v61;v61=g49;I v62;v62=v28==v61;v60=v62;}else{
I v63;v63=0;v60=v63;}
if(v60){
f220();
}

I v64;v64=g3;I v65;v65=(U)v64>8388606?-1:(memcpy(a1+v64,(const uint8_t[]){59,10,0},2),v64+2);f88(v65);
}next70:;
I v66;v66=1;I v67;v67=(I)((U)v28+v66);v28=v67;}

I v68;I v69;I v70;v70=0;v68=v70;I v71;v71=g14;v69=v71;for(;;){
I v72;v72=v68>=v69;if(v72)break;
{I v73;I v74;v74=indexOf(v68,32768);I v75;v75=a17[v74];v73=v75;
I v76;v76=g3;I v77;v77=(U)v76>8388601?-1:(memcpy(a1+v76,(const uint8_t[]){115,116,97,116,105,99,32,0},7),v76+7);f88(v77);
I v78;v78=indexOf(v73,32768);I v79;v79=a11[v78];f92(v79);
I v80;v80=g3;I v81;v81=(U)v80>8388606?-1:(memcpy(a1+v80,(const uint8_t[]){32,103,0},2),v80+2);f88(v81);
f90(v68);
I v82;v82=61;f62(v82);
I v83;v83=indexOf(v73,32768);I v84;v84=a11[v83];I v85;v85=indexOf(v73,32768);D v86;v86=a13[v85];f96(v84,v86);
I v87;v87=g3;I v88;v88=(U)v87>8388606?-1:(memcpy(a1+v87,(const uint8_t[]){59,10,0},2),v87+2);f88(v88);
}next71:;
I v89;v89=1;I v90;v90=(I)((U)v68+v89);v68=v90;}

I v91;I v92;I v93;v93=0;v91=v93;I v94;v94=g11;v92=v94;for(;;){
I v95;v95=v91>=v92;if(v95)break;
{I v96;v96=0;f98(v91,v96);
I v97;v97=g3;I v98;v98=(U)v97>8388606?-1:(memcpy(a1+v97,(const uint8_t[]){59,10,0},2),v97+2);f88(v98);
}next72:;
I v99;v99=1;I v100;v100=(I)((U)v91+v99);v91=v100;}

}
static void f100(void){
I v0;I v1;I v2;v2=1;v0=v2;I v3;v3=g9;I v4;v4=1;I v5;v5=(I)((U)v3+v4);v1=v5;for(;;){
I v6;v6=v0>=v1;if(v6)break;
{I v7;v7=indexOf(v0,32768);I v8;v8=a10[v7];I v9;v9=304;I v10;v10=v8==v9;I v11;if(v10){
I v12;v12=1;v11=v12;}else{
I v13;v13=indexOf(v0,32768);I v14;v14=a10[v13];I v15;v15=297;I v16;v16=v14==v15;v11=v16;}
I v17;if(v11){
I v18;v18=1;v17=v18;}else{
I v19;v19=indexOf(v0,32768);I v20;v20=a10[v19];I v21;v21=295;I v22;v22=v20==v21;v17=v22;}
if(v17){
I v23;I v24;v24=indexOf(v0,32768);I v25;v25=a12[v24];v23=v25;
I v26;v26=indexOf(v23,8192);I v27;v27=a35[v26];I v28;v28=0;I v29;v29=v27==v28;if(v29){
I v30;v30=g3;I v31;v31=(U)v30>8388601?-1:(memcpy(a1+v30,(const uint8_t[]){117,105,110,116,56,95,116,0},7),v30+7);f88(v31);
}else{
I v32;v32=indexOf(v23,8192);I v33;v33=a33[v32];f92(v33);
}

I v34;v34=g3;I v35;v35=(U)v34>8388606?-1:(memcpy(a1+v34,(const uint8_t[]){32,42,0},2),v34+2);f88(v35);
I v36;v36=indexOf(v0,32768);I v37;v37=a8[v36];f97(v37);
I v38;v38=g3;I v39;v39=(U)v38>8388593?-1:(memcpy(a1+v38,(const uint8_t[]){40,118,111,105,100,41,123,114,101,116,117,114,110,32,97,0},15),v38+15);f88(v39);
f90(v23);
I v40;v40=g3;I v41;v41=(U)v40>8388605?-1:(memcpy(a1+v40,(const uint8_t[]){59,125,10,0},3),v40+3);f88(v41);
}

}next73:;
I v42;v42=1;I v43;v43=(I)((U)v0+v42);v0=v43;}

I v44;I v45;I v46;v46=0;v44=v46;I v47;v47=g11;v45=v47;for(;;){
I v48;v48=v44>=v45;if(v48)break;
{I v49;v49=indexOf(v44,8192);I v50;v50=!!a24[v49];if(v50){
I v51;v51=1;f98(v44,v51);
I v52;v52=123;f62(v52);
I v53;v53=indexOf(v44,8192);I v54;v54=a21[v53];I v55;v55=5;I v56;v56=v54!=v55;if(v56){
I v57;v57=g3;I v58;v58=(U)v57>8388601?-1:(memcpy(a1+v57,(const uint8_t[]){114,101,116,117,114,110,32,0},7),v57+7);f88(v58);
}

I v59;v59=102;f62(v59);
f90(v44);
I v60;v60=40;f62(v60);
I v61;I v62;I v63;v63=0;v61=v63;I v64;v64=indexOf(v44,8192);I v65;v65=a20[v64];v62=v65;for(;;){
I v66;v66=v61>=v62;if(v66)break;
{I v67;v67=0;I v68;v68=v61!=v67;if(v68){
I v69;v69=44;f62(v69);
}

f93(v61);
}next75:;
I v70;v70=1;I v71;v71=(I)((U)v61+v70);v61=v71;}

I v72;v72=g3;I v73;v73=(U)v72>8388604?-1:(memcpy(a1+v72,(const uint8_t[]){41,59,125,10,0},4),v72+4);f88(v73);
}

}next74:;
I v74;v74=1;I v75;v75=(I)((U)v44+v74);v44=v75;}

}
static void f101(void){
I v0;v0=g16;I v1;v1=0;I v2;v2=v0<v1;if(v2){
I v3;v3=8014;I v4;v4=f2(v3);
return;
}

I v5;v5=g3;I v6;v6=(U)v5>8388530?-1:(memcpy(a1+v5,(const uint8_t[]){115,116,97,116,105,99,32,95,78,111,114,101,116,117,114,110,32,118,111,105,100,32,98,97,100,40,118,111,105,100,41,123,102,112,117,116,115,40,34,73,110,118,97,108,105,100,32,97,114,103,117,109,101,110,116,115,92,110,34,44,115,116,100,101,114,114,41,59,101,120,105,116,40,50,41,59,125,10,0},78),v5+78);f88(v6);
I v7;v7=g3;I v8;v8=(U)v7>8388522?-1:(memcpy(a1+v7,(const uint8_t[]){115,116,97,116,105,99,32,73,32,97,114,103,73,110,116,40,99,104,97,114,32,42,97,41,123,105,102,40,33,115,116,114,99,109,112,40,97,44,34,116,114,117,101,34,41,41,114,101,116,117,114,110,32,49,59,105,102,40,33,115,116,114,99,109,112,40,97,44,34,102,97,108,115,101,34,41,41,114,101,116,117,114,110,32,48,59,0},86),v7+86);f88(v8);
I v9;v9=g3;I v10;v10=(U)v9>8388519?-1:(memcpy(a1+v9,(const uint8_t[]){105,102,40,33,42,97,124,124,115,116,114,115,112,110,40,97,44,34,43,45,48,49,50,51,52,53,54,55,56,57,34,41,33,61,115,116,114,108,101,110,40,97,41,41,98,97,100,40,41,59,99,104,97,114,32,42,112,59,101,114,114,110,111,61,48,59,108,111,110,103,32,118,61,115,116,114,116,111,108,40,97,44,38,112,44,49,48,41,59,0},89),v9+89);f88(v10);
I v11;v11=g3;I v12;v12=(U)v11>8388543?-1:(memcpy(a1+v11,(const uint8_t[]){105,102,40,101,114,114,110,111,124,124,42,112,124,124,112,61,61,97,124,124,118,60,73,78,84,51,50,95,77,73,78,124,124,118,62,73,78,84,51,50,95,77,65,88,41,98,97,100,40,41,59,114,101,116,117,114,110,32,40,73,41,118,59,125,10,0},65),v11+65);f88(v12);
I v13;v13=g3;I v14;v14=(U)v13>8388518?-1:(memcpy(a1+v13,(const uint8_t[]){115,116,97,116,105,99,32,68,32,97,114,103,82,101,97,108,40,99,104,97,114,32,42,97,44,105,110,116,32,115,105,110,103,108,101,41,123,105,102,40,33,42,97,124,124,115,116,114,115,112,110,40,97,44,34,43,45,48,49,50,51,52,53,54,55,56,57,46,101,69,34,41,33,61,115,116,114,108,101,110,40,97,41,41,98,97,100,40,41,59,0},90),v13+90);f88(v14);
I v15;v15=g3;I v16;v16=(U)v15>8388505?-1:(memcpy(a1+v15,(const uint8_t[]){99,104,97,114,32,42,112,59,68,32,118,61,115,116,114,116,111,100,40,97,44,38,112,41,59,105,102,40,42,112,124,124,112,61,61,97,124,124,33,105,115,102,105,110,105,116,101,40,118,41,124,124,40,115,105,110,103,108,101,38,38,102,97,98,115,40,118,41,62,61,48,120,49,46,102,102,102,102,102,102,112,49,50,55,41,41,98,97,100,40,41,59,114,101,116,117,114,110,32,118,59,125,10,0},103),v15+103);f88(v16);
I v17;I v18;v18=g16;I v19;v19=indexOf(v18,8192);I v20;v20=a20[v19];v17=v20;
I v21;I v22;v22=g16;I v23;v23=indexOf(v22,8192);I v24;v24=a19[v23];v21=v24;
I v25;I v26;v26=g16;I v27;v27=indexOf(v26,8192);I v28;v28=a21[v27];v25=v28;
I v29;I v30;v30=0;v29=v30;
I v31;I v32;I v33;v33=0;v31=v33;v32=v17;for(;;){
I v34;v34=v31>=v32;if(v34)break;
{I v35;v35=(I)((U)v21+v31);I v36;v36=indexOf(v35,32768);I v37;v37=!!a30[v36];I v38;v38=!(v37);if(v38){
I v39;v39=1;I v40;v40=(I)((U)v29+v39);v29=v40;
}

}next76:;
I v41;v41=1;I v42;v42=(I)((U)v31+v41);v31=v42;}

I v43;v43=g3;I v44;v44=(U)v43>8388578?-1:(memcpy(a1+v43,(const uint8_t[]){105,110,116,32,109,97,105,110,40,105,110,116,32,110,44,99,104,97,114,32,42,42,97,41,123,105,102,40,110,60,0},30),v43+30);f88(v44);
I v45;v45=1;I v46;v46=(I)((U)v29+v45);f90(v46);
I v47;v47=g3;I v48;v48=(U)v47>8388604?-1:(memcpy(a1+v47,(const uint8_t[]){124,124,110,62,0},4),v47+4);f88(v48);
I v49;v49=1;I v50;v50=(I)((U)v17+v49);f90(v50);
I v51;v51=g3;I v52;v52=(U)v51>8388601?-1:(memcpy(a1+v51,(const uint8_t[]){41,98,97,100,40,41,59,0},7),v51+7);f88(v52);
I v53;v53=5;I v54;v54=v25!=v53;if(v54){
f92(v25);
I v55;v55=g3;I v56;v56=(U)v55>8388600?-1:(memcpy(a1+v55,(const uint8_t[]){32,114,101,115,117,108,116,61,0},8),v55+8);f88(v56);
}

I v57;v57=102;f62(v57);
I v58;v58=g16;f90(v58);
I v59;v59=40;f62(v59);
I v60;I v61;I v62;v62=0;v60=v62;v61=v17;for(;;){
I v63;v63=v60>=v61;if(v63)break;
{I v64;I v65;v65=(I)((U)v21+v60);v64=v65;
I v66;I v67;v67=indexOf(v64,32768);I v68;v68=a29[v67];v66=v68;
I v69;v69=0;I v70;v70=v60!=v69;if(v70){
I v71;v71=44;f62(v71);
}

I v72;v72=indexOf(v64,32768);I v73;v73=!!a30[v72];if(v73){
I v74;v74=g3;I v75;v75=(U)v74>8388606?-1:(memcpy(a1+v74,(const uint8_t[]){110,62,0},2),v74+2);f88(v75);
I v76;v76=1;I v77;v77=(I)((U)v60+v76);f90(v77);
I v78;v78=63;f62(v78);
}

I v79;v79=1;I v80;v80=v66==v79;I v81;if(v80){
I v82;v82=1;v81=v82;}else{
I v83;v83=2;I v84;v84=v66==v83;v81=v84;}
if(v81){
I v85;v85=g3;I v86;v86=(U)v85>8388599?-1:(memcpy(a1+v85,(const uint8_t[]){97,114,103,73,110,116,40,97,91,0},9),v85+9);f88(v86);
}else{
I v87;v87=g3;I v88;v88=(U)v87>8388598?-1:(memcpy(a1+v87,(const uint8_t[]){97,114,103,82,101,97,108,40,97,91,0},10),v87+10);f88(v88);
}

I v89;v89=1;I v90;v90=(I)((U)v60+v89);f90(v90);
I v91;v91=93;f62(v91);
I v92;v92=3;I v93;v93=v66==v92;I v94;if(v93){
I v95;v95=1;v94=v95;}else{
I v96;v96=4;I v97;v97=v66==v96;v94=v97;}
if(v94){
I v98;v98=44;f62(v98);
I v99;v99=3;I v100;v100=v66==v99;I v101;if(v100){
I v102;v102=49;v101=v102;}else{
I v103;v103=48;v101=v103;}
f62(v101);
}

I v104;v104=41;f62(v104);
I v105;v105=indexOf(v64,32768);I v106;v106=!!a30[v105];if(v106){
I v107;v107=58;f62(v107);
I v108;v108=indexOf(v64,32768);D v109;v109=a31[v108];f96(v66,v109);
}

}next77:;
I v110;v110=1;I v111;v111=(I)((U)v60+v110);v60=v111;}

I v112;v112=g3;I v113;v113=(U)v112>8388606?-1:(memcpy(a1+v112,(const uint8_t[]){41,59,0},2),v112+2);f88(v113);
I v114;v114=1;I v115;v115=v25==v114;if(v115){
I v116;v116=g3;I v117;v117=(U)v116>8388581?-1:(memcpy(a1+v116,(const uint8_t[]){112,114,105,110,116,102,40,34,37,100,92,110,34,44,40,105,110,116,41,114,101,115,117,108,116,41,59,0},27),v116+27);f88(v117);
}

I v118;v118=2;I v119;v119=v25==v118;if(v119){
I v120;v120=g3;I v121;v121=(U)v120>8388580?-1:(memcpy(a1+v120,(const uint8_t[]){112,117,116,115,40,114,101,115,117,108,116,63,34,116,114,117,101,34,58,34,102,97,108,115,101,34,41,59,0},28),v120+28);f88(v121);
}

I v122;v122=3;I v123;v123=v25==v122;if(v123){
I v124;v124=g3;I v125;v125=(U)v124>8388581?-1:(memcpy(a1+v124,(const uint8_t[]){112,114,105,110,116,102,40,34,37,46,57,103,92,110,34,44,40,68,41,114,101,115,117,108,116,41,59,0},27),v124+27);f88(v125);
}

I v126;v126=4;I v127;v127=v25==v126;if(v127){
I v128;v128=g3;I v129;v129=(U)v128>8388583?-1:(memcpy(a1+v128,(const uint8_t[]){112,114,105,110,116,102,40,34,37,46,49,55,103,92,110,34,44,114,101,115,117,108,116,41,59,0},25),v128+25);f88(v129);
}

I v130;v130=g3;I v131;v131=(U)v130>8388597?-1:(memcpy(a1+v130,(const uint8_t[]){114,101,116,117,114,110,32,48,59,125,10,0},11),v130+11);f88(v131);
}
static I f102(I v0,I v1,I v2,I v3){
I v4;I v5;v5=f36(v0);I v6;if(v5){
I v7;v7=2;v6=v7;}else{
v6=v1;}
I v8;v8=f21(v6);v4=v8;
f95(v4);
I v9;v9=415;I v10;v10=v0==v9;I v11;if(v10){
I v12;v12=1;v11=v12;}else{
I v13;v13=416;I v14;v14=v0==v13;v11=v14;}
I v15;if(v11){
I v16;v16=1;v15=v16;}else{
I v17;v17=1;I v18;v18=v1==v17;I v19;if(v18){
I v20;v20=47;I v21;v21=v0==v20;I v22;if(v21){
I v23;v23=1;v22=v23;}else{
I v24;v24=37;I v25;v25=v0==v24;v22=v25;}
v19=v22;}else{
I v26;v26=0;v19=v26;}
v15=v19;}
if(v15){
I v27;v27=415;I v28;v28=v0==v27;I v29;if(v28){
I v30;v30=1;I v31;v31=v1==v30;v29=v31;}else{
I v32;v32=0;v29=v32;}
if(v29){
I v33;v33=g3;I v34;v34=(U)v33>8388604?-1:(memcpy(a1+v33,(const uint8_t[]){108,111,119,40,0},4),v33+4);f88(v34);
}else{
I v35;v35=416;I v36;v36=v0==v35;I v37;if(v36){
I v38;v38=1;I v39;v39=v1==v38;v37=v39;}else{
I v40;v40=0;v37=v40;}
if(v37){
I v41;v41=g3;I v42;v42=(U)v41>8388603?-1:(memcpy(a1+v41,(const uint8_t[]){104,105,103,104,40,0},5),v41+5);f88(v42);
}else{
I v43;v43=415;I v44;v44=v0==v43;if(v44){
I v45;v45=g3;I v46;v46=(U)v45>8388603?-1:(memcpy(a1+v45,(const uint8_t[]){102,76,111,119,40,0},5),v45+5);f88(v46);
}else{
I v47;v47=416;I v48;v48=v0==v47;if(v48){
I v49;v49=g3;I v50;v50=(U)v49>8388602?-1:(memcpy(a1+v49,(const uint8_t[]){102,72,105,103,104,40,0},6),v49+6);f88(v50);
}else{
I v51;v51=47;I v52;v52=v0==v51;if(v52){
I v53;v53=g3;I v54;v54=(U)v53>8388601?-1:(memcpy(a1+v53,(const uint8_t[]){100,105,118,105,100,101,40,0},7),v53+7);f88(v54);
}else{
I v55;v55=g3;I v56;v56=(U)v55>8388601?-1:(memcpy(a1+v55,(const uint8_t[]){114,101,109,97,105,110,40,0},7),v55+7);f88(v56);
}
}
}
}
}

f93(v2);
I v57;v57=44;f62(v57);
f93(v3);
I v58;v58=41;f62(v58);
}else{
I v59;I v60;v60=263;I v61;v61=v0==v60;I v62;if(v61){
I v63;v63=1;v62=v63;}else{
I v64;v64=264;I v65;v65=v0==v64;v62=v65;}
I v66;if(v62){
I v67;v67=1;v66=v67;}else{
I v68;v68=265;I v69;v69=v0==v68;v66=v69;}
v59=v66;
I v70;I v71;v71=1;I v72;v72=v1==v71;I v73;if(v72){
I v74;v74=43;I v75;v75=v0==v74;I v76;if(v75){
I v77;v77=1;v76=v77;}else{
I v78;v78=45;I v79;v79=v0==v78;v76=v79;}
I v80;if(v76){
I v81;v81=1;v80=v81;}else{
I v82;v82=42;I v83;v83=v0==v82;v80=v83;}
I v84;if(v80){
I v85;v85=1;v84=v85;}else{
I v86;v86=263;I v87;v87=v0==v86;v84=v87;}
I v88;if(v84){
I v89;v89=1;v88=v89;}else{
I v90;v90=265;I v91;v91=v0==v90;v88=v91;}
v73=v88;}else{
I v92;v92=0;v73=v92;}
v70=v73;
if(v70){
I v93;v93=g3;I v94;v94=(U)v93>8388601?-1:(memcpy(a1+v93,(const uint8_t[]){40,73,41,40,40,85,41,0},7),v93+7);f88(v94);
}

f93(v2);
I v95;v95=259;I v96;v96=v0==v95;if(v96){
I v97;v97=g3;I v98;v98=(U)v97>8388606?-1:(memcpy(a1+v97,(const uint8_t[]){61,61,0},2),v97+2);f88(v98);
}else{
I v99;v99=260;I v100;v100=v0==v99;if(v100){
I v101;v101=g3;I v102;v102=(U)v101>8388606?-1:(memcpy(a1+v101,(const uint8_t[]){33,61,0},2),v101+2);f88(v102);
}else{
I v103;v103=261;I v104;v104=v0==v103;if(v104){
I v105;v105=g3;I v106;v106=(U)v105>8388606?-1:(memcpy(a1+v105,(const uint8_t[]){60,61,0},2),v105+2);f88(v106);
}else{
I v107;v107=262;I v108;v108=v0==v107;if(v108){
I v109;v109=g3;I v110;v110=(U)v109>8388606?-1:(memcpy(a1+v109,(const uint8_t[]){62,61,0},2),v109+2);f88(v110);
}else{
I v111;v111=263;I v112;v112=v0==v111;if(v112){
I v113;v113=g3;I v114;v114=(U)v113>8388606?-1:(memcpy(a1+v113,(const uint8_t[]){60,60,0},2),v113+2);f88(v114);
}else{
if(v59){
I v115;v115=g3;I v116;v116=(U)v115>8388606?-1:(memcpy(a1+v115,(const uint8_t[]){62,62,0},2),v115+2);f88(v116);
}else{
f62(v0);
}
}
}
}
}
}

if(v59){
I v117;v117=40;f62(v117);
}

f93(v3);
if(v59){
I v118;v118=g3;I v119;v119=(U)v118>8388604?-1:(memcpy(a1+v118,(const uint8_t[]){38,51,49,41,0},4),v118+4);f88(v119);
}

if(v70){
I v120;v120=41;f62(v120);
}

}

I v121;v121=59;f62(v121);
return v4;
stop(4);}
static I f103(I v0,I v1,I v2,I v3){
I v4;I v5;v5=f21(v2);v4=v5;
f95(v4);
I v6;v6=33;I v7;v7=v0==v6;if(v7){
I v8;v8=g3;I v9;v9=(U)v8>8388606?-1:(memcpy(a1+v8,(const uint8_t[]){33,40,0},2),v8+2);f88(v9);
}else{
I v10;v10=126;I v11;v11=v0==v10;if(v11){
I v12;v12=g3;I v13;v13=(U)v12>8388606?-1:(memcpy(a1+v12,(const uint8_t[]){126,40,0},2),v12+2);f88(v13);
}else{
I v14;v14=454;I v15;v15=v0==v14;I v16;if(v15){
I v17;v17=1;I v18;v18=v1==v17;v16=v18;}else{
I v19;v19=0;v16=v19;}
if(v16){
I v20;v20=g3;I v21;v21=(U)v20>8388598?-1:(memcpy(a1+v20,(const uint8_t[]){40,73,41,40,48,117,45,40,85,41,0},10),v20+10);f88(v21);
}else{
I v22;v22=454;I v23;v23=v0==v22;if(v23){
I v24;v24=g3;I v25;v25=(U)v24>8388606?-1:(memcpy(a1+v24,(const uint8_t[]){45,40,0},2),v24+2);f88(v25);
}else{
I v26;v26=411;I v27;v27=v0==v26;if(v27){
I v28;v28=g3;I v29;v29=(U)v28>8388605?-1:(memcpy(a1+v28,(const uint8_t[]){33,33,40,0},3),v28+3);f88(v29);
}else{
I v30;v30=410;I v31;v31=v0==v30;if(v31){
I v32;v32=g3;I v33;v33=(U)v32>8388602?-1:(memcpy(a1+v32,(const uint8_t[]){116,111,73,110,116,40,0},6),v32+6);f88(v33);
}else{
I v34;v34=412;I v35;v35=v0==v34;if(v35){
I v36;v36=g3;I v37;v37=(U)v36>8388604?-1:(memcpy(a1+v36,(const uint8_t[]){40,70,41,40,0},4),v36+4);f88(v37);
}else{
I v38;v38=413;I v39;v39=v0==v38;if(v39){
I v40;v40=g3;I v41;v41=(U)v40>8388604?-1:(memcpy(a1+v40,(const uint8_t[]){40,68,41,40,0},4),v40+4);f88(v41);
}else{
I v42;v42=414;I v43;v43=v0==v42;I v44;if(v43){
I v45;v45=1;I v46;v46=v1==v45;v44=v46;}else{
I v47;v47=0;v44=v47;}
if(v44){
I v48;v48=g3;I v49;v49=(U)v48>8388603?-1:(memcpy(a1+v48,(const uint8_t[]){105,97,98,115,40,0},5),v48+5);f88(v49);
}else{
I v50;v50=414;I v51;v51=v0==v50;if(v51){
I v52;v52=g3;I v53;v53=(U)v52>8388603?-1:(memcpy(a1+v52,(const uint8_t[]){102,97,98,115,40,0},5),v52+5);f88(v53);
}else{
I v54;v54=422;I v55;v55=v0==v54;if(v55){
I v56;v56=g3;I v57;v57=(U)v56>8388601?-1:(memcpy(a1+v56,(const uint8_t[]){98,105,116,115,79,102,40,0},7),v56+7);f88(v57);
}else{
I v58;v58=423;I v59;v59=v0==v58;if(v59){
I v60;v60=g3;I v61;v61=(U)v60>8388600?-1:(memcpy(a1+v60,(const uint8_t[]){102,114,111,109,73,110,116,40,0},8),v60+8);f88(v61);
}else{
I v62;v62=421;I v63;v63=v0==v62;if(v63){
I v64;v64=g3;I v65;v65=(U)v64>8388589?-1:(memcpy(a1+v64,(const uint8_t[]){95,95,98,117,105,108,116,105,110,95,112,111,112,99,111,117,110,116,40,0},19),v64+19);f88(v65);
}else{
I v66;v66=419;I v67;v67=v0==v66;if(v67){
I v68;v68=g3;I v69;v69=(U)v68>8388604?-1:(memcpy(a1+v68,(const uint8_t[]){116,111,112,40,0},4),v68+4);f88(v69);
}else{
I v70;v70=420;I v71;v71=v0==v70;if(v71){
I v72;v72=g3;I v73;v73=(U)v72>8388601?-1:(memcpy(a1+v72,(const uint8_t[]){98,111,116,116,111,109,40,0},7),v72+7);f88(v73);
}else{
I v74;v74=426;I v75;v75=v0==v74;if(v75){
I v76;v76=g3;I v77;v77=(U)v76>8388603?-1:(memcpy(a1+v76,(const uint8_t[]){99,101,105,108,40,0},5),v76+5);f88(v77);
}else{
I v78;v78=425;I v79;v79=v0==v78;if(v79){
I v80;v80=g3;I v81;v81=(U)v80>8388602?-1:(memcpy(a1+v80,(const uint8_t[]){102,108,111,111,114,40,0},6),v80+6);f88(v81);
}else{
I v82;v82=427;I v83;v83=v0==v82;if(v83){
I v84;v84=g3;I v85;v85=(U)v84>8388602?-1:(memcpy(a1+v84,(const uint8_t[]){116,114,117,110,99,40,0},6),v84+6);f88(v85);
}else{
I v86;v86=428;I v87;v87=v0==v86;if(v87){
I v88;v88=g3;I v89;v89=(U)v88>8388598?-1:(memcpy(a1+v88,(const uint8_t[]){110,101,97,114,98,121,105,110,116,40,0},10),v88+10);f88(v89);
}else{
I v90;v90=424;I v91;v91=v0==v90;I v92;if(v91){
I v93;v93=3;I v94;v94=v1==v93;v92=v94;}else{
I v95;v95=0;v92=v95;}
if(v92){
I v96;v96=g3;I v97;v97=(U)v96>8388602?-1:(memcpy(a1+v96,(const uint8_t[]){115,113,114,116,102,40,0},6),v96+6);f88(v97);
}else{
I v98;v98=424;I v99;v99=v0==v98;if(v99){
I v100;v100=g3;I v101;v101=(U)v100>8388603?-1:(memcpy(a1+v100,(const uint8_t[]){115,113,114,116,40,0},5),v100+5);f88(v101);
}else{
I v102;v102=8001;I v103;v103=f2(v102);
}
}
}
}
}
}
}
}
}
}
}
}
}
}
}
}
}
}
}
}
}

f93(v3);
I v104;v104=g3;I v105;v105=(U)v104>8388606?-1:(memcpy(a1+v104,(const uint8_t[]){41,59,0},2),v104+2);f88(v105);
return v4;
stop(4);}
static I f104(I v0,I v1,I v2,I v3){
I v4;v4=!(v2);I v5;v5=!(v4);v2=v5;I v6;I v7;if(v2){
I v8;v8=1;v7=v8;}else{
I v9;v9=2;v7=v9;}
I v10;v10=f21(v7);v6=v10;
I v11;I v12;v12=indexOf(v1,196608);I v13;v13=a5[v12];v11=v13;
I v14;I v15;v15=indexOf(v1,196608);I v16;v16=a3[v15];v14=v16;
f95(v6);
I v17;v17=0;I v18;v18=v11==v17;if(v18){
I v19;v19=g3;I v20;v20=(U)v19>8388605?-1:(memcpy(a1+v19,(const uint8_t[]){40,85,41,0},3),v19+3);f88(v20);
f93(v3);
I v21;v21=g3;I v22;v22=(U)v21>8388606?-1:(memcpy(a1+v21,(const uint8_t[]){60,61,0},2),v21+2);f88(v22);
I v23;v23=indexOf(v0,8192);I v24;v24=a34[v23];f90(v24);
I v25;v25=63;f62(v25);
if(v2){
f93(v3);
}else{
I v26;v26=49;f62(v26);
}

I v27;v27=58;f62(v27);
I v28;if(v2){
I v29;v29=-1;v28=v29;}else{
I v30;v30=0;v28=v30;}
f90(v28);
I v31;v31=59;f62(v31);
return v6;
}

I v32;v32=indexOf(v0,8192);I v33;v33=a34[v32];I v34;v34=v11>v33;if(v34){
I v35;if(v2){
I v36;v36=-1;v35=v36;}else{
I v37;v37=0;v35=v37;}
f90(v35);
I v38;v38=59;f62(v38);
return v6;
}

I v39;v39=g3;I v40;v40=(U)v39>8388605?-1:(memcpy(a1+v39,(const uint8_t[]){40,85,41,0},3),v39+3);f88(v40);
f93(v3);
I v41;v41=62;f62(v41);
I v42;v42=indexOf(v0,8192);I v43;v43=a34[v42];I v44;v44=(I)((U)v43-v11);f90(v44);
if(v2){
I v45;v45=g3;I v46;v46=(U)v45>8388595?-1:(memcpy(a1+v45,(const uint8_t[]){63,45,49,58,40,109,101,109,99,112,121,40,97,0},13),v45+13);f88(v46);
}else{
I v47;v47=g3;I v48;v48=(U)v47>8388596?-1:(memcpy(a1+v47,(const uint8_t[]){63,48,58,33,109,101,109,99,109,112,40,97,0},12),v47+12);f88(v48);
}

f90(v0);
I v49;v49=43;f62(v49);
f93(v3);
I v50;v50=g3;I v51;v51=(U)v50>8388589?-1:(memcpy(a1+v50,(const uint8_t[]){44,40,99,111,110,115,116,32,117,105,110,116,56,95,116,91,93,41,123,0},19),v50+19);f88(v51);
I v52;I v53;I v54;v54=0;v52=v54;v53=v11;for(;;){
I v55;v55=v52>=v53;if(v55)break;
{I v56;v56=(I)((U)v14+v52);I v57;v57=indexOf(v56,1048576);I v58;v58=a7[v57];f90(v58);
I v59;v59=44;f62(v59);
}next78:;
I v60;v60=1;I v61;v61=(I)((U)v52+v60);v52=v61;}

I v62;v62=g3;I v63;v63=(U)v62>8388605?-1:(memcpy(a1+v62,(const uint8_t[]){48,125,44,0},3),v62+3);f88(v63);
f90(v11);
I v64;v64=41;f62(v64);
if(v2){
I v65;v65=44;f62(v65);
f93(v3);
I v66;v66=43;f62(v66);
f90(v11);
I v67;v67=41;f62(v67);
}

I v68;v68=59;f62(v68);
return v6;
stop(4);}
static I f105(I v0){
I v1;v1=434;I v2;v2=v0==v1;I v3;if(v2){
I v4;v4=1;v3=v4;}else{
I v5;v5=417;I v6;v6=v0==v5;v3=v6;}
if(v3){
I v7;v7=3;return v7;
}

I v8;v8=415;I v9;v9=v0==v8;I v10;if(v9){
I v11;v11=1;v10=v11;}else{
I v12;v12=416;I v13;v13=v0==v12;v10=v13;}
I v14;if(v10){
I v15;v15=1;v14=v15;}else{
I v16;v16=478;I v17;v17=v0==v16;v14=v17;}
I v18;if(v14){
I v19;v19=1;v18=v19;}else{
I v20;v20=477;I v21;v21=v0==v20;v18=v21;}
if(v18){
I v22;v22=2;return v22;
}

I v23;v23=1;return v23;
stop(4);}
static void f106(void){
I v0;v0=0;g29=v0;
I v1;I v2;I v3;v3=0;v1=v3;I v4;v4=13;v2=v4;for(;;){
I v5;v5=v1>=v2;if(v5)break;
{I v6;v6=indexOf(v1,13);I v7;v7=-1;a57[v6]=v7;
}next79:;
I v8;v8=1;I v9;v9=(I)((U)v1+v8);v1=v9;}

I v10;I v11;I v12;v12=0;v10=v12;I v13;v13=g11;v11=v13;for(;;){
I v14;v14=v10>=v11;if(v14)break;
{I v15;I v16;I v17;v17=indexOf(v10,8192);I v18;v18=a22[v17];v15=v18;I v19;v19=indexOf(v10,8192);I v20;v20=a23[v19];v16=v20;for(;;){
I v21;v21=v15>=v16;if(v21)break;
{I v22;v22=indexOf(v15,196608);I v23;v23=a2[v22];I v24;v24=256;I v25;v25=v23!=v24;I v26;if(v25){
I v27;v27=1;v26=v27;}else{
I v28;v28=1;I v29;v29=(I)((U)v15+v28);I v30;v30=indexOf(v29,196608);I v31;v31=a2[v30];I v32;v32=40;I v33;v33=v31!=v32;I v34;if(v33){
I v35;v35=1;I v36;v36=(I)((U)v15-v35);I v37;v37=indexOf(v36,196608);I v38;v38=a2[v37];I v39;v39=271;I v40;v40=v38!=v39;v34=v40;}else{
I v41;v41=0;v34=v41;}
v26=v34;}
if(v26){
goto next81;
}

I v42;I v43;v43=indexOf(v15,196608);I v44;v44=a4[v43];I v45;v45=indexOf(v15,196608);I v46;v46=a3[v45];I v47;v47=(I)((U)v44-v46);v42=v47;
I v48;v48=3;I v49;v49=v42<v48;I v50;if(v49){
I v51;v51=1;v50=v51;}else{
I v52;v52=5;I v53;v53=v42>v52;v50=v53;}
if(v50){
goto next81;
}

I v54;I v55;v55=f16(v15);v54=v55;
I v56;v56=470;I v57;v57=v54>=v56;I v58;if(v57){
I v59;v59=482;I v60;v60=v54<=v59;v58=v60;}else{
I v61;v61=0;v58=v61;}
I v62;if(v58){
I v63;v63=470;I v64;v64=(I)((U)v54-v63);I v65;v65=indexOf(v64,13);I v66;v66=a57[v65];I v67;v67=0;I v68;v68=v66<v67;v62=v68;}else{
I v69;v69=0;v62=v69;}
if(v62){
I v70;v70=470;I v71;v71=(I)((U)v54-v70);I v72;v72=indexOf(v71,13);I v73;v73=g29;a57[v72]=v73;
I v74;v74=g29;I v75;v75=indexOf(v74,13);a56[v75]=v15;
I v76;v76=g29;I v77;v77=1;I v78;v78=(I)((U)v76+v77);g29=v78;
}

}next81:;
I v79;v79=1;I v80;v80=(I)((U)v15+v79);v15=v80;}

}next80:;
I v81;v81=1;I v82;v82=(I)((U)v10+v81);v10=v82;}

}
static void f107(void){
I v0;I v1;I v2;v2=0;v0=v2;I v3;v3=g29;v1=v3;for(;;){
I v4;v4=v0>=v1;if(v4)break;
{I v5;I v6;v6=indexOf(v0,13);I v7;v7=a56[v6];I v8;v8=f16(v7);I v9;v9=f105(v8);v5=v9;
I v10;v10=96;f62(v10);
f62(v5);
I v11;I v12;I v13;v13=0;v11=v13;v12=v5;for(;;){
I v14;v14=v11>=v12;if(v14)break;
{I v15;v15=124;f62(v15);
}next83:;
I v16;v16=1;I v17;v17=(I)((U)v11+v16);v11=v17;}

I v18;v18=1;f62(v18);
I v19;v19=124;f62(v19);
}next82:;
I v20;v20=1;I v21;v21=(I)((U)v0+v20);v0=v21;}

}
static void f108(void){
I v0;v0=g29;I v1;v1=0;I v2;v2=v0==v1;if(v2){
return;
}

I v3;I v4;v4=2;I v5;v5=g29;I v6;v6=f69(v4,v5);v3=v6;
I v7;I v8;I v9;v9=0;v7=v9;I v10;v10=g29;v8=v10;for(;;){
I v11;v11=v7>=v8;if(v11)break;
{I v12;v12=4;f62(v12);
I v13;v13=g3;I v14;v14=(U)v13>8388604?-1:(memcpy(a1+v13,(const uint8_t[]){109,97,116,104,0},4),v13+4);f88(v14);
I v15;v15=indexOf(v7,13);I v16;v16=a56[v15];I v17;v17=0;f74(v16,v17,v7);
}next84:;
I v18;v18=1;I v19;v19=(I)((U)v7+v18);v7=v19;}

f67(v3);
}
static I f109(I v0){
I v1;I v2;v2=indexOf(v0,8192);I v3;v3=a47[v2];v1=v3;
I v4;I v5;v5=indexOf(v0,8192);I v6;v6=a43[v5];I v7;v7=f307(v6);v4=v7;
I v8;v8=!!g4;I v9;v9=!(v8);I v10;if(v9){
I v11;v11=3;I v12;v12=v1==v11;v10=v12;}else{
I v13;v13=0;v10=v13;}
if(v10){
I v14;v14=187;f62(v14);
}

I v15;I v16;v16=0;v15=v16;
I v17;v17=indexOf(v0,8192);I v18;v18=a44[v17];I v19;v19=0;I v20;v20=v18!=v19;if(v20){
I v21;v21=indexOf(v0,8192);I v22;v22=a44[v21];I v23;v23=f307(v22);v15=v23;
I v24;v24=!!g4;I v25;v25=!(v24);I v26;if(v25){
I v27;v27=3;I v28;v28=v1==v27;v26=v28;}else{
I v29;v29=0;v26=v29;}
if(v26){
I v30;v30=187;f62(v30);
}

}

I v31;v31=!!g4;I v32;v32=!(v31);if(v32){
I v33;I v34;v34=indexOf(v0,8192);I v35;v35=a41[v34];I v36;v36=470;I v37;v37=(I)((U)v35-v36);I v38;v38=indexOf(v37,13);I v39;v39=a57[v38];v33=v39;
I v40;v40=0;I v41;v41=v33<v40;if(v41){
I v42;v42=8001;I v43;v43=indexOf(v0,8192);I v44;v44=a42[v43];I v45;v45=f1(v42,v44);return v45;
}

I v46;v46=16;f62(v46);
f63(v33);
I v47;v47=3;I v48;v48=v1==v47;if(v48){
I v49;v49=182;f62(v49);
}

I v50;v50=0;return v50;
}

I v51;I v52;v52=f21(v1);v51=v52;
f95(v51);
I v53;I v54;v54=indexOf(v0,8192);I v55;v55=a42[v54];v53=v55;
I v56;I v57;I v58;v58=indexOf(v53,196608);I v59;v59=a3[v58];v56=v59;I v60;v60=indexOf(v53,196608);I v61;v61=a4[v60];v57=v61;for(;;){
I v62;v62=v56>=v57;if(v62)break;
{I v63;v63=indexOf(v56,1048576);I v64;v64=a0[v63];f62(v64);
}next85:;
I v65;v65=1;I v66;v66=(I)((U)v56+v65);v56=v66;}

I v67;v67=40;f62(v67);
f93(v4);
I v68;v68=indexOf(v0,8192);I v69;v69=a44[v68];I v70;v70=0;I v71;v71=v69!=v70;if(v71){
I v72;v72=44;f62(v72);
f93(v15);
}

I v73;v73=g3;I v74;v74=(U)v73>8388606?-1:(memcpy(a1+v73,(const uint8_t[]){41,59,0},2),v73+2);f88(v74);
return v51;
stop(4);}
static I f110(I v0){
I v1;I v2;v2=indexOf(v0,8192);I v3;v3=a47[v2];v1=v3;
I v4;I v5;v5=indexOf(v0,8192);I v6;v6=a41[v5];v4=v6;
I v7;I v8;v8=indexOf(v0,8192);I v9;v9=a43[v8];I v10;v10=f307(v9);v7=v10;
I v11;v11=437;I v12;v12=v4==v11;if(v12){
I v13;v13=!!g4;I v14;v14=!(v13);if(v14){
f298(v1);
}

I v15;v15=45;I v16;v16=425;I v17;v17=f300(v16,v1,v1,v7);I v18;v18=f299(v15,v1,v7,v17);return v18;
}

I v19;v19=434;I v20;v20=v4==v19;if(v20){
I v21;I v22;v22=f21(v1);v21=v22;
f291(v21,v7);
I v23;I v24;v24=f290(v21);v23=v24;
I v25;I v26;v26=45;I v27;v27=indexOf(v0,8192);I v28;v28=a44[v27];I v29;v29=f307(v28);I v30;v30=f290(v21);I v31;v31=f299(v26,v1,v29,v30);v25=v31;
I v32;I v33;v33=42;I v34;v34=indexOf(v0,8192);I v35;v35=a45[v34];I v36;v36=f307(v35);I v37;v37=f299(v33,v1,v25,v36);v32=v37;
I v38;v38=43;I v39;v39=f299(v38,v1,v23,v32);return v39;
}

I v40;I v41;v41=416;D v42;v42=0x0.0000000000000p-1022;I v43;v43=f289(v1,v42);I v44;v44=f299(v41,v1,v7,v43);v40=v44;
I v45;I v46;v46=415;D v47;v47=0x1.0000000000000p0;I v48;v48=f289(v1,v47);I v49;v49=f299(v46,v1,v40,v48);v45=v49;
I v50;v50=435;I v51;v51=v4==v50;if(v51){
return v45;
}

I v52;I v53;v53=f21(v1);v52=v53;
f291(v52,v45);
I v54;I v55;v55=42;I v56;v56=f290(v52);I v57;v57=f290(v52);I v58;v58=f299(v55,v1,v56,v57);v54=v58;
I v59;D v60;v60=0x1.8000000000000p1;I v61;v61=f289(v1,v60);v59=v61;
I v62;I v63;v63=42;D v64;v64=0x1.0000000000000p1;I v65;v65=f289(v1,v64);I v66;v66=f290(v52);I v67;v67=f299(v63,v1,v65,v66);v62=v67;
I v68;v68=42;I v69;v69=45;I v70;v70=f299(v69,v1,v59,v62);I v71;v71=f299(v68,v1,v54,v70);return v71;
stop(4);}
static void f111(void){
I v0;I v1;v1=f7();v0=v1;
I v2;v2=61;f6(v2);
I v3;I v4;v4=g7;I v5;v5=indexOf(v4,196608);I v6;v6=a3[v5];v3=v6;
I v7;I v8;v8=f4();I v9;v9=256;I v10;v10=v8==v9;I v11;if(v10){
I v12;v12=g7;I v13;v13=indexOf(v12,196608);I v14;v14=a4[v13];I v15;v15=(I)((U)v14-v3);I v16;v16=10;I v17;v17=v15==v16;v11=v17;}else{
I v18;v18=0;v11=v18;}
I v19;if(v11){
I v20;v20=(U)v3>1048566?0:!memcmp(a0+v3,(const uint8_t[]){120,111,114,115,104,105,102,116,51,50,0},10);v19=v20;}else{
I v21;v21=0;v19=v21;}
v7=v19;
if(v7){
I v22;v22=g7;I v23;v23=1;I v24;v24=(I)((U)v22+v23);g7=v24;
I v25;v25=40;f6(v25);
}

I v26;I v27;v27=1;I v28;v28=f53(v27);v26=v28;
if(v7){
I v29;v29=41;f6(v29);
}

I v30;I v31;v31=298;I v32;v32=1;I v33;v33=g14;I v34;v34=0;I v35;v35=f19(v0,v31,v32,v33,v34);v30=v35;
I v36;v36=g0;I v37;v37=0;I v38;v38=v36!=v37;if(v38){
return;
}

I v39;v39=indexOf(v30,32768);I v40;v40=toInt(v7);a15[v39]=v40;
D v41;I v42;v42=indexOf(v26,8192);D v43;v43=a48[v42];v41=v43;
I v44;v44=indexOf(v30,32768);I v45;if(v7){
D v46;v46=0x0.0000000000000p-1022;I v47;v47=v41==v46;v45=v47;}else{
I v48;v48=0;v45=v48;}
D v49;if(v45){
D v50;v50=0x1.0000000000000p0;v49=v50;}else{
v49=v41;}
a13[v44]=v49;
I v51;v51=g14;I v52;v52=indexOf(v51,32768);a17[v52]=v30;
I v53;v53=g14;I v54;v54=1;I v55;v55=(I)((U)v53+v54);g14=v55;
}
static I f112(I v0,I v1){
I v2;v2=46;f6(v2);
I v3;v3=303;I v4;v4=f5(v3);if(v4){
I v5;v5=450;I v6;v6=0;I v7;v7=0;I v8;v8=1;I v9;v9=f30(v5,v0,v1,v6,v7,v8);return v9;
}

I v10;I v11;v11=f7();v10=v11;
I v12;I v13;v13=indexOf(v10,196608);I v14;v14=a3[v13];v12=v14;
I v15;I v16;v16=indexOf(v10,196608);I v17;v17=a4[v16];I v18;v18=(I)((U)v17-v12);v15=v18;
I v19;I v20;v20=0;v19=v20;
I v21;I v22;v22=1;v21=v22;
I v23;v23=4;I v24;v24=v15==v23;I v25;if(v24){
I v26;v26=(U)v12>1048572?0:!memcmp(a0+v12,(const uint8_t[]){110,101,120,116,0},4);v25=v26;}else{
I v27;v27=0;v25=v27;}
if(v25){
I v28;v28=491;v19=v28;
}

I v29;v29=4;I v30;v30=v15==v29;I v31;if(v30){
I v32;v32=(U)v12>1048572?0:!memcmp(a0+v12,(const uint8_t[]){114,101,97,108,0},4);v31=v32;}else{
I v33;v33=0;v31=v33;}
if(v31){
I v34;v34=492;v19=v34;
I v35;v35=3;v21=v35;
}

I v36;v36=4;I v37;v37=v15==v36;I v38;if(v37){
I v39;v39=(U)v12>1048572?0:!memcmp(a0+v12,(const uint8_t[]){115,101,101,100,0},4);v38=v39;}else{
I v40;v40=0;v38=v40;}
if(v38){
I v41;v41=490;v19=v41;
I v42;v42=5;v21=v42;
}

I v43;v43=3;I v44;v44=v15==v43;I v45;if(v44){
I v46;v46=(U)v12>1048573?0:!memcmp(a0+v12,(const uint8_t[]){105,110,116,0},3);v45=v46;}else{
I v47;v47=0;v45=v47;}
if(v45){
I v48;v48=493;v19=v48;
}

I v49;v49=6;I v50;v50=v15==v49;I v51;if(v50){
I v52;v52=(U)v12>1048570?0:!memcmp(a0+v12,(const uint8_t[]){99,104,97,110,99,101,0},6);v51=v52;}else{
I v53;v53=0;v51=v53;}
if(v51){
I v54;v54=494;v19=v54;
I v55;v55=2;v21=v55;
}

I v56;v56=6;I v57;v57=v15==v56;I v58;if(v57){
I v59;v59=(U)v12>1048570?0:!memcmp(a0+v12,(const uint8_t[]){115,105,103,110,101,100,0},6);v58=v59;}else{
I v60;v60=0;v58=v60;}
if(v58){
I v61;v61=495;v19=v61;
I v62;v62=3;v21=v62;
}

I v63;v63=4;I v64;v64=v15==v63;I v65;if(v64){
I v66;v66=(U)v12>1048572?0:!memcmp(a0+v12,(const uint8_t[]){114,111,108,108,0},4);v65=v66;}else{
I v67;v67=0;v65=v67;}
if(v65){
I v68;v68=496;v19=v68;
}

I v69;v69=4;I v70;v70=v15==v69;I v71;if(v70){
I v72;v72=(U)v12>1048572?0:!memcmp(a0+v12,(const uint8_t[]){112,105,99,107,0},4);v71=v72;}else{
I v73;v73=0;v71=v73;}
if(v71){
I v74;v74=497;v19=v74;
}

I v75;v75=7;I v76;v76=v15==v75;I v77;if(v76){
I v78;v78=(U)v12>1048569?0:!memcmp(a0+v12,(const uint8_t[]){115,104,117,102,102,108,101,0},7);v77=v78;}else{
I v79;v79=0;v77=v79;}
if(v77){
I v80;v80=498;v19=v80;
I v81;v81=5;v21=v81;
}

I v82;v82=0;I v83;v83=v19==v82;if(v83){
I v84;v84=8001;I v85;v85=f1(v84,v10);return v85;
}

I v86;v86=40;f6(v86);
I v87;I v88;v88=0;v87=v88;
I v89;I v90;v90=0;v89=v90;
I v91;v91=497;I v92;v92=v19==v91;I v93;if(v92){
I v94;v94=1;v93=v94;}else{
I v95;v95=498;I v96;v96=v19==v95;v93=v96;}
if(v93){
I v97;I v98;v98=f7();v97=v98;
I v99;I v100;v100=f18(v97);v99=v100;
I v101;v101=indexOf(v99,32768);I v102;v102=a10[v101];I v103;v103=304;I v104;v104=v102!=v103;if(v104){
I v105;v105=8007;I v106;v106=f1(v105,v97);return v106;
}

I v107;v107=indexOf(v99,32768);I v108;v108=a12[v107];v89=v108;
I v109;v109=497;I v110;v110=v19==v109;if(v110){
I v111;v111=indexOf(v89,8192);I v112;v112=a33[v111];v21=v112;
}

I v113;v113=44;I v114;v114=f5(v113);
}

I v115;v115=493;I v116;v116=v19==v115;I v117;if(v116){
I v118;v118=1;v117=v118;}else{
I v119;v119=490;I v120;v120=v19==v119;v117=v120;}
I v121;if(v117){
I v122;v122=1;v121=v122;}else{
I v123;v123=494;I v124;v124=v19==v123;v121=v124;}
I v125;if(v121){
I v126;v126=1;v125=v126;}else{
I v127;v127=496;I v128;v128=v19==v127;v125=v128;}
if(v125){
I v129;v129=0;I v130;v130=f44(v129);v87=v130;
I v131;v131=493;I v132;v132=v19==v131;if(v132){
I v133;v133=44;f6(v133);
I v134;v134=0;I v135;v135=f44(v134);v89=v135;
}

I v136;v136=44;I v137;v137=f5(v136);
}

I v138;v138=41;f6(v138);
I v139;v139=f30(v19,v0,v87,v89,v1,v21);return v139;
stop(4);}
static I f113(I v0,I v1,I v2){
I v3;v3=1;I v4;v4=1;D v5;v5=(D)(v2);I v6;v6=f289(v4,v5);I v7;v7=f299(v0,v3,v1,v6);return v7;stop(4);}
static I f114(I v0,I v1,I v2){
I v3;I v4;v4=f290(v0);v3=v4;
I v5;I v6;v6=f290(v0);I v7;v7=f113(v1,v6,v2);v5=v7;
I v8;v8=94;I v9;v9=1;I v10;v10=f299(v8,v9,v3,v5);return v10;
stop(4);}
static void f115(I v0){
I v1;v1=259;I v2;v2=f290(v0);I v3;v3=0;I v4;v4=f113(v1,v2,v3);I v5;v5=5;f301(v4,v5);
I v6;v6=1;D v7;v7=0x1.0000000000000p0;I v8;v8=f289(v6,v7);f291(v0,v8);
f303();
}
static I f116(I v0){
I v1;I v2;v2=1;I v3;v3=f21(v2);v1=v3;
I v4;I v5;v5=f292(v0);v4=v5;
I v6;v6=indexOf(v0,32768);I v7;v7=a15[v6];I v8;v8=0;I v9;v9=v7!=v8;if(v9){
f291(v1,v4);
f115(v1);
I v10;v10=263;I v11;v11=13;I v12;v12=f114(v1,v10,v11);f291(v1,v12);
I v13;v13=265;I v14;v14=17;I v15;v15=f114(v1,v13,v14);f291(v1,v15);
I v16;v16=263;I v17;v17=5;I v18;v18=f114(v1,v16,v17);f291(v1,v18);
I v19;v19=f290(v1);f293(v0,v19);
I v20;v20=f290(v1);return v20;
}

I v21;I v22;v22=42;I v23;v23=747796405;I v24;v24=f113(v22,v4,v23);v21=v24;
I v25;v25=45;I v26;v26=1403630843;I v27;v27=f113(v25,v21,v26);f291(v1,v27);
I v28;v28=f290(v1);f293(v0,v28);
I v29;I v30;v30=f290(v1);v29=v30;
I v31;I v32;v32=43;I v33;v33=265;I v34;v34=f290(v1);I v35;v35=28;I v36;v36=f113(v33,v34,v35);I v37;v37=4;I v38;v38=f113(v32,v36,v37);v31=v38;
I v39;I v40;v40=265;I v41;v41=1;I v42;v42=f299(v40,v41,v29,v31);v39=v42;
I v43;I v44;v44=94;I v45;v45=1;I v46;v46=f290(v1);I v47;v47=f299(v44,v45,v39,v46);v43=v47;
I v48;v48=42;I v49;v49=277803737;I v50;v50=f113(v48,v43,v49);f291(v1,v50);
I v51;v51=265;I v52;v52=22;I v53;v53=f114(v1,v51,v52);return v53;
stop(4);}
static I f117(I v0){
I v1;I v2;v2=265;I v3;v3=f116(v0);I v4;v4=8;I v5;v5=f113(v2,v3,v4);v1=v5;
I v6;I v7;v7=412;I v8;v8=1;I v9;v9=3;I v10;v10=f300(v7,v8,v9,v1);v6=v10;
I v11;v11=42;I v12;v12=3;I v13;v13=3;D v14;v14=0x1.0000000000000p-24;I v15;v15=f289(v13,v14);I v16;v16=f299(v11,v12,v6,v15);return v16;
stop(4);}
static void f118(void){
I v0;v0=!!g4;if(v0){
I v1;v1=g3;I v2;v2=(U)v1>8388600?-1:(memcpy(a1+v1,(const uint8_t[]){102,111,114,40,59,59,41,123,0},8),v1+8);f88(v2);
}else{
I v3;v3=2;f62(v3);
I v4;v4=64;f62(v4);
I v5;v5=3;f62(v5);
I v6;v6=64;f62(v6);
}

}
static void f119(void){
I v0;v0=!!g4;if(v0){
I v1;v1=125;f62(v1);
}else{
I v2;v2=12;f62(v2);
I v3;v3=0;f62(v3);
I v4;v4=11;f62(v4);
I v5;v5=11;f62(v5);
}

}
static I f120(I v0,I v1,I v2){
I v3;I v4;v4=261;I v5;v5=1;I v6;v6=f290(v2);I v7;v7=f290(v1);I v8;v8=f299(v4,v5,v6,v7);v3=v8;
I v9;v9=5;f301(v3,v9);
I v10;v10=!!g4;if(v10){
I v11;v11=g3;I v12;v12=(U)v11>8388600?-1:(memcpy(a1+v11,(const uint8_t[]){115,116,111,112,40,53,41,59,0},8),v11+8);f88(v12);
}else{
I v13;v13=0;f62(v13);
}

f303();
I v14;I v15;v15=1;I v16;v16=f21(v15);v14=v16;
I v17;I v18;v18=1;I v19;v19=f21(v18);v17=v19;
I v20;v20=45;I v21;v21=1;I v22;v22=f290(v2);I v23;v23=f290(v1);I v24;v24=f299(v20,v21,v22,v23);f291(v14,v24);
I v25;v25=60;I v26;v26=f290(v14);I v27;v27=0;I v28;v28=f113(v25,v26,v27);I v29;v29=5;f301(v28,v29);
f118();
I v30;v30=f116(v0);f291(v17,v30);
I v31;I v32;v32=262;I v33;v33=1;I v34;v34=f290(v17);I v35;v35=f290(v1);I v36;v36=f299(v32,v33,v34,v35);v31=v36;
I v37;I v38;v38=60;I v39;v39=1;I v40;v40=f290(v17);I v41;v41=f290(v2);I v42;v42=f299(v38,v39,v40,v41);v37=v42;
I v43;v43=38;I v44;v44=1;I v45;v45=f299(v43,v44,v31,v37);f317(v45);
f119();
f302();
I v46;I v47;v47=1;I v48;v48=f21(v47);v46=v48;
I v49;I v50;v50=1;D v51;v51=0x1.fffffffc00000p30;I v52;v52=f289(v50,v51);v49=v52;
I v53;I v54;v54=43;I v55;v55=37;I v56;v56=1;I v57;v57=f290(v14);I v58;v58=f299(v55,v56,v49,v57);I v59;v59=1;I v60;v60=f113(v54,v58,v59);v53=v60;
I v61;v61=37;I v62;v62=1;I v63;v63=f290(v14);I v64;v64=f299(v61,v62,v53,v63);f291(v46,v64);
f118();
I v65;v65=265;I v66;v66=f116(v0);I v67;v67=1;I v68;v68=f113(v65,v66,v67);f291(v17,v68);
I v69;v69=262;I v70;v70=1;I v71;v71=f290(v17);I v72;v72=f290(v46);I v73;v73=f299(v69,v70,v71,v72);f317(v73);
f119();
I v74;I v75;v75=f290(v1);v74=v75;
I v76;I v77;v77=37;I v78;v78=1;I v79;v79=f290(v17);I v80;v80=f290(v14);I v81;v81=f299(v77,v78,v79,v80);v76=v81;
I v82;v82=43;I v83;v83=1;I v84;v84=f299(v82,v83,v74,v76);f291(v17,v84);
f303();
I v85;v85=f290(v17);return v85;
stop(4);}
static I f121(I v0,I v1){
I v2;I v3;v3=f290(v1);v2=v3;
I v4;v4=!!g4;I v5;v5=!(v4);if(v5){
I v6;v6=1;f83(v0,v6);
}

return v2;
stop(4);}
static I f122(I v0,I v1,I v2){
I v3;I v4;v4=indexOf(v2,8192);I v5;v5=a33[v4];v3=v5;
I v6;I v7;v7=1;I v8;v8=f21(v7);v6=v8;
I v9;I v10;v10=1;I v11;v11=f21(v10);v9=v11;
I v12;v12=1;D v13;v13=0x0.0000000000000p-1022;I v14;v14=f289(v12,v13);f291(v6,v14);
I v15;v15=1;I v16;v16=indexOf(v2,8192);I v17;v17=a34[v16];D v18;v18=(D)(v17);I v19;v19=f289(v15,v18);f291(v9,v19);
I v20;v20=497;I v21;v21=v0==v20;if(v21){
I v22;I v23;v23=1;I v24;v24=f21(v23);v22=v24;
I v25;v25=f120(v1,v6,v9);f291(v22,v25);
I v26;v26=f121(v2,v22);I v27;v27=f296(v2,v26);return v27;
}

f118();
I v28;v28=261;I v29;v29=f290(v9);I v30;v30=1;I v31;v31=f113(v28,v29,v30);f317(v31);
I v32;I v33;v33=1;I v34;v34=f21(v33);v32=v34;
I v35;v35=f120(v1,v6,v9);f291(v32,v35);
I v36;v36=45;I v37;v37=f290(v9);I v38;v38=1;I v39;v39=f113(v36,v37,v38);f291(v9,v39);
I v40;I v41;v41=f21(v3);v40=v41;
I v42;v42=f121(v2,v9);I v43;v43=f296(v2,v42);f291(v40,v43);
I v44;I v45;v45=f121(v2,v9);v44=v45;
I v46;v46=f121(v2,v32);I v47;v47=f296(v2,v46);f297(v2,v44,v47);
I v48;v48=f121(v2,v32);I v49;v49=f290(v40);f297(v2,v48,v49);
f119();
I v50;v50=0;return v50;
stop(4);}
static I f123(I v0){
I v1;I v2;v2=indexOf(v0,8192);I v3;v3=a41[v2];v1=v3;
I v4;I v5;v5=indexOf(v0,8192);I v6;v6=a45[v5];v4=v6;
I v7;v7=498;I v8;v8=v1==v7;I v9;if(v8){
I v10;v10=1;v9=v10;}else{
I v11;v11=497;I v12;v12=v1==v11;v9=v12;}
if(v9){
I v13;v13=indexOf(v0,8192);I v14;v14=a44[v13];I v15;v15=f122(v1,v4,v14);return v15;
}

I v16;v16=495;I v17;v17=v1==v16;if(v17){
I v18;I v19;v19=42;I v20;v20=3;I v21;v21=f117(v4);I v22;v22=3;D v23;v23=0x1.0000000000000p1;I v24;v24=f289(v22,v23);I v25;v25=f299(v19,v20,v21,v24);v18=v25;
I v26;v26=45;I v27;v27=3;I v28;v28=3;D v29;v29=0x1.0000000000000p0;I v30;v30=f289(v28,v29);I v31;v31=f299(v26,v27,v18,v30);return v31;
}

I v32;v32=491;I v33;v33=v1==v32;if(v33){
I v34;v34=f116(v4);return v34;
}

I v35;v35=492;I v36;v36=v1==v35;if(v36){
I v37;v37=f117(v4);return v37;
}

I v38;I v39;v39=494;I v40;v40=v1==v39;I v41;if(v40){
I v42;v42=3;v41=v42;}else{
I v43;v43=1;v41=v43;}
I v44;v44=f21(v41);v38=v44;
I v45;v45=indexOf(v0,8192);I v46;v46=a43[v45];I v47;v47=f307(v46);f291(v38,v47);
I v48;v48=494;I v49;v49=v1==v48;if(v49){
I v50;v50=60;I v51;v51=3;I v52;v52=f117(v4);I v53;v53=f290(v38);I v54;v54=f299(v50,v51,v52,v53);return v54;
}

I v55;v55=490;I v56;v56=v1==v55;if(v56){
I v57;v57=indexOf(v4,32768);I v58;v58=a15[v57];I v59;v59=0;I v60;v60=v58!=v59;if(v60){
f115(v38);
}

I v61;v61=f290(v38);f293(v4,v61);
I v62;v62=0;return v62;
}

I v63;v63=496;I v64;v64=v1==v63;if(v64){
I v65;I v66;v66=1;I v67;v67=f21(v66);v65=v67;
I v68;v68=1;D v69;v69=0x0.0000000000000p-1022;I v70;v70=f289(v68,v69);f291(v65,v70);
I v71;v71=43;I v72;v72=f120(v4,v65,v38);I v73;v73=1;I v74;v74=f113(v71,v72,v73);return v74;
}

I v75;I v76;v76=1;I v77;v77=f21(v76);v75=v77;
I v78;v78=indexOf(v0,8192);I v79;v79=a44[v78];I v80;v80=f307(v79);f291(v75,v80);
I v81;v81=f120(v4,v38,v75);return v81;
stop(4);}
static void f124(void){
I v0;I v1;v1=f7();v0=v1;
I v2;v2=91;f6(v2);
I v3;I v4;v4=1;I v5;v5=f53(v4);v3=v5;
I v6;I v7;v7=indexOf(v3,8192);D v8;v8=a48[v7];I v9;v9=toInt(v8);v6=v9;
I v10;v10=93;f6(v10);
I v11;v11=0;I v12;v12=v6<=v11;if(v12){
I v13;v13=8012;I v14;v14=f1(v13,v0);
return;
}

I v15;I v16;v16=297;I v17;v17=2;I v18;v18=g13;I v19;v19=0;I v20;v20=f19(v0,v16,v17,v18,v19);v15=v20;
I v21;v21=indexOf(v15,32768);a15[v21]=v6;
I v22;v22=1;I v23;v23=1;I v24;v24=(I)((U)v6-v23);I v25;v25=7;I v26;v26=(I)((U)v24>>(v25&31));I v27;v27=1;I v28;v28=(I)((U)v26+v27);I v29;v29=4;I v30;v30=(I)((U)v28*v29);I v31;v31=0;f23(v0,v22,v30,v31);
}
static I f125(I v0,I v1){
I v2;v2=46;I v3;v3=f5(v2);if(v3){
I v4;I v5;v5=f7();v4=v5;
I v6;I v7;v7=indexOf(v4,196608);I v8;v8=a3[v7];v6=v8;
I v9;v9=indexOf(v4,196608);I v10;v10=a4[v9];I v11;v11=(I)((U)v10-v6);I v12;v12=3;I v13;v13=v11!=v12;I v14;if(v13){
I v15;v15=1;v14=v15;}else{
I v16;v16=(U)v6>1048573?0:!memcmp(a0+v6,(const uint8_t[]){108,101,110,0},3);I v17;v17=!(v16);v14=v17;}
if(v14){
I v18;v18=8006;I v19;v19=f1(v18,v4);return v19;
}

I v20;v20=1;I v21;v21=indexOf(v1,32768);I v22;v22=a15[v21];D v23;v23=(D)(v22);I v24;v24=f31(v0,v20,v23);return v24;
}

I v25;v25=91;I v26;v26=f5(v25);if(v26){
I v27;I v28;v28=0;I v29;v29=f44(v28);v27=v29;
I v30;v30=93;f6(v30);
I v31;v31=440;I v32;v32=0;I v33;v33=2;I v34;v34=f30(v31,v0,v27,v1,v32,v33);return v34;
}

I v35;v35=439;I v36;v36=0;I v37;v37=0;I v38;v38=1;I v39;v39=f30(v35,v0,v1,v36,v37,v38);return v39;
stop(4);}
static I f126(I v0,I v1){
I v2;I v3;v3=0;v2=v3;
I v4;v4=0;I v5;v5=v1==v4;if(v5){
I v6;I v7;v7=f7();v6=v7;
I v8;v8=f18(v6);I v9;v9=f196(v8);v2=v9;
I v10;v10=44;I v11;v11=f5(v10);
I v12;v12=41;f6(v12);
I v13;v13=indexOf(v2,32768);I v14;v14=a10[v13];I v15;v15=297;I v16;v16=v14!=v15;if(v16){
I v17;v17=8007;I v18;v18=f1(v17,v6);return v18;
}

}else{
I v19;v19=indexOf(v1,8192);I v20;v20=a41[v19];I v21;v21=439;I v22;v22=v20!=v21;if(v22){
I v23;v23=8007;I v24;v24=f1(v23,v0);return v24;
}

I v25;v25=indexOf(v1,8192);I v26;v26=a43[v25];v2=v26;
}

I v27;v27=438;I v28;v28=0;I v29;v29=0;I v30;v30=1;I v31;v31=f30(v27,v0,v2,v28,v29,v30);return v31;
stop(4);}
static I f127(I v0){
I v1;v1=indexOf(v0,32768);I v2;v2=a15[v1];return v2;stop(4);}
static I f128(I v0){
I v1;v1=f127(v0);I v2;v2=1;I v3;v3=(I)((U)v1-v2);I v4;v4=5;I v5;v5=(I)((U)v3>>(v4&31));I v6;v6=1;I v7;v7=(I)((U)v5+v6);return v7;stop(4);}
static I f129(I v0){
I v1;v1=1;D v2;v2=(D)(v0);I v3;v3=f289(v1,v2);return v3;stop(4);}
static I f130(I v0){
I v1;I v2;v2=indexOf(v0,8192);I v3;v3=a43[v2];v1=v3;
I v4;I v5;v5=1;I v6;v6=f21(v5);v4=v6;
I v7;v7=f307(v1);f291(v4,v7);
I v8;v8=indexOf(v1,8192);I v9;v9=!!a49[v8];I v10;v10=!(v9);if(v10){
I v11;I v12;v12=indexOf(v0,8192);I v13;v13=a44[v12];I v14;v14=f127(v13);v11=v14;
I v15;v15=!!g4;if(v15){
I v16;v16=g3;I v17;v17=(U)v16>8388600?-1:(memcpy(a1+v16,(const uint8_t[]){105,110,100,101,120,79,102,40,0},8),v16+8);f88(v17);
f93(v4);
I v18;v18=44;f62(v18);
f90(v11);
I v19;v19=g3;I v20;v20=(U)v19>8388606?-1:(memcpy(a1+v19,(const uint8_t[]){41,59,0},2),v19+2);f88(v20);
}else{
f79(v4);
f71(v11);
I v21;v21=79;f62(v21);
I v22;v22=4;f62(v22);
I v23;v23=64;f62(v23);
I v24;v24=0;f62(v24);
I v25;v25=11;f62(v25);
}

}

return v4;
stop(4);}
static I f131(I v0,I v1){
I v2;I v3;v3=f290(v1);v2=v3;
I v4;v4=!!g4;I v5;v5=!(v4);if(v5){
I v6;v6=indexOf(v0,32768);I v7;v7=a12[v6];I v8;v8=1;f83(v7,v8);
}

return v2;
stop(4);}
static I f132(I v0,I v1){
I v2;v2=indexOf(v0,32768);I v3;v3=a12[v2];I v4;v4=f131(v0,v1);I v5;v5=f296(v3,v4);return v5;stop(4);}
static I f133(I v0,I v1){
I v2;I v3;v3=265;I v4;v4=1;I v5;v5=f290(v1);I v6;v6=5;I v7;v7=f129(v6);I v8;v8=f299(v3,v4,v5,v7);v2=v8;
I v9;v9=!!g4;I v10;v10=!(v9);if(v10){
I v11;v11=indexOf(v0,32768);I v12;v12=a12[v11];I v13;v13=1;f83(v12,v13);
}

return v2;
stop(4);}
static I f134(I v0){
I v1;I v2;v2=f130(v0);v1=v2;
I v3;I v4;v4=indexOf(v0,8192);I v5;v5=a44[v4];v3=v5;
I v6;I v7;v7=indexOf(v3,32768);I v8;v8=a12[v7];I v9;v9=f133(v3,v1);I v10;v10=f296(v8,v9);v6=v10;
I v11;I v12;v12=265;I v13;v13=1;I v14;v14=f290(v1);I v15;v15=f299(v12,v13,v6,v14);v11=v15;
I v16;v16=38;I v17;v17=1;I v18;v18=1;I v19;v19=f129(v18);I v20;v20=f299(v16,v17,v11,v19);return v20;
stop(4);}
static void f135(I v0,I v1){
I v2;I v3;v3=indexOf(v0,8192);I v4;v4=a44[v3];v2=v4;
I v5;I v6;v6=f130(v0);v5=v6;
I v7;I v8;v8=2;I v9;v9=f21(v8);v7=v9;
I v10;v10=f307(v1);f291(v7,v10);
I v11;I v12;v12=f133(v2,v5);v11=v12;
I v13;I v14;v14=indexOf(v2,32768);I v15;v15=a12[v14];I v16;v16=f133(v2,v5);I v17;v17=f296(v15,v16);v13=v17;
I v18;I v19;v19=263;I v20;v20=1;I v21;v21=1;I v22;v22=f129(v21);I v23;v23=f290(v5);I v24;v24=f299(v19,v20,v22,v23);v18=v24;
I v25;I v26;v26=38;I v27;v27=1;I v28;v28=126;I v29;v29=1;I v30;v30=1;I v31;v31=f300(v28,v29,v30,v18);I v32;v32=f299(v26,v27,v13,v31);v25=v32;
I v33;I v34;v34=263;I v35;v35=1;I v36;v36=f290(v7);I v37;v37=f290(v5);I v38;v38=f299(v34,v35,v36,v37);v33=v38;
I v39;v39=indexOf(v2,32768);I v40;v40=a12[v39];I v41;v41=124;I v42;v42=1;I v43;v43=f299(v41,v42,v25,v33);f297(v40,v11,v43);
}
static void f136(void){
I v0;v0=!!g4;if(v0){
I v1;v1=g3;I v2;v2=(U)v1>8388600?-1:(memcpy(a1+v1,(const uint8_t[]){102,111,114,40,59,59,41,123,0},8),v1+8);f88(v2);
}else{
I v3;v3=2;f62(v3);
I v4;v4=64;f62(v4);
I v5;v5=3;f62(v5);
I v6;v6=64;f62(v6);
}

}
static void f137(void){
I v0;v0=!!g4;if(v0){
I v1;v1=125;f62(v1);
}else{
I v2;v2=12;f62(v2);
I v3;v3=0;f62(v3);
I v4;v4=11;f62(v4);
I v5;v5=11;f62(v5);
}

}
static void f138(I v0){
I v1;v1=43;I v2;v2=1;I v3;v3=f290(v0);I v4;v4=1;I v5;v5=f129(v4);I v6;v6=f299(v1,v2,v3,v5);f291(v0,v6);
}
static I f139(I v0){
I v1;I v2;v2=1;I v3;v3=f21(v2);v1=v3;
I v4;v4=0;I v5;v5=f129(v4);f291(v1,v5);
f136();
I v6;v6=262;I v7;v7=1;I v8;v8=f290(v1);I v9;v9=f128(v0);I v10;v10=f129(v9);I v11;v11=f299(v6,v7,v8,v10);f317(v11);
return v1;
stop(4);}
static I f140(I v0,I v1,I v2){
I v3;I v4;v4=f127(v0);I v5;v5=31;I v6;v6=v4&v5;v3=v6;
I v7;v7=0;I v8;v8=v3==v7;if(v8){
return v2;
}

I v9;I v10;v10=1;I v11;v11=f21(v10);v9=v11;
f291(v9,v2);
I v12;v12=259;I v13;v13=1;I v14;v14=f290(v1);I v15;v15=f128(v0);I v16;v16=1;I v17;v17=(I)((U)v15-v16);I v18;v18=f129(v17);I v19;v19=f299(v12,v13,v14,v18);I v20;v20=5;f301(v19,v20);
I v21;I v22;v22=-1;I v23;v23=32;I v24;v24=(I)((U)v23-v3);I v25;v25=(I)((U)v22>>(v24&31));v21=v25;
I v26;v26=38;I v27;v27=1;I v28;v28=f290(v9);I v29;v29=f129(v21);I v30;v30=f299(v26,v27,v28,v29);f291(v9,v30);
f303();
I v31;v31=f290(v9);return v31;
stop(4);}
static I f141(I v0){
I v1;I v2;v2=1;I v3;v3=f21(v2);v1=v3;
I v4;v4=0;I v5;v5=f129(v4);f291(v1,v5);
I v6;I v7;v7=f139(v0);v6=v7;
I v8;I v9;v9=f132(v0,v6);I v10;v10=f140(v0,v6,v9);v8=v10;
I v11;I v12;v12=421;I v13;v13=1;I v14;v14=1;I v15;v15=f300(v12,v13,v14,v8);v11=v15;
I v16;v16=43;I v17;v17=1;I v18;v18=f290(v1);I v19;v19=f299(v16,v17,v11,v18);f291(v1,v19);
f138(v6);
f137();
I v20;v20=f290(v1);return v20;
stop(4);}
static I f142(I v0,I v1,I v2,I v3){
I v4;v4=g0;I v5;v5=0;I v6;v6=v4!=v5;if(v6){
I v7;v7=0;return v7;
}

I v8;I v9;v9=indexOf(v0,8192);I v10;v10=a41[v9];v8=v10;
I v11;v11=96;I v12;v12=v3>=v11;if(v12){
I v13;v13=8002;I v14;v14=indexOf(v0,8192);I v15;v15=a42[v14];I v16;v16=f1(v13,v15);return v16;
}

I v17;v17=439;I v18;v18=v8==v17;if(v18){
I v19;I v20;v20=indexOf(v0,8192);I v21;v21=a43[v20];v19=v21;
I v22;v22=f127(v19);I v23;v23=f127(v1);I v24;v24=v22!=v23;if(v24){
I v25;v25=8007;I v26;v26=indexOf(v0,8192);I v27;v27=a42[v26];I v28;v28=f1(v25,v27);return v28;
}

I v29;v29=f132(v19,v2);return v29;
}

I v30;v30=33;I v31;v31=v8==v30;I v32;if(v31){
I v33;v33=1;v32=v33;}else{
I v34;v34=126;I v35;v35=v8==v34;v32=v35;}
if(v32){
I v36;v36=126;I v37;v37=1;I v38;v38=1;I v39;v39=indexOf(v0,8192);I v40;v40=a43[v39];I v41;v41=1;I v42;v42=(I)((U)v3+v41);I v43;v43=f142(v40,v1,v2,v42);I v44;v44=f300(v36,v37,v38,v43);return v44;
}

I v45;v45=38;I v46;v46=v8==v45;I v47;if(v46){
I v48;v48=1;v47=v48;}else{
I v49;v49=124;I v50;v50=v8==v49;v47=v50;}
I v51;if(v47){
I v52;v52=1;v51=v52;}else{
I v53;v53=94;I v54;v54=v8==v53;v51=v54;}
if(v51){
I v55;I v56;v56=indexOf(v0,8192);I v57;v57=a43[v56];I v58;v58=1;I v59;v59=(I)((U)v3+v58);I v60;v60=f142(v57,v1,v2,v59);v55=v60;
I v61;I v62;v62=indexOf(v0,8192);I v63;v63=a44[v62];I v64;v64=1;I v65;v65=(I)((U)v3+v64);I v66;v66=f142(v63,v1,v2,v65);v61=v66;
I v67;v67=1;I v68;v68=f299(v8,v67,v55,v61);return v68;
}

I v69;v69=8007;I v70;v70=indexOf(v0,8192);I v71;v71=a42[v70];I v72;v72=f1(v69,v71);return v72;
stop(4);}
static void f143(I v0,I v1){
I v2;v2=61;I v3;v3=v1!=v2;I v4;if(v3){
I v5;v5=550;I v6;v6=v1!=v5;v4=v6;}else{
I v7;v7=0;v4=v7;}
I v8;if(v4){
I v9;v9=636;I v10;v10=v1!=v9;v8=v10;}else{
I v11;v11=0;v8=v11;}
I v12;if(v8){
I v13;v13=606;I v14;v14=v1!=v13;v12=v14;}else{
I v15;v15=0;v12=v15;}
if(v12){
I v16;v16=8007;I v17;v17=f2(v16);
return;
}

I v18;I v19;v19=0;I v20;v20=f44(v19);v18=v20;
I v21;v21=g0;I v22;v22=0;I v23;v23=v21!=v22;if(v23){
return;
}

I v24;I v25;v25=f139(v0);v24=v25;
I v26;I v27;v27=f131(v0,v24);v26=v27;
I v28;I v29;v29=0;v28=v29;
I v30;v30=61;I v31;v31=v1!=v30;if(v31){
I v32;v32=f132(v0,v24);v28=v32;
}

I v33;I v34;v34=0;I v35;v35=f142(v18,v0,v24,v34);v33=v35;
I v36;v36=61;I v37;v37=v1!=v36;if(v37){
I v38;v38=512;I v39;v39=(I)((U)v1-v38);I v40;v40=1;I v41;v41=f299(v39,v40,v28,v33);v33=v41;
}

I v42;v42=indexOf(v0,32768);I v43;v43=a12[v42];I v44;v44=f140(v0,v24,v33);f297(v43,v26,v44);
f138(v24);
f137();
}
static void f144(I v0,I v1){
I v2;I v3;v3=1;I v4;v4=f21(v3);v2=v4;
I v5;I v6;v6=1;I v7;v7=f21(v6);v5=v7;
I v8;I v9;v9=1;I v10;v10=f21(v9);v8=v10;
I v11;v11=0;I v12;v12=f129(v11);f291(v5,v12);
I v13;v13=0;I v14;v14=f129(v13);f291(v8,v14);
I v15;v15=400;I v16;v16=1;I v17;v17=0;I v18;v18=f19(v0,v15,v16,v2,v17);
f316();
f136();
I v19;v19=f290(v8);f317(v19);
I v20;v20=262;I v21;v21=1;I v22;v22=f290(v5);I v23;v23=f128(v1);I v24;v24=f129(v23);I v25;v25=f299(v20,v21,v22,v24);f317(v25);
I v26;v26=f132(v1,v5);I v27;v27=f140(v1,v5,v26);f291(v8,v27);
f138(v5);
f137();
I v28;v28=33;I v29;v29=1;I v30;v30=2;I v31;v31=f290(v8);I v32;v32=f300(v28,v29,v30,v31);f317(v32);
I v33;I v34;v34=45;I v35;v35=1;I v36;v36=f290(v5);I v37;v37=1;I v38;v38=f129(v37);I v39;v39=f299(v34,v35,v36,v38);v33=v39;
I v40;I v41;v41=263;I v42;v42=1;I v43;v43=5;I v44;v44=f129(v43);I v45;v45=f299(v41,v42,v33,v44);v40=v45;
I v46;I v47;v47=420;I v48;v48=1;I v49;v49=1;I v50;v50=f290(v8);I v51;v51=f300(v47,v48,v49,v50);v46=v51;
I v52;v52=43;I v53;v53=1;I v54;v54=f299(v52,v53,v40,v46);f291(v2,v54);
I v55;I v56;v56=f290(v8);v55=v56;
I v57;I v58;v58=45;I v59;v59=1;I v60;v60=f290(v8);I v61;v61=1;I v62;v62=f129(v61);I v63;v63=f299(v58,v59,v60,v62);v57=v63;
I v64;v64=38;I v65;v65=1;I v66;v66=f299(v64,v65,v55,v57);f291(v8,v66);
f318();
f319();
}
static void f145(I v0,I v1,I v2){
I v3;v3=0;I v4;v4=v0<v3;I v5;if(v4){
I v6;v6=1;v5=v6;}else{
I v7;v7=32768;I v8;v8=v0>v7;v5=v8;}
if(v5){
I v9;v9=8002;I v10;v10=f2(v9);
return;
}

I v11;I v12;v12=0;v11=v12;
I v13;I v14;v14=0;v13=v14;
for(;;){
I v15;v15=v11<v0;I v16;v16=!(v15);if(v16)break;
{I v17;I v18;v18=indexOf(v11,32768);I v19;v19=a58[v18];v17=v19;
I v20;v20=!(v13);I v21;if(v20){
I v22;v22=v17==v2;v21=v22;}else{
I v23;v23=0;v21=v23;}
I v24;if(v21){
I v25;v25=1;I v26;v26=(I)((U)v11+v25);I v27;v27=v26<v0;v24=v27;}else{
I v28;v28=0;v24=v28;}
I v29;if(v24){
I v30;v30=1;I v31;v31=(I)((U)v11+v30);I v32;v32=indexOf(v31,32768);I v33;v33=a58[v32];I v34;v34=95;I v35;v35=v33==v34;v29=v35;}else{
I v36;v36=0;v29=v36;}
if(v29){
I v37;v37=0;I v38;v38=v1!=v37;if(v38){
f147(v1);
}else{
I v39;v39=g3;I v40;v40=(U)v39>8388602?-1:(memcpy(a1+v39,(const uint8_t[]){95,119,105,100,101,95,0},6),v39+6);f88(v40);
}

I v41;v41=2;I v42;v42=(I)((U)v11+v41);v11=v42;
I v43;v43=1;v13=v43;
}else{
f62(v17);
I v44;v44=f9(v17);I v45;if(v44){
I v46;v46=1;v45=v46;}else{
I v47;v47=f10(v17);v45=v47;}
v13=v45;
I v48;v48=1;I v49;v49=(I)((U)v11+v48);v11=v49;
}

}next86:;
}

}
static void f146(I v0){
I v1;v1=g0;I v2;v2=0;I v3;v3=v1!=v2;if(v3){
return;
}

I v4;v4=indexOf(v0,196608);I v5;v5=a4[v4];I v6;v6=indexOf(v0,196608);I v7;v7=a3[v6];I v8;v8=(I)((U)v5-v7);I v9;v9=256;I v10;v10=v8>v9;if(v10){
I v11;v11=8002;I v12;v12=f1(v11,v0);
return;
}

I v13;I v14;I v15;v15=indexOf(v0,196608);I v16;v16=a3[v15];v13=v16;I v17;v17=indexOf(v0,196608);I v18;v18=a4[v17];v14=v18;for(;;){
I v19;v19=v13>=v14;if(v19)break;
{I v20;v20=indexOf(v13,1048576);I v21;v21=a0[v20];f62(v21);
}next87:;
I v22;v22=1;I v23;v23=(I)((U)v13+v22);v13=v23;}

}
static void f147(I v0){
f146(v0);
I v1;v1=95;f62(v1);
}
static void f148(I v0){
I v1;v1=indexOf(v0,32768);I v2;v2=a8[v1];f149(v0,v2);
}
static void f149(I v0,I v1){
I v2;v2=g0;I v3;v3=0;I v4;v4=v2!=v3;if(v4){
return;
}

I v5;v5=!!g31;I v6;if(v5){
I v7;v7=1;v6=v7;}else{
I v8;v8=g3;I v9;v9=1048576;I v10;v10=g2;I v11;v11=(I)((U)v9-v10);I v12;v12=v8>v11;v6=v12;}
if(v6){
I v13;v13=8002;I v14;v14=f1(v13,v1);
return;
}

I v15;I v16;v16=g7;v15=v16;
I v17;I v18;v18=g8;I v19;v19=1;I v20;v20=(I)((U)v18+v19);v17=v20;
I v21;I v22;v22=g2;v21=v22;
I v23;I v24;I v25;v25=0;v23=v25;I v26;v26=g3;v24=v26;for(;;){
I v27;v27=v23>=v24;if(v27)break;
{I v28;v28=(I)((U)v21+v23);I v29;v29=indexOf(v28,1048576);I v30;v30=indexOf(v23,8388608);I v31;v31=a1[v30];a0[v29]=v31;
}next88:;
I v32;v32=1;I v33;v33=(I)((U)v23+v32);v23=v33;}

I v34;v34=g2;I v35;v35=g3;I v36;v36=(I)((U)v34+v35);g2=v36;
I v37;v37=0;g3=v37;
I v38;v38=1;g31=v38;
f15(v21);
I v39;v39=g0;I v40;v40=0;I v41;v41=v39==v40;if(v41){
g7=v17;
f61();
}

I v42;v42=0;I v43;v43=v0!=v42;if(v43){
I v44;v44=indexOf(v0,32768);I v45;v45=g9;I v46;v46=(I)((U)v45-v0);a15[v44]=v46;
}

g7=v15;
I v47;v47=0;g31=v47;
I v48;v48=g0;I v49;v49=0;I v50;v50=v48!=v49;if(v50){
I v51;v51=indexOf(v1,196608);I v52;v52=a3[v51];g1=v52;
}

}
static I f150(I v0,I v1){
I v2;I v3;v3=indexOf(v0,32768);I v4;v4=a8[v3];v2=v4;
I v5;I v6;v6=indexOf(v2,196608);I v7;v7=a4[v6];I v8;v8=indexOf(v2,196608);I v9;v9=a3[v8];I v10;v10=(I)((U)v7-v9);v5=v10;
I v11;I v12;v12=indexOf(v1,196608);I v13;v13=a4[v12];I v14;v14=indexOf(v1,196608);I v15;v15=a3[v14];I v16;v16=(I)((U)v13-v15);v11=v16;
I v17;I v18;I v19;v19=1;I v20;v20=(I)((U)v0+v19);v17=v20;I v21;v21=indexOf(v0,32768);I v22;v22=a15[v21];I v23;v23=(I)((U)v0+v22);v18=v23;for(;;){
I v24;v24=v17>v18;if(v24)break;
{I v25;I v26;v26=indexOf(v17,32768);I v27;v27=a8[v26];v25=v27;
I v28;I v29;v29=indexOf(v25,196608);I v30;v30=a3[v29];v28=v30;
I v31;v31=indexOf(v25,196608);I v32;v32=a4[v31];I v33;v33=(I)((U)v32-v28);I v34;v34=1;I v35;v35=(I)((U)v5+v34);I v36;v36=(I)((U)v35+v11);I v37;v37=v33!=v36;I v38;if(v37){
I v39;v39=1;v38=v39;}else{
I v40;v40=(I)((U)v28+v5);I v41;v41=indexOf(v40,1048576);I v42;v42=a0[v41];I v43;v43=95;I v44;v44=v42!=v43;v38=v44;}
if(v38){
goto next89;
}

I v45;I v46;v46=1;v45=v46;
I v47;I v48;I v49;v49=0;v47=v49;v48=v11;for(;;){
I v50;v50=v47>=v48;if(v50)break;
{I v51;v51=(I)((U)v28+v5);I v52;v52=1;I v53;v53=(I)((U)v51+v52);I v54;v54=(I)((U)v53+v47);I v55;v55=indexOf(v54,1048576);I v56;v56=a0[v55];I v57;v57=indexOf(v1,196608);I v58;v58=a3[v57];I v59;v59=(I)((U)v58+v47);I v60;v60=indexOf(v59,1048576);I v61;v61=a0[v60];I v62;v62=v56!=v61;if(v62){
I v63;v63=0;v45=v63;
break;
}

}next90:;
I v64;v64=1;I v65;v65=(I)((U)v47+v64);v47=v65;}

I v66;v66=!(v45);if(v66){
goto next89;
}

I v67;I v68;I v69;v69=0;v67=v69;v68=v5;for(;;){
I v70;v70=v67>=v68;if(v70)break;
{I v71;v71=(I)((U)v28+v67);I v72;v72=indexOf(v71,1048576);I v73;v73=a0[v72];I v74;v74=indexOf(v2,196608);I v75;v75=a3[v74];I v76;v76=(I)((U)v75+v67);I v77;v77=indexOf(v76,1048576);I v78;v78=a0[v77];I v79;v79=v73!=v78;if(v79){
I v80;v80=0;v45=v80;
break;
}

}next91:;
I v81;v81=1;I v82;v82=(I)((U)v67+v81);v67=v82;}

if(v45){
return v25;
}

}next89:;
I v83;v83=v17==v18;if(v83)break;
I v84;v84=1;I v85;v85=(I)((U)v17+v84);v17=v85;}

I v86;v86=8006;I v87;v87=f1(v86,v1);return v87;
stop(4);}
static I f151(I v0){
I v1;v1=46;f6(v1);
I v2;I v3;v3=f7();v2=v3;
I v4;v4=g0;I v5;v5=0;I v6;v6=v4!=v5;if(v6){
I v7;v7=0;return v7;
}

I v8;I v9;v9=f150(v0,v2);v8=v9;
I v10;v10=indexOf(v0,32768);I v11;v11=a10[v10];I v12;v12=294;I v13;v13=v11==v12;I v14;if(v13){
I v15;v15=0;I v16;v16=v8!=v15;v14=v16;}else{
I v17;v17=0;v14=v17;}
I v18;if(v14){
I v19;v19=f18(v8);I v20;v20=indexOf(v19,32768);I v21;v21=a10[v20];I v22;v22=304;I v23;v23=v21==v22;v18=v23;}else{
I v24;v24=0;v18=v24;}
if(v18){
I v25;I v26;v26=indexOf(v2,196608);I v27;v27=a3[v26];v25=v27;
I v28;I v29;v29=indexOf(v2,196608);I v30;v30=a4[v29];I v31;v31=(I)((U)v30-v25);v28=v31;
I v32;v32=1;I v33;v33=v28>v32;I v34;if(v33){
I v35;v35=indexOf(v25,1048576);I v36;v36=a0[v35];I v37;v37=100;I v38;v38=v36==v37;I v39;if(v38){
I v40;v40=1;v39=v40;}else{
I v41;v41=indexOf(v25,1048576);I v42;v42=a0[v41];I v43;v43=104;I v44;v44=v42==v43;v39=v44;}
v34=v39;}else{
I v45;v45=0;v34=v45;}
I v46;if(v34){
I v47;v47=1;v46=v47;}else{
I v48;v48=6;I v49;v49=v28==v48;I v50;if(v49){
I v51;v51=(U)v25>1048570?0:!memcmp(a0+v25,(const uint8_t[]){108,111,103,105,116,115,0},6);v50=v51;}else{
I v52;v52=0;v50=v52;}
v46=v50;}
if(v46){
I v53;v53=8006;I v54;v54=f1(v53,v2);return v54;
}

}

I v55;v55=0;I v56;v56=v8==v55;if(v56){
I v57;v57=0;return v57;
}

I v58;v58=f40(v8);return v58;
stop(4);}
static void f152(I v0){
I v1;v1=2;I v2;v2=v0==v1;if(v2){
I v3;v3=g3;I v4;v4=(U)v3>8388604?-1:(memcpy(a1+v3,(const uint8_t[]){98,111,111,108,0},4),v3+4);f88(v4);
}else{
I v5;v5=3;I v6;v6=v0==v5;if(v6){
I v7;v7=g3;I v8;v8=(U)v7>8388604?-1:(memcpy(a1+v7,(const uint8_t[]){114,101,97,108,0},4),v7+4);f88(v8);
}else{
I v9;v9=4;I v10;v10=v0==v9;if(v10){
I v11;v11=g3;I v12;v12=(U)v11>8388602?-1:(memcpy(a1+v11,(const uint8_t[]){100,111,117,98,108,101,0},6),v11+6);f88(v12);
}else{
I v13;v13=g3;I v14;v14=(U)v13>8388605?-1:(memcpy(a1+v13,(const uint8_t[]){105,110,116,0},3),v13+3);f88(v14);
}
}
}

}
static void f153(void){
I v0;I v1;v1=f7();v0=v1;
I v2;v2=91;f6(v2);
I v3;I v4;v4=1;I v5;v5=f53(v4);I v6;v6=indexOf(v5,8192);D v7;v7=a48[v6];I v8;v8=toInt(v7);v3=v8;
I v9;I v10;v10=44;I v11;v11=f5(v10);I v12;if(v11){
I v13;v13=f4();I v14;v14=93;I v15;v15=v13!=v14;v12=v15;}else{
I v16;v16=0;v12=v16;}
v9=v12;
I v17;I v18;if(v9){
I v19;v19=1;I v20;v20=f53(v19);I v21;v21=indexOf(v20,8192);D v22;v22=a48[v21];I v23;v23=toInt(v22);v18=v23;}else{
I v24;v24=0;v18=v24;}
v17=v18;
if(v9){
I v25;v25=44;I v26;v26=f5(v25);
}

I v27;v27=93;f6(v27);
I v28;v28=1;I v29;v29=v3<v28;I v30;if(v29){
I v31;v31=1;v30=v31;}else{
I v32;v32=16777216;I v33;v33=v3>v32;v30=v33;}
I v34;if(v30){
I v35;v35=1;v34=v35;}else{
I v36;v36=0;I v37;v37=v17<v36;v34=v37;}
I v38;if(v34){
I v39;v39=1;v38=v39;}else{
I v40;v40=16777216;I v41;v41=divide(v40,v3);I v42;v42=v17>v41;v38=v42;}
I v43;if(v38){
I v44;v44=1;v43=v44;}else{
I v45;if(v9){
I v46;v46=0;I v47;v47=v17==v46;v45=v47;}else{
I v48;v48=0;v45=v48;}
v43=v45;}
if(v43){
I v49;v49=8012;I v50;v50=f1(v49,v0);
return;
}

I v51;I v52;v52=295;I v53;v53=3;I v54;v54=g13;I v55;v55=0;I v56;v56=f19(v0,v52,v53,v54,v55);v51=v56;
I v57;v57=3;I v58;v58=1;I v59;v59=high(v17,v58);I v60;v60=(I)((U)v3*v59);I v61;v61=0;f23(v0,v57,v60,v61);
I v62;v62=g0;I v63;v63=0;I v64;v64=v62!=v63;if(v64){
return;
}

I v65;v65=indexOf(v51,32768);a15[v65]=v17;
I v66;v66=indexOf(v51,32768);I v67;v67=a12[v66];I v68;v68=indexOf(v67,8192);a37[v68]=v17;
I v69;v69=g32;I v70;v70=1;I v71;v71=(I)((U)v69+v70);g32=v71;
}
static I f154(I v0){
I v1;v1=indexOf(v0,32768);I v2;v2=a12[v1];I v3;v3=indexOf(v2,8192);I v4;v4=a34[v3];I v5;v5=indexOf(v0,32768);I v6;v6=a15[v5];I v7;v7=1;I v8;v8=high(v6,v7);I v9;v9=divide(v4,v8);return v9;stop(4);}
static I f155(I v0,I v1){
I v2;I v3;v3=indexOf(v1,32768);I v4;v4=a12[v3];v2=v4;
I v5;I v6;v6=indexOf(v1,32768);I v7;v7=a15[v6];v5=v7;
I v8;v8=46;I v9;v9=f5(v8);if(v9){
I v10;I v11;v11=f7();v10=v11;
I v12;I v13;v13=indexOf(v10,196608);I v14;v14=a3[v13];v12=v14;
I v15;I v16;v16=indexOf(v10,196608);I v17;v17=a4[v16];I v18;v18=(I)((U)v17-v12);v15=v18;
I v19;v19=3;I v20;v20=v15==v19;I v21;if(v20){
I v22;v22=(U)v12>1048573?0:!memcmp(a0+v12,(const uint8_t[]){108,101,110,0},3);v21=v22;}else{
I v23;v23=0;v21=v23;}
if(v21){
I v24;v24=1;I v25;v25=indexOf(v2,8192);I v26;v26=a34[v25];D v27;v27=(D)(v26);I v28;v28=f31(v0,v24,v27);return v28;
}

I v29;v29=4;I v30;v30=v15==v29;I v31;if(v30){
I v32;v32=0;I v33;v33=v5>v32;v31=v33;}else{
I v34;v34=0;v31=v34;}
if(v31){
I v35;v35=(U)v12>1048572?0:!memcmp(a0+v12,(const uint8_t[]){114,111,119,115,0},4);if(v35){
I v36;v36=1;I v37;v37=f154(v1);D v38;v38=(D)(v37);I v39;v39=f31(v0,v36,v38);return v39;
}

I v40;v40=(U)v12>1048572?0:!memcmp(a0+v12,(const uint8_t[]){99,111,108,115,0},4);if(v40){
I v41;v41=1;D v42;v42=(D)(v5);I v43;v43=f31(v0,v41,v42);return v43;
}

}

I v44;v44=8006;I v45;v45=f1(v44,v10);return v45;
}

I v46;v46=91;f6(v46);
I v47;I v48;v48=0;I v49;v49=f44(v48);v47=v49;
I v50;I v51;v51=0;v50=v51;
I v52;v52=0;I v53;v53=v5>v52;if(v53){
I v54;v54=44;f6(v54);
I v55;v55=0;I v56;v56=f44(v55);v50=v56;
}

I v57;v57=93;f6(v57);
I v58;v58=451;I v59;v59=3;I v60;v60=f30(v58,v0,v47,v2,v50,v59);return v60;
stop(4);}
static void f156(I v0,I v1){
I v2;v2=1;I v3;v3=f52(v0,v2);
I v4;v4=indexOf(v0,8192);I v5;v5=!!a49[v4];I v6;if(v5){
I v7;v7=indexOf(v0,8192);D v8;v8=a48[v7];D v9;v9=0x0.0000000000000p-1022;I v10;v10=v8<v9;I v11;if(v10){
I v12;v12=1;v11=v12;}else{
I v13;v13=indexOf(v0,8192);D v14;v14=a48[v13];D v15;v15=(D)(v1);I v16;v16=v14>=v15;v11=v16;}
v6=v11;}else{
I v17;v17=0;v6=v17;}
if(v6){
I v18;v18=8012;I v19;v19=indexOf(v0,8192);I v20;v20=a42[v19];I v21;v21=f1(v18,v20);
}

}
static I f157(I v0,I v1){
I v2;I v3;v3=f307(v0);v2=v3;
I v4;v4=indexOf(v0,8192);I v5;v5=!!a49[v4];if(v5){
return v2;
}

I v6;I v7;v7=1;I v8;v8=f21(v7);v6=v8;
I v9;v9=!!g4;if(v9){
f95(v6);
I v10;v10=g3;I v11;v11=(U)v10>8388600?-1:(memcpy(a1+v10,(const uint8_t[]){105,110,100,101,120,79,102,40,0},8),v10+8);f88(v11);
f93(v2);
I v12;v12=44;f62(v12);
f90(v1);
I v13;v13=g3;I v14;v14=(U)v13>8388606?-1:(memcpy(a1+v13,(const uint8_t[]){41,59,0},2),v13+2);f88(v14);
}else{
I v15;v15=34;f62(v15);
f63(v6);
f71(v1);
I v16;v16=79;f62(v16);
I v17;v17=4;f62(v17);
I v18;v18=64;f62(v18);
I v19;v19=0;f62(v19);
I v20;v20=11;f62(v20);
f79(v6);
}

return v6;
stop(4);}
static I f158(I v0){
I v1;I v2;v2=indexOf(v0,8192);I v3;v3=a44[v2];v1=v3;
I v4;I v5;v5=indexOf(v1,8192);I v6;v6=a37[v5];v4=v6;
I v7;I v8;v8=indexOf(v0,8192);I v9;v9=a43[v8];I v10;v10=indexOf(v1,8192);I v11;v11=a34[v10];I v12;v12=divide(v11,v4);I v13;v13=f157(v9,v12);v7=v13;
I v14;I v15;v15=42;I v16;v16=f113(v15,v7,v4);v14=v16;
I v17;I v18;v18=43;I v19;v19=1;I v20;v20=indexOf(v0,8192);I v21;v21=a45[v20];I v22;v22=f157(v21,v4);I v23;v23=f299(v18,v19,v14,v22);v17=v23;
I v24;v24=!!g4;I v25;v25=!(v24);if(v25){
I v26;v26=1;f83(v1,v26);
}

return v17;
stop(4);}
static I f159(void){
I v0;I v1;v1=f7();v0=v1;
I v2;I v3;v3=f18(v0);v2=v3;
I v4;v4=indexOf(v2,32768);I v5;v5=a10[v4];I v6;v6=294;I v7;v7=v5==v6;if(v7){
I v8;v8=46;f6(v8);
I v9;I v10;v10=f7();v9=v10;
I v11;v11=g0;I v12;v12=0;I v13;v13=v11!=v12;if(v13){
I v14;v14=0;return v14;
}

I v15;I v16;v16=f150(v2,v9);v15=v16;
I v17;v17=0;I v18;v18=v15==v17;if(v18){
I v19;v19=0;return v19;
}

I v20;v20=f18(v15);v2=v20;
}

I v21;v21=indexOf(v2,32768);I v22;v22=a10[v21];I v23;v23=304;I v24;v24=v22!=v23;I v25;if(v24){
I v26;v26=indexOf(v2,32768);I v27;v27=a10[v26];I v28;v28=295;I v29;v29=v27!=v28;v25=v29;}else{
I v30;v30=0;v25=v30;}
I v31;if(v25){
I v32;v32=1;v31=v32;}else{
I v33;v33=indexOf(v2,32768);I v34;v34=a11[v33];I v35;v35=3;I v36;v36=v34!=v35;v31=v36;}
if(v31){
I v37;v37=8007;I v38;v38=f1(v37,v0);return v38;
}

return v2;
stop(4);}
static I f160(I v0){
I v1;I v2;v2=f159();v1=v2;
I v3;v3=44;f6(v3);
I v4;I v5;v5=g7;v4=v5;
I v6;v6=f4();I v7;v7=256;I v8;v8=v6==v7;if(v8){
I v9;v9=1;I v10;v10=(I)((U)v4+v9);v4=v10;
I v11;v11=indexOf(v4,196608);I v12;v12=a2[v11];I v13;v13=46;I v14;v14=v12==v13;I v15;if(v14){
I v16;v16=2;I v17;v17=(I)((U)v4+v16);I v18;v18=g8;I v19;v19=v17<=v18;v15=v19;}else{
I v20;v20=0;v15=v20;}
if(v15){
I v21;v21=2;I v22;v22=(I)((U)v4+v21);v4=v22;
}

}

I v23;I v24;v24=g7;I v25;v25=v4!=v24;I v26;if(v25){
I v27;v27=indexOf(v4,196608);I v28;v28=a2[v27];I v29;v29=41;I v30;v30=v28==v29;I v31;if(v30){
I v32;v32=1;v31=v32;}else{
I v33;v33=indexOf(v4,196608);I v34;v34=a2[v33];I v35;v35=44;I v36;v36=v34==v35;I v37;if(v36){
I v38;v38=1;I v39;v39=(I)((U)v4+v38);I v40;v40=indexOf(v39,196608);I v41;v41=a2[v40];I v42;v42=41;I v43;v43=v41==v42;v37=v43;}else{
I v44;v44=0;v37=v44;}
v31=v37;}
v26=v31;}else{
I v45;v45=0;v26=v45;}
v23=v26;
I v46;I v47;v47=1;D v48;v48=0x0.0000000000000p-1022;I v49;v49=f31(v0,v47,v48);v46=v49;
I v50;I v51;v51=1;D v52;v52=0x0.0000000000000p-1022;I v53;v53=f31(v0,v51,v52);v50=v53;
I v54;v54=!(v23);if(v54){
I v55;v55=0;I v56;v56=f44(v55);v46=v56;
I v57;v57=44;f6(v57);
}

I v58;I v59;v59=f159();v58=v59;
I v60;I v61;v61=indexOf(v1,32768);I v62;v62=a12[v61];v60=v62;
I v63;I v64;v64=indexOf(v58,32768);I v65;v65=a12[v64];v63=v65;
I v66;I v67;v67=0;v66=v67;
if(v23){
I v68;v68=indexOf(v60,8192);I v69;v69=a34[v68];I v70;v70=indexOf(v63,8192);I v71;v71=a34[v70];I v72;v72=v69!=v71;I v73;if(v72){
I v74;v74=1;v73=v74;}else{
I v75;v75=indexOf(v60,8192);I v76;v76=a37[v75];I v77;v77=indexOf(v63,8192);I v78;v78=a37[v77];I v79;v79=v76!=v78;v73=v79;}
if(v73){
I v80;v80=8007;I v81;v81=f1(v80,v0);return v81;
}

I v82;v82=1;I v83;v83=indexOf(v60,8192);I v84;v84=a34[v83];D v85;v85=(D)(v84);I v86;v86=f31(v0,v82,v85);v66=v86;
}else{
I v87;v87=44;f6(v87);
I v88;v88=0;I v89;v89=f44(v88);v50=v89;
I v90;v90=44;f6(v90);
I v91;v91=0;I v92;v92=f44(v91);v66=v92;
}

I v93;v93=44;I v94;v94=f5(v93);
I v95;v95=41;f6(v95);
I v96;I v97;v97=457;I v98;v98=0;I v99;v99=1;I v100;v100=f30(v97,v0,v46,v60,v98,v99);v96=v100;
I v101;I v102;v102=457;I v103;v103=0;I v104;v104=1;I v105;v105=f30(v102,v0,v50,v63,v103,v104);v101=v105;
I v106;v106=456;I v107;v107=3;I v108;v108=f30(v106,v0,v96,v101,v66,v107);return v108;
stop(4);}
static I f161(I v0){
I v1;I v2;v2=indexOf(v0,8192);I v3;v3=a45[v2];v1=v3;
I v4;v4=1;I v5;v5=f52(v1,v4);
I v6;v6=indexOf(v1,8192);I v7;v7=!!a49[v6];I v8;v8=!(v7);if(v8){
I v9;v9=8011;I v10;v10=indexOf(v1,8192);I v11;v11=a42[v10];I v12;v12=f1(v9,v11);return v12;
}

I v13;I v14;v14=indexOf(v1,8192);D v15;v15=a48[v14];I v16;v16=toInt(v15);v13=v16;
I v17;I v18;I v19;v19=0;v17=v19;I v20;v20=2;v18=v20;for(;;){
I v21;v21=v17>=v18;if(v21)break;
{I v22;I v23;v23=0;I v24;v24=v17==v23;I v25;if(v24){
I v26;v26=indexOf(v0,8192);I v27;v27=a43[v26];v25=v27;}else{
I v28;v28=indexOf(v0,8192);I v29;v29=a44[v28];v25=v29;}
v22=v25;
I v30;I v31;v31=indexOf(v22,8192);I v32;v32=a44[v31];I v33;v33=indexOf(v32,8192);I v34;v34=a34[v33];v30=v34;
I v35;v35=1;I v36;v36=v13<v35;I v37;if(v36){
I v38;v38=1;v37=v38;}else{
I v39;v39=v13>v30;v37=v39;}
if(v37){
I v40;v40=8012;I v41;v41=indexOf(v1,8192);I v42;v42=a42[v41];I v43;v43=f1(v40,v42);return v43;
}

I v44;v44=indexOf(v22,8192);I v45;v45=a43[v44];I v46;v46=(I)((U)v30-v13);I v47;v47=1;I v48;v48=(I)((U)v46+v47);f156(v45,v48);
}next92:;
I v49;v49=1;I v50;v50=(I)((U)v17+v49);v17=v50;}

I v51;v51=3;return v51;
stop(4);}
static I f162(I v0,I v1){
I v2;I v3;v3=1;I v4;v4=f21(v3);v2=v4;
I v5;I v6;v6=indexOf(v0,8192);I v7;v7=a44[v6];I v8;v8=indexOf(v7,8192);I v9;v9=a34[v8];v5=v9;
I v10;v10=indexOf(v0,8192);I v11;v11=a43[v10];I v12;v12=(I)((U)v5-v1);I v13;v13=1;I v14;v14=(I)((U)v12+v13);I v15;v15=f157(v11,v14);f291(v2,v15);
return v2;
stop(4);}
static I f163(I v0,I v1,I v2,I v3){
I v4;I v5;v5=43;I v6;v6=1;I v7;v7=f290(v1);I v8;v8=f290(v2);I v9;v9=f299(v5,v6,v7,v8);v4=v9;
I v10;v10=0;I v11;v11=v3!=v10;if(v11){
I v12;v12=43;I v13;v13=f113(v12,v4,v3);v4=v13;
}

I v14;v14=!!g4;I v15;v15=!(v14);if(v15){
I v16;v16=1;f83(v0,v16);
}

I v17;v17=f296(v0,v4);return v17;
stop(4);}
static I f164(I v0,I v1,I v2,I v3,I v4){
I v5;I v6;v6=indexOf(v0,8192);I v7;v7=a43[v6];I v8;v8=indexOf(v7,8192);I v9;v9=a44[v8];I v10;v10=f163(v9,v1,v3,v4);v5=v10;
I v11;I v12;v12=indexOf(v0,8192);I v13;v13=a44[v12];I v14;v14=indexOf(v13,8192);I v15;v15=a44[v14];I v16;v16=f163(v15,v2,v3,v4);v11=v16;
I v17;v17=42;I v18;v18=3;I v19;v19=f299(v17,v18,v5,v11);return v19;
stop(4);}
static I f165(I v0){
I v1;I v2;v2=indexOf(v0,8192);I v3;v3=a45[v2];I v4;v4=indexOf(v3,8192);D v5;v5=a48[v4];I v6;v6=toInt(v5);v1=v6;
I v7;I v8;v8=indexOf(v0,8192);I v9;v9=a43[v8];I v10;v10=f162(v9,v1);v7=v10;
I v11;I v12;v12=indexOf(v0,8192);I v13;v13=a44[v12];I v14;v14=f162(v13,v1);v11=v14;
I v15;I v16;v16=1;I v17;v17=f21(v16);v15=v17;
I v18;v18=0;I v19;v19=f129(v18);f291(v15,v19);
I v20;I v21;v21=3;I v22;v22=f21(v21);v20=v22;
I v23;v23=4;I v24;v24=v1>=v23;if(v24){
I v25;I v26;v26=3;I v27;v27=f21(v26);v25=v27;
I v28;I v29;I v30;v30=0;v28=v30;I v31;v31=3;v29=v31;for(;;){
I v32;v32=v28>=v29;if(v32)break;
{I v33;v33=3;I v34;v34=f21(v33);
}next93:;
I v35;v35=1;I v36;v36=(I)((U)v28+v35);v28=v36;}

I v37;I v38;I v39;v39=0;v37=v39;I v40;v40=4;v38=v40;for(;;){
I v41;v41=v37>=v38;if(v41)break;
{I v42;v42=(I)((U)v25+v37);I v43;v43=3;D v44;v44=0x0.0000000000000p-1022;I v45;v45=f289(v43,v44);f291(v42,v45);
}next94:;
I v46;v46=1;I v47;v47=(I)((U)v37+v46);v37=v47;}

f136();
I v48;v48=262;I v49;v49=f290(v15);I v50;v50=-4;I v51;v51=v1&v50;I v52;v52=f113(v48,v49,v51);f317(v52);
I v53;I v54;I v55;v55=0;v53=v55;I v56;v56=4;v54=v56;for(;;){
I v57;v57=v53>=v54;if(v57)break;
{I v58;I v59;v59=(I)((U)v25+v53);I v60;v60=f290(v59);v58=v60;
I v61;I v62;v62=f164(v0,v7,v11,v15,v53);v61=v62;
I v63;v63=(I)((U)v25+v53);I v64;v64=43;I v65;v65=3;I v66;v66=f299(v64,v65,v58,v61);f291(v63,v66);
}next95:;
I v67;v67=1;I v68;v68=(I)((U)v53+v67);v53=v68;}

I v69;v69=43;I v70;v70=f290(v15);I v71;v71=4;I v72;v72=f113(v69,v70,v71);f291(v15,v72);
f137();
I v73;I v74;v74=43;I v75;v75=3;I v76;v76=f290(v25);I v77;v77=1;I v78;v78=(I)((U)v25+v77);I v79;v79=f290(v78);I v80;v80=f299(v74,v75,v76,v79);v73=v80;
I v81;I v82;v82=43;I v83;v83=3;I v84;v84=2;I v85;v85=(I)((U)v25+v84);I v86;v86=f290(v85);I v87;v87=3;I v88;v88=(I)((U)v25+v87);I v89;v89=f290(v88);I v90;v90=f299(v82,v83,v86,v89);v81=v90;
I v91;v91=43;I v92;v92=3;I v93;v93=f299(v91,v92,v73,v81);f291(v20,v93);
}else{
I v94;v94=3;D v95;v95=0x0.0000000000000p-1022;I v96;v96=f289(v94,v95);f291(v20,v96);
}

I v97;I v98;I v99;v99=0;v97=v99;I v100;v100=3;I v101;v101=v1&v100;v98=v101;for(;;){
I v102;v102=v97>=v98;if(v102)break;
{I v103;I v104;v104=f290(v20);v103=v104;
I v105;I v106;v106=f164(v0,v7,v11,v15,v97);v105=v106;
I v107;v107=43;I v108;v108=3;I v109;v109=f299(v107,v108,v103,v105);f291(v20,v109);
}next96:;
I v110;v110=1;I v111;v111=(I)((U)v97+v110);v97=v111;}

I v112;v112=f290(v20);return v112;
stop(4);}
static I f166(I v0){
I v1;I v2;v2=indexOf(v0,196608);I v3;v3=a3[v2];v1=v3;
I v4;I v5;v5=indexOf(v0,196608);I v6;v6=a4[v5];I v7;v7=(I)((U)v6-v1);v4=v7;
I v8;v8=6;I v9;v9=v4==v8;if(v9){
I v10;v10=(U)v1>1048570?0:!memcmp(a0+v1,(const uint8_t[]){109,97,116,109,117,108,0},6);if(v10){
I v11;v11=460;return v11;
}

I v12;v12=(U)v1>1048570?0:!memcmp(a0+v1,(const uint8_t[]){97,102,102,105,110,101,0},6);if(v12){
I v13;v13=461;return v13;
}

I v14;v14=(U)v1>1048570?0:!memcmp(a0+v1,(const uint8_t[]){97,114,103,109,97,120,0},6);if(v14){
I v15;v15=463;return v15;
}

I v16;v16=(U)v1>1048570?0:!memcmp(a0+v1,(const uint8_t[]){99,111,115,105,110,101,0},6);if(v16){
I v17;v17=467;return v17;
}

I v18;v18=(U)v1>1048570?0:!memcmp(a0+v1,(const uint8_t[]){99,97,117,115,97,108,0},6);if(v18){
I v19;v19=466;return v19;
}

}

I v20;v20=7;I v21;v21=v4==v20;I v22;if(v21){
I v23;v23=(U)v1>1048569?0:!memcmp(a0+v1,(const uint8_t[]){115,111,102,116,109,97,120,0},7);v22=v23;}else{
I v24;v24=0;v22=v24;}
if(v22){
I v25;v25=462;return v25;
}

I v26;v26=9;I v27;v27=v4==v26;if(v27){
I v28;v28=(U)v1>1048567?0:!memcmp(a0+v1,(const uint8_t[]){110,111,114,109,97,108,105,122,101,0},9);if(v28){
I v29;v29=464;return v29;
}

I v30;v30=(U)v1>1048567?0:!memcmp(a0+v1,(const uint8_t[]){97,116,116,101,110,116,105,111,110,0},9);if(v30){
I v31;v31=465;return v31;
}

}

I v32;v32=0;return v32;
stop(4);}
static I f167(I v0){
I v1;v1=461;I v2;v2=v0==v1;I v3;if(v2){
I v4;v4=1;v3=v4;}else{
I v5;v5=465;I v6;v6=v0==v5;v3=v6;}
I v7;if(v3){
I v8;v8=1;v7=v8;}else{
I v9;v9=466;I v10;v10=v0==v9;v7=v10;}
if(v7){
I v11;v11=4;return v11;
}

I v12;v12=460;I v13;v13=v0==v12;if(v13){
I v14;v14=3;return v14;
}

I v15;v15=467;I v16;v16=v0==v15;if(v16){
I v17;v17=2;return v17;
}

I v18;v18=1;return v18;
stop(4);}
static I f168(I v0,I v1){
I v2;I v3;v3=0;I v4;v4=a67[v3];v2=v4;
I v5;I v6;v6=1;I v7;v7=a67[v6];v5=v7;
I v8;I v9;v9=2;I v10;v10=a67[v9];v8=v10;
I v11;I v12;v12=3;I v13;v13=a67[v12];v11=v13;
I v14;I v15;v15=indexOf(v2,32768);I v16;v16=a15[v15];v14=v16;
I v17;I v18;v18=indexOf(v5,32768);I v19;v19=a15[v18];v17=v19;
I v20;I v21;v21=indexOf(v8,32768);I v22;v22=a15[v21];v20=v22;
I v23;I v24;v24=indexOf(v11,32768);I v25;v25=a15[v24];v23=v25;
I v26;v26=f154(v2);g34=v26;
g35=v14;
I v27;v27=f154(v5);g36=v27;
g37=v20;
I v28;v28=460;I v29;v29=v1==v28;if(v29){
g37=v17;
I v30;v30=0;I v31;v31=v14>v30;I v32;if(v31){
I v33;v33=0;I v34;v34=v17>v33;v32=v34;}else{
I v35;v35=0;v32=v35;}
I v36;if(v32){
I v37;v37=g36;I v38;v38=v14==v37;v36=v38;}else{
I v39;v39=0;v36=v39;}
I v40;if(v36){
I v41;v41=f154(v8);I v42;v42=g34;I v43;v43=v41==v42;v40=v43;}else{
I v44;v44=0;v40=v44;}
I v45;if(v40){
I v46;v46=v20==v17;v45=v46;}else{
I v47;v47=0;v45=v47;}
I v48;if(v45){
I v49;v49=v8!=v2;v48=v49;}else{
I v50;v50=0;v48=v50;}
I v51;if(v48){
I v52;v52=v8!=v5;v51=v52;}else{
I v53;v53=0;v51=v53;}
return v51;
}

I v54;v54=461;I v55;v55=v1==v54;if(v55){
I v56;v56=0;I v57;v57=v14>v56;I v58;if(v57){
I v59;v59=v14==v17;v58=v59;}else{
I v60;v60=0;v58=v60;}
I v61;if(v58){
I v62;v62=0;I v63;v63=v20==v62;v61=v63;}else{
I v64;v64=0;v61=v64;}
I v65;if(v61){
I v66;v66=f154(v8);I v67;v67=g36;I v68;v68=v66==v67;v65=v68;}else{
I v69;v69=0;v65=v69;}
I v70;if(v65){
I v71;v71=f154(v11);I v72;v72=g34;I v73;v73=v71==v72;v70=v73;}else{
I v74;v74=0;v70=v74;}
I v75;if(v70){
I v76;v76=g36;I v77;v77=v23==v76;v75=v77;}else{
I v78;v78=0;v75=v78;}
I v79;if(v75){
I v80;v80=v11!=v2;v79=v80;}else{
I v81;v81=0;v79=v81;}
I v82;if(v79){
I v83;v83=v11!=v5;v82=v83;}else{
I v84;v84=0;v82=v84;}
I v85;if(v82){
I v86;v86=v11!=v8;v85=v86;}else{
I v87;v87=0;v85=v87;}
return v85;
}

I v88;v88=465;I v89;v89=v1==v88;I v90;if(v89){
I v91;v91=1;v90=v91;}else{
I v92;v92=466;I v93;v93=v1==v92;v90=v93;}
if(v90){
I v94;v94=0;I v95;v95=v14>v94;I v96;if(v95){
I v97;v97=v14==v17;v96=v97;}else{
I v98;v98=0;v96=v98;}
I v99;if(v96){
I v100;v100=0;I v101;v101=v20>v100;v99=v101;}else{
I v102;v102=0;v99=v102;}
I v103;if(v99){
I v104;v104=f154(v8);I v105;v105=g36;I v106;v106=v104==v105;v103=v106;}else{
I v107;v107=0;v103=v107;}
I v108;if(v103){
I v109;v109=f154(v11);I v110;v110=g34;I v111;v111=v109==v110;v108=v111;}else{
I v112;v112=0;v108=v112;}
I v113;if(v108){
I v114;v114=v23==v20;v113=v114;}else{
I v115;v115=0;v113=v115;}
I v116;if(v113){
I v117;v117=466;I v118;v118=v1!=v117;I v119;if(v118){
I v120;v120=1;v119=v120;}else{
I v121;v121=g34;I v122;v122=g36;I v123;v123=v121==v122;v119=v123;}
v116=v119;}else{
I v124;v124=0;v116=v124;}
I v125;if(v116){
I v126;v126=v11!=v2;v125=v126;}else{
I v127;v127=0;v125=v127;}
I v128;if(v125){
I v129;v129=v11!=v5;v128=v129;}else{
I v130;v130=0;v128=v130;}
I v131;if(v128){
I v132;v132=v11!=v8;v131=v132;}else{
I v133;v133=0;v131=v133;}
return v131;
}

I v134;v134=467;I v135;v135=v1==v134;if(v135){
I v136;v136=0;I v137;v137=v14==v136;I v138;if(v137){
I v139;v139=0;I v140;v140=v17==v139;v138=v140;}else{
I v141;v141=0;v138=v141;}
I v142;if(v138){
I v143;v143=g34;I v144;v144=g36;I v145;v145=v143==v144;v142=v145;}else{
I v146;v146=0;v142=v146;}
return v142;
}

I v147;v147=462;I v148;v148=v1==v147;if(v148){
I v149;v149=0;I v150;v150=v14==v149;if(v150){
I v151;v151=g34;g35=v151;
I v152;v152=1;g34=v152;
}

I v153;v153=1;return v153;
}

I v154;v154=0;I v155;v155=v14==v154;return v155;
stop(4);}
static void f169(I v0){
I v1;I v2;v2=0;v1=v2;
for(;;){
I v3;v3=v1<v0;I v4;v4=!(v3);if(v4)break;
{I v5;I v6;v6=indexOf(v1,4096);I v7;v7=a66[v6];v5=v7;
I v8;v8=1;I v9;v9=(I)((U)v1+v8);v1=v9;
I v10;v10=36;I v11;v11=v5!=v10;if(v11){
f62(v5);
goto next97;
}

I v12;I v13;v13=indexOf(v1,4096);I v14;v14=a66[v13];v12=v14;
I v15;v15=1;I v16;v16=(I)((U)v1+v15);v1=v16;
I v17;v17=97;I v18;v18=v12>=v17;I v19;if(v18){
I v20;v20=100;I v21;v21=v12<=v20;v19=v21;}else{
I v22;v22=0;v19=v22;}
if(v19){
I v23;v23=97;I v24;v24=(I)((U)v12-v23);I v25;v25=indexOf(v24,4);I v26;v26=a67[v25];I v27;v27=indexOf(v26,32768);I v28;v28=a8[v27];f146(v28);
}else{
I v29;v29=109;I v30;v30=v12==v29;if(v30){
I v31;v31=g34;f90(v31);
}else{
I v32;v32=107;I v33;v33=v12==v32;if(v33){
I v34;v34=g35;f90(v34);
}else{
I v35;v35=110;I v36;v36=v12==v35;if(v36){
I v37;v37=g36;f90(v37);
}else{
I v38;v38=118;I v39;v39=v12==v38;if(v39){
I v40;v40=g37;f90(v40);
}else{
I v41;v41=8001;I v42;v42=f2(v41);
return;
}
}
}
}
}

}next97:;
}

}
static void f170(I v0,I v1,I v2){
I v3;v3=g3;I v4;v4=(U)v3>8388600?-1:(memcpy(a1+v3,(const uint8_t[]){102,110,32,95,95,118,111,112,0},8),v3+8);f88(v4);
f90(v2);
I v5;v5=g3;I v6;v6=(U)v5>8388606?-1:(memcpy(a1+v5,(const uint8_t[]){40,41,0},2),v5+2);f88(v6);
I v7;v7=460;I v8;v8=v1==v7;if(v8){
I v9;v9=0;I v10;v10=(U)v9>4056?-1:(memcpy(a66+v9,(const uint8_t[]){123,102,111,114,32,95,95,118,105,32,105,110,32,48,46,46,36,109,32,123,102,111,114,32,95,95,118,106,32,105,110,32,48,46,46,36,118,32,123,10,0},40),v9+40);f169(v10);
I v11;v11=0;I v12;v12=(U)v11>4025?-1:(memcpy(a66+v11,(const uint8_t[]){118,97,114,32,95,95,118,115,117,109,61,48,46,48,32,102,111,114,32,95,95,118,107,32,105,110,32,48,46,46,36,107,32,123,95,95,118,115,117,109,43,61,36,97,91,95,95,118,105,44,95,95,118,107,93,42,36,98,91,95,95,118,107,44,95,95,118,106,93,125,10,0},71),v11+71);f169(v12);
I v13;v13=0;I v14;v14=(U)v13>4072?-1:(memcpy(a66+v13,(const uint8_t[]){36,99,91,95,95,118,105,44,95,95,118,106,93,61,95,95,118,115,117,109,125,125,125,10,0},24),v13+24);f169(v14);
}else{
I v15;v15=461;I v16;v16=v1==v15;if(v16){
I v17;v17=0;I v18;v18=(U)v17>4056?-1:(memcpy(a66+v17,(const uint8_t[]){123,102,111,114,32,95,95,118,105,32,105,110,32,48,46,46,36,109,32,123,102,111,114,32,95,95,118,106,32,105,110,32,48,46,46,36,110,32,123,10,0},40),v17+40);f169(v18);
I v19;v19=0;I v20;v20=(U)v19>4040?-1:(memcpy(a66+v19,(const uint8_t[]){36,100,91,95,95,118,105,44,95,95,118,106,93,61,100,111,116,40,36,97,44,95,95,118,105,42,36,107,44,36,98,44,95,95,118,106,42,36,107,44,36,107,41,43,36,99,91,95,95,118,106,93,125,125,125,10,0},56),v19+56);f169(v20);
}else{
I v21;v21=463;I v22;v22=v1==v21;if(v22){
I v23;v23=0;I v24;v24=(U)v23>4005?-1:(memcpy(a66+v23,(const uint8_t[]){45,62,105,110,116,32,123,118,97,114,32,95,95,118,109,97,120,61,48,32,102,111,114,32,95,95,118,105,32,105,110,32,49,46,46,36,109,32,123,105,102,32,36,97,91,95,95,118,105,93,62,36,97,91,95,95,118,109,97,120,93,123,95,95,118,109,97,120,61,95,95,118,105,125,125,32,114,101,116,117,114,110,32,95,95,118,109,97,120,125,10,0},91),v23+91);f169(v24);
}else{
I v25;v25=464;I v26;v26=v1==v25;if(v26){
I v27;v27=0;I v28;v28=(U)v27>4027?-1:(memcpy(a66+v27,(const uint8_t[]){123,118,97,114,32,95,95,118,115,117,109,61,48,46,48,102,54,52,32,102,111,114,32,95,95,118,105,32,105,110,32,48,46,46,36,109,32,123,95,95,118,115,117,109,43,61,115,113,114,40,100,111,117,98,108,101,40,36,97,91,95,95,118,105,93,41,41,125,10,0},69),v27+69);f169(v28);
I v29;v29=0;I v30;v30=(U)v29>3996?-1:(memcpy(a66+v29,(const uint8_t[]){108,101,116,32,95,95,118,108,101,110,61,115,113,114,116,40,95,95,118,115,117,109,41,32,105,102,32,95,95,118,108,101,110,62,48,46,48,32,123,102,111,114,32,95,95,118,105,32,105,110,32,48,46,46,36,109,32,123,36,97,91,95,95,118,105,93,61,114,101,97,108,40,100,111,117,98,108,101,40,36,97,91,95,95,118,105,93,41,47,95,95,118,108,101,110,41,125,125,125,10,0},100),v29+100);f169(v30);
}else{
I v31;v31=467;I v32;v32=v1==v31;if(v32){
I v33;v33=0;I v34;v34=(U)v33>4037?-1:(memcpy(a66+v33,(const uint8_t[]){45,62,114,101,97,108,32,123,118,97,114,32,95,95,118,97,97,61,48,46,48,102,54,52,32,118,97,114,32,95,95,118,98,98,61,48,46,48,102,54,52,32,118,97,114,32,95,95,118,97,98,61,48,46,48,102,54,52,10,0},59),v33+59);f169(v34);
I v35;v35=0;I v36;v36=(U)v35>4025?-1:(memcpy(a66+v35,(const uint8_t[]){102,111,114,32,95,95,118,105,32,105,110,32,48,46,46,36,109,32,123,108,101,116,32,95,95,118,120,61,100,111,117,98,108,101,40,36,97,91,95,95,118,105,93,41,32,108,101,116,32,95,95,118,121,61,100,111,117,98,108,101,40,36,98,91,95,95,118,105,93,41,10,0},71),v35+71);f169(v36);
I v37;v37=0;I v38;v38=(U)v37>4044?-1:(memcpy(a66+v37,(const uint8_t[]){95,95,118,97,97,43,61,115,113,114,40,95,95,118,120,41,32,95,95,118,98,98,43,61,115,113,114,40,95,95,118,121,41,32,95,95,118,97,98,43,61,95,95,118,120,42,95,95,118,121,125,10,0},52),v37+52);f169(v38);
I v39;v39=0;I v40;v40=(U)v39>4009?-1:(memcpy(a66+v39,(const uint8_t[]){108,101,116,32,95,95,118,100,61,115,113,114,116,40,95,95,118,97,97,41,42,115,113,114,116,40,95,95,118,98,98,41,32,114,101,116,117,114,110,32,95,95,118,100,62,48,46,48,63,114,101,97,108,40,99,108,97,109,112,40,95,95,118,97,98,47,95,95,118,100,44,45,49,46,48,44,49,46,48,41,41,58,48,46,48,125,10,0},87),v39+87);f169(v40);
}else{
I v41;v41=462;I v42;v42=v1==v41;if(v42){
I v43;v43=0;I v44;v44=a67[v43];I v45;v45=indexOf(v44,32768);I v46;v46=a15[v45];I v47;v47=0;I v48;v48=v46==v47;if(v48){
I v49;v49=0;I v50;v50=(U)v49>4030?-1:(memcpy(a66+v49,(const uint8_t[]){123,118,97,114,32,95,95,118,109,97,120,61,36,97,91,48,93,32,102,111,114,32,95,95,118,106,32,105,110,32,49,46,46,36,107,32,123,95,95,118,109,97,120,61,109,97,120,40,95,95,118,109,97,120,44,36,97,91,95,95,118,106,93,41,125,10,0},66),v49+66);f169(v50);
I v51;v51=0;I v52;v52=(U)v51>4004?-1:(memcpy(a66+v51,(const uint8_t[]){118,97,114,32,95,95,118,115,117,109,61,48,46,48,32,102,111,114,32,95,95,118,106,32,105,110,32,48,46,46,36,107,32,123,108,101,116,32,95,95,118,112,61,101,120,112,40,36,97,91,95,95,118,106,93,45,95,95,118,109,97,120,41,32,36,97,91,95,95,118,106,93,61,95,95,118,112,32,95,95,118,115,117,109,43,61,95,95,118,112,125,10,0},92),v51+92);f169(v52);
I v53;v53=0;I v54;v54=(U)v53>4058?-1:(memcpy(a66+v53,(const uint8_t[]){102,111,114,32,95,95,118,106,32,105,110,32,48,46,46,36,107,32,123,36,97,91,95,95,118,106,93,47,61,95,95,118,115,117,109,125,125,10,0},38),v53+38);f169(v54);
}else{
I v55;v55=0;I v56;v56=(U)v55>4001?-1:(memcpy(a66+v55,(const uint8_t[]){123,102,111,114,32,95,95,118,105,32,105,110,32,48,46,46,36,109,32,123,118,97,114,32,95,95,118,109,97,120,61,36,97,91,95,95,118,105,44,48,93,32,102,111,114,32,95,95,118,106,32,105,110,32,49,46,46,36,107,32,123,95,95,118,109,97,120,61,109,97,120,40,95,95,118,109,97,120,44,36,97,91,95,95,118,105,44,95,95,118,106,93,41,125,10,0},95),v55+95);f169(v56);
I v57;v57=0;I v58;v58=(U)v57>3994?-1:(memcpy(a66+v57,(const uint8_t[]){118,97,114,32,95,95,118,115,117,109,61,48,46,48,32,102,111,114,32,95,95,118,106,32,105,110,32,48,46,46,36,107,32,123,108,101,116,32,95,95,118,112,61,101,120,112,40,36,97,91,95,95,118,105,44,95,95,118,106,93,45,95,95,118,109,97,120,41,32,36,97,91,95,95,118,105,44,95,95,118,106,93,61,95,95,118,112,32,95,95,118,115,117,109,43,61,95,95,118,112,125,10,0},102),v57+102);f169(v58);
I v59;v59=0;I v60;v60=(U)v59>4052?-1:(memcpy(a66+v59,(const uint8_t[]){102,111,114,32,95,95,118,106,32,105,110,32,48,46,46,36,107,32,123,36,97,91,95,95,118,105,44,95,95,118,106,93,47,61,95,95,118,115,117,109,125,125,125,10,0},44),v59+44);f169(v60);
}

}else{
I v61;v61=0;I v62;v62=(U)v61>4043?-1:(memcpy(a66+v61,(const uint8_t[]){123,108,101,116,32,95,95,118,115,99,97,108,101,61,49,46,48,47,115,113,114,116,40,114,101,97,108,40,36,107,41,41,32,102,111,114,32,95,95,118,105,32,105,110,32,48,46,46,36,109,32,123,10,0},53),v61+53);f169(v62);
I v63;v63=0;I v64;v64=(U)v63>4018?-1:(memcpy(a66+v63,(const uint8_t[]){118,97,114,32,95,95,118,109,97,120,61,45,51,46,52,48,50,56,50,51,52,101,51,56,32,118,97,114,32,95,95,118,115,117,109,61,48,46,48,32,102,111,114,32,95,95,118,107,32,105,110,32,48,46,46,36,118,32,123,36,100,91,95,95,118,105,44,95,95,118,107,93,61,48,46,48,125,10,0},78),v63+78);f169(v64);
I v65;v65=466;I v66;v66=v1==v65;if(v66){
I v67;v67=0;I v68;v68=(U)v67>4072?-1:(memcpy(a66+v67,(const uint8_t[]){102,111,114,32,95,95,118,106,32,105,110,32,48,46,46,95,95,118,105,43,49,32,123,10,0},24),v67+24);f169(v68);
}else{
I v69;v69=0;I v70;v70=(U)v69>4076?-1:(memcpy(a66+v69,(const uint8_t[]){102,111,114,32,95,95,118,106,32,105,110,32,48,46,46,36,110,32,123,10,0},20),v69+20);f169(v70);
}

I v71;v71=0;I v72;v72=(U)v71>4022?-1:(memcpy(a66+v71,(const uint8_t[]){108,101,116,32,95,95,118,115,61,100,111,116,40,36,97,44,95,95,118,105,42,36,107,44,36,98,44,95,95,118,106,42,36,107,44,36,107,41,42,95,95,118,115,99,97,108,101,32,108,101,116,32,95,95,118,109,61,109,97,120,40,95,95,118,109,97,120,44,95,95,118,115,41,10,0},74),v71+74);f169(v72);
I v73;v73=0;I v74;v74=(U)v73>4014?-1:(memcpy(a66+v73,(const uint8_t[]){108,101,116,32,95,95,118,111,108,100,61,101,120,112,40,95,95,118,109,97,120,45,95,95,118,109,41,32,108,101,116,32,95,95,118,110,101,119,61,101,120,112,40,95,95,118,115,45,95,95,118,109,41,32,95,95,118,115,117,109,61,95,95,118,111,108,100,42,95,95,118,115,117,109,43,95,95,118,110,101,119,10,0},82),v73+82);f169(v74);
I v75;v75=0;I v76;v76=(U)v75>4020?-1:(memcpy(a66+v75,(const uint8_t[]){102,111,114,32,95,95,118,107,32,105,110,32,48,46,46,36,118,32,123,36,100,91,95,95,118,105,44,95,95,118,107,93,61,36,100,91,95,95,118,105,44,95,95,118,107,93,42,95,95,118,111,108,100,43,36,99,91,95,95,118,106,44,95,95,118,107,93,42,95,95,118,110,101,119,125,10,0},76),v75+76);f169(v76);
I v77;v77=0;I v78;v78=(U)v77>4039?-1:(memcpy(a66+v77,(const uint8_t[]){95,95,118,109,97,120,61,95,95,118,109,125,32,102,111,114,32,95,95,118,107,32,105,110,32,48,46,46,36,118,32,123,36,100,91,95,95,118,105,44,95,95,118,107,93,47,61,95,95,118,115,117,109,125,125,125,10,0},57),v77+57);f169(v78);
}
}
}
}
}
}

I v79;v79=0;f149(v79,v0);
}
static void f171(I v0,I v1){
I v2;I v3;v3=f167(v1);v2=v3;
I v4;v4=2;I v5;v5=(I)((U)v0+v4);g7=v5;
I v6;I v7;I v8;v8=0;v6=v8;I v9;v9=4;v7=v9;for(;;){
I v10;v10=v6>=v7;if(v10)break;
{I v11;v11=indexOf(v6,4);I v12;v12=0;a67[v11]=v12;
I v13;v13=v6>=v2;if(v13){
goto next98;
}

I v14;v14=0;I v15;v15=v6!=v14;if(v15){
I v16;v16=44;f6(v16);
}

I v17;I v18;v18=f159();v17=v18;
I v19;v19=g0;I v20;v20=0;I v21;v21=v19!=v20;if(v21){
return;
}

I v22;v22=indexOf(v17,32768);I v23;v23=a10[v22];I v24;v24=295;I v25;v25=v23!=v24;I v26;if(v25){
I v27;v27=indexOf(v17,32768);I v28;v28=a15[v27];I v29;v29=0;I v30;v30=v28!=v29;v26=v30;}else{
I v31;v31=0;v26=v31;}
if(v26){
I v32;v32=8007;I v33;v33=f1(v32,v0);
return;
}

I v34;v34=indexOf(v6,4);a67[v34]=v17;
}next98:;
I v35;v35=1;I v36;v36=(I)((U)v6+v35);v6=v36;}

I v37;v37=44;I v38;v38=f5(v37);
I v39;v39=41;f6(v39);
I v40;v40=g0;I v41;v41=0;I v42;v42=v40!=v41;if(v42){
return;
}

I v43;v43=f168(v0,v1);I v44;v44=!(v43);if(v44){
I v45;v45=8007;I v46;v46=f1(v45,v0);
return;
}

I v47;I v48;v48=0;v47=v48;
for(;;){
I v49;v49=g33;I v50;v50=v47<v49;I v51;v51=!(v50);if(v51)break;
{I v52;v52=indexOf(v47,8192);I v53;v53=a60[v52];I v54;v54=v53==v1;I v55;if(v54){
I v56;v56=indexOf(v47,8192);I v57;v57=a61[v56];I v58;v58=0;I v59;v59=a67[v58];I v60;v60=v57==v59;v55=v60;}else{
I v61;v61=0;v55=v61;}
I v62;if(v55){
I v63;v63=indexOf(v47,8192);I v64;v64=a62[v63];I v65;v65=1;I v66;v66=a67[v65];I v67;v67=v64==v66;v62=v67;}else{
I v68;v68=0;v62=v68;}
I v69;if(v62){
I v70;v70=indexOf(v47,8192);I v71;v71=a63[v70];I v72;v72=2;I v73;v73=a67[v72];I v74;v74=v71==v73;v69=v74;}else{
I v75;v75=0;v69=v75;}
I v76;if(v69){
I v77;v77=indexOf(v47,8192);I v78;v78=a64[v77];I v79;v79=3;I v80;v80=a67[v79];I v81;v81=v78==v80;v76=v81;}else{
I v82;v82=0;v76=v82;}
if(v76){
break;
}

I v83;v83=1;I v84;v84=(I)((U)v47+v83);v47=v84;
}next99:;
}

I v85;v85=g33;I v86;v86=v47==v85;if(v86){
I v87;v87=g33;I v88;v88=8192;I v89;v89=v87>=v88;if(v89){
I v90;v90=8002;I v91;v91=f1(v90,v0);
return;
}

I v92;v92=indexOf(v47,8192);a59[v92]=v0;
I v93;v93=indexOf(v47,8192);a60[v93]=v1;
I v94;v94=indexOf(v47,8192);I v95;v95=0;I v96;v96=a67[v95];a61[v94]=v96;
I v97;v97=indexOf(v47,8192);I v98;v98=1;I v99;v99=a67[v98];a62[v97]=v99;
I v100;v100=indexOf(v47,8192);I v101;v101=2;I v102;v102=a67[v101];a63[v100]=v102;
I v103;v103=indexOf(v47,8192);I v104;v104=3;I v105;v105=a67[v104];a64[v103]=v105;
I v106;v106=indexOf(v47,8192);I v107;v107=g11;a65[v106]=v107;
f170(v0,v1,v47);
I v108;v108=g33;I v109;v109=1;I v110;v110=(I)((U)v108+v109);g33=v110;
}

I v111;v111=indexOf(v0,196608);I v112;v112=273;a2[v111]=v112;
I v113;v113=indexOf(v0,196608);a5[v113]=v47;
I v114;v114=1;I v115;v115=(I)((U)v0+v114);I v116;v116=indexOf(v115,196608);I v117;v117=g7;a5[v116]=v117;
}
static void f172(void){
I v0;v0=g32;I v1;v1=0;I v2;v2=v0==v1;if(v2){
return;
}

I v3;I v4;v4=g8;v3=v4;
I v5;I v6;I v7;v7=1;v5=v7;v6=v3;for(;;){
I v8;v8=v5>=v6;if(v8)break;
{I v9;v9=indexOf(v5,196608);I v10;v10=a2[v9];I v11;v11=256;I v12;v12=v10!=v11;I v13;if(v12){
I v14;v14=1;v13=v14;}else{
I v15;v15=1;I v16;v16=(I)((U)v5+v15);I v17;v17=indexOf(v16,196608);I v18;v18=a2[v17];I v19;v19=40;I v20;v20=v18!=v19;v13=v20;}
I v21;if(v13){
I v22;v22=1;v21=v22;}else{
I v23;v23=1;I v24;v24=(I)((U)v5-v23);I v25;v25=indexOf(v24,196608);I v26;v26=a2[v25];I v27;v27=46;I v28;v28=v26==v27;v21=v28;}
if(v21){
goto next100;
}

I v29;I v30;v30=f166(v5);v29=v30;
I v31;v31=0;I v32;v32=v29!=v31;if(v32){
f171(v5,v29);
I v33;v33=g0;I v34;v34=0;I v35;v35=v33!=v34;if(v35){
return;
}

}

}next100:;
I v36;v36=1;I v37;v37=(I)((U)v5+v36);v5=v37;}

}
static void f173(I v0){
I v1;I v2;v2=indexOf(v0,8192);I v3;v3=a59[v2];v1=v3;
I v4;v4=34;f62(v4);
f146(v1);
I v5;v5=40;f62(v5);
I v6;v6=indexOf(v0,8192);I v7;v7=a61[v6];I v8;v8=indexOf(v7,32768);I v9;v9=a8[v8];f146(v9);
I v10;v10=indexOf(v0,8192);I v11;v11=a62[v10];I v12;v12=0;I v13;v13=v11!=v12;if(v13){
I v14;v14=44;f62(v14);
I v15;v15=indexOf(v0,8192);I v16;v16=a62[v15];I v17;v17=indexOf(v16,32768);I v18;v18=a8[v17];f146(v18);
}

I v19;v19=indexOf(v0,8192);I v20;v20=a63[v19];I v21;v21=0;I v22;v22=v20!=v21;if(v22){
I v23;v23=44;f62(v23);
I v24;v24=indexOf(v0,8192);I v25;v25=a63[v24];I v26;v26=indexOf(v25,32768);I v27;v27=a8[v26];f146(v27);
}

I v28;v28=indexOf(v0,8192);I v29;v29=a64[v28];I v30;v30=0;I v31;v31=v29!=v30;if(v31){
I v32;v32=44;f62(v32);
I v33;v33=indexOf(v0,8192);I v34;v34=a64[v33];I v35;v35=indexOf(v34,32768);I v36;v36=a8[v35];f146(v36);
}

I v37;v37=41;f62(v37);
I v38;v38=34;f62(v38);
}
static I f174(I v0){
I v1;I v2;v2=indexOf(v0,196608);I v3;v3=a3[v2];v1=v3;
I v4;I v5;v5=indexOf(v0,196608);I v6;v6=a4[v5];I v7;v7=(I)((U)v6-v1);v4=v7;
I v8;v8=6;I v9;v9=v4==v8;I v10;if(v9){
I v11;v11=(U)v1>1048570?0:!memcmp(a0+v1,(const uint8_t[]){108,105,110,101,97,114,0},6);v10=v11;}else{
I v12;v12=0;v10=v12;}
if(v10){
I v13;v13=0;return v13;
}

I v14;v14=4;I v15;v15=v4==v14;I v16;if(v15){
I v17;v17=(U)v1>1048572?0:!memcmp(a0+v1,(const uint8_t[]){114,101,108,117,0},4);v16=v17;}else{
I v18;v18=0;v16=v18;}
if(v16){
I v19;v19=1;return v19;
}

I v20;v20=4;I v21;v21=v4==v20;I v22;if(v21){
I v23;v23=(U)v1>1048572?0:!memcmp(a0+v1,(const uint8_t[]){116,97,110,104,0},4);v22=v23;}else{
I v24;v24=0;v22=v24;}
if(v22){
I v25;v25=2;return v25;
}

I v26;v26=7;I v27;v27=v4==v26;I v28;if(v27){
I v29;v29=(U)v1>1048569?0:!memcmp(a0+v1,(const uint8_t[]){115,105,103,109,111,105,100,0},7);v28=v29;}else{
I v30;v30=0;v28=v30;}
if(v28){
I v31;v31=3;return v31;
}

I v32;v32=7;I v33;v33=v4==v32;I v34;if(v33){
I v35;v35=(U)v1>1048569?0:!memcmp(a0+v1,(const uint8_t[]){115,111,102,116,109,97,120,0},7);v34=v35;}else{
I v36;v36=0;v34=v36;}
if(v34){
I v37;v37=4;return v37;
}

I v38;v38=8007;I v39;v39=f1(v38,v0);return v39;
stop(4);}
static I f175(void){
I v0;v0=g40;I v1;v1=g41;I v2;v2=(I)((U)v0+v1);I v3;v3=1;I v4;v4=(I)((U)v2-v3);I v5;v5=indexOf(v4,8192);I v6;v6=a69[v5];return v6;stop(4);}
static void f176(I v0){
I v1;v1=g39;f147(v1);
I v2;v2=0;I v3;v3=v0==v2;if(v3){
I v4;v4=g3;I v5;v5=(U)v4>8388603?-1:(memcpy(a1+v4,(const uint8_t[]){105,110,112,117,116,0},5),v4+5);f88(v5);
}else{
I v6;v6=g41;I v7;v7=v0==v6;if(v7){
I v8;v8=g3;I v9;v9=(U)v8>8388602?-1:(memcpy(a1+v8,(const uint8_t[]){111,117,116,112,117,116,0},6),v8+6);f88(v9);
}else{
I v10;v10=104;f62(v10);
f90(v0);
}
}

}
static void f177(I v0){
I v1;v1=g39;f147(v1);
I v2;v2=100;f62(v2);
f90(v0);
}
static void f178(I v0){
I v1;I v2;v2=g40;I v3;v3=g44;I v4;v4=(I)((U)v2+v3);v1=v4;
I v5;I v6;v6=0;v5=v6;
for(;;){
I v7;v7=v5<v0;I v8;v8=!(v7);if(v8)break;
{I v9;I v10;v10=indexOf(v5,4096);I v11;v11=a66[v10];v9=v11;
I v12;v12=1;I v13;v13=(I)((U)v5+v12);v5=v13;
I v14;v14=36;I v15;v15=v9!=v14;if(v15){
f62(v9);
goto next101;
}

I v16;I v17;v17=indexOf(v5,4096);I v18;v18=a66[v17];v16=v18;
I v19;v19=1;I v20;v20=(I)((U)v5+v19);v5=v20;
I v21;v21=78;I v22;v22=v16==v21;if(v22){
I v23;v23=g39;f146(v23);
}else{
I v24;v24=73;I v25;v25=v16==v24;if(v25){
I v26;v26=g40;I v27;v27=indexOf(v26,8192);I v28;v28=a68[v27];f90(v28);
}else{
I v29;v29=79;I v30;v30=v16==v29;if(v30){
I v31;v31=f175();f90(v31);
}else{
I v32;v32=87;I v33;v33=v16==v32;if(v33){
I v34;v34=g42;f90(v34);
}else{
I v35;v35=66;I v36;v36=v16==v35;if(v36){
I v37;v37=g43;f90(v37);
}else{
I v38;v38=80;I v39;v39=v16==v38;if(v39){
I v40;v40=g42;I v41;v41=g43;I v42;v42=(I)((U)v40+v41);f90(v42);
}else{
I v43;v43=81;I v44;v44=v16==v43;if(v44){
I v45;v45=g42;I v46;v46=3;I v47;v47=(I)((U)v45+v46);I v48;v48=4;I v49;v49=divide(v47,v48);f90(v49);
}else{
I v50;v50=97;I v51;v51=v16==v50;if(v51){
I v52;v52=g44;f176(v52);
}else{
I v53;v53=111;I v54;v54=v16==v53;if(v54){
I v55;v55=g44;I v56;v56=1;I v57;v57=(I)((U)v55+v56);f176(v57);
}else{
I v58;v58=100;I v59;v59=v16==v58;if(v59){
I v60;v60=g44;f177(v60);
}else{
I v61;v61=101;I v62;v62=v16==v61;if(v62){
I v63;v63=g44;I v64;v64=1;I v65;v65=(I)((U)v63+v64);f177(v65);
}else{
I v66;v66=119;I v67;v67=v16==v66;if(v67){
I v68;v68=indexOf(v1,8192);I v69;v69=a68[v68];f90(v69);
}else{
I v70;v70=104;I v71;v71=v16==v70;if(v71){
I v72;v72=indexOf(v1,8192);I v73;v73=a69[v72];f90(v73);
}else{
I v74;v74=117;I v75;v75=v16==v74;if(v75){
I v76;v76=indexOf(v1,8192);I v77;v77=a72[v76];f90(v77);
}else{
I v78;v78=98;I v79;v79=v16==v78;if(v79){
I v80;v80=indexOf(v1,8192);I v81;v81=a73[v80];f90(v81);
}else{
I v82;v82=118;I v83;v83=v16==v82;if(v83){
I v84;v84=indexOf(v1,8192);I v85;v85=a72[v84];I v86;v86=indexOf(v1,8192);I v87;v87=a68[v86];I v88;v88=indexOf(v1,8192);I v89;v89=a69[v88];I v90;v90=(I)((U)v87*v89);I v91;v91=(I)((U)v85+v90);f90(v91);
}else{
I v92;v92=107;I v93;v93=v16==v92;if(v93){
I v94;v94=1;I v95;v95=(I)((U)v1+v94);I v96;v96=indexOf(v95,8192);I v97;v97=a69[v96];f90(v97);
}else{
I v98;v98=8001;I v99;v99=f2(v98);
return;
}
}
}
}
}
}
}
}
}
}
}
}
}
}
}
}
}

}next101:;
}

}
static void f179(I v0){
I v1;v1=!(v0);I v2;v2=!(v1);v0=v2;if(v0){
I v3;v3=0;I v4;v4=(U)v3>4070?-1:(memcpy(a66+v3,(const uint8_t[]){98,117,102,102,101,114,32,36,78,95,108,111,103,105,116,115,58,114,101,97,108,91,36,79,93,10,0},26),v3+26);f178(v4);
}

I v5;v5=0;I v6;v6=(U)v5>4019?-1:(memcpy(a66+v5,(const uint8_t[]){98,117,102,102,101,114,32,36,78,95,105,110,112,117,116,58,114,101,97,108,91,36,73,93,10,98,117,102,102,101,114,32,36,78,95,111,117,116,112,117,116,58,114,101,97,108,91,36,79,93,10,98,117,102,102,101,114,32,36,78,95,116,97,114,103,101,116,58,114,101,97,108,91,36,79,93,10,0},77),v5+77);f178(v6);
I v7;v7=0;I v8;v8=(U)v7>4021?-1:(memcpy(a66+v7,(const uint8_t[]){98,117,102,102,101,114,32,36,78,95,119,101,105,103,104,116,115,58,114,101,97,108,91,36,87,93,10,98,117,102,102,101,114,32,36,78,95,98,105,97,115,58,114,101,97,108,91,36,66,93,10,98,117,102,102,101,114,32,36,78,95,103,114,97,100,58,114,101,97,108,91,36,87,93,10,0},75),v7+75);f178(v8);
I v9;v9=0;I v10;v10=(U)v9>4015?-1:(memcpy(a66+v9,(const uint8_t[]){98,117,102,102,101,114,32,36,78,95,103,114,97,100,66,105,97,115,58,114,101,97,108,91,36,66,93,10,98,117,102,102,101,114,32,36,78,95,118,101,108,111,99,105,116,121,58,114,101,97,108,91,36,80,93,10,98,117,102,102,101,114,32,36,78,95,112,97,99,107,101,100,58,105,110,116,91,36,81,93,10,0},81),v9+81);f178(v10);
I v11;v11=0;I v12;v12=(U)v11>4040?-1:(memcpy(a66+v11,(const uint8_t[]){98,117,102,102,101,114,32,36,78,95,115,99,97,108,101,115,58,114,101,97,108,91,36,66,93,10,98,117,102,102,101,114,32,36,78,95,102,114,111,122,101,110,66,105,97,115,58,114,101,97,108,91,36,66,93,10,0},56),v11+56);f178(v12);
I v13;I v14;I v15;v15=0;v13=v15;I v16;v16=g41;v14=v16;for(;;){
I v17;v17=v13>=v14;if(v17)break;
{g44=v13;
I v18;v18=0;I v19;v19=(U)v18>4077?-1:(memcpy(a66+v18,(const uint8_t[]){98,117,102,102,101,114,32,36,100,58,114,101,97,108,91,36,104,93,10,0},19),v18+19);f178(v19);
I v20;v20=0;I v21;v21=v13!=v20;if(v21){
I v22;v22=0;I v23;v23=(U)v22>4077?-1:(memcpy(a66+v22,(const uint8_t[]){98,117,102,102,101,114,32,36,97,58,114,101,97,108,91,36,119,93,10,0},19),v22+19);f178(v23);
}

}next102:;
I v24;v24=1;I v25;v25=(I)((U)v13+v24);v13=v25;}

}
static void f180(void){
I v0;v0=0;I v1;v1=(U)v0>4040?-1:(memcpy(a66+v0,(const uint8_t[]){112,117,98,32,102,110,32,36,78,95,115,101,101,100,40,115,101,101,100,58,105,110,116,41,123,118,97,114,32,95,95,118,98,105,116,115,61,115,101,101,100,61,61,48,63,49,48,56,52,57,58,115,101,101,100,10,0},56),v0+56);f178(v1);
I v2;I v3;I v4;v4=0;v2=v4;I v5;v5=g41;v3=v5;for(;;){
I v6;v6=v2>=v3;if(v6)break;
{g44=v2;
I v7;I v8;v8=g40;I v9;v9=(I)((U)v8+v2);v7=v9;
F v10;D v11;v11=0x1.8000000000000p2;I v12;v12=indexOf(v7,8192);I v13;v13=a68[v12];I v14;v14=indexOf(v7,8192);I v15;v15=a69[v14];I v16;v16=(I)((U)v13+v15);D v17;v17=(D)(v16);D v18;v18=v11/v17;D v19;v19=sqrt(v18);F v20;v20=(F)(v19);v10=v20;
I v21;v21=0;I v22;v22=(U)v21>4075?-1:(memcpy(a66+v21,(const uint8_t[]){102,111,114,32,95,95,118,105,32,105,110,32,36,117,46,46,36,118,32,123,10,0},21),v21+21);f178(v22);
I v23;v23=0;I v24;v24=(U)v23>4033?-1:(memcpy(a66+v23,(const uint8_t[]){95,95,118,98,105,116,115,94,61,95,95,118,98,105,116,115,60,60,49,51,32,95,95,118,98,105,116,115,94,61,95,95,118,98,105,116,115,62,62,62,49,55,32,95,95,118,98,105,116,115,94,61,95,95,118,98,105,116,115,60,60,53,10,0},63),v23+63);f178(v24);
I v25;v25=0;I v26;v26=(U)v25>4030?-1:(memcpy(a66+v25,(const uint8_t[]){36,78,95,119,101,105,103,104,116,115,91,95,95,118,105,93,61,40,114,101,97,108,40,95,95,118,98,105,116,115,62,62,62,56,41,42,40,49,46,48,47,56,51,56,56,54,48,56,46,48,41,45,49,46,48,41,42,102,114,111,109,66,105,116,115,40,0},66),v25+66);f178(v26);
I v27;v27=bitsOf(v10);f90(v27);
I v28;v28=g3;I v29;v29=(U)v28>8388605?-1:(memcpy(a1+v28,(const uint8_t[]){41,125,10,0},3),v28+3);f88(v29);
}next103:;
I v30;v30=1;I v31;v31=(I)((U)v2+v30);v2=v31;}

I v32;v32=0;I v33;v33=(U)v32>4015?-1:(memcpy(a66+v32,(const uint8_t[]){102,111,114,32,95,95,118,105,32,105,110,32,48,46,46,36,66,32,123,36,78,95,98,105,97,115,91,95,95,118,105,93,61,48,46,48,125,10,102,111,114,32,95,95,118,105,32,105,110,32,48,46,46,36,80,32,123,36,78,95,118,101,108,111,99,105,116,121,91,95,95,118,105,93,61,48,46,48,125,125,10,0},81),v32+81);f178(v33);
}
static void f181(I v0){
I v1;v1=!(v0);I v2;v2=!(v1);v0=v2;if(v0){
I v3;v3=0;I v4;v4=(U)v3>4074?-1:(memcpy(a66+v3,(const uint8_t[]){112,117,98,32,102,110,32,36,78,95,112,114,101,100,105,99,116,56,40,41,123,10,0},22),v3+22);f178(v4);
}else{
I v5;v5=0;I v6;v6=(U)v5>4075?-1:(memcpy(a66+v5,(const uint8_t[]){112,117,98,32,102,110,32,36,78,95,112,114,101,100,105,99,116,40,41,123,10,0},21),v5+21);f178(v6);
}

I v7;I v8;I v9;v9=0;v7=v9;I v10;v10=g41;v8=v10;for(;;){
I v11;v11=v7>=v8;if(v11)break;
{g44=v7;
I v12;I v13;v13=g40;I v14;v14=(I)((U)v13+v7);I v15;v15=indexOf(v14,8192);I v16;v16=a70[v15];v12=v16;
I v17;v17=0;I v18;v18=(U)v17>4035?-1:(memcpy(a66+v17,(const uint8_t[]){102,111,114,32,95,95,118,106,32,105,110,32,48,46,46,36,104,32,123,108,101,116,32,95,95,118,115,116,97,114,116,61,36,117,43,95,95,118,106,42,36,119,32,108,101,116,32,95,95,118,98,105,61,36,98,43,95,95,118,106,10,0},61),v17+61);f178(v18);
if(v0){
I v19;v19=0;I v20;v20=(U)v19>4007?-1:(memcpy(a66+v19,(const uint8_t[]){118,97,114,32,95,95,118,115,117,109,61,48,46,48,32,102,111,114,32,95,95,118,107,32,105,110,32,48,46,46,36,119,32,123,108,101,116,32,95,95,118,105,61,95,95,118,115,116,97,114,116,43,95,95,118,107,32,108,101,116,32,95,95,118,119,111,114,100,61,36,78,95,112,97,99,107,101,100,91,95,95,118,105,62,62,62,50,93,10,0},89),v19+89);f178(v20);
I v21;v21=0;I v22;v22=(U)v21>4018?-1:(memcpy(a66+v21,(const uint8_t[]){108,101,116,32,95,95,118,98,121,116,101,61,40,95,95,118,119,111,114,100,60,60,40,50,52,45,40,40,95,95,118,105,38,51,41,60,60,51,41,41,41,62,62,50,52,32,95,95,118,115,117,109,43,61,114,101,97,108,40,95,95,118,98,121,116,101,41,42,36,97,91,95,95,118,107,93,125,10,0},78),v21+78);f178(v22);
I v23;v23=0;I v24;v24=(U)v23>4042?-1:(memcpy(a66+v23,(const uint8_t[]){108,101,116,32,95,95,118,120,61,95,95,118,115,117,109,42,36,78,95,115,99,97,108,101,115,91,95,95,118,98,105,93,43,36,78,95,102,114,111,122,101,110,66,105,97,115,91,95,95,118,98,105,93,10,0},54),v23+54);f178(v24);
}else{
I v25;v25=0;I v26;v26=(U)v25>4039?-1:(memcpy(a66+v25,(const uint8_t[]){108,101,116,32,95,95,118,120,61,100,111,116,40,36,78,95,119,101,105,103,104,116,115,44,95,95,118,115,116,97,114,116,44,36,97,44,48,44,36,119,41,43,36,78,95,98,105,97,115,91,95,95,118,98,105,93,10,0},57),v25+57);f178(v26);
}

I v27;v27=4;I v28;v28=v12==v27;if(v28){
I v29;v29=0;I v30;v30=(U)v29>4075?-1:(memcpy(a66+v29,(const uint8_t[]){36,78,95,108,111,103,105,116,115,91,95,95,118,106,93,61,95,95,118,120,10,0},21),v29+21);f178(v30);
}

I v31;v31=0;I v32;v32=(U)v31>4087?-1:(memcpy(a66+v31,(const uint8_t[]){36,111,91,95,95,118,106,93,61,0},9),v31+9);f178(v32);
I v33;v33=2;I v34;v34=v12==v33;if(v34){
I v35;v35=g3;I v36;v36=(U)v35>8388598?-1:(memcpy(a1+v35,(const uint8_t[]){116,97,110,104,40,95,95,118,120,41,0},10),v35+10);f88(v36);
}else{
I v37;v37=3;I v38;v38=v12==v37;if(v38){
I v39;v39=g3;I v40;v40=(U)v39>8388586?-1:(memcpy(a1+v39,(const uint8_t[]){48,46,53,43,48,46,53,42,116,97,110,104,40,95,95,118,120,42,48,46,53,41,0},22),v39+22);f88(v40);
}else{
I v41;v41=1;I v42;v42=v12==v41;if(v42){
I v43;v43=g3;I v44;v44=(U)v43>8388595?-1:(memcpy(a1+v43,(const uint8_t[]){109,97,120,40,95,95,118,120,44,48,46,48,41,0},13),v43+13);f88(v44);
}else{
I v45;v45=g3;I v46;v46=(U)v45>8388604?-1:(memcpy(a1+v45,(const uint8_t[]){95,95,118,120,0},4),v45+4);f88(v46);
}
}
}

I v47;v47=125;f62(v47);
f89();
I v48;v48=4;I v49;v49=v12==v48;if(v49){
I v50;v50=0;I v51;v51=(U)v50>4084?-1:(memcpy(a66+v50,(const uint8_t[]){115,111,102,116,109,97,120,40,36,111,41,10,0},12),v50+12);f178(v51);
}

}next104:;
I v52;v52=1;I v53;v53=(I)((U)v7+v52);v7=v53;}

I v54;v54=125;f62(v54);
f89();
}
static void f182(void){
I v0;v0=0;I v1;v1=(U)v0>4033?-1:(memcpy(a66+v0,(const uint8_t[]){118,97,114,32,95,95,118,109,97,115,115,61,48,46,48,102,54,52,32,102,111,114,32,95,95,118,106,32,105,110,32,48,46,46,36,79,32,123,108,101,116,32,95,95,118,116,61,36,78,95,116,97,114,103,101,116,91,95,95,118,106,93,10,0},63),v0+63);f178(v1);
I v2;v2=0;I v3;v3=(U)v2>4013?-1:(memcpy(a66+v2,(const uint8_t[]){97,115,115,101,114,116,32,95,95,118,116,62,61,48,46,48,38,38,95,95,118,116,60,61,49,46,48,32,95,95,118,109,97,115,115,43,61,100,111,117,98,108,101,40,95,95,118,116,41,125,32,97,115,115,101,114,116,32,97,98,115,40,95,95,118,109,97,115,115,45,49,46,48,41,60,61,49,46,48,101,45,53,10,0},83),v2+83);f178(v3);
}
static void f183(I v0){
I v1;v1=!(v0);I v2;v2=!(v1);v0=v2;I v3;v3=0;I v4;v4=(U)v3>4072?-1:(memcpy(a66+v3,(const uint8_t[]){112,117,98,32,102,110,32,36,78,95,108,111,115,115,40,41,45,62,114,101,97,108,123,10,0},24),v3+24);f178(v4);
if(v0){
f182();
I v5;v5=0;I v6;v6=(U)v5>4014?-1:(memcpy(a66+v5,(const uint8_t[]){118,97,114,32,95,95,118,112,101,97,107,61,36,78,95,108,111,103,105,116,115,91,48,93,32,102,111,114,32,95,95,118,106,32,105,110,32,49,46,46,36,79,32,123,95,95,118,112,101,97,107,61,109,97,120,40,95,95,118,112,101,97,107,44,36,78,95,108,111,103,105,116,115,91,95,95,118,106,93,41,125,10,0},82),v5+82);f178(v6);
I v7;v7=0;I v8;v8=(U)v7>4035?-1:(memcpy(a66+v7,(const uint8_t[]){118,97,114,32,95,95,118,115,117,109,61,48,46,48,102,54,52,32,118,97,114,32,95,95,118,119,101,105,103,104,116,101,100,61,48,46,48,102,54,52,32,102,111,114,32,95,95,118,106,32,105,110,32,48,46,46,36,79,32,123,10,0},61),v7+61);f178(v8);
I v9;v9=0;I v10;v10=(U)v9>3986?-1:(memcpy(a66+v9,(const uint8_t[]){108,101,116,32,95,95,118,120,61,100,111,117,98,108,101,40,36,78,95,108,111,103,105,116,115,91,95,95,118,106,93,41,45,100,111,117,98,108,101,40,95,95,118,112,101,97,107,41,32,95,95,118,115,117,109,43,61,101,120,112,40,95,95,118,120,41,32,95,95,118,119,101,105,103,104,116,101,100,43,61,100,111,117,98,108,101,40,36,78,95,116,97,114,103,101,116,91,95,95,118,106,93,41,42,95,95,118,120,125,10,0},110),v9+110);f178(v10);
I v11;v11=0;I v12;v12=(U)v11>4050?-1:(memcpy(a66+v11,(const uint8_t[]){114,101,116,117,114,110,32,114,101,97,108,40,95,95,118,109,97,115,115,42,108,111,103,40,95,95,118,115,117,109,41,45,95,95,118,119,101,105,103,104,116,101,100,41,125,10,0},46),v11+46);f178(v12);
}else{
I v13;v13=0;I v14;v14=(U)v13>3995?-1:(memcpy(a66+v13,(const uint8_t[]){118,97,114,32,95,95,118,108,111,115,115,61,48,46,48,102,54,52,32,102,111,114,32,95,95,118,106,32,105,110,32,48,46,46,36,79,32,123,95,95,118,108,111,115,115,43,61,115,113,114,40,100,111,117,98,108,101,40,36,78,95,111,117,116,112,117,116,91,95,95,118,106,93,41,45,100,111,117,98,108,101,40,36,78,95,116,97,114,103,101,116,91,95,95,118,106,93,41,41,125,10,0},101),v13+101);f178(v14);
I v15;v15=0;I v16;v16=(U)v15>4069?-1:(memcpy(a66+v15,(const uint8_t[]){114,101,116,117,114,110,32,114,101,97,108,40,95,95,118,108,111,115,115,47,36,79,46,48,41,125,10,0},27),v15+27);f178(v16);
}

}
static void f184(I v0){
I v1;v1=2;I v2;v2=v0==v1;if(v2){
I v3;v3=g3;I v4;v4=(U)v3>8388593?-1:(memcpy(a1+v3,(const uint8_t[]){40,49,46,48,45,115,113,114,40,95,95,118,121,41,41,0},15),v3+15);f88(v4);
}else{
I v5;v5=3;I v6;v6=v0==v5;if(v6){
I v7;v7=g3;I v8;v8=(U)v7>8388591?-1:(memcpy(a1+v7,(const uint8_t[]){40,95,95,118,121,42,40,49,46,48,45,95,95,118,121,41,41,0},17),v7+17);f88(v8);
}else{
I v9;v9=1;I v10;v10=v0==v9;if(v10){
I v11;v11=g3;I v12;v12=(U)v11>8388590?-1:(memcpy(a1+v11,(const uint8_t[]){40,95,95,118,121,62,48,46,48,63,49,46,48,58,48,46,48,41,0},18),v11+18);f88(v12);
}else{
I v13;v13=g3;I v14;v14=(U)v13>8388605?-1:(memcpy(a1+v13,(const uint8_t[]){49,46,48,0},3),v13+3);f88(v14);
}
}
}

}
static void f185(I v0){
I v1;v1=!(v0);I v2;v2=!(v1);v0=v2;I v3;v3=g41;I v4;v4=1;I v5;v5=(I)((U)v3-v4);g44=v5;
I v6;v6=0;I v7;v7=(U)v6>4074?-1:(memcpy(a66+v6,(const uint8_t[]){112,117,98,32,102,110,32,36,78,95,98,97,99,107,119,97,114,100,40,41,123,10,0},22),v6+22);f178(v7);
if(v0){
f182();
}

I v8;v8=0;I v9;v9=(U)v8>4052?-1:(memcpy(a66+v8,(const uint8_t[]){102,111,114,32,95,95,118,106,32,105,110,32,48,46,46,36,79,32,123,108,101,116,32,95,95,118,121,61,36,78,95,111,117,116,112,117,116,91,95,95,118,106,93,10,0},44),v8+44);f178(v9);
if(v0){
I v10;v10=0;I v11;v11=(U)v10>4044?-1:(memcpy(a66+v10,(const uint8_t[]){36,100,91,95,95,118,106,93,61,114,101,97,108,40,100,111,117,98,108,101,40,95,95,118,121,41,42,95,95,118,109,97,115,115,41,45,36,78,95,116,97,114,103,101,116,91,95,95,118,106,93,10,0},52),v10+52);f178(v11);
}else{
I v12;v12=0;I v13;v13=(U)v12>4053?-1:(memcpy(a66+v12,(const uint8_t[]){36,100,91,95,95,118,106,93,61,40,95,95,118,121,45,36,78,95,116,97,114,103,101,116,91,95,95,118,106,93,41,42,40,50,46,48,47,36,79,46,48,41,42,0},43),v12+43);f178(v13);
I v14;v14=g40;I v15;v15=g44;I v16;v16=(I)((U)v14+v15);I v17;v17=indexOf(v16,8192);I v18;v18=a70[v17];f184(v18);
}

I v19;v19=125;f62(v19);
f89();
for(;;){
I v20;v20=g44;I v21;v21=0;I v22;v22=v20>v21;I v23;v23=!(v22);if(v23)break;
{I v24;v24=g44;I v25;v25=1;I v26;v26=(I)((U)v24-v25);g44=v26;
I v27;v27=0;I v28;v28=(U)v27>4042?-1:(memcpy(a66+v27,(const uint8_t[]){102,111,114,32,95,95,118,105,32,105,110,32,48,46,46,36,104,32,123,118,97,114,32,95,95,118,115,117,109,61,48,46,48,32,102,111,114,32,95,95,118,106,32,105,110,32,48,46,46,36,107,32,123,10,0},54),v27+54);f178(v28);
I v29;v29=0;I v30;v30=(U)v29>4050?-1:(memcpy(a66+v29,(const uint8_t[]){95,95,118,115,117,109,43,61,36,101,91,95,95,118,106,93,42,36,78,95,119,101,105,103,104,116,115,91,36,118,43,95,95,118,106,42,36,104,43,95,95,118,105,93,125,10,0},46),v29+46);f178(v30);
I v31;v31=0;I v32;v32=(U)v31>4062?-1:(memcpy(a66+v31,(const uint8_t[]){108,101,116,32,95,95,118,121,61,36,111,91,95,95,118,105,93,32,36,100,91,95,95,118,105,93,61,95,95,118,115,117,109,42,0},34),v31+34);f178(v32);
I v33;v33=g40;I v34;v34=g44;I v35;v35=(I)((U)v33+v34);I v36;v36=indexOf(v35,8192);I v37;v37=a70[v36];f184(v37);
I v38;v38=125;f62(v38);
f89();
}next105:;
}

I v39;I v40;I v41;v41=0;v39=v41;I v42;v42=g41;v40=v42;for(;;){
I v43;v43=v39>=v40;if(v43)break;
{g44=v39;
I v44;v44=0;I v45;v45=(U)v44>4033?-1:(memcpy(a66+v44,(const uint8_t[]){102,111,114,32,95,95,118,106,32,105,110,32,48,46,46,36,104,32,123,108,101,116,32,95,95,118,100,61,36,100,91,95,95,118,106,93,32,36,78,95,103,114,97,100,66,105,97,115,91,36,98,43,95,95,118,106,93,61,95,95,118,100,10,0},63),v44+63);f178(v45);
I v46;v46=0;I v47;v47=(U)v46>4036?-1:(memcpy(a66+v46,(const uint8_t[]){102,111,114,32,95,95,118,107,32,105,110,32,48,46,46,36,119,32,123,36,78,95,103,114,97,100,91,36,117,43,95,95,118,106,42,36,119,43,95,95,118,107,93,61,95,95,118,100,42,36,97,91,95,95,118,107,93,125,125,10,0},60),v46+60);f178(v47);
}next106:;
I v48;v48=1;I v49;v49=(I)((U)v39+v48);v39=v49;}

I v50;v50=125;f62(v50);
f89();
}
static void f186(void){
I v0;v0=0;I v1;v1=(U)v0>4051?-1:(memcpy(a66+v0,(const uint8_t[]){112,117,98,32,102,110,32,36,78,95,115,116,101,112,40,114,97,116,101,58,114,101,97,108,44,109,111,109,101,110,116,117,109,58,114,101,97,108,61,48,46,48,41,123,10,0},45),v0+45);f178(v1);
I v2;v2=0;I v3;v3=(U)v2>4022?-1:(memcpy(a66+v2,(const uint8_t[]){102,111,114,32,95,95,118,105,32,105,110,32,48,46,46,36,87,32,123,108,101,116,32,95,95,118,100,61,109,111,109,101,110,116,117,109,42,36,78,95,118,101,108,111,99,105,116,121,91,95,95,118,105,93,45,114,97,116,101,42,36,78,95,103,114,97,100,91,95,95,118,105,93,10,0},74),v2+74);f178(v3);
I v4;v4=0;I v5;v5=(U)v4>4049?-1:(memcpy(a66+v4,(const uint8_t[]){36,78,95,118,101,108,111,99,105,116,121,91,95,95,118,105,93,61,95,95,118,100,32,36,78,95,119,101,105,103,104,116,115,91,95,95,118,105,93,43,61,95,95,118,100,125,10,0},47),v4+47);f178(v5);
I v6;v6=0;I v7;v7=(U)v6>4015?-1:(memcpy(a66+v6,(const uint8_t[]){102,111,114,32,95,95,118,106,32,105,110,32,48,46,46,36,66,32,123,108,101,116,32,95,95,118,100,61,109,111,109,101,110,116,117,109,42,36,78,95,118,101,108,111,99,105,116,121,91,36,87,43,95,95,118,106,93,45,114,97,116,101,42,36,78,95,103,114,97,100,66,105,97,115,91,95,95,118,106,93,10,0},81),v6+81);f178(v7);
I v8;v8=0;I v9;v9=(U)v8>4048?-1:(memcpy(a66+v8,(const uint8_t[]){36,78,95,118,101,108,111,99,105,116,121,91,36,87,43,95,95,118,106,93,61,95,95,118,100,32,36,78,95,98,105,97,115,91,95,95,118,106,93,43,61,95,95,118,100,125,125,10,0},48),v8+48);f178(v9);
I v10;v10=0;I v11;v11=(U)v10>4044?-1:(memcpy(a66+v10,(const uint8_t[]){112,117,98,32,102,110,32,36,78,95,116,114,97,105,110,40,114,97,116,101,58,114,101,97,108,44,109,111,109,101,110,116,117,109,58,114,101,97,108,61,48,46,48,41,45,62,114,101,97,108,123,10,0},52),v10+52);f178(v11);
I v12;v12=0;I v13;v13=(U)v12>4008?-1:(memcpy(a66+v12,(const uint8_t[]){36,78,95,112,114,101,100,105,99,116,40,41,32,108,101,116,32,95,95,118,108,111,115,115,61,36,78,95,108,111,115,115,40,41,32,36,78,95,98,97,99,107,119,97,114,100,40,41,32,36,78,95,115,116,101,112,40,114,97,116,101,44,109,111,109,101,110,116,117,109,41,32,114,101,116,117,114,110,32,95,95,118,108,111,115,115,125,10,0},88),v12+88);f178(v13);
}
static void f187(void){
I v0;v0=0;I v1;v1=(U)v0>4041?-1:(memcpy(a66+v0,(const uint8_t[]){112,117,98,32,102,110,32,36,78,95,112,97,99,107,40,41,123,102,111,114,32,95,95,118,105,32,105,110,32,48,46,46,36,81,32,123,36,78,95,112,97,99,107,101,100,91,95,95,118,105,93,61,48,125,10,0},55),v0+55);f178(v1);
I v2;I v3;I v4;v4=0;v2=v4;I v5;v5=g41;v3=v5;for(;;){
I v6;v6=v2>=v3;if(v6)break;
{g44=v2;
I v7;v7=0;I v8;v8=(U)v7>4037?-1:(memcpy(a66+v7,(const uint8_t[]){102,111,114,32,95,95,118,106,32,105,110,32,48,46,46,36,104,32,123,108,101,116,32,95,95,118,115,116,97,114,116,61,36,117,43,95,95,118,106,42,36,119,32,118,97,114,32,95,95,118,112,101,97,107,61,48,46,48,10,0},59),v7+59);f178(v8);
I v9;v9=0;I v10;v10=(U)v9>4024?-1:(memcpy(a66+v9,(const uint8_t[]){102,111,114,32,95,95,118,107,32,105,110,32,48,46,46,36,119,32,123,95,95,118,112,101,97,107,61,109,97,120,40,95,95,118,112,101,97,107,44,97,98,115,40,36,78,95,119,101,105,103,104,116,115,91,95,95,118,115,116,97,114,116,43,95,95,118,107,93,41,41,125,10,0},72),v9+72);f178(v10);
I v11;v11=0;I v12;v12=(U)v11>4039?-1:(memcpy(a66+v11,(const uint8_t[]){108,101,116,32,95,95,118,115,99,97,108,101,61,95,95,118,112,101,97,107,61,61,48,46,48,63,49,46,48,58,109,97,120,40,49,46,48,101,45,51,55,44,95,95,118,112,101,97,107,47,49,50,55,46,48,41,10,0},57),v11+57);f178(v12);
I v13;v13=0;I v14;v14=(U)v13>4028?-1:(memcpy(a66+v13,(const uint8_t[]){36,78,95,115,99,97,108,101,115,91,36,98,43,95,95,118,106,93,61,95,95,118,115,99,97,108,101,32,36,78,95,102,114,111,122,101,110,66,105,97,115,91,36,98,43,95,95,118,106,93,61,36,78,95,98,105,97,115,91,36,98,43,95,95,118,106,93,10,0},68),v13+68);f178(v14);
I v15;v15=0;I v16;v16=(U)v15>3991?-1:(memcpy(a66+v15,(const uint8_t[]){102,111,114,32,95,95,118,107,32,105,110,32,48,46,46,36,119,32,123,108,101,116,32,95,95,118,105,61,95,95,118,115,116,97,114,116,43,95,95,118,107,32,108,101,116,32,95,95,118,113,61,99,108,97,109,112,40,105,110,116,40,114,111,117,110,100,40,36,78,95,119,101,105,103,104,116,115,91,95,95,118,105,93,47,95,95,118,115,99,97,108,101,41,41,44,45,49,50,55,44,49,50,55,41,10,0},105),v15+105);f178(v16);
I v17;v17=0;I v18;v18=(U)v17>4047?-1:(memcpy(a66+v17,(const uint8_t[]){36,78,95,112,97,99,107,101,100,91,95,95,118,105,62,62,62,50,93,124,61,40,95,95,118,113,38,50,53,53,41,60,60,40,40,95,95,118,105,38,51,41,60,60,51,41,125,125,10,0},49),v17+49);f178(v18);
}next107:;
I v19;v19=1;I v20;v20=(I)((U)v2+v19);v2=v20;}

I v21;v21=125;f62(v21);
f89();
}
static void f188(void){
I v0;I v1;v1=f7();v0=v1;
I v2;I v3;v3=294;I v4;v4=5;I v5;v5=g38;I v6;v6=0;I v7;v7=f19(v0,v3,v4,v5,v6);v2=v7;
I v8;v8=91;f6(v8);
I v9;I v10;v10=1;I v11;v11=f53(v10);I v12;v12=indexOf(v11,8192);D v13;v13=a48[v12];I v14;v14=toInt(v13);v9=v14;
I v15;v15=93;f6(v15);
I v16;v16=123;f6(v16);
I v17;v17=0;I v18;v18=v9<=v17;I v19;if(v18){
I v20;v20=1;v19=v20;}else{
I v21;v21=16777216;I v22;v22=v9>v21;v19=v22;}
if(v19){
I v23;v23=8012;I v24;v24=f1(v23,v0);
return;
}

g39=v0;
I v25;v25=g38;g40=v25;
I v26;v26=0;g41=v26;
I v27;v27=0;g42=v27;
I v28;v28=0;g43=v28;
I v29;v29=0;g44=v29;
I v30;I v31;v31=0;v30=v31;
for(;;){
I v32;v32=g0;I v33;v33=0;I v34;v34=v32==v33;I v35;if(v34){
I v36;v36=f4();I v37;v37=125;I v38;v38=v36!=v37;v35=v38;}else{
I v39;v39=0;v35=v39;}
I v40;v40=!(v35);if(v40)break;
{I v41;v41=g41;I v42;v42=16;I v43;v43=v41==v42;I v44;if(v43){
I v45;v45=1;v44=v45;}else{
I v46;v46=g38;I v47;v47=8192;I v48;v48=v46>=v47;v44=v48;}
if(v44){
I v49;v49=8002;I v50;v50=f2(v49);
return;
}

if(v30){
I v51;v51=8007;I v52;v52=f2(v51);
return;
}

I v53;I v54;v54=1;I v55;v55=f53(v54);I v56;v56=indexOf(v55,8192);D v57;v57=a48[v56];I v58;v58=toInt(v57);v53=v58;
I v59;I v60;v60=f7();v59=v60;
I v61;I v62;v62=f174(v59);v61=v62;
I v63;v63=0;I v64;v64=v53<=v63;I v65;if(v64){
I v66;v66=1;v65=v66;}else{
I v67;v67=4194304;I v68;v68=g42;I v69;v69=(I)((U)v67-v68);I v70;v70=g43;I v71;v71=(I)((U)v69-v70);I v72;v72=1;I v73;v73=(I)((U)v9+v72);I v74;v74=divide(v71,v73);I v75;v75=v53>v74;v65=v75;}
if(v65){
I v76;v76=8012;I v77;v77=f1(v76,v59);
return;
}

I v78;v78=g38;I v79;v79=indexOf(v78,8192);a68[v79]=v9;
I v80;v80=g38;I v81;v81=indexOf(v80,8192);a69[v81]=v53;
I v82;v82=g38;I v83;v83=indexOf(v82,8192);a71[v83]=v59;
I v84;v84=g38;I v85;v85=indexOf(v84,8192);a70[v85]=v61;
I v86;v86=g38;I v87;v87=indexOf(v86,8192);I v88;v88=g42;a72[v87]=v88;
I v89;v89=g38;I v90;v90=indexOf(v89,8192);I v91;v91=g43;a73[v90]=v91;
I v92;v92=4;I v93;v93=v61==v92;v30=v93;
I v94;v94=g42;I v95;v95=(I)((U)v9*v53);I v96;v96=(I)((U)v94+v95);g42=v96;
I v97;v97=g43;I v98;v98=(I)((U)v97+v53);g43=v98;
v9=v53;
I v99;v99=g38;I v100;v100=1;I v101;v101=(I)((U)v99+v100);g38=v101;
I v102;v102=g41;I v103;v103=1;I v104;v104=(I)((U)v102+v103);g41=v104;
I v105;v105=44;I v106;v106=f5(v105);
I v107;v107=59;I v108;v108=f5(v107);
}next108:;
}

I v109;v109=125;f6(v109);
I v110;v110=g41;I v111;v111=0;I v112;v112=v110==v111;if(v112){
I v113;v113=8004;I v114;v114=f1(v113,v0);
}

I v115;v115=g0;I v116;v116=0;I v117;v117=v115!=v116;if(v117){
return;
}

I v118;v118=indexOf(v2,32768);I v119;v119=g41;D v120;v120=(D)(v119);a13[v118]=v120;
f179(v30);
f180();
I v121;v121=0;f181(v121);
f183(v30);
f185(v30);
f186();
f187();
I v122;v122=1;f181(v122);
f148(v2);
I v123;v123=g0;I v124;v124=0;I v125;v125=v123!=v124;if(v125){
return;
}

I v126;I v127;v127=1;I v128;v128=(I)((U)v2+v127);I v129;v129=toInt(v30);I v130;v130=(I)((U)v128+v129);v126=v130;
I v131;I v132;v131=v126;I v133;v133=3;I v134;v134=(I)((U)v126+v133);v132=v134;for(;;){
I v135;v135=v131>=v132;if(v135)break;
{I v136;v136=indexOf(v131,32768);I v137;v137=0;a15[v136]=v137;
}next109:;
I v138;v138=1;I v139;v139=(I)((U)v131+v138);v131=v139;}

I v140;v140=g32;I v141;v141=1;I v142;v142=(I)((U)v140+v141);g32=v142;
}
static void f189(I v0){
I v1;I v2;v2=indexOf(v0,32768);I v3;v3=a12[v2];v1=v3;
I v4;I v5;v5=indexOf(v0,32768);D v6;v6=a13[v5];I v7;v7=toInt(v6);v4=v7;
I v8;v8=g3;I v9;v9=(U)v8>8388600?-1:(memcpy(a1+v8,(const uint8_t[]){123,34,110,97,109,101,34,58,0},8),v8+8);f88(v9);
I v10;v10=indexOf(v0,32768);I v11;v11=a8[v10];f327(v11);
I v12;v12=g3;I v13;v13=(U)v12>8388599?-1:(memcpy(a1+v12,(const uint8_t[]){44,34,105,110,112,117,116,34,58,0},9),v12+9);f88(v13);
I v14;v14=indexOf(v1,8192);I v15;v15=a68[v14];f90(v15);
I v16;v16=g3;I v17;v17=(U)v16>8388597?-1:(memcpy(a1+v16,(const uint8_t[]){44,34,108,97,121,101,114,115,34,58,91,0},11),v16+11);f88(v17);
I v18;I v19;I v20;v20=0;v18=v20;v19=v4;for(;;){
I v21;v21=v18>=v19;if(v21)break;
{f326(v18);
I v22;v22=g3;I v23;v23=(U)v22>8388599?-1:(memcpy(a1+v22,(const uint8_t[]){123,34,119,105,100,116,104,34,58,0},9),v22+9);f88(v23);
I v24;v24=(I)((U)v1+v18);I v25;v25=indexOf(v24,8192);I v26;v26=a69[v25];f90(v26);
I v27;v27=g3;I v28;v28=(U)v27>8388601?-1:(memcpy(a1+v27,(const uint8_t[]){44,34,97,99,116,34,58,0},7),v27+7);f88(v28);
I v29;v29=(I)((U)v1+v18);I v30;v30=indexOf(v29,8192);I v31;v31=a71[v30];f327(v31);
I v32;v32=125;f62(v32);
}next110:;
I v33;v33=1;I v34;v34=(I)((U)v18+v33);v18=v34;}

I v35;I v36;v36=(I)((U)v1+v4);I v37;v37=1;I v38;v38=(I)((U)v36-v37);v35=v38;
I v39;I v40;v40=indexOf(v35,8192);I v41;v41=a72[v40];I v42;v42=indexOf(v35,8192);I v43;v43=a68[v42];I v44;v44=indexOf(v35,8192);I v45;v45=a69[v44];I v46;v46=(I)((U)v43*v45);I v47;v47=(I)((U)v41+v46);v39=v47;
I v48;I v49;v49=indexOf(v35,8192);I v50;v50=a73[v49];I v51;v51=indexOf(v35,8192);I v52;v52=a69[v51];I v53;v53=(I)((U)v50+v52);v48=v53;
I v54;v54=g3;I v55;v55=(U)v54>8388596?-1:(memcpy(a1+v54,(const uint8_t[]){93,44,34,119,101,105,103,104,116,115,34,58,0},12),v54+12);f88(v55);
f90(v39);
I v56;v56=g3;I v57;v57=(U)v56>8388598?-1:(memcpy(a1+v56,(const uint8_t[]){44,34,98,105,97,115,101,115,34,58,0},10),v56+10);f88(v57);
f90(v48);
I v58;v58=g3;I v59;v59=(U)v58>8388594?-1:(memcpy(a1+v58,(const uint8_t[]){44,34,112,97,114,97,109,101,116,101,114,115,34,58,0},14),v58+14);f88(v59);
I v60;v60=(I)((U)v39+v48);f90(v60);
I v61;v61=125;f62(v61);
}
static void f190(I v0,I v1,I v2){
I v3;v3=g3;I v4;v4=(U)v3>8388602?-1:(memcpy(a1+v3,(const uint8_t[]){99,111,110,115,116,32,0},6),v3+6);f88(v4);
f147(v0);
I v5;I v6;I v7;v7=0;v5=v7;v6=v1;for(;;){
I v8;v8=v5>=v6;if(v8)break;
{I v9;v9=indexOf(v5,4096);I v10;v10=a66[v9];f62(v10);
}next111:;
I v11;v11=1;I v12;v12=(I)((U)v5+v11);v5=v12;}

I v13;v13=61;f62(v13);
f90(v2);
f89();
}
static I f191(void){
I v0;I v1;v1=g7;v0=v1;
I v2;I v3;v3=1;I v4;v4=f53(v3);I v5;v5=indexOf(v4,8192);D v6;v6=a48[v5];I v7;v7=toInt(v6);v2=v7;
I v8;v8=1;I v9;v9=v2<v8;I v10;if(v9){
I v11;v11=1;v10=v11;}else{
I v12;v12=2048;I v13;v13=v2>v12;v10=v13;}
if(v10){
I v14;v14=8012;I v15;v15=f1(v14,v0);return v15;
}

return v2;
stop(4);}
static I f192(I v0,I v1){
I v2;v2=!(v1);I v3;v3=!(v2);v1=v3;I v4;I v5;v5=indexOf(v0,196608);I v6;v6=a3[v5];v4=v6;
I v7;I v8;v8=indexOf(v0,196608);I v9;v9=a4[v8];I v10;v10=(I)((U)v9-v4);v7=v10;
I v11;v11=5;I v12;v12=v7==v11;I v13;if(v12){
I v14;v14=(U)v4>1048571?0:!memcmp(a0+v4,(const uint8_t[]){112,108,97,110,101,0},5);I v15;if(v14){
I v16;v16=1;v15=v16;}else{
I v17;v17=(U)v4>1048571?0:!memcmp(a0+v4,(const uint8_t[]){116,111,117,99,104,0},5);v15=v17;}
I v18;if(v15){
I v19;v19=1;v18=v19;}else{
I v20;v20=(U)v4>1048571?0:!memcmp(a0+v4,(const uint8_t[]){115,104,105,102,116,0},5);v18=v20;}
v13=v18;}else{
I v21;v21=0;v13=v21;}
if(v13){
I v22;v22=1;return v22;
}

I v23;v23=6;I v24;v24=v7==v23;I v25;if(v24){
I v26;v26=(U)v4>1048570?0:!memcmp(a0+v4,(const uint8_t[]){114,97,110,100,111,109,0},6);I v27;if(v26){
I v28;v28=1;v27=v28;}else{
I v29;v29=(U)v4>1048570?0:!memcmp(a0+v4,(const uint8_t[]){99,111,108,111,114,115,0},6);v27=v29;}
v25=v27;}else{
I v30;v30=0;v25=v30;}
if(v25){
I v31;v31=1;return v31;
}

I v32;v32=!(v1);if(v32){
I v33;v33=0;return v33;
}

I v34;v34=4;I v35;v35=v7==v34;I v36;if(v35){
I v37;v37=(U)v4>1048572?0:!memcmp(a0+v4,(const uint8_t[]){102,97,99,101,0},4);v36=v37;}else{
I v38;v38=0;v36=v38;}
if(v36){
I v39;v39=1;return v39;
}

I v40;v40=5;I v41;v41=v7==v40;I v42;if(v41){
I v43;v43=(U)v4>1048571?0:!memcmp(a0+v4,(const uint8_t[]){115,108,111,116,115,0},5);I v44;if(v43){
I v45;v45=1;v44=v45;}else{
I v46;v46=(U)v4>1048571?0:!memcmp(a0+v4,(const uint8_t[]){99,97,99,104,101,0},5);v44=v46;}
I v47;if(v44){
I v48;v48=1;v47=v48;}else{
I v49;v49=(U)v4>1048571?0:!memcmp(a0+v4,(const uint8_t[]){119,114,105,116,101,0},5);v47=v49;}
I v50;if(v47){
I v51;v51=1;v50=v51;}else{
I v52;v52=(U)v4>1048571?0:!memcmp(a0+v4,(const uint8_t[]){98,114,117,115,104,0},5);v50=v52;}
v42=v50;}else{
I v53;v53=0;v42=v53;}
if(v42){
I v54;v54=1;return v54;
}

I v55;v55=6;I v56;v56=v7==v55;I v57;if(v56){
I v58;v58=(U)v4>1048570?0:!memcmp(a0+v4,(const uint8_t[]){118,101,114,116,101,120,0},6);I v59;if(v58){
I v60;v60=1;v59=v60;}else{
I v61;v61=(U)v4>1048570?0:!memcmp(a0+v4,(const uint8_t[]){115,116,114,105,100,101,0},6);v59=v61;}
v57=v59;}else{
I v62;v62=0;v57=v62;}
return v57;
stop(4);}
static void f193(I v0){
I v1;v1=g45;I v2;v2=256;I v3;v3=v1>=v2;if(v3){
I v4;v4=8002;I v5;v5=f2(v4);
return;
}

I v6;I v7;v7=g45;v6=v7;
I v8;I v9;v9=f7();v8=v9;
I v10;I v11;v11=5;I v12;v12=0;I v13;v13=f19(v8,v0,v11,v6,v12);v10=v13;
I v14;v14=91;f6(v14);
I v15;I v16;v16=f191();v15=v16;
I v17;v17=44;f6(v17);
I v18;I v19;v19=f191();v18=v19;
I v20;v20=44;f6(v20);
I v21;I v22;v22=f191();v21=v22;
I v23;v23=44;I v24;v24=f5(v23);
I v25;v25=93;f6(v25);
I v26;v26=g0;I v27;v27=0;I v28;v28=v26!=v27;if(v28){
return;
}

I v29;v29=(I)((U)v15*v18);I v30;v30=67108864;I v31;v31=divide(v30,v21);I v32;v32=v29>v31;if(v32){
I v33;v33=8012;I v34;v34=f1(v33,v8);
return;
}

I v35;I v36;v36=16;v35=v36;
I v37;v37=f4();I v38;v38=256;I v39;v39=v37==v38;if(v39){
I v40;I v41;v41=f7();v40=v41;
I v42;I v43;v43=indexOf(v40,196608);I v44;v44=a3[v43];v42=v44;
I v45;v45=indexOf(v40,196608);I v46;v46=a4[v45];I v47;v47=(I)((U)v46-v42);I v48;v48=5;I v49;v49=v47!=v48;I v50;if(v49){
I v51;v51=1;v50=v51;}else{
I v52;v52=(U)v42>1048571?0:!memcmp(a0+v42,(const uint8_t[]){99,104,117,110,107,0},5);I v53;v53=!(v52);v50=v53;}
if(v50){
I v54;v54=8004;I v55;v55=f1(v54,v40);
return;
}

I v56;v56=1;I v57;v57=f53(v56);I v58;v58=indexOf(v57,8192);D v59;v59=a48[v58];I v60;v60=toInt(v59);v35=v60;
I v61;v61=4;I v62;v62=v35!=v61;I v63;if(v62){
I v64;v64=8;I v65;v65=v35!=v64;v63=v65;}else{
I v66;v66=0;v63=v66;}
I v67;if(v63){
I v68;v68=16;I v69;v69=v35!=v68;v67=v69;}else{
I v70;v70=0;v67=v70;}
I v71;if(v67){
I v72;v72=32;I v73;v73=v35!=v72;v71=v73;}else{
I v74;v74=0;v71=v74;}
if(v71){
I v75;v75=8012;I v76;v76=f1(v75,v40);
return;
}

}

I v77;v77=123;f6(v77);
I v78;I v79;v79=g7;v78=v79;
I v80;I v81;v81=0;v80=v81;
for(;;){
I v82;v82=g0;I v83;v83=0;I v84;v84=v82==v83;I v85;if(v84){
I v86;v86=f4();I v87;v87=125;I v88;v88=v86!=v87;v85=v88;}else{
I v89;v89=0;v85=v89;}
I v90;v90=!(v85);if(v90)break;
{I v91;I v92;v92=f7();v91=v92;
I v93;I v94;v94=indexOf(v91,196608);I v95;v95=a3[v94];v93=v95;
I v96;v96=0;I v97;v97=v80==v96;I v98;if(v97){
I v99;v99=indexOf(v91,196608);I v100;v100=a4[v99];I v101;v101=(I)((U)v100-v93);I v102;v102=3;I v103;v103=v101!=v102;I v104;if(v103){
I v105;v105=1;v104=v105;}else{
I v106;v106=(U)v93>1048573?0:!memcmp(a0+v93,(const uint8_t[]){97,105,114,0},3);I v107;v107=!(v106);v104=v107;}
v98=v104;}else{
I v108;v108=0;v98=v108;}
if(v98){
I v109;v109=8007;I v110;v110=f1(v109,v91);
return;
}

I v111;v111=256;I v112;v112=v80==v111;I v113;if(v112){
I v114;v114=1;v113=v114;}else{
I v115;v115=292;I v116;v116=v0==v115;I v117;v117=f192(v91,v116);v113=v117;}
if(v113){
I v118;v118=8005;I v119;v119=f1(v118,v91);
return;
}

I v120;v120=1;I v121;v121=(I)((U)v80+v120);v80=v121;
I v122;v122=44;I v123;v123=f5(v122);I v124;v124=!(v123);if(v124){
break;
}

}next112:;
}

I v125;v125=125;f6(v125);
I v126;v126=2;I v127;v127=v80<v126;if(v127){
I v128;v128=8007;I v129;v129=f1(v128,v8);
return;
}

I v130;v130=g0;I v131;v131=0;I v132;v132=v130!=v131;if(v132){
return;
}

I v133;I v134;v134=(I)((U)v15+v35);I v135;v135=1;I v136;v136=(I)((U)v134-v135);I v137;v137=divide(v136,v35);v133=v137;
I v138;I v139;v139=(I)((U)v18+v35);I v140;v140=1;I v141;v141=(I)((U)v139-v140);I v142;v142=divide(v141,v35);v138=v142;
I v143;I v144;v144=(I)((U)v21+v35);I v145;v145=1;I v146;v146=(I)((U)v144-v145);I v147;v147=divide(v146,v35);v143=v147;
I v148;v148=indexOf(v6,256);a74[v148]=v8;
I v149;v149=indexOf(v6,256);I v150;v150=292;I v151;v151=v0==v150;a75[v149]=v151;
I v152;v152=indexOf(v6,256);a76[v152]=v15;
I v153;v153=indexOf(v6,256);a77[v153]=v18;
I v154;v154=indexOf(v6,256);a78[v154]=v21;
I v155;v155=indexOf(v6,256);a82[v155]=v133;
I v156;v156=indexOf(v6,256);a83[v156]=v138;
I v157;v157=indexOf(v6,256);a84[v157]=v143;
I v158;v158=indexOf(v6,256);a79[v158]=v35;
I v159;v159=indexOf(v6,256);I v160;v160=(I)((U)v133*v138);I v161;v161=(I)((U)v160*v143);a85[v159]=v161;
I v162;v162=indexOf(v6,256);a80[v162]=v80;
I v163;v163=indexOf(v6,256);a81[v163]=v78;
I v164;v164=0;I v165;v165=(U)v164>4091?-1:(memcpy(a66+v164,(const uint8_t[]){119,105,100,116,104,0},5),v164+5);f190(v8,v165,v15);
I v166;v166=0;I v167;v167=(U)v166>4090?-1:(memcpy(a66+v166,(const uint8_t[]){104,101,105,103,104,116,0},6),v166+6);f190(v8,v167,v18);
I v168;v168=0;I v169;v169=(U)v168>4091?-1:(memcpy(a66+v168,(const uint8_t[]){100,101,112,116,104,0},5),v168+5);f190(v8,v169,v21);
I v170;v170=0;I v171;v171=(U)v170>4092?-1:(memcpy(a66+v170,(const uint8_t[]){115,105,100,101,0},4),v170+4);f190(v8,v171,v35);
I v172;v172=0;I v173;v173=(U)v172>4090?-1:(memcpy(a66+v172,(const uint8_t[]){99,104,117,110,107,88,0},6),v172+6);f190(v8,v173,v133);
I v174;v174=0;I v175;v175=(U)v174>4090?-1:(memcpy(a66+v174,(const uint8_t[]){99,104,117,110,107,89,0},6),v174+6);f190(v8,v175,v138);
I v176;v176=0;I v177;v177=(U)v176>4090?-1:(memcpy(a66+v176,(const uint8_t[]){99,104,117,110,107,90,0},6),v176+6);f190(v8,v177,v143);
I v178;v178=0;I v179;v179=(U)v178>4090?-1:(memcpy(a66+v178,(const uint8_t[]){99,104,117,110,107,115,0},6),v178+6);I v180;v180=(I)((U)v133*v138);I v181;v181=(I)((U)v180*v143);f190(v8,v179,v181);
I v182;v182=0;I v183;v183=(U)v182>4091?-1:(memcpy(a66+v182,(const uint8_t[]){115,104,105,102,116,0},5),v182+5);I v184;v184=bottom(v35);f190(v8,v183,v184);
I v185;v185=0;I v186;v186=(U)v185>4090?-1:(memcpy(a66+v185,(const uint8_t[]){99,111,108,111,114,115,0},6),v185+6);f190(v8,v186,v80);
I v187;I v188;I v189;v189=0;v187=v189;v188=v80;for(;;){
I v190;v190=v187>=v188;if(v190)break;
{I v191;v191=g3;I v192;v192=(U)v191>8388602?-1:(memcpy(a1+v191,(const uint8_t[]){99,111,110,115,116,32,0},6),v191+6);f88(v192);
f147(v8);
I v193;v193=2;I v194;v194=(I)((U)v193*v187);I v195;v195=(I)((U)v78+v194);f146(v195);
I v196;v196=61;f62(v196);
f90(v187);
f89();
}next113:;
I v197;v197=1;I v198;v198=(I)((U)v187+v197);v187=v198;}

I v199;I v200;v200=g11;v199=v200;
I v201;v201=293;I v202;v202=v0==v201;I v203;if(v202){
I v204;v204=f338();v203=v204;}else{
I v205;v205=f339();v203=v205;}
I v206;v206=86;f145(v203,v8,v206);
f148(v10);
I v207;v207=g0;I v208;v208=0;I v209;v209=v207!=v208;if(v209){
return;
}

I v210;I v211;v211=indexOf(v8,196608);I v212;v212=a4[v211];I v213;v213=indexOf(v8,196608);I v214;v214=a3[v213];I v215;v215=(I)((U)v212-v214);v210=v215;
I v216;v216=indexOf(v6,256);I v217;v217=-1;a86[v216]=v217;
I v218;v218=indexOf(v6,256);I v219;v219=-1;a87[v218]=v219;
I v220;I v221;v220=v199;I v222;v222=g11;v221=v222;for(;;){
I v223;v223=v220>=v221;if(v223)break;
{I v224;I v225;v225=indexOf(v220,8192);I v226;v226=a18[v225];v224=v226;
I v227;I v228;v228=indexOf(v224,196608);I v229;v229=a3[v228];I v230;v230=(I)((U)v229+v210);I v231;v231=1;I v232;v232=(I)((U)v230+v231);v227=v232;
I v233;v233=indexOf(v224,196608);I v234;v234=a4[v233];I v235;v235=(I)((U)v234-v227);I v236;v236=3;I v237;v237=v235==v236;if(v237){
I v238;v238=(U)v227>1048573?0:!memcmp(a0+v227,(const uint8_t[]){103,101,116,0},3);if(v238){
I v239;v239=indexOf(v6,256);a86[v239]=v220;
}

I v240;v240=(U)v227>1048573?0:!memcmp(a0+v227,(const uint8_t[]){115,101,116,0},3);if(v240){
I v241;v241=indexOf(v6,256);a87[v241]=v220;
}

}

}next114:;
I v242;v242=1;I v243;v243=(I)((U)v220+v242);v220=v243;}

I v244;v244=indexOf(v6,256);I v245;v245=a86[v244];I v246;v246=0;I v247;v247=v245<v246;I v248;if(v247){
I v249;v249=1;v248=v249;}else{
I v250;v250=indexOf(v6,256);I v251;v251=a87[v250];I v252;v252=0;I v253;v253=v251<v252;v248=v253;}
if(v248){
I v254;v254=8001;I v255;v255=f1(v254,v8);
}

I v256;v256=g45;I v257;v257=1;I v258;v258=(I)((U)v256+v257);g45=v258;
}
static I f194(I v0,I v1){
I v2;I v3;v3=indexOf(v1,32768);I v4;v4=a12[v3];v2=v4;
I v5;v5=91;I v6;v6=f5(v5);I v7;v7=!(v6);if(v7){
I v8;v8=f4();I v9;v9=46;I v10;v10=v8!=v9;if(v10){
I v11;v11=8007;I v12;v12=f1(v11,v0);return v12;
}

I v13;I v14;v14=g7;I v15;v15=1;I v16;v16=(I)((U)v14+v15);v13=v16;
I v17;v17=indexOf(v1,32768);I v18;v18=a10[v17];I v19;v19=292;I v20;v20=v18==v19;I v21;v21=f192(v13,v20);if(v21){
I v22;v22=8006;I v23;v23=f1(v22,v13);return v23;
}

I v24;I v25;v25=f151(v1);v24=v25;
I v26;v26=indexOf(v1,32768);I v27;v27=a10[v26];I v28;v28=292;I v29;v29=v27==v28;I v30;if(v29){
I v31;v31=indexOf(v24,8192);I v32;v32=a41[v31];I v33;v33=452;I v34;v34=v32!=v33;v30=v34;}else{
I v35;v35=0;v30=v35;}
if(v30){
I v36;v36=indexOf(v24,8192);I v37;v37=-1;a53[v36]=v37;
}

return v24;
}

I v38;I v39;v39=0;I v40;v40=f44(v39);v38=v40;
I v41;v41=44;f6(v41);
I v42;I v43;v43=0;I v44;v44=f44(v43);v42=v44;
I v45;v45=44;f6(v45);
I v46;I v47;v47=0;I v48;v48=f44(v47);v46=v48;
I v49;v49=93;f6(v49);
I v50;v50=g0;I v51;v51=0;I v52;v52=v50!=v51;if(v52){
I v53;v53=0;return v53;
}

I v54;v54=indexOf(v38,8192);a50[v54]=v42;
I v55;v55=indexOf(v42,8192);a50[v55]=v46;
I v56;v56=indexOf(v38,8192);I v57;v57=0;a51[v56]=v57;
I v58;v58=indexOf(v42,8192);I v59;v59=1;a51[v58]=v59;
I v60;v60=indexOf(v46,8192);I v61;v61=2;a51[v60]=v61;
I v62;I v63;v63=indexOf(v2,256);I v64;v64=a86[v63];v62=v64;
I v65;I v66;v66=452;I v67;v67=0;I v68;v68=indexOf(v62,8192);I v69;v69=a21[v68];I v70;v70=f30(v66,v0,v38,v62,v67,v69);v65=v70;
I v71;v71=indexOf(v65,8192);I v72;v72=indexOf(v2,256);I v73;v73=a87[v72];I v74;v74=1;I v75;v75=(I)((U)v73+v74);a53[v71]=v75;
return v65;
stop(4);}
static void f195(I v0,I v1){
I v2;v2=61;I v3;v3=v1!=v2;if(v3){
I v4;v4=8007;I v5;v5=indexOf(v0,8192);I v6;v6=a42[v5];I v7;v7=f1(v4,v6);
return;
}

I v8;I v9;v9=0;I v10;v10=f44(v9);v8=v10;
I v11;v11=g0;I v12;v12=0;I v13;v13=v11!=v12;if(v13){
return;
}

I v14;I v15;v15=indexOf(v0,8192);I v16;v16=a43[v15];I v17;v17=indexOf(v16,8192);I v18;v18=a50[v17];I v19;v19=indexOf(v18,8192);I v20;v20=a50[v19];v14=v20;
I v21;v21=indexOf(v14,8192);a50[v21]=v8;
I v22;v22=indexOf(v8,8192);I v23;v23=3;a51[v22]=v23;
I v24;v24=indexOf(v0,8192);I v25;v25=indexOf(v0,8192);I v26;v26=a53[v25];I v27;v27=1;I v28;v28=(I)((U)v26-v27);a44[v24]=v28;
I v29;v29=indexOf(v0,8192);I v30;v30=2;a46[v29]=v30;
I v31;v31=2;I v32;v32=f52(v0,v31);
I v33;v33=f307(v0);
I v34;v34=!!g4;I v35;v35=!(v34);if(v35){
I v36;v36=26;f62(v36);
}

}
static I f196(I v0){
I v1;v1=indexOf(v0,32768);I v2;v2=a10[v1];I v3;v3=293;I v4;v4=v2!=v3;I v5;if(v4){
I v6;v6=indexOf(v0,32768);I v7;v7=a10[v6];I v8;v8=292;I v9;v9=v7!=v8;v5=v9;}else{
I v10;v10=0;v5=v10;}
if(v5){
return v0;
}

I v11;v11=46;f6(v11);
I v12;I v13;v13=f7();v12=v13;
I v14;v14=g0;I v15;v15=0;I v16;v16=v14!=v15;if(v16){
I v17;v17=0;return v17;
}

I v18;I v19;v19=f150(v0,v12);v18=v19;
I v20;v20=0;I v21;v21=v18==v20;if(v21){
I v22;v22=0;return v22;
}

I v23;v23=f18(v18);return v23;
stop(4);}
static I f197(I v0,I v1,I v2){
I v3;v3=!(v2);I v4;v4=!(v3);v2=v4;I v5;I v6;v6=1;I v7;v7=f21(v6);v5=v7;
I v8;v8=0;I v9;v9=f129(v8);f291(v5,v9);
I v10;v10=400;I v11;v11=1;I v12;v12=0;I v13;v13=f19(v0,v10,v11,v5,v12);
if(v2){
f316();
}else{
f136();
}

I v14;v14=262;I v15;v15=f290(v5);I v16;v16=f113(v14,v15,v1);f317(v16);
return v5;
stop(4);}
static void f198(I v0){
I v1;I v2;v2=f7();v1=v2;
I v3;I v4;v4=44;I v5;v5=f5(v4);I v6;if(v5){
I v7;v7=f7();v6=v7;}else{
I v8;v8=0;v6=v8;}
v3=v6;
I v9;v9=317;f6(v9);
I v10;I v11;v11=f7();v10=v11;
I v12;I v13;v13=f18(v10);v12=v13;
I v14;v14=0;I v15;v15=v3==v14;I v16;if(v15){
I v17;v17=f223(v12);v16=v17;}else{
I v18;v18=0;v16=v18;}
if(v16){
I v19;v19=indexOf(v12,32768);I v20;v20=a12[v19];f234(v20,v0,v1);
return;
}

I v21;v21=indexOf(v12,32768);I v22;v22=a10[v21];I v23;v23=293;I v24;v24=v22!=v23;I v25;if(v24){
I v26;v26=indexOf(v12,32768);I v27;v27=a10[v26];I v28;v28=292;I v29;v29=v27!=v28;v25=v29;}else{
I v30;v30=0;v25=v30;}
if(v25){
I v31;v31=8007;I v32;v32=f1(v31,v10);
return;
}

I v33;I v34;v34=indexOf(v12,32768);I v35;v35=a12[v34];v33=v35;
I v36;I v37;v37=0;v36=v37;
I v38;v38=0;I v39;v39=v3!=v38;if(v39){
I v40;v40=indexOf(v33,256);I v41;v41=a77[v40];I v42;v42=0;I v43;v43=f197(v1,v41,v42);v36=v43;
}

I v44;I v45;v45=0;I v46;v46=v3!=v45;I v47;if(v46){
v47=v3;}else{
v47=v1;}
I v48;v48=indexOf(v33,256);I v49;v49=a78[v48];I v50;v50=0;I v51;v51=f197(v47,v49,v50);v44=v51;
I v52;I v53;v53=indexOf(v33,256);I v54;v54=a76[v53];I v55;v55=1;I v56;v56=f197(v0,v54,v55);v52=v56;
f318();
f138(v52);
f319();
f138(v44);
f137();
I v57;v57=0;I v58;v58=v3!=v57;if(v58){
f138(v36);
f137();
}

}
static void f199(I v0){
I v1;v1=g3;I v2;v2=(U)v1>8388600?-1:(memcpy(a1+v1,(const uint8_t[]){123,34,110,97,109,101,34,58,0},8),v1+8);f88(v2);
I v3;v3=indexOf(v0,256);I v4;v4=a74[v3];f327(v4);
I v5;v5=indexOf(v0,256);I v6;v6=!!a75[v5];if(v6){
I v7;v7=g3;I v8;v8=(U)v7>8388592?-1:(memcpy(a1+v7,(const uint8_t[]){44,34,107,105,110,100,34,58,34,118,111,108,117,109,101,34,0},16),v7+16);f88(v8);
}

I v9;v9=g3;I v10;v10=(U)v9>8388599?-1:(memcpy(a1+v9,(const uint8_t[]){44,34,119,105,100,116,104,34,58,0},9),v9+9);f88(v10);
I v11;v11=indexOf(v0,256);I v12;v12=a76[v11];f90(v12);
I v13;v13=g3;I v14;v14=(U)v13>8388598?-1:(memcpy(a1+v13,(const uint8_t[]){44,34,104,101,105,103,104,116,34,58,0},10),v13+10);f88(v14);
I v15;v15=indexOf(v0,256);I v16;v16=a77[v15];f90(v16);
I v17;v17=g3;I v18;v18=(U)v17>8388599?-1:(memcpy(a1+v17,(const uint8_t[]){44,34,100,101,112,116,104,34,58,0},9),v17+9);f88(v18);
I v19;v19=indexOf(v0,256);I v20;v20=a78[v19];f90(v20);
I v21;v21=g3;I v22;v22=(U)v21>8388600?-1:(memcpy(a1+v21,(const uint8_t[]){44,34,115,105,100,101,34,58,0},8),v21+8);f88(v22);
I v23;v23=indexOf(v0,256);I v24;v24=a79[v23];f90(v24);
I v25;v25=g3;I v26;v26=(U)v25>8388598?-1:(memcpy(a1+v25,(const uint8_t[]){44,34,99,104,117,110,107,115,34,58,0},10),v25+10);f88(v26);
I v27;v27=indexOf(v0,256);I v28;v28=a85[v27];f90(v28);
I v29;v29=g3;I v30;v30=(U)v29>8388598?-1:(memcpy(a1+v29,(const uint8_t[]){44,34,99,104,117,110,107,88,34,58,0},10),v29+10);f88(v30);
I v31;v31=indexOf(v0,256);I v32;v32=a82[v31];f90(v32);
I v33;v33=g3;I v34;v34=(U)v33>8388598?-1:(memcpy(a1+v33,(const uint8_t[]){44,34,99,104,117,110,107,89,34,58,0},10),v33+10);f88(v34);
I v35;v35=indexOf(v0,256);I v36;v36=a83[v35];f90(v36);
I v37;v37=g3;I v38;v38=(U)v37>8388598?-1:(memcpy(a1+v37,(const uint8_t[]){44,34,99,104,117,110,107,90,34,58,0},10),v37+10);f88(v38);
I v39;v39=indexOf(v0,256);I v40;v40=a84[v39];f90(v40);
I v41;v41=g3;I v42;v42=(U)v41>8388596?-1:(memcpy(a1+v41,(const uint8_t[]){44,34,112,97,108,101,116,116,101,34,58,91,0},12),v41+12);f88(v42);
I v43;I v44;I v45;v45=0;v43=v45;I v46;v46=indexOf(v0,256);I v47;v47=a80[v46];v44=v47;for(;;){
I v48;v48=v43>=v44;if(v48)break;
{f326(v43);
I v49;v49=indexOf(v0,256);I v50;v50=a81[v49];I v51;v51=2;I v52;v52=(I)((U)v51*v43);I v53;v53=(I)((U)v50+v52);f327(v53);
}next115:;
I v54;v54=1;I v55;v55=(I)((U)v43+v54);v43=v55;}

I v56;v56=g3;I v57;v57=(U)v56>8388606?-1:(memcpy(a1+v56,(const uint8_t[]){93,125,0},2),v56+2);f88(v57);
}
static void f200(void){
I v0;I v1;v1=0;v0=v1;
I v2;I v3;I v4;v4=0;v2=v4;I v5;v5=g45;v3=v5;for(;;){
I v6;v6=v2>=v3;if(v6)break;
{I v7;v7=indexOf(v2,256);I v8;v8=!!a75[v7];if(v8){
goto next116;
}

f326(v0);
f199(v2);
I v9;v9=1;I v10;v10=(I)((U)v0+v9);v0=v10;
}next116:;
I v11;v11=1;I v12;v12=(I)((U)v2+v11);v2=v12;}

I v13;v13=93;f62(v13);
I v14;v14=0;v0=v14;
I v15;I v16;I v17;v17=0;v15=v17;I v18;v18=g45;v16=v18;for(;;){
I v19;v19=v15>=v16;if(v19)break;
{I v20;v20=indexOf(v15,256);I v21;v21=!!a75[v20];I v22;v22=!(v21);if(v22){
goto next117;
}

I v23;v23=0;I v24;v24=v0==v23;if(v24){
I v25;v25=g3;I v26;v26=(U)v25>8388596?-1:(memcpy(a1+v25,(const uint8_t[]){44,34,118,111,108,117,109,101,115,34,58,91,0},12),v25+12);f88(v26);
}

f326(v0);
f199(v15);
I v27;v27=1;I v28;v28=(I)((U)v0+v27);v0=v28;
}next117:;
I v29;v29=1;I v30;v30=(I)((U)v15+v29);v15=v30;}

I v31;v31=0;I v32;v32=v0!=v31;if(v32){
I v33;v33=93;f62(v33);
}

}
static I f201(I v0,I v1){
I v2;v2=!(v1);I v3;v3=!(v2);v1=v3;I v4;I v5;v5=indexOf(v0,196608);I v6;v6=a2[v5];I v7;v7=258;I v8;v8=v6==v7;v4=v8;
I v9;I v10;v10=indexOf(v0,196608);I v11;v11=a3[v10];v9=v11;
I v12;I v13;if(v4){
I v14;v14=indexOf(v0,196608);I v15;v15=a5[v14];I v16;v16=(I)((U)v9+v15);v13=v16;}else{
I v17;v17=indexOf(v0,196608);I v18;v18=a4[v17];I v19;v19=indexOf(v0,196608);I v20;v20=a2[v19];I v21;v21=274;I v22;v22=v20==v21;I v23;v23=toInt(v22);I v24;v24=(I)((U)v18-v23);v13=v24;}
v12=v13;
I v25;v25=v9;
I v26;v26=v1;
I v27;if(v4){
I v28;v28=v25<v12;v27=v28;}else{
I v29;v29=0;v27=v29;}
I v30;if(v27){
I v31;v31=indexOf(v25,1048576);I v32;v32=a7[v31];I v33;v33=45;I v34;v34=v32==v33;v30=v34;}else{
I v35;v35=0;v30=v35;}
if(v30){
if(v1){
I v36;v36=8015;I v37;v37=f1(v36,v0);return v37;
}

I v38;v38=1;v26=v38;
I v39;v39=1;I v40;v40=(I)((U)v25+v39);v25=v40;
}

I v41;v41=v12<=v25;if(v41){
I v42;v42=8015;I v43;v43=f1(v42,v0);return v43;
}

I v44;I v45;v45=1;v44=v45;
I v46;I v47;v47=0;v46=v47;
I v48;v48=v25;
for(;;){
I v49;v49=v48<v12;I v50;v50=!(v49);if(v50)break;
{I v51;I v52;if(v4){
I v53;v53=indexOf(v48,1048576);I v54;v54=a7[v53];v52=v54;}else{
I v55;v55=indexOf(v48,1048576);I v56;v56=a0[v55];v52=v56;}
v51=v52;
I v57;v57=1;I v58;v58=(I)((U)v48+v57);v48=v58;
I v59;v59=!(v4);I v60;if(v59){
I v61;v61=95;I v62;v62=v51==v61;v60=v62;}else{
I v63;v63=0;v60=v63;}
if(v60){
goto next118;
}

I v64;v64=f10(v51);I v65;v65=!(v64);if(v65){
I v66;v66=8015;I v67;v67=f1(v66,v0);return v67;
}

I v68;if(v44){
I v69;v69=48;I v70;v70=v51==v69;v68=v70;}else{
I v71;v71=0;v68=v71;}
if(v68){
goto next118;
}

I v72;v72=0;v44=v72;
I v73;v73=1;I v74;v74=(I)((U)v46+v73);v46=v74;
I v75;v75=65536;I v76;v76=v46>v75;if(v76){
I v77;v77=8002;I v78;v78=f1(v77,v0);return v78;
}

}next118:;
}

I v79;I v80;v80=3;I v81;v81=(I)((U)v46+v80);I v82;v82=4;I v83;v83=divide(v81,v82);v79=v83;
I v84;v84=0;I v85;if(v26){
I v86;v86=(I)(0u-(U)v79);v85=v86;}else{
v85=v79;}
a98[v84]=v85;
I v87;I v88;I v89;v89=1;v87=v89;v88=v79;for(;;){
I v90;v90=v87>v88;if(v90)break;
{I v91;I v92;v92=0;v91=v92;
I v93;I v94;v94=1;v93=v94;
for(;;){
I v95;v95=0;I v96;v96=v46>v95;I v97;if(v96){
I v98;v98=10000;I v99;v99=v93<v98;v97=v99;}else{
I v100;v100=0;v97=v100;}
I v101;v101=!(v97);if(v101)break;
{I v102;v102=1;I v103;v103=(I)((U)v12-v102);v12=v103;
I v104;I v105;if(v4){
I v106;v106=indexOf(v12,1048576);I v107;v107=a7[v106];v105=v107;}else{
I v108;v108=indexOf(v12,1048576);I v109;v109=a0[v108];v105=v109;}
v104=v105;
I v110;v110=!(v4);I v111;if(v110){
I v112;v112=95;I v113;v113=v104==v112;v111=v113;}else{
I v114;v114=0;v111=v114;}
if(v111){
goto next120;
}

I v115;v115=48;I v116;v116=(I)((U)v104-v115);I v117;v117=(I)((U)v116*v93);I v118;v118=(I)((U)v91+v117);v91=v118;
I v119;v119=10;I v120;v120=(I)((U)v93*v119);v93=v120;
I v121;v121=1;I v122;v122=(I)((U)v46-v121);v46=v122;
}next120:;
}

I v123;v123=indexOf(v87,16385);a98[v123]=v91;
}next119:;
I v124;v124=v87==v88;if(v124)break;
I v125;v125=1;I v126;v126=(I)((U)v87+v125);v87=v126;}

I v127;v127=0;I v128;v128=v79==v127;if(v128){
I v129;v129=1;return v129;
}

I v130;I v131;v131=indexOf(v79,16385);I v132;v132=a98[v131];v130=v132;
I v133;v133=1;I v134;v134=(I)((U)v79-v133);I v135;v135=4;I v136;v136=(I)((U)v134*v135);I v137;v137=1000;I v138;v138=v130>=v137;I v139;if(v138){
I v140;v140=4;v139=v140;}else{
I v141;v141=100;I v142;v142=v130>=v141;I v143;if(v142){
I v144;v144=3;v143=v144;}else{
I v145;v145=10;I v146;v146=v130>=v145;I v147;if(v146){
I v148;v148=2;v147=v148;}else{
I v149;v149=1;v147=v149;}
v143=v147;}
v139=v143;}
I v150;v150=(I)((U)v136+v139);return v150;
stop(4);}
static I f202(I v0,I v1,I v2){
I v3;I v4;v4=0;I v5;v5=a98[v4];I v6;v6=iabs(v5);I v7;v7=1;I v8;v8=(I)((U)v6+v7);v3=v8;
I v9;v9=g50;I v10;v10=8192;I v11;v11=v9==v10;I v12;if(v11){
I v13;v13=1;v12=v13;}else{
I v14;v14=g51;I v15;v15=262144;I v16;v16=(I)((U)v15-v3);I v17;v17=v14>v16;v12=v17;}
if(v12){
I v18;v18=8002;I v19;v19=f1(v18,v0);return v19;
}

I v20;I v21;v21=g50;v20=v21;
I v22;v22=g50;I v23;v23=1;I v24;v24=(I)((U)v22+v23);g50=v24;
I v25;v25=indexOf(v20,8192);I v26;v26=g51;a92[v25]=v26;
I v27;v27=indexOf(v20,8192);a93[v27]=v1;
I v28;v28=indexOf(v20,8192);a94[v28]=v3;
I v29;v29=indexOf(v20,8192);I v30;v30=indexOf(v2,2048);I v31;v31=a96[v30];a95[v29]=v31;
I v32;I v33;I v34;v34=0;v32=v34;v33=v3;for(;;){
I v35;v35=v32>=v33;if(v35)break;
{I v36;v36=g51;I v37;v37=(I)((U)v36+v32);I v38;v38=indexOf(v37,262144);I v39;v39=indexOf(v32,16385);I v40;v40=a98[v39];a97[v38]=v40;
}next121:;
I v41;v41=1;I v42;v42=(I)((U)v32+v41);v32=v42;}

I v43;v43=g51;I v44;v44=(I)((U)v43+v3);g51=v44;
return v20;
stop(4);}
static I f203(I v0,I v1){
I v2;v2=!(v1);I v3;v3=!(v2);v1=v3;I v4;v4=!!g52;I v5;v5=!(v4);if(v5){
I v6;v6=!!g23;if(v6){
I v7;v7=0;return v7;
}

I v8;v8=indexOf(v0,196608);I v9;v9=a99[v8];return v9;
}

I v10;v10=f201(v0,v1);
I v11;v11=g0;I v12;v12=0;I v13;v13=v11!=v12;if(v13){
I v14;v14=0;return v14;
}

I v15;I v16;v16=0;I v17;v17=a98[v16];I v18;v18=iabs(v17);I v19;v19=1;I v20;v20=(I)((U)v18+v19);v15=v20;
I v21;I v22;v22=0;v21=v22;
I v23;I v24;I v25;v25=0;v23=v25;v24=v15;for(;;){
I v26;v26=v23>=v24;if(v26)break;
{I v27;v27=16777619;I v28;v28=(I)((U)v21*v27);I v29;v29=indexOf(v23,16385);I v30;v30=a98[v29];I v31;v31=(I)((U)v28+v30);v21=v31;
}next122:;
I v32;v32=1;I v33;v33=(I)((U)v23+v32);v23=v33;}

I v34;I v35;v35=2047;I v36;v36=v21&v35;v34=v36;
I v37;I v38;v38=indexOf(v34,2048);I v39;v39=a96[v38];v37=v39;
for(;;){
I v40;v40=0;I v41;v41=v37!=v40;I v42;v42=!(v41);if(v42)break;
{I v43;I v44;v44=1;I v45;v45=(I)((U)v37-v44);v43=v45;
I v46;v46=indexOf(v43,8192);I v47;v47=a95[v46];v37=v47;
I v48;v48=indexOf(v43,8192);I v49;v49=a94[v48];I v50;v50=v49!=v15;if(v50){
goto next123;
}

I v51;I v52;v52=1;v51=v52;
I v53;I v54;I v55;v55=0;v53=v55;v54=v15;for(;;){
I v56;v56=v53>=v54;if(v56)break;
{I v57;v57=indexOf(v43,8192);I v58;v58=a92[v57];I v59;v59=(I)((U)v58+v53);I v60;v60=indexOf(v59,262144);I v61;v61=a97[v60];I v62;v62=indexOf(v53,16385);I v63;v63=a98[v62];I v64;v64=v61!=v63;if(v64){
I v65;v65=0;v51=v65;
break;
}

}next124:;
I v66;v66=1;I v67;v67=(I)((U)v53+v66);v53=v67;}

if(v51){
I v68;v68=indexOf(v0,196608);I v69;v69=indexOf(v43,8192);I v70;v70=a93[v69];a99[v68]=v70;
I v71;v71=indexOf(v0,196608);I v72;v72=a99[v71];return v72;
}

}next123:;
}

I v73;I v74;v74=g47;v73=v74;
I v75;I v76;v76=f202(v0,v73,v34);v75=v76;
I v77;v77=g0;I v78;v78=0;I v79;v79=v77!=v78;if(v79){
I v80;v80=0;return v80;
}

I v81;v81=indexOf(v34,2048);I v82;v82=1;I v83;v83=(I)((U)v75+v82);a96[v81]=v83;
I v84;v84=g47;I v85;v85=(I)((U)v84+v15);g47=v85;
I v86;v86=g48;I v87;v87=1;I v88;v88=(I)((U)v15-v87);I v89;v89=high(v86,v88);g48=v89;
I v90;v90=indexOf(v0,196608);a99[v90]=v73;
return v73;
stop(4);}
static void f204(void){
I v0;I v1;v1=f7();v0=v1;
I v2;v2=g46;I v3;v3=1024;I v4;v4=v2==v3;if(v4){
I v5;v5=8002;I v6;v6=f1(v5,v0);
return;
}

I v7;v7=291;I v8;v8=1;I v9;v9=g46;I v10;v10=0;I v11;v11=f19(v0,v7,v8,v9,v10);
I v12;v12=91;f6(v12);
I v13;I v14;v14=1;I v15;v15=f53(v14);I v16;v16=indexOf(v15,8192);D v17;v17=a48[v16];I v18;v18=toInt(v17);v13=v18;
I v19;v19=93;f6(v19);
I v20;v20=1;I v21;v21=v13<v20;I v22;if(v21){
I v23;v23=1;v22=v23;}else{
I v24;v24=65536;I v25;v25=v13>v24;v22=v25;}
if(v22){
I v26;v26=8012;I v27;v27=f1(v26,v0);
return;
}

I v28;I v29;v29=1;I v30;v30=3;I v31;v31=(I)((U)v13+v30);I v32;v32=4;I v33;v33=divide(v31,v32);I v34;v34=(I)((U)v29+v33);v28=v34;
I v35;v35=g46;I v36;v36=indexOf(v35,1024);a88[v36]=v0;
I v37;v37=g46;I v38;v38=indexOf(v37,1024);a89[v38]=v13;
I v39;v39=g46;I v40;v40=indexOf(v39,1024);I v41;v41=g47;a90[v40]=v41;
I v42;v42=g46;I v43;v43=indexOf(v42,1024);a91[v43]=v28;
I v44;v44=61;I v45;v45=f5(v44);if(v45){
I v46;I v47;v47=45;I v48;v48=f5(v47);v46=v48;
I v49;v49=!(v46);if(v49){
I v50;v50=43;I v51;v51=f5(v50);
}

I v52;I v53;v53=g7;v52=v53;
I v54;v54=274;I v55;v55=f5(v54);I v56;v56=!(v55);I v57;if(v56){
I v58;v58=257;I v59;v59=f5(v58);I v60;v60=!(v59);v57=v60;}else{
I v61;v61=0;v57=v61;}
I v62;if(v57){
I v63;v63=258;I v64;v64=f5(v63);I v65;v65=!(v64);v62=v65;}else{
I v66;v66=0;v62=v66;}
if(v62){
I v67;v67=8011;I v68;v68=f2(v67);
return;
}

I v69;I v70;v70=f201(v52,v46);v69=v70;
I v71;v71=g0;I v72;v72=0;I v73;v73=v71!=v72;if(v73){
return;
}

I v74;v74=v69>v13;if(v74){
I v75;v75=8012;I v76;v76=f1(v75,v52);
return;
}

I v77;v77=0;I v78;v78=a98[v77];I v79;v79=0;I v80;v80=v78!=v79;if(v80){
I v81;v81=g47;I v82;v82=0;I v83;v83=f202(v52,v81,v82);
}

}

I v84;v84=g47;I v85;v85=2;I v86;v86=(I)((U)v28*v85);I v87;v87=(I)((U)v84+v86);g47=v87;
I v88;v88=g48;I v89;v89=1;I v90;v90=(I)((U)v28-v89);I v91;v91=high(v88,v90);g48=v91;
I v92;v92=g46;I v93;v93=1;I v94;v94=(I)((U)v92+v93);g46=v94;
}
static void f205(I v0){
I v1;v1=!(v0);I v2;v2=!(v1);v0=v2;if(v0){
I v3;v3=g3;I v4;v4=(U)v3>8388582?-1:(memcpy(a1+v3,(const uint8_t[]){102,110,32,95,119,105,100,101,95,109,97,120,40,105,58,105,110,116,41,45,62,105,110,116,123,10,0},26),v3+26);f88(v4);
}else{
I v5;v5=g3;I v6;v6=(U)v5>8388579?-1:(memcpy(a1+v5,(const uint8_t[]){102,110,32,95,119,105,100,101,95,111,114,105,103,105,110,40,105,58,105,110,116,41,45,62,105,110,116,123,10,0},29),v5+29);f88(v6);
}

I v7;I v8;I v9;v9=0;v7=v9;I v10;v10=g46;v8=v10;for(;;){
I v11;v11=v7>=v8;if(v11)break;
{I v12;v12=g3;I v13;v13=(U)v12>8388602?-1:(memcpy(a1+v12,(const uint8_t[]){105,102,32,105,61,61,0},6),v12+6);f88(v13);
f90(v7);
I v14;v14=g3;I v15;v15=(U)v14>8388600?-1:(memcpy(a1+v14,(const uint8_t[]){123,114,101,116,117,114,110,32,0},8),v14+8);f88(v15);
I v16;if(v0){
I v17;v17=indexOf(v7,1024);I v18;v18=a89[v17];v16=v18;}else{
I v19;v19=indexOf(v7,1024);I v20;v20=a90[v19];v16=v20;}
f90(v16);
I v21;v21=g3;I v22;v22=(U)v21>8388606?-1:(memcpy(a1+v21,(const uint8_t[]){125,10,0},2),v21+2);f88(v22);
}next125:;
I v23;v23=1;I v24;v24=(I)((U)v7+v23);v7=v24;}

I v25;v25=g3;I v26;v26=(U)v25>8388598?-1:(memcpy(a1+v25,(const uint8_t[]){114,101,116,117,114,110,32,48,125,10,0},10),v25+10);f88(v26);
}
static void f206(void){
I v0;I v1;v1=g11;v0=v1;
I v2;v2=g13;g49=v2;
I v3;I v4;v4=g6;v3=v4;
I v5;v5=0;g6=v5;
I v6;v6=g3;I v7;v7=(U)v6>8388590?-1:(memcpy(a1+v6,(const uint8_t[]){99,111,110,115,116,32,95,119,105,100,101,95,99,111,117,110,116,61,0},18),v6+18);f88(v7);
I v8;v8=g46;f90(v8);
I v9;v9=g3;I v10;v10=(U)v9>8388587?-1:(memcpy(a1+v9,(const uint8_t[]){10,99,111,110,115,116,32,95,119,105,100,101,95,108,97,114,103,101,115,116,61,0},21),v9+21);f88(v10);
I v11;v11=g48;f90(v11);
I v12;v12=g3;I v13;v13=(U)v12>8388590?-1:(memcpy(a1+v12,(const uint8_t[]){10,99,111,110,115,116,32,95,119,105,100,101,95,115,105,122,101,61,0},18),v12+18);f88(v13);
I v14;v14=g47;f90(v14);
f89();
I v15;v15=0;f205(v15);
I v16;v16=1;f205(v16);
I v17;v17=f340();I v18;v18=0;I v19;v19=66;f145(v17,v18,v19);
I v20;v20=g3;I v21;v21=(U)v20>8388532?-1:(memcpy(a1+v20,(const uint8_t[]){10,102,110,32,95,119,105,100,101,95,99,104,101,99,107,101,100,40,105,100,58,105,110,116,44,97,58,105,110,116,44,111,112,58,105,110,116,44,98,58,105,110,116,41,123,97,115,115,101,114,116,32,95,119,105,100,101,95,97,112,112,108,121,40,105,100,44,97,44,111,112,44,98,41,125,10,0},76),v20+76);f88(v21);
I v22;v22=0;I v23;v23=0;I v24;v24=a88[v23];f149(v22,v24);
I v25;v25=g0;I v26;v26=0;I v27;v27=v25!=v26;if(v27){
return;
}

I v28;v28=0;I v29;v29=v3!=v28;if(v29){
I v30;I v31;v31=g6;I v32;v32=15;I v33;v33=(I)((U)v31+v32);I v34;v34=-16;I v35;v35=v33&v34;v30=v35;
I v36;v36=g5;I v37;v37=(I)((U)v36-v3);I v38;v38=v30>v37;if(v38){
I v39;v39=8013;I v40;v40=0;I v41;v41=a88[v40];I v42;v42=f1(v39,v41);
return;
}

I v43;I v44;I v45;v45=0;v43=v45;I v46;v46=g49;v44=v46;for(;;){
I v47;v47=v43>=v44;if(v47)break;
{I v48;v48=indexOf(v43,8192);I v49;v49=a36[v48];I v50;v50=(I)((U)v49+v30);a36[v48]=v50;
}next126:;
I v51;v51=1;I v52;v52=(I)((U)v43+v51);v43=v52;}

I v53;v53=(I)((U)v30+v3);g6=v53;
}

I v54;I v55;I v56;v56=0;v54=v56;I v57;v57=7;v55=v57;for(;;){
I v58;v58=v54>=v55;if(v58)break;
{I v59;v59=indexOf(v54,7);I v60;v60=-1;a100[v59]=v60;
}next127:;
I v61;v61=1;I v62;v62=(I)((U)v54+v61);v54=v62;}

I v63;I v64;v63=v0;I v65;v65=g11;v64=v65;for(;;){
I v66;v66=v63>=v64;if(v66)break;
{I v67;I v68;v68=indexOf(v63,8192);I v69;v69=a18[v68];v67=v69;
I v70;I v71;v71=indexOf(v67,196608);I v72;v72=a3[v71];I v73;v73=6;I v74;v74=(I)((U)v72+v73);v70=v74;
I v75;I v76;v76=indexOf(v67,196608);I v77;v77=a4[v76];I v78;v78=(I)((U)v77-v70);v75=v78;
I v79;v79=3;I v80;v80=v75==v79;I v81;if(v80){
I v82;v82=(U)v70>1048573?0:!memcmp(a0+v70,(const uint8_t[]){112,116,114,0},3);v81=v82;}else{
I v83;v83=0;v81=v83;}
if(v81){
I v84;v84=0;a100[v84]=v63;
}

I v85;v85=7;I v86;v86=v75==v85;I v87;if(v86){
I v88;v88=(U)v70>1048569?0:!memcmp(a0+v70,(const uint8_t[]){105,110,116,101,103,101,114,0},7);v87=v88;}else{
I v89;v89=0;v87=v89;}
if(v87){
I v90;v90=1;a100[v90]=v63;
}

I v91;v91=6;I v92;v92=v75==v91;I v93;if(v92){
I v94;v94=(U)v70>1048570?0:!memcmp(a0+v70,(const uint8_t[]){100,105,103,105,116,115,0},6);v93=v94;}else{
I v95;v95=0;v93=v95;}
if(v93){
I v96;v96=2;a100[v96]=v63;
}

I v97;v97=5;I v98;v98=v75==v97;I v99;if(v98){
I v100;v100=(U)v70>1048571?0:!memcmp(a0+v70,(const uint8_t[]){100,105,103,105,116,0},5);v99=v100;}else{
I v101;v101=0;v99=v101;}
if(v99){
I v102;v102=3;a100[v102]=v63;
}

I v103;v103=7;I v104;v104=v75==v103;I v105;if(v104){
I v106;v106=(U)v70>1048569?0:!memcmp(a0+v70,(const uint8_t[]){99,111,109,112,97,114,101,0},7);v105=v106;}else{
I v107;v107=0;v105=v107;}
if(v105){
I v108;v108=4;a100[v108]=v63;
}

I v109;v109=5;I v110;v110=v75==v109;I v111;if(v110){
I v112;v112=(U)v70>1048571?0:!memcmp(a0+v70,(const uint8_t[]){97,112,112,108,121,0},5);v111=v112;}else{
I v113;v113=0;v111=v113;}
if(v111){
I v114;v114=5;a100[v114]=v63;
}

I v115;v115=7;I v116;v116=v75==v115;I v117;if(v116){
I v118;v118=(U)v70>1048569?0:!memcmp(a0+v70,(const uint8_t[]){99,104,101,99,107,101,100,0},7);v117=v118;}else{
I v119;v119=0;v117=v119;}
if(v117){
I v120;v120=6;a100[v120]=v63;
}

}next128:;
I v121;v121=1;I v122;v122=(I)((U)v63+v121);v63=v122;}

I v123;I v124;I v125;v125=0;v123=v125;I v126;v126=7;v124=v126;for(;;){
I v127;v127=v123>=v124;if(v127)break;
{I v128;v128=indexOf(v123,7);I v129;v129=a100[v128];I v130;v130=0;I v131;v131=v129<v130;if(v131){
I v132;v132=8001;I v133;v133=0;I v134;v134=a88[v133];I v135;v135=f1(v132,v134);
}

}next129:;
I v136;v136=1;I v137;v137=(I)((U)v123+v136);v123=v137;}

}
static void f207(void){
I v0;v0=g46;I v1;v1=0;I v2;v2=v0==v1;if(v2){
return;
}

I v3;v3=1;g52=v3;
I v4;v4=1;g23=v4;
I v5;I v6;I v7;v7=0;v5=v7;I v8;v8=2048;v6=v8;for(;;){
I v9;v9=v5>=v6;if(v9)break;
{I v10;v10=indexOf(v5,2048);I v11;v11=0;a96[v10]=v11;
}next130:;
I v12;v12=1;I v13;v13=(I)((U)v5+v12);v5=v13;}

I v14;I v15;I v16;v16=0;v14=v16;I v17;v17=g11;v15=v17;for(;;){
I v18;v18=v14>=v15;if(v18)break;
{I v19;v19=indexOf(v14,8192);I v20;v20=a18[v19];I v21;v21=indexOf(v20,196608);I v22;v22=a3[v21];I v23;v23=g30;I v24;v24=v22>=v23;if(v24){
goto next131;
}

f325(v14);
I v25;v25=g0;I v26;v26=0;I v27;v27=v25!=v26;if(v27){
return;
}

I v28;v28=0;g3=v28;
I v29;v29=0;g65=v29;
}next131:;
I v30;v30=1;I v31;v31=(I)((U)v14+v30);v14=v31;}

I v32;v32=0;g52=v32;
I v33;v33=0;g23=v33;
f206();
I v34;v34=1;g53=v34;
}
static void f208(I v0,I v1,I v2,I v3){
I v4;v4=0;I v5;v5=v0!=v4;if(v5){
I v6;v6=indexOf(v0,8192);I v7;v7=0;a51[v6]=v7;
I v8;v8=indexOf(v0,8192);a50[v8]=v1;
}

I v9;v9=0;I v10;v10=v1!=v9;if(v10){
I v11;v11=indexOf(v1,8192);I v12;v12=1;a51[v11]=v12;
I v13;v13=indexOf(v1,8192);a50[v13]=v2;
}

I v14;v14=0;I v15;v15=v2!=v14;if(v15){
I v16;v16=indexOf(v2,8192);I v17;v17=2;a51[v16]=v17;
I v18;v18=indexOf(v2,8192);a50[v18]=v3;
}

I v19;v19=0;I v20;v20=v3!=v19;if(v20){
I v21;v21=indexOf(v3,8192);I v22;v22=3;a51[v21]=v22;
I v23;v23=indexOf(v3,8192);I v24;v24=0;a50[v23]=v24;
}

}
static I f209(I v0,I v1,I v2,I v3,I v4,I v5){
I v6;v6=!!g53;I v7;v7=!(v6);I v8;if(v7){
I v9;v9=1;v8=v9;}else{
I v10;v10=!!g52;v8=v10;}
if(v8){
I v11;I v12;v12=6;I v13;v13=v1==v12;I v14;if(v13){
I v15;v15=5;v14=v15;}else{
I v16;v16=5;I v17;v17=v1==v16;I v18;if(v17){
I v19;v19=2;v18=v19;}else{
I v20;v20=1;v18=v20;}
v14=v18;}
v11=v14;
I v21;v21=503;I v22;v22=0;I v23;v23=0;I v24;v24=0;I v25;v25=f30(v21,v0,v22,v23,v24,v11);return v25;
}

I v26;I v27;v27=indexOf(v1,7);I v28;v28=a100[v27];v26=v28;
f208(v2,v3,v4,v5);
I v29;v29=452;I v30;v30=0;I v31;v31=indexOf(v26,8192);I v32;v32=a21[v31];I v33;v33=f30(v29,v0,v2,v26,v30,v32);return v33;
stop(4);}
static I f210(I v0,I v1){
I v2;v2=1;D v3;v3=(D)(v1);I v4;v4=f31(v0,v2,v3);return v4;stop(4);}
static I f211(I v0){
I v1;I v2;v2=indexOf(v0,8192);I v3;v3=a41[v2];v1=v3;
I v4;v4=501;I v5;v5=v1==v4;I v6;if(v5){
I v7;v7=1;v6=v7;}else{
I v8;v8=502;I v9;v9=v1==v8;I v10;if(v9){
I v11;v11=indexOf(v0,8192);I v12;v12=a42[v11];I v13;v13=indexOf(v12,196608);I v14;v14=a2[v13];I v15;v15=274;I v16;v16=v14==v15;v10=v16;}else{
I v17;v17=0;v10=v17;}
v6=v10;}
I v18;if(v6){
I v19;v19=1;v18=v19;}else{
I v20;v20=454;I v21;v21=v1==v20;I v22;if(v21){
I v23;v23=1;v22=v23;}else{
I v24;v24=455;I v25;v25=v1==v24;v22=v25;}
I v26;if(v22){
I v27;v27=indexOf(v0,8192);I v28;v28=a43[v27];I v29;v29=indexOf(v28,8192);I v30;v30=a41[v29];I v31;v31=502;I v32;v32=v30==v31;v26=v32;}else{
I v33;v33=0;v26=v33;}
v18=v26;}
return v18;
stop(4);}
static I f212(I v0){
I v1;I v2;v2=indexOf(v0,8192);I v3;v3=a42[v2];v1=v3;
I v4;v4=indexOf(v0,8192);I v5;v5=a41[v4];I v6;v6=501;I v7;v7=v5==v6;if(v7){
I v8;v8=0;I v9;v9=indexOf(v0,8192);I v10;v10=a43[v9];I v11;v11=f210(v1,v10);I v12;v12=f209(v1,v8,v11,0,0,0);return v12;
}

I v13;I v14;v14=indexOf(v0,8192);I v15;v15=a41[v14];I v16;v16=454;I v17;v17=v15==v16;I v18;if(v17){
I v19;v19=1;v18=v19;}else{
I v20;v20=indexOf(v0,8192);I v21;v21=a41[v20];I v22;v22=455;I v23;v23=v21==v22;v18=v23;}
v13=v18;
I v24;I v25;if(v13){
I v26;v26=indexOf(v0,8192);I v27;v27=a43[v26];v25=v27;}else{
v25=v0;}
v24=v25;
I v28;I v29;v29=indexOf(v24,8192);I v30;v30=a42[v29];v28=v30;
I v31;v31=indexOf(v24,8192);I v32;v32=a41[v31];I v33;v33=502;I v34;v34=v32==v33;I v35;if(v34){
I v36;v36=1;v35=v36;}else{
I v37;v37=indexOf(v24,8192);I v38;v38=a41[v37];I v39;v39=257;I v40;v40=v38==v39;I v41;if(v40){
I v42;v42=indexOf(v24,8192);I v43;v43=a46[v42];I v44;v44=0;I v45;v45=v43==v44;v41=v45;}else{
I v46;v46=0;v41=v46;}
I v47;if(v41){
I v48;v48=indexOf(v24,8192);I v49;v49=a43[v48];I v50;v50=0;I v51;v51=v49==v50;v47=v51;}else{
I v52;v52=0;v47=v52;}
I v53;if(v47){
I v54;v54=indexOf(v28,196608);I v55;v55=a2[v54];I v56;v56=257;I v57;v57=v55==v56;v53=v57;}else{
I v58;v58=0;v53=v58;}
v35=v53;}
if(v35){
I v59;v59=indexOf(v0,8192);I v60;v60=a41[v59];I v61;v61=454;I v62;v62=v60==v61;I v63;v63=f203(v28,v62);I v64;v64=f210(v1,v63);return v64;
}

I v65;v65=1;I v66;v66=f209(v1,v65,v0,0,0,0);return v66;
stop(4);}
static I f213(I v0,I v1,I v2,I v3){
I v4;I v5;v5=4;I v6;v6=f212(v2);I v7;v7=f212(v3);I v8;v8=f209(v0,v5,v6,v7,0,0);v4=v8;
I v9;v9=0;I v10;v10=f210(v0,v9);I v11;v11=0;I v12;v12=2;I v13;v13=f30(v1,v0,v4,v10,v11,v12);return v13;
stop(4);}
static I f214(I v0){
I v1;v1=61;I v2;v2=v0==v1;if(v2){
I v3;v3=0;return v3;
}

I v4;v4=43;I v5;v5=v0==v4;if(v5){
I v6;v6=1;return v6;
}

I v7;v7=45;I v8;v8=v0==v7;if(v8){
I v9;v9=2;return v9;
}

I v10;v10=42;I v11;v11=v0==v10;if(v11){
I v12;v12=3;return v12;
}

I v13;v13=47;I v14;v14=v0==v13;if(v14){
I v15;v15=4;return v15;
}

I v16;v16=37;I v17;v17=v0==v16;if(v17){
I v18;v18=5;return v18;
}

I v19;v19=-1;return v19;
stop(4);}
static I f215(I v0,I v1,I v2,I v3,I v4,I v5){
I v6;v6=!(v5);I v7;v7=!(v6);v5=v7;I v8;v8=0;I v9;v9=v3<v8;if(v9){
I v10;v10=8007;I v11;v11=f1(v10,v0);return v11;
}

I v12;if(v5){
I v13;v13=5;v12=v13;}else{
I v14;v14=6;v12=v14;}
I v15;v15=f210(v0,v1);I v16;v16=f210(v0,v3);I v17;v17=f209(v0,v12,v15,v2,v16,v4);return v17;
stop(4);}
static void f216(I v0,I v1){
I v2;I v3;v3=indexOf(v0,8192);I v4;v4=a43[v3];v2=v4;
I v5;I v6;v6=indexOf(v0,8192);I v7;v7=a42[v6];v5=v7;
I v8;I v9;v9=0;I v10;v10=f44(v9);v8=v10;
I v11;v11=g0;I v12;v12=0;I v13;v13=v11!=v12;if(v13){
return;
}

I v14;I v15;v15=61;I v16;v16=v1==v15;I v17;if(v16){
I v18;v18=61;v17=v18;}else{
I v19;v19=512;I v20;v20=(I)((U)v1-v19);v17=v20;}
I v21;v21=f214(v17);v14=v21;
I v22;v22=v0;
I v23;v23=v8;
I v24;v24=0;I v25;v25=v14==v24;I v26;if(v25){
I v27;v27=indexOf(v8,8192);I v28;v28=a41[v27];I v29;v29=f214(v28);I v30;v30=0;I v31;v31=v29>v30;v26=v31;}else{
I v32;v32=0;v26=v32;}
I v33;if(v26){
I v34;v34=indexOf(v8,8192);I v35;v35=a43[v34];I v36;v36=f211(v35);I v37;if(v36){
I v38;v38=1;v37=v38;}else{
I v39;v39=indexOf(v8,8192);I v40;v40=a44[v39];I v41;v41=f211(v40);v37=v41;}
v33=v37;}else{
I v42;v42=0;v33=v42;}
if(v33){
I v43;v43=indexOf(v8,8192);I v44;v44=a41[v43];I v45;v45=f214(v44);v14=v45;
I v46;v46=indexOf(v8,8192);I v47;v47=a43[v46];v22=v47;
I v48;v48=indexOf(v8,8192);I v49;v49=a44[v48];v23=v49;
}

I v50;v50=0;I v51;v51=v14==v50;I v52;if(v51){
I v53;v53=indexOf(v8,8192);I v54;v54=a41[v53];I v55;v55=454;I v56;v56=v54==v55;v52=v56;}else{
I v57;v57=0;v52=v57;}
I v58;if(v52){
I v59;v59=indexOf(v8,8192);I v60;v60=a43[v59];I v61;v61=indexOf(v60,8192);I v62;v62=a41[v61];I v63;v63=501;I v64;v64=v62==v63;v58=v64;}else{
I v65;v65=0;v58=v65;}
if(v58){
I v66;v66=6;v14=v66;
I v67;v67=indexOf(v8,8192);I v68;v68=a43[v67];v23=v68;
}

I v69;I v70;v70=f212(v22);I v71;v71=f212(v23);I v72;v72=0;I v73;v73=f215(v5,v2,v70,v14,v71,v72);v69=v73;
I v74;v74=0;I v75;v75=1;I v76;v76=f51(v69,v74,v75);
I v77;v77=f307(v69);
}
static I f217(I v0){
I v1;I v2;v2=indexOf(v0,196608);I v3;v3=a3[v2];v1=v3;
I v4;I v5;v5=indexOf(v0,196608);I v6;v6=a4[v5];I v7;v7=(I)((U)v6-v1);v4=v7;
I v8;v8=3;I v9;v9=v4==v8;if(v9){
I v10;v10=(U)v1>1048573?0:!memcmp(a0+v1,(const uint8_t[]){115,101,116,0},3);if(v10){
I v11;v11=0;return v11;
}

I v12;v12=(U)v1>1048573?0:!memcmp(a0+v1,(const uint8_t[]){97,100,100,0},3);if(v12){
I v13;v13=1;return v13;
}

I v14;v14=(U)v1>1048573?0:!memcmp(a0+v1,(const uint8_t[]){115,117,98,0},3);if(v14){
I v15;v15=2;return v15;
}

I v16;v16=(U)v1>1048573?0:!memcmp(a0+v1,(const uint8_t[]){109,117,108,0},3);if(v16){
I v17;v17=3;return v17;
}

I v18;v18=(U)v1>1048573?0:!memcmp(a0+v1,(const uint8_t[]){100,105,118,0},3);if(v18){
I v19;v19=4;return v19;
}

I v20;v20=(U)v1>1048573?0:!memcmp(a0+v1,(const uint8_t[]){114,101,109,0},3);if(v20){
I v21;v21=5;return v21;
}

}

I v22;v22=6;I v23;v23=v4==v22;if(v23){
I v24;v24=(U)v1>1048570?0:!memcmp(a0+v1,(const uint8_t[]){110,101,103,97,116,101,0},6);if(v24){
I v25;v25=6;return v25;
}

I v26;v26=(U)v1>1048570?0:!memcmp(a0+v1,(const uint8_t[]){116,114,121,83,101,116,0},6);if(v26){
I v27;v27=10;return v27;
}

I v28;v28=(U)v1>1048570?0:!memcmp(a0+v1,(const uint8_t[]){116,114,121,65,100,100,0},6);if(v28){
I v29;v29=11;return v29;
}

I v30;v30=(U)v1>1048570?0:!memcmp(a0+v1,(const uint8_t[]){116,114,121,83,117,98,0},6);if(v30){
I v31;v31=12;return v31;
}

I v32;v32=(U)v1>1048570?0:!memcmp(a0+v1,(const uint8_t[]){116,114,121,77,117,108,0},6);if(v32){
I v33;v33=13;return v33;
}

I v34;v34=(U)v1>1048570?0:!memcmp(a0+v1,(const uint8_t[]){116,114,121,68,105,118,0},6);if(v34){
I v35;v35=14;return v35;
}

I v36;v36=(U)v1>1048570?0:!memcmp(a0+v1,(const uint8_t[]){116,114,121,82,101,109,0},6);if(v36){
I v37;v37=15;return v37;
}

}

I v38;v38=9;I v39;v39=v4==v38;I v40;if(v39){
I v41;v41=(U)v1>1048567?0:!memcmp(a0+v1,(const uint8_t[]){116,114,121,78,101,103,97,116,101,0},9);v40=v41;}else{
I v42;v42=0;v40=v42;}
if(v40){
I v43;v43=16;return v43;
}

I v44;v44=-1;return v44;
stop(4);}
static I f218(I v0,I v1){
I v2;I v3;v3=indexOf(v1,32768);I v4;v4=a12[v3];v2=v4;
I v5;I v6;v6=501;I v7;v7=0;I v8;v8=0;I v9;v9=1;I v10;v10=f30(v6,v0,v2,v7,v8,v9);v5=v10;
I v11;v11=46;I v12;v12=f5(v11);I v13;v13=!(v12);if(v13){
return v5;
}

I v14;I v15;v15=f7();v14=v15;
I v16;I v17;v17=indexOf(v14,196608);I v18;v18=a3[v17];v16=v18;
I v19;I v20;v20=indexOf(v14,196608);I v21;v21=a4[v20];I v22;v22=(I)((U)v21-v16);v19=v22;
I v23;v23=8;I v24;v24=v19==v23;I v25;if(v24){
I v26;v26=(U)v16>1048568?0:!memcmp(a0+v16,(const uint8_t[]){99,97,112,97,99,105,116,121,0},8);v25=v26;}else{
I v27;v27=0;v25=v27;}
if(v25){
I v28;v28=indexOf(v2,1024);I v29;v29=a89[v28];I v30;v30=f210(v0,v29);return v30;
}

I v31;I v32;v32=f212(v5);v31=v32;
I v33;v33=6;I v34;v34=v19==v33;I v35;if(v34){
I v36;v36=(U)v16>1048570?0:!memcmp(a0+v16,(const uint8_t[]){100,105,103,105,116,115,0},6);v35=v36;}else{
I v37;v37=0;v35=v37;}
if(v35){
I v38;I v39;v39=2;I v40;v40=f209(v0,v39,v31,0,0,0);v38=v40;
I v41;v41=indexOf(v38,8192);I v42;v42=-2;a53[v41]=v42;
return v38;
}

I v43;v43=8;I v44;v44=v19==v43;I v45;if(v44){
I v46;v46=(U)v16>1048568?0:!memcmp(a0+v16,(const uint8_t[]){110,101,103,97,116,105,118,101,0},8);v45=v46;}else{
I v47;v47=0;v45=v47;}
if(v45){
I v48;I v49;v49=1;I v50;v50=0;I v51;v51=f210(v0,v50);I v52;v52=f209(v0,v49,v51,0,0,0);v48=v52;
I v53;I v54;v54=4;I v55;v55=f209(v0,v54,v31,v48,0,0);v53=v55;
I v56;v56=60;I v57;v57=0;I v58;v58=f210(v0,v57);I v59;v59=0;I v60;v60=2;I v61;v61=f30(v56,v0,v53,v58,v59,v60);return v61;
}

I v62;v62=40;f6(v62);
I v63;I v64;v64=f217(v14);v63=v64;
I v65;v65=v5;
I v66;v66=6;I v67;v67=v63!=v66;I v68;if(v67){
I v69;v69=16;I v70;v70=v63!=v69;v68=v70;}else{
I v71;v71=0;v68=v71;}
if(v68){
I v72;v72=0;I v73;v73=f44(v72);v65=v73;
}

I v74;v74=44;I v75;v75=f5(v74);
I v76;v76=41;f6(v76);
I v77;v77=g0;I v78;v78=0;I v79;v79=v77!=v78;if(v79){
I v80;v80=0;return v80;
}

I v81;v81=5;I v82;v82=v19==v81;I v83;if(v82){
I v84;v84=(U)v16>1048571?0:!memcmp(a0+v16,(const uint8_t[]){100,105,103,105,116,0},5);v83=v84;}else{
I v85;v85=0;v83=v85;}
if(v83){
I v86;v86=3;I v87;v87=f209(v0,v86,v31,v65,0,0);return v87;
}

I v88;v88=7;I v89;v89=v19==v88;I v90;if(v89){
I v91;v91=(U)v16>1048569?0:!memcmp(a0+v16,(const uint8_t[]){99,111,109,112,97,114,101,0},7);v90=v91;}else{
I v92;v92=0;v90=v92;}
if(v90){
I v93;v93=4;I v94;v94=f212(v65);I v95;v95=f209(v0,v93,v31,v94,0,0);return v95;
}

I v96;v96=0;I v97;v97=v63<v96;if(v97){
I v98;v98=8001;I v99;v99=f1(v98,v14);return v99;
}

I v100;v100=10;I v101;v101=remain(v63,v100);I v102;v102=f212(v65);I v103;v103=10;I v104;v104=v63>=v103;I v105;v105=f215(v0,v2,v31,v101,v102,v104);return v105;
stop(4);}
static void f219(void){
I v0;v0=g46;I v1;v1=0;I v2;v2=v0==v1;if(v2){
return;
}

I v3;v3=g3;I v4;v4=(U)v3>8388600?-1:(memcpy(a1+v3,(const uint8_t[]){44,34,98,105,103,34,58,91,0},8),v3+8);f88(v4);
I v5;I v6;I v7;v7=0;v5=v7;I v8;v8=g46;v6=v8;for(;;){
I v9;v9=v5>=v6;if(v9)break;
{f326(v5);
I v10;v10=g3;I v11;v11=(U)v10>8388600?-1:(memcpy(a1+v10,(const uint8_t[]){123,34,110,97,109,101,34,58,0},8),v10+8);f88(v11);
I v12;v12=indexOf(v5,1024);I v13;v13=a88[v12];f327(v13);
I v14;v14=g3;I v15;v15=(U)v14>8388599?-1:(memcpy(a1+v14,(const uint8_t[]){44,34,105,110,100,101,120,34,58,0},9),v14+9);f88(v15);
f90(v5);
I v16;v16=g3;I v17;v17=(U)v16>8388595?-1:(memcpy(a1+v16,(const uint8_t[]){44,34,112,114,101,99,105,115,105,111,110,34,58,0},13),v16+13);f88(v17);
I v18;v18=indexOf(v5,1024);I v19;v19=a89[v18];f90(v19);
I v20;v20=g3;I v21;v21=(U)v20>8388598?-1:(memcpy(a1+v20,(const uint8_t[]){44,34,111,102,102,115,101,116,34,58,0},10),v20+10);f88(v21);
I v22;v22=indexOf(v5,1024);I v23;v23=a90[v22];f90(v23);
I v24;v24=g3;I v25;v25=(U)v24>8388600?-1:(memcpy(a1+v24,(const uint8_t[]){44,34,115,112,97,110,34,58,0},8),v24+8);f88(v25);
I v26;v26=indexOf(v5,1024);I v27;v27=a91[v26];f90(v27);
I v28;v28=125;f62(v28);
}next132:;
I v29;v29=1;I v30;v30=(I)((U)v5+v29);v5=v30;}

I v31;v31=93;f62(v31);
}
static void f220(void){
I v0;v0=g3;I v1;v1=(U)v0>8388606?-1:(memcpy(a1+v0,(const uint8_t[]){61,123,0},2),v0+2);f88(v1);
I v2;I v3;I v4;v4=0;v2=v4;I v5;v5=g50;v3=v5;for(;;){
I v6;v6=v2>=v3;if(v6)break;
{I v7;v7=91;f62(v7);
I v8;v8=indexOf(v2,8192);I v9;v9=a93[v8];f90(v9);
I v10;v10=g3;I v11;v11=(U)v10>8388606?-1:(memcpy(a1+v10,(const uint8_t[]){93,61,0},2),v10+2);f88(v11);
I v12;I v13;v13=indexOf(v2,8192);I v14;v14=a92[v13];v12=v14;
I v15;I v16;I v17;v17=0;v15=v17;I v18;v18=indexOf(v2,8192);I v19;v19=a94[v18];v16=v19;for(;;){
I v20;v20=v15>=v16;if(v20)break;
{I v21;v21=(I)((U)v12+v15);I v22;v22=indexOf(v21,262144);I v23;v23=a97[v22];f90(v23);
I v24;v24=44;f62(v24);
}next134:;
I v25;v25=1;I v26;v26=(I)((U)v15+v25);v15=v26;}

}next133:;
I v27;v27=1;I v28;v28=(I)((U)v2+v27);v2=v28;}

I v29;v29=125;f62(v29);
}
static void f221(void){
I v0;I v1;I v2;v2=0;v0=v2;I v3;v3=g50;v1=v3;for(;;){
I v4;v4=v0>=v1;if(v4)break;
{I v5;v5=0;f62(v5);
I v6;v6=g49;I v7;v7=indexOf(v6,8192);I v8;v8=a36[v7];I v9;v9=indexOf(v0,8192);I v10;v10=a93[v9];I v11;v11=4;I v12;v12=(I)((U)v10*v11);I v13;v13=(I)((U)v8+v12);f71(v13);
I v14;v14=11;f62(v14);
I v15;v15=indexOf(v0,8192);I v16;v16=a94[v15];I v17;v17=4;I v18;v18=(I)((U)v16*v17);f63(v18);
I v19;I v20;v20=indexOf(v0,8192);I v21;v21=a92[v20];v19=v21;
I v22;I v23;I v24;v24=0;v22=v24;I v25;v25=indexOf(v0,8192);I v26;v26=a94[v25];v23=v26;for(;;){
I v27;v27=v22>=v23;if(v27)break;
{I v28;v28=(I)((U)v19+v22);I v29;v29=indexOf(v28,262144);I v30;v30=a97[v29];f65(v30);
}next136:;
I v31;v31=1;I v32;v32=(I)((U)v22+v31);v22=v32;}

}next135:;
I v33;v33=1;I v34;v34=(I)((U)v0+v33);v0=v34;}

}
static I f222(I v0){
I v1;v1=2;I v2;v2=(I)((U)v0+v1);I v3;v3=g8;I v4;v4=v2>v3;I v5;if(v4){
I v6;v6=1;v5=v6;}else{
I v7;v7=indexOf(v0,196608);I v8;v8=a2[v7];I v9;v9=256;I v10;v10=v8!=v9;v5=v10;}
I v11;if(v5){
I v12;v12=1;v11=v12;}else{
I v13;v13=1;I v14;v14=(I)((U)v0+v13);I v15;v15=indexOf(v14,196608);I v16;v16=a2[v15];I v17;v17=256;I v18;v18=v16!=v17;v11=v18;}
if(v11){
I v19;v19=0;return v19;
}

I v20;I v21;v21=indexOf(v0,196608);I v22;v22=a3[v21];v20=v22;
I v23;v23=indexOf(v0,196608);I v24;v24=a4[v23];I v25;v25=(I)((U)v24-v20);I v26;v26=4;I v27;v27=v25!=v26;if(v27){
I v28;v28=0;return v28;
}

I v29;v29=2;I v30;v30=(I)((U)v0+v29);I v31;v31=indexOf(v30,196608);I v32;v32=a2[v31];I v33;v33=91;I v34;v34=v32==v33;I v35;if(v34){
I v36;v36=(U)v20>1048572?0:!memcmp(a0+v20,(const uint8_t[]){116,101,120,116,0},4);v35=v36;}else{
I v37;v37=0;v35=v37;}
if(v35){
I v38;v38=288;return v38;
}

I v39;v39=2;I v40;v40=(I)((U)v0+v39);I v41;v41=indexOf(v40,196608);I v42;v42=a2[v41];I v43;v43=58;I v44;v44=v42==v43;if(v44){
I v45;v45=(U)v20>1048572?0:!memcmp(a0+v20,(const uint8_t[]){114,105,110,103,0},4);if(v45){
I v46;v46=289;return v46;
}

I v47;v47=(U)v20>1048572?0:!memcmp(a0+v20,(const uint8_t[]){108,105,115,116,0},4);if(v47){
I v48;v48=290;return v48;
}

}

I v49;v49=0;return v49;
stop(4);}
static I f223(I v0){
I v1;v1=indexOf(v0,32768);I v2;v2=a10[v1];I v3;v3=288;I v4;v4=v2>=v3;I v5;if(v4){
I v6;v6=indexOf(v0,32768);I v7;v7=a10[v6];I v8;v8=290;I v9;v9=v7<=v8;v5=v9;}else{
I v10;v10=0;v5=v10;}
return v5;stop(4);}
static void f224(I v0){
I v1;v1=g3;I v2;v2=(U)v1>8388603?-1:(memcpy(a1+v1,(const uint8_t[]){95,115,101,113,95,0},5),v1+5);f88(v2);
I v3;v3=indexOf(v0,512);I v4;v4=a101[v3];f147(v4);
}
static void f225(I v0){
I v1;I v2;v2=g57;v1=v2;
I v3;I v4;v4=0;v3=v4;
for(;;){
I v5;v5=v3<v0;I v6;v6=!(v5);if(v6)break;
{I v7;I v8;v8=indexOf(v3,4096);I v9;v9=a66[v8];v7=v9;
I v10;v10=1;I v11;v11=(I)((U)v3+v10);v3=v11;
I v12;v12=36;I v13;v13=v7!=v12;if(v13){
f62(v7);
goto next137;
}

I v14;I v15;v15=indexOf(v3,4096);I v16;v16=a66[v15];v14=v16;
I v17;v17=1;I v18;v18=(I)((U)v3+v17);v3=v18;
I v19;v19=99;I v20;v20=v14==v19;if(v20){
I v21;v21=indexOf(v1,512);I v22;v22=a104[v21];f90(v22);
}else{
I v23;v23=116;I v24;v24=v14==v23;if(v24){
I v25;v25=indexOf(v1,512);I v26;v26=a103[v25];f152(v26);
}else{
f224(v1);
I v27;v27=100;I v28;v28=v14==v27;if(v28){
I v29;v29=g3;I v30;v30=(U)v29>8388604?-1:(memcpy(a1+v29,(const uint8_t[]){100,97,116,97,0},4),v29+4);f88(v30);
}

I v31;v31=110;I v32;v32=v14==v31;if(v32){
I v33;v33=g3;I v34;v34=(U)v33>8388602?-1:(memcpy(a1+v33,(const uint8_t[]){108,101,110,103,116,104,0},6),v33+6);f88(v34);
}

I v35;v35=104;I v36;v36=v14==v35;if(v36){
I v37;v37=g3;I v38;v38=(U)v37>8388604?-1:(memcpy(a1+v37,(const uint8_t[]){104,101,97,100,0},4),v37+4);f88(v38);
}

I v39;v39=114;I v40;v40=v14==v39;if(v40){
I v41;v41=g3;I v42;v42=(U)v41>8388601?-1:(memcpy(a1+v41,(const uint8_t[]){114,101,115,101,114,118,101,0},7),v41+7);f88(v42);
}

}
}

}next137:;
}

}
static void f226(I v0){
I v1;v1=indexOf(v0,512);I v2;v2=a102[v1];I v3;v3=288;I v4;v4=v2==v3;if(v4){
I v5;v5=0;I v6;v6=(U)v5>4077?-1:(memcpy(a66+v5,(const uint8_t[]){98,117,102,102,101,114,32,36,100,58,98,121,116,101,91,36,99,93,10,0},19),v5+19);f225(v6);
}else{
I v7;v7=0;I v8;v8=(U)v7>4079?-1:(memcpy(a66+v7,(const uint8_t[]){98,117,102,102,101,114,32,36,100,58,36,116,91,36,99,93,10,0},17),v7+17);f225(v8);
}

I v9;v9=0;I v10;v10=(U)v9>4085?-1:(memcpy(a66+v9,(const uint8_t[]){115,116,97,116,101,32,36,110,61,48,10,0},11),v9+11);f225(v10);
I v11;v11=indexOf(v0,512);I v12;v12=a102[v11];I v13;v13=289;I v14;v14=v12==v13;if(v14){
I v15;v15=0;I v16;v16=(U)v15>4085?-1:(memcpy(a66+v15,(const uint8_t[]){115,116,97,116,101,32,36,104,61,48,10,0},11),v15+11);f225(v16);
}

I v17;v17=indexOf(v0,512);I v18;v18=!!a105[v17];if(v18){
I v19;v19=0;I v20;v20=(U)v19>4065?-1:(memcpy(a66+v19,(const uint8_t[]){115,116,97,116,101,32,36,112,114,111,111,109,61,48,32,115,116,97,116,101,32,36,112,115,116,97,114,116,61,48,10,0},31),v19+31);f225(v20);
I v21;v21=0;I v22;v22=(U)v21>4055?-1:(memcpy(a66+v21,(const uint8_t[]){112,117,98,32,102,110,32,36,114,40,99,111,117,110,116,58,105,110,116,41,45,62,98,111,111,108,123,114,101,116,117,114,110,32,102,97,108,115,101,125,10,0},41),v21+41);f225(v22);
}else{
I v23;v23=0;I v24;v24=(U)v23>4053?-1:(memcpy(a66+v23,(const uint8_t[]){102,110,32,36,114,40,99,111,117,110,116,58,105,110,116,41,45,62,98,111,111,108,61,99,111,117,110,116,62,61,48,38,38,99,111,117,110,116,60,61,36,99,10,0},43),v23+43);f225(v24);
}

I v25;v25=0;I v26;v26=(U)v25>4041?-1:(memcpy(a66+v25,(const uint8_t[]){102,110,32,36,112,105,110,100,101,120,40,105,58,105,110,116,41,45,62,105,110,116,32,123,97,115,115,101,114,116,32,105,62,61,48,32,97,115,115,101,114,116,32,105,60,36,110,32,114,101,116,117,114,110,32,0},55),v25+55);f225(v26);
I v27;v27=indexOf(v0,512);I v28;v28=a102[v27];I v29;v29=289;I v30;v30=v28==v29;if(v30){
I v31;v31=0;I v32;v32=(U)v31>4085?-1:(memcpy(a66+v31,(const uint8_t[]){40,36,104,43,105,41,37,36,99,125,10,0},11),v31+11);f225(v32);
}else{
I v33;v33=g3;I v34;v34=(U)v33>8388605?-1:(memcpy(a1+v33,(const uint8_t[]){105,125,10,0},3),v33+3);f88(v34);
}

I v35;v35=0;I v36;v36=(U)v35>4078?-1:(memcpy(a66+v35,(const uint8_t[]){102,110,32,36,112,99,108,101,97,114,40,41,123,36,110,61,48,10,0},18),v35+18);f225(v36);
I v37;v37=indexOf(v0,512);I v38;v38=a102[v37];I v39;v39=289;I v40;v40=v38==v39;if(v40){
I v41;v41=0;I v42;v42=(U)v41>4091?-1:(memcpy(a66+v41,(const uint8_t[]){36,104,61,48,10,0},5),v41+5);f225(v42);
}

I v43;v43=125;f62(v43);
f89();
}
static void f227(I v0){
I v1;I v2;v2=indexOf(v0,512);I v3;v3=a102[v2];I v4;v4=289;I v5;v5=v3==v4;v1=v5;
I v6;v6=0;I v7;v7=(U)v6>4075?-1:(memcpy(a66+v6,(const uint8_t[]){102,110,32,36,112,112,117,115,104,40,118,97,108,117,101,58,36,116,41,123,10,0},21),v6+21);f225(v7);
if(v1){
I v8;v8=0;I v9;v9=(U)v8>4051?-1:(memcpy(a66+v8,(const uint8_t[]){105,102,32,36,110,61,61,36,99,32,123,36,100,91,36,104,93,61,118,97,108,117,101,32,36,104,61,40,36,104,43,49,41,37,36,99,32,114,101,116,117,114,110,125,10,0},45),v8+45);f225(v9);
I v10;v10=0;I v11;v11=(U)v10>4075?-1:(memcpy(a66+v10,(const uint8_t[]){36,100,91,40,36,104,43,36,110,41,37,36,99,93,61,118,97,108,117,101,10,0},21),v10+21);f225(v11);
}else{
I v12;v12=0;I v13;v13=(U)v12>4067?-1:(memcpy(a66+v12,(const uint8_t[]){97,115,115,101,114,116,32,36,114,40,36,110,43,49,41,32,36,100,91,36,110,93,61,118,97,108,117,101,10,0},29),v12+29);f225(v13);
}

I v14;v14=0;I v15;v15=(U)v14>4059?-1:(memcpy(a66+v14,(const uint8_t[]){36,110,43,61,49,125,10,102,110,32,36,112,116,114,121,80,117,115,104,40,118,97,108,117,101,58,36,116,41,45,62,98,111,111,108,123,10,0},37),v14+37);f225(v15);
I v16;v16=0;I v17;v17=(U)v16>4055?-1:(memcpy(a66+v16,(const uint8_t[]){103,117,97,114,100,32,36,110,60,36,99,38,38,36,114,40,36,110,43,49,41,32,101,108,115,101,123,114,101,116,117,114,110,32,102,97,108,115,101,125,10,0},41),v16+41);f225(v17);
if(v1){
I v18;v18=0;I v19;v19=(U)v18>4075?-1:(memcpy(a66+v18,(const uint8_t[]){36,100,91,40,36,104,43,36,110,41,37,36,99,93,61,118,97,108,117,101,10,0},21),v18+21);f225(v19);
}else{
I v20;v20=0;I v21;v21=(U)v20>4083?-1:(memcpy(a66+v20,(const uint8_t[]){36,100,91,36,110,93,61,118,97,108,117,101,10,0},13),v20+13);f225(v21);
}

I v22;v22=0;I v23;v23=(U)v22>4077?-1:(memcpy(a66+v22,(const uint8_t[]){36,110,43,61,49,32,114,101,116,117,114,110,32,116,114,117,101,125,10,0},19),v22+19);f225(v23);
I v24;v24=0;I v25;v25=(U)v24>4030?-1:(memcpy(a66+v24,(const uint8_t[]){102,110,32,36,112,102,105,114,115,116,40,41,45,62,36,116,61,36,100,91,36,112,105,110,100,101,120,40,48,41,93,10,102,110,32,36,112,108,97,115,116,40,41,45,62,36,116,61,36,100,91,36,112,105,110,100,101,120,40,36,110,45,49,41,93,10,0},66),v24+66);f225(v25);
I v26;v26=0;I v27;v27=(U)v26>4050?-1:(memcpy(a66+v26,(const uint8_t[]){102,110,32,36,112,112,111,112,40,41,45,62,36,116,123,108,101,116,32,118,61,36,112,108,97,115,116,40,41,32,36,110,45,61,49,32,114,101,116,117,114,110,32,118,125,10,0},46),v26+46);f225(v27);
I v28;v28=0;I v29;v29=(U)v28>4002?-1:(memcpy(a66+v28,(const uint8_t[]){102,110,32,36,112,103,101,116,40,105,58,105,110,116,44,102,97,108,108,98,97,99,107,58,36,116,41,45,62,36,116,123,103,117,97,114,100,32,105,62,61,48,38,38,105,60,36,110,32,101,108,115,101,123,114,101,116,117,114,110,32,102,97,108,108,98,97,99,107,125,32,114,101,116,117,114,110,32,36,100,91,36,112,105,110,100,101,120,40,105,41,93,125,10,0},94),v28+94);f225(v29);
if(v1){
I v30;v30=0;I v31;v31=(U)v30>4034?-1:(memcpy(a66+v30,(const uint8_t[]){102,110,32,36,112,115,104,105,102,116,40,41,45,62,36,116,123,108,101,116,32,118,61,36,112,102,105,114,115,116,40,41,32,36,110,45,61,49,32,36,104,61,40,36,104,43,49,41,37,36,99,32,114,101,116,117,114,110,32,118,125,10,0},62),v30+62);f225(v31);
}

}
static void f228(void){
I v0;v0=0;I v1;v1=(U)v0>4011?-1:(memcpy(a66+v0,(const uint8_t[]){102,110,32,36,112,99,111,100,101,112,111,105,110,116,115,40,41,45,62,105,110,116,123,118,97,114,32,110,61,48,32,102,111,114,32,105,32,105,110,32,48,46,46,36,110,32,123,105,102,32,40,36,100,91,105,93,38,49,57,50,41,33,61,49,50,56,32,123,110,43,61,49,125,125,32,114,101,116,117,114,110,32,110,125,10,0},85),v0+85);f225(v1);
I v2;v2=0;I v3;v3=(U)v2>4060?-1:(memcpy(a66+v2,(const uint8_t[]){102,110,32,36,112,116,114,121,65,112,112,101,110,100,73,110,116,40,118,97,108,117,101,58,105,110,116,41,45,62,98,111,111,108,123,10,0},36),v2+36);f225(v3);
I v4;v4=0;I v5;v5=(U)v4>4012?-1:(memcpy(a66+v4,(const uint8_t[]){118,97,114,32,112,97,114,116,61,118,97,108,117,101,62,48,63,45,118,97,108,117,101,58,118,97,108,117,101,32,118,97,114,32,100,105,103,105,116,115,61,49,32,118,97,114,32,120,61,112,97,114,116,32,119,104,105,108,101,32,120,60,61,45,49,48,123,120,47,61,49,48,32,100,105,103,105,116,115,43,61,49,125,10,0},84),v4+84);f225(v5);
I v6;v6=0;I v7;v7=(U)v6>4032?-1:(memcpy(a66+v6,(const uint8_t[]){108,101,116,32,101,110,100,61,36,110,43,100,105,103,105,116,115,43,105,110,116,40,118,97,108,117,101,60,48,41,32,103,117,97,114,100,32,36,114,40,101,110,100,41,32,101,108,115,101,123,114,101,116,117,114,110,32,102,97,108,115,101,125,10,0},64),v6+64);f225(v7);
I v8;v8=0;I v9;v9=(U)v8>4037?-1:(memcpy(a66+v8,(const uint8_t[]){118,97,114,32,97,116,61,101,110,100,32,114,101,112,101,97,116,32,100,105,103,105,116,115,123,97,116,45,61,49,32,36,100,91,97,116,93,61,52,56,45,112,97,114,116,37,49,48,32,112,97,114,116,47,61,49,48,125,10,0},59),v8+59);f225(v9);
I v10;v10=0;I v11;v11=(U)v10>4054?-1:(memcpy(a66+v10,(const uint8_t[]){105,102,32,118,97,108,117,101,60,48,123,36,100,91,36,110,93,61,52,53,125,32,36,110,61,101,110,100,32,114,101,116,117,114,110,32,116,114,117,101,125,10,0},42),v10+42);f225(v11);
I v12;v12=0;I v13;v13=(U)v12>4040?-1:(memcpy(a66+v12,(const uint8_t[]){102,110,32,36,112,97,112,112,101,110,100,73,110,116,40,118,97,108,117,101,58,105,110,116,41,123,97,115,115,101,114,116,32,36,112,116,114,121,65,112,112,101,110,100,73,110,116,40,118,97,108,117,101,41,125,10,0},56),v12+56);f225(v13);
}
static void f229(I v0){
I v1;v1=g54;I v2;v2=512;I v3;v3=v1>=v2;if(v3){
I v4;v4=8002;I v5;v5=f2(v4);
return;
}

I v6;v6=g7;I v7;v7=1;I v8;v8=(I)((U)v6+v7);g7=v8;
I v9;I v10;v10=f7();v9=v10;
I v11;I v12;v12=g54;v11=v12;
I v13;I v14;v14=5;I v15;v15=0;I v16;v16=f19(v9,v0,v14,v11,v15);v13=v16;
I v17;I v18;v18=1;v17=v18;
I v19;v19=288;I v20;v20=v0!=v19;if(v20){
I v21;v21=58;f6(v21);
I v22;v22=0;I v23;v23=f17(v22);v17=v23;
}

I v24;v24=91;f6(v24);
I v25;I v26;v26=93;I v27;v27=f5(v26);v25=v27;
I v28;I v29;v29=65536;v28=v29;
if(v25){
I v30;v30=289;I v31;v31=v0==v30;if(v31){
I v32;v32=8007;I v33;v33=f1(v32,v9);
return;
}

I v34;I v35;v35=g7;I v36;v36=indexOf(v35,196608);I v37;v37=a3[v36];v34=v37;
I v38;v38=f4();I v39;v39=256;I v40;v40=v38==v39;I v41;if(v40){
I v42;v42=g7;I v43;v43=indexOf(v42,196608);I v44;v44=a4[v43];I v45;v45=(I)((U)v44-v34);I v46;v46=5;I v47;v47=v45==v46;v41=v47;}else{
I v48;v48=0;v41=v48;}
I v49;if(v41){
I v50;v50=(U)v34>1048571?0:!memcmp(a0+v34,(const uint8_t[]){108,105,109,105,116,0},5);v49=v50;}else{
I v51;v51=0;v49=v51;}
if(v49){
I v52;v52=g7;I v53;v53=1;I v54;v54=(I)((U)v52+v53);g7=v54;
I v55;v55=1;I v56;v56=f53(v55);I v57;v57=indexOf(v56,8192);D v58;v58=a48[v57];I v59;v59=toInt(v58);v28=v59;
}

}else{
I v60;v60=1;I v61;v61=f53(v60);I v62;v62=indexOf(v61,8192);D v63;v63=a48[v62];I v64;v64=toInt(v63);v28=v64;
I v65;v65=93;f6(v65);
}

I v66;v66=1;I v67;v67=v28<v66;I v68;if(v67){
I v69;v69=1;v68=v69;}else{
I v70;v70=16777216;I v71;v71=v28>v70;v68=v71;}
if(v68){
I v72;v72=8012;I v73;v73=f1(v72,v9);
return;
}

I v74;v74=g0;I v75;v75=0;I v76;v76=v74!=v75;if(v76){
return;
}

I v77;v77=indexOf(v11,512);a101[v77]=v9;
I v78;v78=indexOf(v11,512);a102[v78]=v0;
I v79;v79=indexOf(v11,512);a103[v79]=v17;
I v80;v80=indexOf(v11,512);a104[v80]=v28;
I v81;v81=indexOf(v11,512);a105[v81]=v25;
I v82;v82=indexOf(v11,512);I v83;v83=g13;a106[v82]=v83;
I v84;v84=indexOf(v11,512);I v85;v85=2;I v86;v86=(I)((U)v13+v85);a107[v84]=v86;
I v87;v87=indexOf(v11,512);I v88;v88=289;I v89;v89=v0==v88;I v90;if(v89){
I v91;v91=3;I v92;v92=(I)((U)v13+v91);v90=v92;}else{
I v93;v93=0;v90=v93;}
a108[v87]=v90;
I v94;v94=indexOf(v11,512);I v95;if(v25){
I v96;v96=3;I v97;v97=(I)((U)v13+v96);v95=v97;}else{
I v98;v98=0;v95=v98;}
a109[v94]=v95;
I v99;v99=indexOf(v11,512);I v100;if(v25){
I v101;v101=4;I v102;v102=(I)((U)v13+v101);v100=v102;}else{
I v103;v103=0;v100=v103;}
a110[v99]=v100;
I v104;v104=indexOf(v11,512);I v105;v105=g11;a111[v104]=v105;
g57=v11;
f226(v11);
I v106;v106=288;I v107;v107=v0==v106;if(v107){
f228();
}else{
f227(v11);
}

f148(v13);
I v108;v108=g0;I v109;v109=0;I v110;v110=v108!=v109;if(v110){
return;
}

if(v25){
I v111;v111=indexOf(v11,512);I v112;v112=g55;a112[v111]=v112;
I v113;v113=g55;I v114;v114=indexOf(v113,512);a113[v114]=v11;
I v115;v115=g55;I v116;v116=1;I v117;v117=(I)((U)v115+v116);g55=v117;
I v118;v118=indexOf(v11,512);I v119;v119=a111[v118];I v120;v120=indexOf(v119,8192);I v121;v121=1;I v122;v122=(I)((U)v11+v121);a26[v120]=v122;
I v123;v123=indexOf(v11,512);I v124;v124=a106[v123];I v125;v125=indexOf(v124,8192);I v126;v126=1;I v127;v127=(I)((U)v11+v126);a38[v125]=v127;
}

I v128;v128=g54;I v129;v129=1;I v130;v130=(I)((U)v128+v129);g54=v130;
}
static I f230(I v0,I v1){
I v2;I v3;v3=indexOf(v1,196608);I v4;v4=a3[v3];v2=v4;
I v5;I v6;v6=indexOf(v1,196608);I v7;v7=a4[v6];I v8;v8=(I)((U)v7-v2);v5=v8;
I v9;v9=7;I v10;v10=v5==v9;I v11;if(v10){
I v12;v12=(U)v2>1048569?0:!memcmp(a0+v2,(const uint8_t[]){114,101,115,101,114,118,101,0},7);v11=v12;}else{
I v13;v13=0;v11=v13;}
if(v11){
I v14;v14=0;return v14;
}

I v15;v15=5;I v16;v16=v5==v15;I v17;if(v16){
I v18;v18=(U)v2>1048571?0:!memcmp(a0+v2,(const uint8_t[]){99,108,101,97,114,0},5);v17=v18;}else{
I v19;v19=0;v17=v19;}
if(v17){
I v20;v20=2;return v20;
}

I v21;v21=indexOf(v0,512);I v22;v22=a102[v21];I v23;v23=288;I v24;v24=v22==v23;if(v24){
I v25;v25=10;I v26;v26=v5==v25;I v27;if(v26){
I v28;v28=(U)v2>1048566?0:!memcmp(a0+v2,(const uint8_t[]){99,111,100,101,112,111,105,110,116,115,0},10);v27=v28;}else{
I v29;v29=0;v27=v29;}
if(v27){
I v30;v30=3;return v30;
}

I v31;v31=12;I v32;v32=v5==v31;I v33;if(v32){
I v34;v34=(U)v2>1048564?0:!memcmp(a0+v2,(const uint8_t[]){116,114,121,65,112,112,101,110,100,73,110,116,0},12);v33=v34;}else{
I v35;v35=0;v33=v35;}
if(v33){
I v36;v36=4;return v36;
}

I v37;v37=9;I v38;v38=v5==v37;I v39;if(v38){
I v40;v40=(U)v2>1048567?0:!memcmp(a0+v2,(const uint8_t[]){97,112,112,101,110,100,73,110,116,0},9);v39=v40;}else{
I v41;v41=0;v39=v41;}
if(v39){
I v42;v42=5;return v42;
}

}else{
I v43;v43=4;I v44;v44=v5==v43;I v45;if(v44){
I v46;v46=(U)v2>1048572?0:!memcmp(a0+v2,(const uint8_t[]){112,117,115,104,0},4);v45=v46;}else{
I v47;v47=0;v45=v47;}
if(v45){
I v48;v48=3;return v48;
}

I v49;v49=7;I v50;v50=v5==v49;I v51;if(v50){
I v52;v52=(U)v2>1048569?0:!memcmp(a0+v2,(const uint8_t[]){116,114,121,80,117,115,104,0},7);v51=v52;}else{
I v53;v53=0;v51=v53;}
if(v51){
I v54;v54=4;return v54;
}

I v55;v55=5;I v56;v56=v5==v55;I v57;if(v56){
I v58;v58=(U)v2>1048571?0:!memcmp(a0+v2,(const uint8_t[]){102,105,114,115,116,0},5);v57=v58;}else{
I v59;v59=0;v57=v59;}
if(v57){
I v60;v60=5;return v60;
}

I v61;v61=4;I v62;v62=v5==v61;I v63;if(v62){
I v64;v64=(U)v2>1048572?0:!memcmp(a0+v2,(const uint8_t[]){108,97,115,116,0},4);v63=v64;}else{
I v65;v65=0;v63=v65;}
if(v63){
I v66;v66=6;return v66;
}

I v67;v67=3;I v68;v68=v5==v67;I v69;if(v68){
I v70;v70=(U)v2>1048573?0:!memcmp(a0+v2,(const uint8_t[]){112,111,112,0},3);v69=v70;}else{
I v71;v71=0;v69=v71;}
if(v69){
I v72;v72=7;return v72;
}

I v73;v73=3;I v74;v74=v5==v73;I v75;if(v74){
I v76;v76=(U)v2>1048573?0:!memcmp(a0+v2,(const uint8_t[]){103,101,116,0},3);v75=v76;}else{
I v77;v77=0;v75=v77;}
if(v75){
I v78;v78=8;return v78;
}

I v79;v79=5;I v80;v80=v5==v79;I v81;if(v80){
I v82;v82=(U)v2>1048571?0:!memcmp(a0+v2,(const uint8_t[]){115,104,105,102,116,0},5);v81=v82;}else{
I v83;v83=0;v81=v83;}
I v84;if(v81){
I v85;v85=indexOf(v0,512);I v86;v86=a102[v85];I v87;v87=289;I v88;v88=v86==v87;v84=v88;}else{
I v89;v89=0;v84=v89;}
if(v84){
I v90;v90=9;return v90;
}

}

I v91;v91=-1;return v91;
stop(4);}
static I f231(I v0,I v1,I v2){
I v3;I v4;v4=indexOf(v1,512);I v5;v5=a111[v4];I v6;v6=1;I v7;v7=(I)((U)v5+v6);v3=v7;
I v8;I v9;v9=452;I v10;v10=0;I v11;v11=1;I v12;v12=f30(v9,v0,v2,v3,v10,v11);v8=v12;
I v13;I v14;v14=451;I v15;v15=indexOf(v1,512);I v16;v16=a106[v15];I v17;v17=0;I v18;v18=indexOf(v1,512);I v19;v19=a103[v18];I v20;v20=f30(v14,v0,v8,v16,v17,v19);v13=v20;
I v21;v21=indexOf(v1,512);I v22;v22=a102[v21];I v23;v23=288;I v24;v24=v22==v23;if(v24){
I v25;v25=indexOf(v13,8192);I v26;v26=-1;a53[v25]=v26;
}

return v13;
stop(4);}
static I f232(I v0,I v1){
I v2;I v3;v3=450;I v4;v4=0;I v5;v5=0;I v6;v6=1;I v7;v7=f30(v3,v0,v1,v4,v5,v6);v2=v7;
I v8;v8=indexOf(v2,8192);I v9;v9=-1;a53[v8]=v9;
return v2;
stop(4);}
static I f233(I v0,I v1){
I v2;I v3;v3=indexOf(v1,32768);I v4;v4=a12[v3];v2=v4;
I v5;v5=91;I v6;v6=f5(v5);if(v6){
I v7;I v8;v8=0;I v9;v9=f44(v8);v7=v9;
I v10;v10=93;f6(v10);
I v11;v11=f231(v0,v2,v7);return v11;
}

I v12;v12=46;f6(v12);
I v13;I v14;v14=f7();v13=v14;
I v15;v15=g0;I v16;v16=0;I v17;v17=v15!=v16;if(v17){
I v18;v18=0;return v18;
}

I v19;I v20;v20=indexOf(v13,196608);I v21;v21=a3[v20];v19=v21;
I v22;I v23;v23=indexOf(v13,196608);I v24;v24=a4[v23];I v25;v25=(I)((U)v24-v19);v22=v25;
I v26;v26=40;I v27;v27=f5(v26);if(v27){
I v28;I v29;v29=f230(v2,v13);v28=v29;
I v30;v30=0;I v31;v31=v28<v30;if(v31){
I v32;v32=8001;I v33;v33=f1(v32,v13);return v33;
}

I v34;I v35;v35=indexOf(v2,512);I v36;v36=a111[v35];I v37;v37=(I)((U)v36+v28);v34=v37;
I v38;I v39;v39=indexOf(v34,8192);I v40;v40=a18[v39];I v41;v41=0;I v42;v42=1;I v43;v43=f39(v40,v41,v42);v38=v43;
I v44;v44=indexOf(v38,8192);I v45;v45=a45[v44];I v46;v46=0;I v47;v47=v45!=v46;if(v47){
I v48;v48=8009;I v49;v49=f1(v48,v0);return v49;
}

return v38;
}

I v50;v50=3;I v51;v51=v22==v50;I v52;if(v51){
I v53;v53=(U)v19>1048573?0:!memcmp(a0+v19,(const uint8_t[]){108,101,110,0},3);v52=v53;}else{
I v54;v54=0;v52=v54;}
if(v52){
I v55;v55=indexOf(v2,512);I v56;v56=a107[v55];I v57;v57=f232(v0,v56);return v57;
}

I v58;v58=8;I v59;v59=v22==v58;I v60;if(v59){
I v61;v61=(U)v19>1048568?0:!memcmp(a0+v19,(const uint8_t[]){99,97,112,97,99,105,116,121,0},8);v60=v61;}else{
I v62;v62=0;v60=v62;}
if(v60){
I v63;v63=indexOf(v2,512);I v64;v64=!!a105[v63];if(v64){
I v65;v65=indexOf(v2,512);I v66;v66=a109[v65];I v67;v67=f232(v0,v66);return v67;
}

I v68;v68=1;I v69;v69=indexOf(v2,512);I v70;v70=a104[v69];D v71;v71=(D)(v70);I v72;v72=f31(v0,v68,v71);return v72;
}

I v73;v73=5;I v74;v74=v22==v73;I v75;if(v74){
I v76;v76=(U)v19>1048571?0:!memcmp(a0+v19,(const uint8_t[]){108,105,109,105,116,0},5);v75=v76;}else{
I v77;v77=0;v75=v77;}
if(v75){
I v78;v78=1;I v79;v79=indexOf(v2,512);I v80;v80=a104[v79];D v81;v81=(D)(v80);I v82;v82=f31(v0,v78,v81);return v82;
}

I v83;I v84;v84=5;I v85;v85=v22==v84;I v86;if(v85){
I v87;v87=(U)v19>1048571?0:!memcmp(a0+v19,(const uint8_t[]){101,109,112,116,121,0},5);v86=v87;}else{
I v88;v88=0;v86=v88;}
v83=v86;
I v89;if(v83){
I v90;v90=1;v89=v90;}else{
I v91;v91=4;I v92;v92=v22==v91;I v93;if(v92){
I v94;v94=(U)v19>1048572?0:!memcmp(a0+v19,(const uint8_t[]){102,117,108,108,0},4);v93=v94;}else{
I v95;v95=0;v93=v95;}
v89=v93;}
if(v89){
I v96;I v97;v97=indexOf(v2,512);I v98;v98=a107[v97];I v99;v99=f232(v0,v98);v96=v99;
I v100;I v101;v101=1;D v102;if(v83){
D v103;v103=0x0.0000000000000p-1022;v102=v103;}else{
I v104;v104=indexOf(v2,512);I v105;v105=a104[v104];D v106;v106=(D)(v105);v102=v106;}
I v107;v107=f31(v0,v101,v102);v100=v107;
I v108;v108=259;I v109;v109=0;I v110;v110=2;I v111;v111=f30(v108,v0,v96,v100,v109,v110);return v111;
}

I v112;v112=8006;I v113;v113=f1(v112,v13);return v113;
stop(4);}
static void f234(I v0,I v1,I v2){
I v3;I v4;v4=1;I v5;v5=f21(v4);v3=v5;
I v6;I v7;v7=1;I v8;v8=f21(v7);v6=v8;
I v9;v9=0;I v10;v10=f129(v9);f291(v3,v10);
I v11;v11=indexOf(v0,512);I v12;v12=a107[v11];I v13;v13=f292(v12);f291(v6,v13);
I v14;v14=0;I v15;v15=v1!=v14;if(v15){
I v16;v16=400;I v17;v17=1;I v18;v18=0;I v19;v19=f19(v1,v16,v17,v3,v18);
}

f316();
I v20;v20=262;I v21;v21=1;I v22;v22=f290(v3);I v23;v23=f290(v6);I v24;v24=f299(v20,v21,v22,v23);f317(v24);
I v25;I v26;v26=indexOf(v0,512);I v27;v27=a103[v26];v25=v27;
I v28;I v29;v29=f21(v25);v28=v29;
I v30;v30=400;I v31;v31=0;I v32;v32=f19(v2,v30,v25,v28,v31);
I v33;I v34;v34=indexOf(v0,512);I v35;v35=a111[v34];I v36;v36=1;I v37;v37=(I)((U)v35+v36);v33=v37;
I v38;v38=!!g4;if(v38){
f95(v28);
I v39;v39=97;f62(v39);
I v40;v40=indexOf(v0,512);I v41;v41=a106[v40];f90(v41);
I v42;v42=g3;I v43;v43=(U)v42>8388606?-1:(memcpy(a1+v42,(const uint8_t[]){91,102,0},2),v42+2);f88(v43);
f90(v33);
I v44;v44=40;f62(v44);
f93(v3);
I v45;v45=g3;I v46;v46=(U)v45>8388605?-1:(memcpy(a1+v45,(const uint8_t[]){41,93,59,0},3),v45+3);f88(v46);
}else{
f79(v3);
I v47;v47=16;f62(v47);
I v48;v48=g29;I v49;v49=(I)((U)v48+v33);f63(v49);
I v50;v50=indexOf(v0,512);I v51;v51=a106[v50];I v52;v52=1;f83(v51,v52);
I v53;v53=indexOf(v0,512);I v54;v54=a106[v53];I v55;v55=0;f84(v54,v55);
f80(v28);
}

f318();
f138(v3);
f319();
}
static void f235(void){
I v0;v0=g54;I v1;v1=0;I v2;v2=v0==v1;if(v2){
return;
}

I v3;v3=g3;I v4;v4=(U)v3>8388592?-1:(memcpy(a1+v3,(const uint8_t[]){44,34,99,111,108,108,101,99,116,105,111,110,115,34,58,91,0},16),v3+16);f88(v4);
I v5;I v6;I v7;v7=0;v5=v7;I v8;v8=g54;v6=v8;for(;;){
I v9;v9=v5>=v6;if(v9)break;
{f326(v5);
I v10;v10=g3;I v11;v11=(U)v10>8388600?-1:(memcpy(a1+v10,(const uint8_t[]){123,34,110,97,109,101,34,58,0},8),v10+8);f88(v11);
I v12;v12=indexOf(v5,512);I v13;v13=a101[v12];f327(v13);
I v14;v14=indexOf(v5,512);I v15;v15=a102[v14];I v16;v16=288;I v17;v17=v15==v16;if(v17){
I v18;v18=g3;I v19;v19=(U)v18>8388580?-1:(memcpy(a1+v18,(const uint8_t[]){44,34,107,105,110,100,34,58,34,116,101,120,116,34,44,34,116,121,112,101,34,58,34,98,121,116,101,34,0},28),v18+28);f88(v19);
}else{
I v20;v20=indexOf(v5,512);I v21;v21=a102[v20];I v22;v22=289;I v23;v23=v21==v22;if(v23){
I v24;v24=g3;I v25;v25=(U)v24>8388586?-1:(memcpy(a1+v24,(const uint8_t[]){44,34,107,105,110,100,34,58,34,114,105,110,103,34,44,34,116,121,112,101,34,58,0},22),v24+22);f88(v25);
}else{
I v26;v26=g3;I v27;v27=(U)v26>8388586?-1:(memcpy(a1+v26,(const uint8_t[]){44,34,107,105,110,100,34,58,34,108,105,115,116,34,44,34,116,121,112,101,34,58,0},22),v26+22);f88(v27);
}

I v28;v28=indexOf(v5,512);I v29;v29=a103[v28];f328(v29);
}

I v30;v30=g3;I v31;v31=(U)v30>8388596?-1:(memcpy(a1+v30,(const uint8_t[]){44,34,99,97,112,97,99,105,116,121,34,58,0},12),v30+12);f88(v31);
I v32;v32=indexOf(v5,512);I v33;v33=a104[v32];f90(v33);
I v34;v34=g3;I v35;v35=(U)v34>8388597?-1:(memcpy(a1+v34,(const uint8_t[]){44,34,115,116,111,114,97,103,101,34,58,0},11),v34+11);f88(v35);
I v36;v36=indexOf(v5,512);I v37;v37=a106[v36];I v38;v38=indexOf(v37,8192);I v39;v39=a32[v38];f327(v39);
I v40;v40=g3;I v41;v41=(U)v40>8388599?-1:(memcpy(a1+v40,(const uint8_t[]){44,34,99,111,117,110,116,34,58,0},9),v40+9);f88(v41);
I v42;v42=indexOf(v5,512);I v43;v43=a107[v42];I v44;v44=indexOf(v43,32768);I v45;v45=a8[v44];f327(v45);
I v46;v46=indexOf(v5,512);I v47;v47=a102[v46];I v48;v48=289;I v49;v49=v47==v48;if(v49){
I v50;v50=g3;I v51;v51=(U)v50>8388600?-1:(memcpy(a1+v50,(const uint8_t[]){44,34,104,101,97,100,34,58,0},8),v50+8);f88(v51);
I v52;v52=indexOf(v5,512);I v53;v53=a108[v52];I v54;v54=indexOf(v53,32768);I v55;v55=a8[v54];f327(v55);
}

I v56;v56=indexOf(v5,512);I v57;v57=!!a105[v56];if(v57){
I v58;v58=g3;I v59;v59=(U)v58>8388600?-1:(memcpy(a1+v58,(const uint8_t[]){44,34,114,111,111,109,34,58,0},8),v58+8);f88(v59);
I v60;v60=indexOf(v5,512);I v61;v61=a109[v60];I v62;v62=indexOf(v61,32768);I v63;v63=a8[v62];f327(v63);
I v64;v64=g3;I v65;v65=(U)v64>8388599?-1:(memcpy(a1+v64,(const uint8_t[]){44,34,115,116,97,114,116,34,58,0},9),v64+9);f88(v65);
I v66;v66=indexOf(v5,512);I v67;v67=a110[v66];I v68;v68=indexOf(v67,32768);I v69;v69=a8[v68];f327(v69);
I v70;v70=g3;I v71;v71=(U)v70>8388597?-1:(memcpy(a1+v70,(const uint8_t[]){44,34,114,101,115,101,114,118,101,34,58,0},11),v70+11);f88(v71);
I v72;v72=indexOf(v5,512);I v73;v73=a111[v72];I v74;v74=indexOf(v73,8192);I v75;v75=a18[v74];f327(v75);
}

I v76;v76=125;f62(v76);
}next138:;
I v77;v77=1;I v78;v78=(I)((U)v5+v77);v5=v78;}

I v79;v79=93;f62(v79);
}
static I f236(I v0){
I v1;I v2;v2=indexOf(v0,196608);I v3;v3=a3[v2];v1=v3;
I v4;I v5;v5=indexOf(v0,196608);I v6;v6=a4[v5];I v7;v7=(I)((U)v6-v1);v4=v7;
I v8;v8=3;I v9;v9=v4==v8;I v10;if(v9){
I v11;v11=(U)v1>1048573?0:!memcmp(a0+v1,(const uint8_t[]){115,101,116,0},3);v10=v11;}else{
I v12;v12=0;v10=v12;}
if(v10){
I v13;v13=1;return v13;
}

I v14;v14=6;I v15;v15=v4==v14;if(v15){
I v16;v16=(U)v1>1048570?0:!memcmp(a0+v1,(const uint8_t[]){97,112,112,101,110,100,0},6);if(v16){
I v17;v17=2;return v17;
}

I v18;v18=(U)v1>1048570?0:!memcmp(a0+v1,(const uint8_t[]){116,114,121,83,101,116,0},6);if(v18){
I v19;v19=3;return v19;
}

I v20;v20=(U)v1>1048570?0:!memcmp(a0+v1,(const uint8_t[]){101,113,117,97,108,115,0},6);if(v20){
I v21;v21=5;return v21;
}

}

I v22;v22=9;I v23;v23=v4==v22;I v24;if(v23){
I v25;v25=(U)v1>1048567?0:!memcmp(a0+v1,(const uint8_t[]){116,114,121,65,112,112,101,110,100,0},9);v24=v25;}else{
I v26;v26=0;v24=v26;}
if(v24){
I v27;v27=4;return v27;
}

I v28;v28=10;I v29;v29=v4==v28;I v30;if(v29){
I v31;v31=(U)v1>1048566?0:!memcmp(a0+v1,(const uint8_t[]){115,116,97,114,116,115,87,105,116,104,0},10);v30=v31;}else{
I v32;v32=0;v30=v32;}
if(v30){
I v33;v33=6;return v33;
}

I v34;v34=8;I v35;v35=v4==v34;I v36;if(v35){
I v37;v37=(U)v1>1048568?0:!memcmp(a0+v1,(const uint8_t[]){101,110,100,115,87,105,116,104,0},8);v36=v37;}else{
I v38;v38=0;v36=v38;}
if(v36){
I v39;v39=7;return v39;
}

I v40;v40=0;return v40;
stop(4);}
static void f237(I v0){
I v1;v1=!(v0);I v2;v2=!(v1);v0=v2;I v3;v3=g3;I v4;v4=(U)v3>8388594?-1:(memcpy(a1+v3,(const uint8_t[]){102,110,32,95,95,118,116,114,97,110,115,102,101,114,0},14),v3+14);f88(v4);
I v5;v5=g11;f90(v5);
I v6;v6=g3;I v7;v7=(U)v6>8388606?-1:(memcpy(a1+v6,(const uint8_t[]){40,41,0},2),v6+2);f88(v7);
if(v0){
I v8;v8=g3;I v9;v9=(U)v8>8388602?-1:(memcpy(a1+v8,(const uint8_t[]){45,62,98,111,111,108,0},6),v8+6);f88(v9);
}

I v10;v10=123;f62(v10);
f89();
}
static void f238(I v0,I v1,I v2){
I v3;I v4;v4=indexOf(v2,196608);I v5;v5=a2[v4];I v6;v6=258;I v7;v7=v5==v6;v3=v7;
I v8;I v9;v9=f18(v2);v8=v9;
I v10;v10=!(v3);I v11;if(v10){
I v12;v12=indexOf(v2,196608);I v13;v13=a2[v12];I v14;v14=256;I v15;v15=v13!=v14;I v16;if(v15){
I v17;v17=1;v16=v17;}else{
I v18;v18=indexOf(v8,32768);I v19;v19=a10[v18];I v20;v20=288;I v21;v21=v19!=v20;v16=v21;}
v11=v16;}else{
I v22;v22=0;v11=v22;}
if(v11){
I v23;v23=8007;I v24;v24=f1(v23,v2);
return;
}

I v25;if(v3){
I v26;v26=indexOf(v2,196608);I v27;v27=a5[v26];I v28;v28=4096;I v29;v29=v27>v28;v25=v29;}else{
I v30;v30=0;v25=v30;}
if(v25){
I v31;v31=8002;I v32;v32=f1(v31,v2);
return;
}

I v33;I v34;v34=indexOf(v8,32768);I v35;v35=a12[v34];v33=v35;
I v36;I v37;v37=5;I v38;v38=v1>=v37;v36=v38;
I v39;I v40;v40=3;I v41;v41=v1==v40;I v42;if(v41){
I v43;v43=1;v42=v43;}else{
I v44;v44=4;I v45;v45=v1==v44;v42=v45;}
v39=v42;
g57=v0;
I v46;if(v36){
I v47;v47=1;v46=v47;}else{
v46=v39;}
f237(v46);
I v48;v48=g3;I v49;v49=(U)v48>8388595?-1:(memcpy(a1+v48,(const uint8_t[]){108,101,116,32,95,95,118,98,121,116,101,115,61,0},13),v48+13);f88(v49);
if(v3){
I v50;v50=indexOf(v2,196608);I v51;v51=a5[v50];f90(v51);
}else{
f224(v33);
I v52;v52=g3;I v53;v53=(U)v52>8388602?-1:(memcpy(a1+v52,(const uint8_t[]){108,101,110,103,116,104,0},6),v52+6);f88(v53);
}

f89();
if(v36){
I v54;v54=5;I v55;v55=v1==v54;if(v55){
I v56;v56=0;I v57;v57=(U)v56>4066?-1:(memcpy(a66+v56,(const uint8_t[]){105,102,32,36,110,33,61,95,95,118,98,121,116,101,115,123,114,101,116,117,114,110,32,102,97,108,115,101,125,10,0},30),v56+30);f225(v57);
}else{
I v58;v58=0;I v59;v59=(U)v58>4067?-1:(memcpy(a66+v58,(const uint8_t[]){105,102,32,36,110,60,95,95,118,98,121,116,101,115,123,114,101,116,117,114,110,32,102,97,108,115,101,125,10,0},29),v58+29);f225(v59);
}

I v60;v60=7;I v61;v61=v1==v60;if(v61){
I v62;v62=0;I v63;v63=(U)v62>4073?-1:(memcpy(a66+v62,(const uint8_t[]){108,101,116,32,95,95,118,112,111,115,61,36,110,45,95,95,118,98,121,116,101,115,10,0},23),v62+23);f225(v63);
}else{
I v64;v64=g3;I v65;v65=(U)v64>8388595?-1:(memcpy(a1+v64,(const uint8_t[]){108,101,116,32,95,95,118,112,111,115,61,48,10,0},13),v64+13);f88(v65);
}

}else{
I v66;v66=2;I v67;v67=v1==v66;I v68;if(v67){
I v69;v69=1;v68=v69;}else{
I v70;v70=4;I v71;v71=v1==v70;v68=v71;}
if(v68){
I v72;v72=0;I v73;v73=(U)v72>4082?-1:(memcpy(a66+v72,(const uint8_t[]){108,101,116,32,95,95,118,112,111,115,61,36,110,10,0},14),v72+14);f225(v73);
}else{
I v74;v74=g3;I v75;v75=(U)v74>8388595?-1:(memcpy(a1+v74,(const uint8_t[]){108,101,116,32,95,95,118,112,111,115,61,48,10,0},13),v74+13);f88(v75);
}

I v76;v76=g3;I v77;v77=(U)v76>8388581?-1:(memcpy(a1+v76,(const uint8_t[]){108,101,116,32,95,95,118,101,110,100,61,95,95,118,112,111,115,43,95,95,118,98,121,116,101,115,10,0},27),v76+27);f88(v77);
if(v39){
I v78;v78=0;I v79;v79=(U)v78>4067?-1:(memcpy(a66+v78,(const uint8_t[]){105,102,32,33,36,114,40,95,95,118,101,110,100,41,123,114,101,116,117,114,110,32,102,97,108,115,101,125,10,0},29),v78+29);f225(v79);
}else{
I v80;v80=0;I v81;v81=(U)v80>4078?-1:(memcpy(a66+v80,(const uint8_t[]){97,115,115,101,114,116,32,36,114,40,95,95,118,101,110,100,41,10,0},18),v80+18);f225(v81);
}

}

if(v3){
if(v36){
I v82;v82=0;I v83;v83=(U)v82>4072?-1:(memcpy(a66+v82,(const uint8_t[]){114,101,116,117,114,110,32,116,101,120,116,65,116,40,36,100,44,95,95,118,112,111,115,44,0},24),v82+24);f225(v83);
}else{
I v84;v84=0;I v85;v85=(U)v84>4076?-1:(memcpy(a66+v84,(const uint8_t[]){119,114,105,116,101,84,101,120,116,40,36,100,44,95,95,118,112,111,115,44,0},20),v84+20);f225(v85);
}

I v86;I v87;I v88;v88=indexOf(v2,196608);I v89;v89=a3[v88];v86=v89;I v90;v90=indexOf(v2,196608);I v91;v91=a4[v90];v87=v91;for(;;){
I v92;v92=v86>=v87;if(v92)break;
{I v93;v93=indexOf(v86,1048576);I v94;v94=a0[v93];f62(v94);
}next139:;
I v95;v95=1;I v96;v96=(I)((U)v86+v95);v86=v96;}

I v97;v97=g3;I v98;v98=(U)v97>8388606?-1:(memcpy(a1+v97,(const uint8_t[]){41,10,0},2),v97+2);f88(v98);
}else{
if(v36){
I v99;v99=0;I v100;v100=(U)v99>4051?-1:(memcpy(a66+v99,(const uint8_t[]){102,111,114,32,95,95,118,105,32,105,110,32,48,46,46,95,95,118,98,121,116,101,115,32,123,105,102,32,36,100,91,95,95,118,112,111,115,43,95,95,118,105,93,33,61,0},45),v99+45);f225(v100);
}else{
I v101;v101=0;I v102;v102=(U)v101>4055?-1:(memcpy(a66+v101,(const uint8_t[]){102,111,114,32,95,95,118,105,32,105,110,32,48,46,46,95,95,118,98,121,116,101,115,32,123,36,100,91,95,95,118,112,111,115,43,95,95,118,105,93,61,0},41),v101+41);f225(v102);
}

f224(v33);
I v103;v103=g3;I v104;v104=(U)v103>8388598?-1:(memcpy(a1+v103,(const uint8_t[]){100,97,116,97,91,95,95,118,105,93,0},10),v103+10);f88(v104);
if(v36){
I v105;v105=g3;I v106;v106=(U)v105>8388580?-1:(memcpy(a1+v105,(const uint8_t[]){123,114,101,116,117,114,110,32,102,97,108,115,101,125,125,32,114,101,116,117,114,110,32,116,114,117,101,10,0},28),v105+28);f88(v106);
}else{
I v107;v107=g3;I v108;v108=(U)v107>8388606?-1:(memcpy(a1+v107,(const uint8_t[]){125,10,0},2),v107+2);f88(v108);
}

}

I v109;v109=!(v36);if(v109){
I v110;v110=0;I v111;v111=(U)v110>4086?-1:(memcpy(a66+v110,(const uint8_t[]){36,110,61,95,95,118,101,110,100,10,0},10),v110+10);f225(v111);
}

if(v39){
I v112;v112=g3;I v113;v113=(U)v112>8388596?-1:(memcpy(a1+v112,(const uint8_t[]){114,101,116,117,114,110,32,116,114,117,101,10,0},12),v112+12);f88(v113);
}

I v114;v114=125;f62(v114);
f89();
}
static void f239(I v0,I v1){
I v2;I v3;v3=f18(v1);v2=v3;
I v4;v4=indexOf(v1,196608);I v5;v5=a2[v4];I v6;v6=256;I v7;v7=v5!=v6;I v8;if(v7){
I v9;v9=1;v8=v9;}else{
I v10;v10=indexOf(v2,32768);I v11;v11=a10[v10];I v12;v12=288;I v13;v13=v11!=v12;v8=v13;}
if(v8){
I v14;v14=8007;I v15;v15=f1(v14,v1);
return;
}

I v16;v16=indexOf(v2,32768);I v17;v17=a12[v16];g57=v17;
I v18;v18=1;f237(v18);
I v19;v19=g3;I v20;v20=(U)v19>8388588?-1:(memcpy(a1+v19,(const uint8_t[]){108,101,116,32,95,95,118,97,116,61,95,119,105,100,101,95,112,116,114,40,0},20),v19+20);f88(v20);
f90(v0);
I v21;v21=g3;I v22;v22=(U)v21>8388544?-1:(memcpy(a1+v21,(const uint8_t[]){41,32,108,101,116,32,95,95,118,100,61,95,119,105,100,101,95,100,105,103,105,116,115,40,95,95,118,97,116,41,32,108,101,116,32,95,95,118,109,105,110,117,115,61,95,119,105,100,101,95,100,97,116,97,91,95,95,118,97,116,93,60,48,10,0},64),v21+64);f88(v22);
I v23;v23=0;I v24;v24=(U)v23>4022?-1:(memcpy(a66+v23,(const uint8_t[]){105,102,32,33,36,114,40,95,95,118,100,43,105,110,116,40,95,95,118,109,105,110,117,115,41,41,123,114,101,116,117,114,110,32,102,97,108,115,101,125,32,36,110,61,48,32,105,102,32,95,95,118,109,105,110,117,115,32,123,36,100,91,48,93,61,52,53,32,36,110,61,49,125,10,0},74),v23+74);f225(v24);
I v25;v25=0;I v26;v26=(U)v25>4009?-1:(memcpy(a66+v25,(const uint8_t[]){118,97,114,32,95,95,118,105,61,95,95,118,100,32,119,104,105,108,101,32,95,95,118,105,62,48,32,123,95,95,118,105,45,61,49,32,36,112,97,112,112,101,110,100,73,110,116,40,95,119,105,100,101,95,100,105,103,105,116,40,95,95,118,97,116,44,95,95,118,105,41,41,125,32,114,101,116,117,114,110,32,116,114,117,101,125,10,0},87),v25+87);f225(v26);
}
static void f240(void){
I v0;v0=g54;I v1;v1=0;I v2;v2=v0==v1;if(v2){
return;
}

I v3;I v4;I v5;v5=1;v3=v5;I v6;v6=g58;I v7;v7=4;I v8;v8=(I)((U)v6-v7);v4=v8;for(;;){
I v9;v9=v3>=v4;if(v9)break;
{I v10;v10=g0;I v11;v11=0;I v12;v12=v10!=v11;if(v12){
return;
}

I v13;v13=indexOf(v3,196608);I v14;v14=a2[v13];I v15;v15=256;I v16;v16=v14!=v15;I v17;if(v16){
I v18;v18=1;v17=v18;}else{
I v19;v19=1;I v20;v20=(I)((U)v3+v19);I v21;v21=indexOf(v20,196608);I v22;v22=a2[v21];I v23;v23=46;I v24;v24=v22!=v23;v17=v24;}
I v25;if(v17){
I v26;v26=1;v25=v26;}else{
I v27;v27=2;I v28;v28=(I)((U)v3+v27);I v29;v29=indexOf(v28,196608);I v30;v30=a2[v29];I v31;v31=256;I v32;v32=v30!=v31;v25=v32;}
I v33;if(v25){
I v34;v34=1;v33=v34;}else{
I v35;v35=3;I v36;v36=(I)((U)v3+v35);I v37;v37=indexOf(v36,196608);I v38;v38=a2[v37];I v39;v39=40;I v40;v40=v38!=v39;v33=v40;}
if(v33){
goto next140;
}

I v41;I v42;v42=f18(v3);v41=v42;
I v43;I v44;v44=2;I v45;v45=(I)((U)v3+v44);v43=v45;
I v46;I v47;v47=indexOf(v43,196608);I v48;v48=a3[v47];v46=v48;
I v49;I v50;v50=indexOf(v41,32768);I v51;v51=a10[v50];I v52;v52=291;I v53;v53=v51==v52;I v54;if(v53){
I v55;v55=indexOf(v43,196608);I v56;v56=a4[v55];I v57;v57=(I)((U)v56-v46);I v58;v58=7;I v59;v59=v57==v58;v54=v59;}else{
I v60;v60=0;v54=v60;}
I v61;if(v54){
I v62;v62=(U)v46>1048569?0:!memcmp(a0+v46,(const uint8_t[]){119,114,105,116,101,84,111,0},7);v61=v62;}else{
I v63;v63=0;v61=v63;}
v49=v61;
I v64;v64=!(v49);I v65;if(v64){
I v66;v66=indexOf(v41,32768);I v67;v67=a10[v66];I v68;v68=288;I v69;v69=v67!=v68;v65=v69;}else{
I v70;v70=0;v65=v70;}
if(v65){
goto next140;
}

I v71;I v72;v72=f236(v43);v71=v72;
I v73;v73=!(v49);I v74;if(v73){
I v75;v75=0;I v76;v76=v71==v75;v74=v76;}else{
I v77;v77=0;v74=v77;}
if(v74){
goto next140;
}

I v78;I v79;v79=5;I v80;v80=(I)((U)v3+v79);v78=v80;
I v81;v81=indexOf(v78,196608);I v82;v82=a2[v81];I v83;v83=44;I v84;v84=v82==v83;if(v84){
I v85;v85=1;I v86;v86=(I)((U)v78+v85);v78=v86;
}

I v87;v87=g58;I v88;v88=v78>v87;I v89;if(v88){
I v90;v90=1;v89=v90;}else{
I v91;v91=indexOf(v78,196608);I v92;v92=a2[v91];I v93;v93=41;I v94;v94=v92!=v93;v89=v94;}
if(v89){
I v95;v95=8009;I v96;v96=f1(v95,v3);
return;
}

I v97;I v98;v98=g11;v97=v98;
if(v49){
I v99;v99=indexOf(v41,32768);I v100;v100=a12[v99];I v101;v101=4;I v102;v102=(I)((U)v3+v101);f239(v100,v102);
}else{
I v103;v103=indexOf(v41,32768);I v104;v104=a12[v103];I v105;v105=4;I v106;v106=(I)((U)v3+v105);f238(v104,v71,v106);
}

I v107;v107=g0;I v108;v108=0;I v109;v109=v107!=v108;if(v109){
return;
}

I v110;v110=0;f149(v110,v3);
I v111;v111=g0;I v112;v112=0;I v113;v113=v111!=v112;if(v113){
return;
}

I v114;v114=indexOf(v3,196608);I v115;v115=275;a2[v114]=v115;
I v116;v116=indexOf(v3,196608);a5[v116]=v97;
I v117;v117=1;I v118;v118=(I)((U)v3+v117);I v119;v119=indexOf(v118,196608);I v120;v120=1;I v121;v121=(I)((U)v78+v120);a5[v119]=v121;
}next140:;
I v122;v122=1;I v123;v123=(I)((U)v3+v122);v3=v123;}

}
static void f241(void){
I v0;v0=g6;g56=v0;
I v1;v1=g55;I v2;v2=0;I v3;v3=v1==v2;if(v3){
return;
}

I v4;I v5;v5=0;v4=v5;
I v6;I v7;I v8;v8=0;v6=v8;I v9;v9=2;v7=v9;for(;;){
I v10;v10=v6>=v7;if(v10)break;
{I v11;I v12;I v13;v13=0;v11=v13;I v14;v14=g13;v12=v14;for(;;){
I v15;v15=v11>=v12;if(v15)break;
{I v16;I v17;v17=g46;I v18;v18=0;I v19;v19=v17!=v18;I v20;if(v19){
I v21;v21=g49;I v22;v22=v11>=v21;v20=v22;}else{
I v23;v23=0;v20=v23;}
v16=v20;
I v24;v24=0;I v25;v25=v6==v24;I v26;v26=v25!=v16;I v27;if(v26){
I v28;v28=1;v27=v28;}else{
I v29;v29=indexOf(v11,8192);I v30;v30=a38[v29];I v31;v31=0;I v32;v32=v30!=v31;v27=v32;}
if(v27){
goto next142;
}

I v33;I v34;v34=15;I v35;v35=(I)((U)v4+v34);I v36;v36=-16;I v37;v37=v35&v36;v33=v37;
I v38;I v39;v39=indexOf(v11,8192);I v40;v40=a34[v39];I v41;v41=indexOf(v11,8192);I v42;v42=a35[v41];I v43;v43=(I)((U)v40<<(v42&31));v38=v43;
I v44;v44=g5;I v45;v45=(I)((U)v44-v38);I v46;v46=v33>v45;if(v46){
I v47;v47=8013;I v48;v48=indexOf(v11,8192);I v49;v49=a32[v48];I v50;v50=f1(v47,v49);
return;
}

I v51;v51=indexOf(v11,8192);a36[v51]=v33;
I v52;v52=(I)((U)v33+v38);v4=v52;
}next142:;
I v53;v53=1;I v54;v54=(I)((U)v11+v53);v11=v54;}

}next141:;
I v55;v55=1;I v56;v56=(I)((U)v6+v55);v6=v56;}

I v57;v57=15;I v58;v58=(I)((U)v4+v57);I v59;v59=-16;I v60;v60=v58&v59;g56=v60;
I v61;I v62;I v63;v63=0;v61=v63;I v64;v64=g55;v62=v64;for(;;){
I v65;v65=v61>=v62;if(v65)break;
{I v66;I v67;v67=indexOf(v61,512);I v68;v68=a113[v67];v66=v68;
I v69;I v70;v70=indexOf(v66,512);I v71;v71=a106[v70];v69=v71;
I v72;I v73;v73=15;I v74;v74=(I)((U)v4+v73);I v75;v75=-16;I v76;v76=v74&v75;v72=v76;
I v77;I v78;v78=indexOf(v69,8192);I v79;v79=a34[v78];I v80;v80=indexOf(v69,8192);I v81;v81=a35[v80];I v82;v82=(I)((U)v79<<(v81&31));v77=v82;
I v83;v83=g5;I v84;v84=(I)((U)v83-v77);I v85;v85=v72>v84;if(v85){
I v86;v86=8013;I v87;v87=indexOf(v66,512);I v88;v88=a101[v87];I v89;v89=f1(v86,v88);
return;
}

I v90;v90=indexOf(v69,8192);I v91;v91=g56;a36[v90]=v91;
I v92;v92=(I)((U)v72+v77);v4=v92;
}next143:;
I v93;v93=1;I v94;v94=(I)((U)v61+v93);v61=v94;}

g6=v4;
}
static void f242(I v0){
I v1;v1=4;f62(v1);
I v2;v2=64;f62(v2);
f71(v0);
I v3;v3=15;f62(v3);
I v4;v4=11;f62(v4);
}
static void f243(I v0){
I v1;v1=0;I v2;v2=v0!=v1;if(v2){
f71(v0);
I v3;v3=116;f62(v3);
}

I v4;v4=15;f71(v4);
I v5;v5=106;f62(v5);
I v6;v6=-16;f71(v6);
I v7;v7=113;f62(v7);
}
static void f244(I v0){
I v1;v1=indexOf(v0,512);I v2;v2=a110[v1];I v3;v3=f292(v2);
I v4;v4=g56;f71(v4);
I v5;v5=106;f62(v5);
I v6;v6=indexOf(v0,512);I v7;v7=a109[v6];I v8;v8=f292(v7);
I v9;v9=indexOf(v0,512);I v10;v10=a106[v9];I v11;v11=indexOf(v10,8192);I v12;v12=a35[v11];f243(v12);
I v13;v13=106;f62(v13);
}
static void f245(I v0){
I v1;I v2;v2=indexOf(v0,512);I v3;v3=a104[v2];v1=v3;
I v4;I v5;v5=indexOf(v0,512);I v6;v6=a109[v5];v4=v6;
I v7;I v8;v8=indexOf(v0,512);I v9;v9=a106[v8];I v10;v10=indexOf(v9,8192);I v11;v11=a35[v10];v7=v11;
I v12;I v13;v13=1;I v14;v14=f21(v13);v12=v14;
I v15;I v16;v16=1;I v17;v17=f21(v16);v15=v17;
I v18;I v19;v19=1;I v20;v20=f21(v19);v18=v20;
I v21;I v22;v22=1;I v23;v23=f21(v22);v21=v23;
I v24;I v25;v25=1;I v26;v26=f21(v25);v24=v26;
I v27;v27=0;f79(v27);
f71(v1);
I v28;v28=75;f62(v28);
I v29;v29=0;f242(v29);
I v30;v30=f292(v4);
f71(v1);
I v31;v31=75;f62(v31);
I v32;v32=0;f242(v32);
I v33;v33=0;f79(v33);
I v34;v34=f292(v4);
I v35;v35=77;f62(v35);
I v36;v36=1;f242(v36);
I v37;I v38;v38=263;I v39;v39=f292(v4);I v40;v40=1;I v41;v41=f113(v38,v39,v40);v37=v41;
I v42;I v43;v43=416;I v44;v44=8;I v45;v45=f113(v43,v37,v44);v42=v45;
I v46;I v47;v47=416;I v48;v48=1;I v49;v49=0;I v50;v50=f290(v49);I v51;v51=f299(v47,v48,v42,v50);v46=v51;
I v52;v52=415;I v53;v53=f113(v52,v46,v1);f291(v12,v53);
f79(v12);
f243(v7);
I v54;v54=f292(v4);
f243(v7);
I v55;v55=107;f62(v55);
f80(v15);
f244(v0);
f80(v18);
I v56;v56=g55;I v57;v57=1;I v58;v58=(I)((U)v56-v57);I v59;v59=indexOf(v58,512);I v60;v60=a113[v59];f244(v60);
f80(v21);
f79(v21);
f79(v18);
I v61;v61=73;f62(v61);
I v62;v62=0;f242(v62);
f79(v21);
I v63;v63=g6;I v64;v64=15;I v65;v65=(I)((U)v63+v64);f71(v65);
I v66;v66=75;f62(v66);
I v67;v67=0;f242(v67);
f79(v21);
f79(v15);
I v68;v68=106;f62(v68);
I v69;v69=g6;I v70;v70=15;I v71;v71=(I)((U)v69+v70);f71(v71);
I v72;v72=75;f62(v72);
I v73;v73=0;f242(v73);
f79(v21);
f79(v15);
I v74;v74=106;f62(v74);
I v75;v75=65535;f71(v75);
I v76;v76=106;f62(v76);
I v77;v77=16;f71(v77);
I v78;v78=118;f62(v78);
I v79;v79=63;f62(v79);
I v80;v80=0;f62(v80);
I v81;v81=107;f62(v81);
f80(v24);
f79(v24);
I v82;v82=0;f71(v82);
I v83;v83=74;f62(v83);
I v84;v84=4;f62(v84);
I v85;v85=64;f62(v85);
f79(v24);
I v86;v86=64;f62(v86);
I v87;v87=0;f62(v87);
I v88;v88=-1;f71(v88);
I v89;v89=70;f62(v89);
I v90;v90=0;f242(v90);
f303();
f79(v15);
I v91;v91=4;f62(v91);
I v92;v92=64;f62(v92);
I v93;I v94;v94=indexOf(v0,512);I v95;v95=a112[v94];I v96;v96=1;I v97;v97=(I)((U)v95+v96);v93=v97;
I v98;v98=g55;I v99;v99=v93<v98;if(v99){
f79(v18);
f79(v15);
I v100;v100=106;f62(v100);
f79(v18);
f79(v21);
f79(v18);
I v101;v101=107;f62(v101);
I v102;v102=252;f62(v102);
I v103;v103=10;f62(v103);
I v104;v104=0;f62(v104);
I v105;v105=0;f62(v105);
I v106;I v107;v106=v93;I v108;v108=g55;v107=v108;for(;;){
I v109;v109=v106>=v107;if(v109)break;
{I v110;I v111;v111=indexOf(v106,512);I v112;v112=a113[v111];I v113;v113=indexOf(v112,512);I v114;v114=a110[v113];v110=v114;
I v115;v115=f292(v110);
f79(v15);
I v116;v116=106;f62(v116);
I v117;v117=0;f293(v110,v117);
}next144:;
I v118;v118=1;I v119;v119=(I)((U)v106+v118);v106=v119;}

}

f79(v18);
I v120;v120=0;f71(v120);
f79(v15);
I v121;v121=252;f62(v121);
I v122;v122=11;f62(v122);
I v123;v123=0;f62(v123);
f303();
f79(v12);
I v124;v124=0;f293(v4,v124);
I v125;v125=1;f71(v125);
I v126;v126=15;f62(v126);
}
static void f246(I v0){
I v1;I v2;v2=indexOf(v0,512);I v3;v3=a104[v2];v1=v3;
I v4;I v5;v5=indexOf(v0,512);I v6;v6=a109[v5];I v7;v7=indexOf(v6,32768);I v8;v8=a12[v7];v4=v8;
I v9;I v10;v10=indexOf(v0,512);I v11;v11=a106[v10];v9=v11;
I v12;v12=g3;I v13;v13=(U)v12>8388601?-1:(memcpy(a1+v12,(const uint8_t[]){73,32,111,108,100,61,103,0},7),v12+7);f88(v13);
f90(v4);
I v14;v14=g3;I v15;v15=(U)v14>8388601?-1:(memcpy(a1+v14,(const uint8_t[]){44,108,105,109,105,116,61,0},7),v14+7);f88(v15);
f90(v1);
I v16;v16=g3;I v17;v17=(U)v16>8388563?-1:(memcpy(a1+v16,(const uint8_t[]){59,105,102,40,40,85,41,118,48,62,40,85,41,108,105,109,105,116,124,124,40,85,41,111,108,100,62,40,85,41,108,105,109,105,116,41,114,101,116,117,114,110,32,48,59,0},45),v16+45);f88(v17);
I v18;v18=g3;I v19;v19=(U)v18>8388547?-1:(memcpy(a1+v18,(const uint8_t[]){105,102,40,118,48,60,61,111,108,100,41,114,101,116,117,114,110,32,49,59,73,32,110,101,120,116,61,108,111,119,40,108,105,109,105,116,44,104,105,103,104,40,56,44,104,105,103,104,40,118,48,44,111,108,100,42,50,41,41,41,59,0},61),v18+61);f88(v19);
I v20;v20=g3;I v21;v21=(U)v20>8388585?-1:(memcpy(a1+v20,(const uint8_t[]){115,105,122,101,95,116,32,115,116,114,105,100,101,61,115,105,122,101,111,102,40,42,97,0},23),v20+23);f88(v21);
f90(v9);
I v22;v22=g3;I v23;v23=(U)v22>8388589?-1:(memcpy(a1+v22,(const uint8_t[]){41,59,118,111,105,100,32,42,112,61,114,101,97,108,108,111,99,40,97,0},19),v22+19);f88(v23);
f90(v9);
I v24;v24=g3;I v25;v25=(U)v24>8388571?-1:(memcpy(a1+v24,(const uint8_t[]){44,115,116,114,105,100,101,42,40,115,105,122,101,95,116,41,110,101,120,116,41,59,105,102,40,33,112,41,114,101,116,117,114,110,32,48,59,0},37),v24+37);f88(v25);
I v26;v26=g3;I v27;v27=(U)v26>8388556?-1:(memcpy(a1+v26,(const uint8_t[]){109,101,109,115,101,116,40,40,117,105,110,116,56,95,116,42,41,112,43,111,108,100,42,115,116,114,105,100,101,44,48,44,40,110,101,120,116,45,111,108,100,41,42,115,116,114,105,100,101,41,59,97,0},52),v26+52);f88(v27);
f90(v9);
I v28;v28=g3;I v29;v29=(U)v28>8388604?-1:(memcpy(a1+v28,(const uint8_t[]){61,112,59,103,0},4),v28+4);f88(v29);
f90(v4);
I v30;v30=g3;I v31;v31=(U)v30>8388593?-1:(memcpy(a1+v30,(const uint8_t[]){61,110,101,120,116,59,114,101,116,117,114,110,32,49,59,0},15),v30+15);f88(v31);
}
static void f247(void){
I v0;v0=g55;I v1;v1=0;I v2;v2=v0==v1;if(v2){
return;
}

I v3;v3=g3;I v4;v4=(U)v3>8388589?-1:(memcpy(a1+v3,(const uint8_t[]){44,34,103,114,111,119,116,104,34,58,123,34,115,116,97,114,116,34,58,0},19),v3+19);f88(v4);
I v5;v5=g56;f90(v5);
I v6;v6=g3;I v7;v7=(U)v6>8388597?-1:(memcpy(a1+v6,(const uint8_t[]){44,34,109,97,120,105,109,117,109,34,58,0},11),v6+11);f88(v7);
I v8;v8=g6;f90(v8);
I v9;v9=g3;I v10;v10=(U)v9>8388592?-1:(memcpy(a1+v9,(const uint8_t[]){44,34,109,97,120,105,109,117,109,80,97,103,101,115,34,58,0},16),v9+16);f88(v10);
I v11;v11=g6;I v12;v12=65535;I v13;v13=(I)((U)v11+v12);I v14;v14=16;I v15;v15=(I)((U)v13>>(v14&31));f90(v15);
I v16;v16=125;f62(v16);
}
static void f248(I v0){
I v1;v1=g3;I v2;v2=(U)v1>8388591?-1:(memcpy(a1+v1,(const uint8_t[]){44,34,102,108,101,120,34,58,123,34,115,116,97,114,116,34,58,0},17),v1+17);f88(v2);
I v3;v3=indexOf(v0,512);I v4;v4=a110[v3];I v5;v5=indexOf(v4,32768);I v6;v6=a8[v5];f327(v6);
I v7;v7=g3;I v8;v8=(U)v7>8388600?-1:(memcpy(a1+v7,(const uint8_t[]){44,34,114,111,111,109,34,58,0},8),v7+8);f88(v8);
I v9;v9=indexOf(v0,512);I v10;v10=a109[v9];I v11;v11=indexOf(v10,32768);I v12;v12=a8[v11];f327(v12);
I v13;v13=g3;I v14;v14=(U)v13>8388600?-1:(memcpy(a1+v13,(const uint8_t[]){44,34,115,116,101,112,34,58,0},8),v13+8);f88(v14);
I v15;v15=1;I v16;v16=indexOf(v0,512);I v17;v17=a106[v16];I v18;v18=indexOf(v17,8192);I v19;v19=a35[v18];I v20;v20=(I)((U)v15<<(v19&31));f90(v20);
I v21;v21=g3;I v22;v22=(U)v21>8388599?-1:(memcpy(a1+v21,(const uint8_t[]){44,34,105,110,100,101,120,34,58,0},9),v21+9);f88(v22);
I v23;v23=indexOf(v0,512);I v24;v24=a112[v23];f90(v24);
I v25;v25=125;f62(v25);
}
static I f249(I v0){
I v1;v1=2;I v2;v2=(I)((U)v0+v1);I v3;v3=g8;I v4;v4=v2>v3;I v5;if(v4){
I v6;v6=1;v5=v6;}else{
I v7;v7=indexOf(v0,196608);I v8;v8=a2[v7];I v9;v9=256;I v10;v10=v8!=v9;v5=v10;}
I v11;if(v5){
I v12;v12=1;v11=v12;}else{
I v13;v13=1;I v14;v14=(I)((U)v0+v13);I v15;v15=indexOf(v14,196608);I v16;v16=a2[v15];I v17;v17=256;I v18;v18=v16!=v17;v11=v18;}
if(v11){
I v19;v19=0;return v19;
}

I v20;I v21;v21=indexOf(v0,196608);I v22;v22=a3[v21];v20=v22;
I v23;v23=indexOf(v0,196608);I v24;v24=a4[v23];I v25;v25=(I)((U)v24-v20);I v26;v26=5;I v27;v27=v25==v26;I v28;if(v27){
I v29;v29=(U)v20>1048571?0:!memcmp(a0+v20,(const uint8_t[]){99,117,114,118,101,0},5);v28=v29;}else{
I v30;v30=0;v28=v30;}
return v28;
stop(4);}
static I f250(I v0){
I v1;I v2;v2=indexOf(v0,196608);I v3;v3=a3[v2];v1=v3;
I v4;I v5;v5=indexOf(v0,196608);I v6;v6=a4[v5];I v7;v7=(I)((U)v6-v1);v4=v7;
I v8;v8=4;I v9;v9=v4==v8;I v10;if(v9){
I v11;v11=(U)v1>1048572?0:!memcmp(a0+v1,(const uint8_t[]){111,110,99,101,0},4);v10=v11;}else{
I v12;v12=0;v10=v12;}
if(v10){
I v13;v13=0;return v13;
}

I v14;v14=4;I v15;v15=v4==v14;I v16;if(v15){
I v17;v17=(U)v1>1048572?0:!memcmp(a0+v1,(const uint8_t[]){108,111,111,112,0},4);v16=v17;}else{
I v18;v18=0;v16=v18;}
if(v16){
I v19;v19=1;return v19;
}

I v20;v20=8;I v21;v21=v4==v20;I v22;if(v21){
I v23;v23=(U)v1>1048568?0:!memcmp(a0+v1,(const uint8_t[]){112,105,110,103,112,111,110,103,0},8);v22=v23;}else{
I v24;v24=0;v22=v24;}
if(v22){
I v25;v25=2;return v25;
}

I v26;v26=8007;I v27;v27=f1(v26,v0);return v27;
stop(4);}
static I f251(I v0){
I v1;v1=0;I v2;v2=v0==v1;if(v2){
I v3;v3=0;return v3;
}

I v4;I v5;v5=indexOf(v0,196608);I v6;v6=a3[v5];v4=v6;
I v7;I v8;v8=indexOf(v0,196608);I v9;v9=a4[v8];I v10;v10=(I)((U)v9-v4);v7=v10;
I v11;v11=4;I v12;v12=v7==v11;I v13;if(v12){
I v14;v14=(U)v4>1048572?0:!memcmp(a0+v4,(const uint8_t[]){104,111,108,100,0},4);v13=v14;}else{
I v15;v15=0;v13=v15;}
if(v13){
I v16;v16=1;return v16;
}

I v17;v17=6;I v18;v18=v7==v17;if(v18){
I v19;v19=(U)v4>1048570?0:!memcmp(a0+v4,(const uint8_t[]){108,105,110,101,97,114,0},6);if(v19){
I v20;v20=0;return v20;
}

I v21;v21=(U)v4>1048570?0:!memcmp(a0+v4,(const uint8_t[]){115,109,111,111,116,104,0},6);if(v21){
I v22;v22=2;return v22;
}

I v23;v23=(U)v4>1048570?0:!memcmp(a0+v4,(const uint8_t[]){101,97,115,101,73,110,0},6);if(v23){
I v24;v24=4;return v24;
}

}

I v25;v25=8;I v26;v26=v7==v25;I v27;if(v26){
I v28;v28=(U)v4>1048568?0:!memcmp(a0+v4,(const uint8_t[]){115,109,111,111,116,104,101,114,0},8);v27=v28;}else{
I v29;v29=0;v27=v29;}
if(v27){
I v30;v30=3;return v30;
}

I v31;v31=7;I v32;v32=v7==v31;I v33;if(v32){
I v34;v34=(U)v4>1048569?0:!memcmp(a0+v4,(const uint8_t[]){101,97,115,101,79,117,116,0},7);v33=v34;}else{
I v35;v35=0;v33=v35;}
if(v33){
I v36;v36=5;return v36;
}

I v37;v37=8007;I v38;v38=f1(v37,v0);return v38;
stop(4);}
static F f252(void){
I v0;I v1;v1=g7;v0=v1;
I v2;I v3;v3=3;I v4;v4=f53(v3);v2=v4;
F v5;I v6;v6=indexOf(v2,8192);D v7;v7=a48[v6];F v8;v8=(F)(v7);v5=v8;
F v9;v9=v5-v5;F v10;v10=0x0.0000000000000p-1022f;I v11;v11=v9!=v10;if(v11){
I v12;v12=8015;I v13;v13=f1(v12,v0);
}

return v5;
stop(4);}
static void f253(void){
I v0;v0=g7;I v1;v1=1;I v2;v2=(I)((U)v0+v1);g7=v2;
I v3;I v4;v4=f7();v3=v4;
I v5;v5=g59;I v6;v6=2048;I v7;v7=v5>=v6;if(v7){
I v8;v8=8002;I v9;v9=f1(v8,v3);
return;
}

I v10;v10=287;I v11;v11=5;I v12;v12=g59;I v13;v13=0;I v14;v14=f19(v3,v10,v11,v12,v13);
I v15;I v16;v16=f4();I v17;v17=123;I v18;v18=v16==v17;I v19;if(v18){
I v20;v20=0;v19=v20;}else{
I v21;v21=f7();I v22;v22=f250(v21);v19=v22;}
v15=v19;
I v23;v23=123;f6(v23);
I v24;I v25;v25=g60;v24=v25;
for(;;){
I v26;v26=g0;I v27;v27=0;I v28;v28=v26==v27;I v29;if(v28){
I v30;v30=f4();I v31;v31=125;I v32;v32=v30!=v31;v29=v32;}else{
I v33;v33=0;v29=v33;}
I v34;v34=!(v29);if(v34)break;
{I v35;v35=g60;I v36;v36=4096;I v37;v37=v35==v36;I v38;if(v37){
I v39;v39=1;v38=v39;}else{
I v40;v40=g60;I v41;v41=(I)((U)v40-v24);I v42;v42=256;I v43;v43=v41==v42;v38=v43;}
if(v38){
I v44;v44=8002;I v45;v45=f2(v44);
return;
}

I v46;I v47;v47=g7;v46=v47;
F v48;F v49;v49=f252();v48=v49;
I v50;v50=58;f6(v50);
F v51;F v52;v52=f252();v51=v52;
I v53;I v54;v54=f4();I v55;v55=256;I v56;v56=v54==v55;I v57;if(v56){
I v58;v58=f7();v57=v58;}else{
I v59;v59=0;v57=v59;}
v53=v57;
I v60;I v61;v61=f251(v53);v60=v61;
I v62;v62=g0;I v63;v63=0;I v64;v64=v62!=v63;if(v64){
return;
}

I v65;v65=g60;I v66;v66=v65==v24;if(v66){
F v67;v67=0x0.0000000000000p-1022f;I v68;v68=v48!=v67;I v69;if(v68){
I v70;v70=1;v69=v70;}else{
I v71;v71=0;I v72;v72=v53!=v71;v69=v72;}
if(v69){
I v73;v73=8007;I v74;v74=f1(v73,v46);
return;
}

}else{
F v75;I v76;v76=g60;I v77;v77=1;I v78;v78=(I)((U)v76-v77);I v79;v79=indexOf(v78,4096);F v80;v80=a121[v79];F v81;v81=v48-v80;v75=v81;
F v82;v82=0x0.0000000000000p-1022f;I v83;v83=v75<=v82;if(v83){
I v84;v84=8007;I v85;v85=f1(v84,v46);
return;
}

I v86;v86=1;I v87;v87=v60!=v86;if(v87){
F v88;I v89;v89=0;I v90;v90=v60==v89;F v91;if(v90){
F v92;v92=0x1.0000000000000p0f;v91=v92;}else{
I v93;v93=2;I v94;v94=v60==v93;F v95;if(v94){
F v96;v96=0x1.8000000000000p0f;v95=v96;}else{
I v97;v97=3;I v98;v98=v60==v97;F v99;if(v98){
F v100;v100=0x1.e000000000000p0f;v99=v100;}else{
F v101;v101=0x1.0000000000000p1f;v99=v101;}
v95=v99;}
v91=v95;}
v88=v91;
F v102;I v103;v103=g60;I v104;v104=1;I v105;v105=(I)((U)v103-v104);I v106;v106=indexOf(v105,4096);F v107;v107=a122[v106];F v108;v108=v51-v107;F v109;v109=v108/v75;F v110;v110=v109*v88;v102=v110;
F v111;v111=v102-v102;F v112;v112=0x0.0000000000000p-1022f;I v113;v113=v111!=v112;if(v113){
I v114;v114=8015;I v115;v115=f1(v114,v46);
return;
}

}

}

I v116;v116=g60;I v117;v117=indexOf(v116,4096);a121[v117]=v48;
I v118;v118=g60;I v119;v119=indexOf(v118,4096);a122[v119]=v51;
I v120;v120=g60;I v121;v121=indexOf(v120,4096);a123[v121]=v60;
I v122;v122=g60;I v123;v123=indexOf(v122,4096);a124[v123]=v53;
I v124;v124=g60;I v125;v125=1;I v126;v126=(I)((U)v124+v125);g60=v126;
I v127;v127=44;I v128;v128=f5(v127);I v129;v129=!(v128);if(v129){
break;
}

}next145:;
}

I v130;v130=125;f6(v130);
I v131;v131=g60;I v132;v132=(I)((U)v131-v24);I v133;v133=2;I v134;v134=v132<v133;if(v134){
I v135;v135=8009;I v136;v136=f1(v135,v3);
return;
}

F v137;I v138;v138=g60;I v139;v139=1;I v140;v140=(I)((U)v138-v139);I v141;v141=indexOf(v140,4096);F v142;v142=a121[v141];v137=v142;
F v143;I v144;v144=2;I v145;v145=v15==v144;F v146;if(v145){
F v147;v147=0x1.0000000000000p1f;F v148;v148=v137*v147;v146=v148;}else{
v146=v137;}
v143=v146;
F v149;v149=v143-v143;F v150;v150=0x0.0000000000000p-1022f;I v151;v151=v149!=v150;if(v151){
I v152;v152=8015;I v153;v153=f1(v152,v3);
return;
}

I v154;v154=g59;I v155;v155=indexOf(v154,2048);a114[v155]=v3;
I v156;v156=g59;I v157;v157=indexOf(v156,2048);a115[v157]=v15;
I v158;v158=g59;I v159;v159=indexOf(v158,2048);a116[v159]=v24;
I v160;v160=g59;I v161;v161=indexOf(v160,2048);I v162;v162=g60;I v163;v163=(I)((U)v162-v24);a117[v161]=v163;
I v164;v164=g59;I v165;v165=indexOf(v164,2048);a118[v165]=v137;
I v166;v166=g59;I v167;v167=indexOf(v166,2048);a119[v167]=v143;
I v168;v168=g59;I v169;v169=1;I v170;v170=(I)((U)v168+v169);g59=v170;
}
static void f254(void){
I v0;I v1;I v2;v2=0;v0=v2;I v3;v3=g59;v1=v3;for(;;){
I v4;v4=v0>=v1;if(v4)break;
{I v5;I v6;v6=indexOf(v0,2048);I v7;v7=a114[v6];v5=v7;
I v8;v8=indexOf(v0,2048);I v9;v9=g11;a120[v8]=v9;
I v10;v10=g3;I v11;v11=(U)v10>8388601?-1:(memcpy(a1+v10,(const uint8_t[]){112,117,98,32,102,110,32,0},7),v10+7);f88(v11);
f147(v5);
I v12;v12=g3;I v13;v13=(U)v12>8388566?-1:(memcpy(a1+v12,(const uint8_t[]){97,116,40,115,101,99,111,110,100,115,58,114,101,97,108,41,45,62,114,101,97,108,123,114,101,116,117,114,110,32,48,46,48,125,10,112,117,98,32,102,110,32,0},42),v12+42);f88(v13);
f147(v5);
I v14;v14=g3;I v15;v15=(U)v14>8388567?-1:(memcpy(a1+v14,(const uint8_t[]){118,101,108,111,99,105,116,121,40,115,101,99,111,110,100,115,58,114,101,97,108,41,45,62,114,101,97,108,123,114,101,116,117,114,110,32,48,46,48,125,10,0},41),v14+41);f88(v15);
I v16;v16=0;f149(v16,v5);
I v17;v17=g0;I v18;v18=0;I v19;v19=v17!=v18;if(v19){
return;
}

I v20;v20=g11;I v21;v21=2;I v22;v22=(I)((U)v20-v21);I v23;v23=indexOf(v22,8192);I v24;v24=2;I v25;v25=(I)((U)v24*v0);I v26;v26=1;I v27;v27=(I)((U)v25+v26);a27[v23]=v27;
I v28;v28=g11;I v29;v29=1;I v30;v30=(I)((U)v28-v29);I v31;v31=indexOf(v30,8192);I v32;v32=2;I v33;v33=(I)((U)v32*v0);I v34;v34=2;I v35;v35=(I)((U)v33+v34);a27[v31]=v35;
}next146:;
I v36;v36=1;I v37;v37=(I)((U)v0+v36);v0=v37;}

}
static I f255(I v0,I v1){
I v2;v2=46;f6(v2);
I v3;I v4;v4=f7();v3=v4;
I v5;v5=g0;I v6;v6=0;I v7;v7=v5!=v6;if(v7){
I v8;v8=0;return v8;
}

I v9;I v10;v10=indexOf(v3,196608);I v11;v11=a3[v10];v9=v11;
I v12;I v13;v13=indexOf(v3,196608);I v14;v14=a4[v13];I v15;v15=(I)((U)v14-v9);v12=v15;
I v16;I v17;v17=indexOf(v1,32768);I v18;v18=a12[v17];v16=v18;
I v19;v19=4;I v20;v20=v12==v19;I v21;if(v20){
I v22;v22=(U)v9>1048572?0:!memcmp(a0+v9,(const uint8_t[]){107,101,121,115,0},4);v21=v22;}else{
I v23;v23=0;v21=v23;}
if(v21){
I v24;v24=1;I v25;v25=indexOf(v16,2048);I v26;v26=a117[v25];D v27;v27=(D)(v26);I v28;v28=f31(v0,v24,v27);return v28;
}

I v29;v29=8;I v30;v30=v12==v29;I v31;if(v30){
I v32;v32=(U)v9>1048568?0:!memcmp(a0+v9,(const uint8_t[]){100,117,114,97,116,105,111,110,0},8);v31=v32;}else{
I v33;v33=0;v31=v33;}
if(v31){
I v34;v34=3;I v35;v35=indexOf(v16,2048);F v36;v36=a118[v35];D v37;v37=(D)(v36);I v38;v38=f31(v0,v34,v37);return v38;
}

I v39;v39=6;I v40;v40=v12==v39;I v41;if(v40){
I v42;v42=(U)v9>1048570?0:!memcmp(a0+v9,(const uint8_t[]){112,101,114,105,111,100,0},6);v41=v42;}else{
I v43;v43=0;v41=v43;}
if(v41){
I v44;v44=3;I v45;v45=indexOf(v16,2048);F v46;v46=a119[v45];D v47;v47=(D)(v46);I v48;v48=f31(v0,v44,v47);return v48;
}

I v49;I v50;v50=8;I v51;v51=v12==v50;I v52;if(v51){
I v53;v53=(U)v9>1048568?0:!memcmp(a0+v9,(const uint8_t[]){118,101,108,111,99,105,116,121,0},8);v52=v53;}else{
I v54;v54=0;v52=v54;}
v49=v52;
I v55;v55=!(v49);I v56;if(v55){
I v57;v57=2;I v58;v58=v12==v57;I v59;if(v58){
I v60;v60=(U)v9>1048574?0:!memcmp(a0+v9,(const uint8_t[]){97,116,0},2);v59=v60;}else{
I v61;v61=0;v59=v61;}
I v62;v62=!(v59);v56=v62;}else{
I v63;v63=0;v56=v63;}
if(v56){
I v64;v64=8006;I v65;v65=f1(v64,v3);return v65;
}

I v66;v66=40;f6(v66);
I v67;v67=indexOf(v16,2048);I v68;v68=a120[v67];I v69;v69=toInt(v49);I v70;v70=(I)((U)v68+v69);I v71;v71=indexOf(v70,8192);I v72;v72=a18[v71];I v73;v73=0;I v74;v74=1;I v75;v75=f39(v72,v73,v74);return v75;
stop(4);}
static I f256(F v0){
I v1;v1=3;D v2;v2=(D)(v0);I v3;v3=f289(v1,v2);return v3;stop(4);}
static I f257(I v0,I v1){
I v2;v2=42;I v3;v3=3;I v4;v4=f299(v2,v3,v0,v1);return v4;stop(4);}
static I f258(I v0,I v1){
I v2;v2=45;I v3;v3=3;I v4;v4=f299(v2,v3,v0,v1);return v4;stop(4);}
static I f259(I v0,I v1){
I v2;v2=43;I v3;v3=3;I v4;v4=f299(v2,v3,v0,v1);return v4;stop(4);}
static void f260(I v0){
I v1;v1=!!g4;if(v1){
I v2;v2=g3;I v3;v3=(U)v2>8388601?-1:(memcpy(a1+v2,(const uint8_t[]){114,101,116,117,114,110,32,0},7),v2+7);f88(v3);
f93(v0);
I v4;v4=59;f62(v4);
}else{
I v5;v5=15;f62(v5);
}

}
static I f261(I v0,I v1,I v2){
I v3;v3=!(v2);I v4;v4=!(v3);v2=v4;I v5;v5=0;I v6;v6=v0==v5;if(v6){
I v7;if(v2){
F v8;v8=0x1.0000000000000p0f;I v9;v9=f256(v8);v7=v9;}else{
I v10;v10=f290(v1);v7=v10;}
return v7;
}

if(v2){
I v11;v11=4;I v12;v12=v0==v11;if(v12){
F v13;v13=0x1.0000000000000p1f;I v14;v14=f256(v13);I v15;v15=f290(v1);I v16;v16=f257(v14,v15);return v16;
}

I v17;v17=5;I v18;v18=v0==v17;if(v18){
F v19;v19=0x1.0000000000000p1f;I v20;v20=f256(v19);F v21;v21=0x1.0000000000000p0f;I v22;v22=f256(v21);I v23;v23=f290(v1);I v24;v24=f258(v22,v23);I v25;v25=f257(v20,v24);return v25;
}

I v26;I v27;v27=2;I v28;v28=v0==v27;F v29;if(v28){
F v30;v30=0x1.8000000000000p2f;v29=v30;}else{
F v31;v31=0x1.e000000000000p4f;v29=v31;}
I v32;v32=f256(v29);I v33;v33=f290(v1);I v34;v34=f257(v32,v33);v26=v34;
I v35;v35=3;I v36;v36=v0==v35;if(v36){
I v37;v37=f290(v1);I v38;v38=f257(v26,v37);v26=v38;
}

F v39;v39=0x1.0000000000000p0f;I v40;v40=f256(v39);I v41;v41=f290(v1);I v42;v42=f258(v40,v41);I v43;v43=f257(v26,v42);v26=v43;
I v44;v44=3;I v45;v45=v0==v44;if(v45){
F v46;v46=0x1.0000000000000p0f;I v47;v47=f256(v46);I v48;v48=f290(v1);I v49;v49=f258(v47,v48);I v50;v50=f257(v26,v49);v26=v50;
}

return v26;
}

I v51;v51=5;I v52;v52=v0==v51;if(v52){
I v53;v53=f290(v1);F v54;v54=0x1.0000000000000p1f;I v55;v55=f256(v54);I v56;v56=f290(v1);I v57;v57=f258(v55,v56);I v58;v58=f257(v53,v57);return v58;
}

I v59;I v60;v60=f290(v1);I v61;v61=f290(v1);I v62;v62=f257(v60,v61);v59=v62;
I v63;v63=4;I v64;v64=v0==v63;if(v64){
return v59;
}

I v65;v65=2;I v66;v66=v0==v65;if(v66){
F v67;v67=0x1.8000000000000p1f;I v68;v68=f256(v67);F v69;v69=0x1.0000000000000p1f;I v70;v70=f256(v69);I v71;v71=f290(v1);I v72;v72=f257(v70,v71);I v73;v73=f258(v68,v72);I v74;v74=f257(v59,v73);return v74;
}

I v75;I v76;v76=f290(v1);I v77;v77=f257(v59,v76);v75=v77;
I v78;I v79;v79=f290(v1);I v80;v80=f290(v1);F v81;v81=0x1.8000000000000p2f;I v82;v82=f256(v81);I v83;v83=f257(v80,v82);F v84;v84=0x1.e000000000000p3f;I v85;v85=f256(v84);I v86;v86=f258(v83,v85);I v87;v87=f257(v79,v86);F v88;v88=0x1.4000000000000p3f;I v89;v89=f256(v88);I v90;v90=f259(v87,v89);v78=v90;
I v91;v91=f257(v75,v78);return v91;
stop(4);}
static void f262(I v0,I v1,I v2,I v3,I v4){
I v5;v5=!(v4);I v6;v6=!(v5);v4=v6;I v7;v7=g0;I v8;v8=0;I v9;v9=v7!=v8;if(v9){
return;
}

I v10;v10=(I)((U)v1-v0);I v11;v11=1;I v12;v12=v10>v11;if(v12){
I v13;I v14;v14=(I)((U)v0+v1);I v15;v15=2;I v16;v16=divide(v14,v15);v13=v16;
I v17;v17=60;I v18;v18=3;I v19;v19=f290(v2);I v20;v20=indexOf(v13,4096);F v21;v21=a121[v20];I v22;v22=f256(v21);I v23;v23=f299(v17,v18,v19,v22);I v24;v24=5;f301(v23,v24);
f262(v0,v13,v2,v3,v4);
f302();
f262(v13,v1,v2,v3,v4);
f303();
return;
}

I v25;I v26;v26=indexOf(v1,4096);I v27;v27=a123[v26];v25=v27;
F v28;I v29;v29=indexOf(v0,4096);F v30;v30=a122[v29];v28=v30;
I v31;v31=1;I v32;v32=v25==v31;I v33;if(v32){
I v34;v34=1;v33=v34;}else{
I v35;v35=indexOf(v1,4096);F v36;v36=a122[v35];I v37;v37=v28==v36;v33=v37;}
if(v33){
F v38;if(v4){
F v39;v39=0x0.0000000000000p-1022f;v38=v39;}else{
v38=v28;}
I v40;v40=f256(v38);f260(v40);
return;
}

F v41;I v42;v42=indexOf(v1,4096);F v43;v43=a121[v42];I v44;v44=indexOf(v0,4096);F v45;v45=a121[v44];F v46;v46=v43-v45;v41=v46;
F v47;I v48;v48=indexOf(v1,4096);F v49;v49=a122[v48];F v50;v50=v49-v28;v47=v50;
I v51;I v52;v52=3;I v53;v53=f21(v52);v51=v53;
I v54;v54=!(v4);I v55;if(v54){
I v56;v56=1;v55=v56;}else{
I v57;v57=0;I v58;v58=v25!=v57;v55=v58;}
if(v55){
I v59;I v60;v60=f290(v2);I v61;v61=indexOf(v0,4096);F v62;v62=a121[v61];I v63;v63=f256(v62);I v64;v64=f258(v60,v63);v59=v64;
I v65;v65=47;I v66;v66=3;I v67;v67=f256(v41);I v68;v68=f299(v65,v66,v59,v67);f291(v51,v68);
}

if(v4){
I v69;I v70;v70=0;v69=v70;
I v71;v71=0;I v72;v72=v3!=v71;if(v72){
I v73;v73=f290(v3);F v74;v74=v47/v41;I v75;v75=f256(v74);I v76;v76=f257(v73,v75);v69=v76;
}else{
F v77;v77=v47/v41;I v78;v78=f256(v77);v69=v78;
}

I v79;v79=1;I v80;v80=f261(v25,v51,v79);I v81;v81=f257(v69,v80);f260(v81);
}else{
I v82;I v83;v83=f256(v28);v82=v83;
I v84;I v85;v85=f256(v47);I v86;v86=0;I v87;v87=f261(v25,v51,v86);I v88;v88=f257(v85,v87);v84=v88;
I v89;v89=f259(v82,v84);f260(v89);
}

}
static void f263(I v0){
I v1;I v2;v2=1;I v3;v3=(I)((U)v0-v2);I v4;v4=2;I v5;v5=divide(v3,v4);v1=v5;
I v6;I v7;v7=1;I v8;v8=v0&v7;I v9;v9=0;I v10;v10=v8==v9;v6=v10;
I v11;I v12;v12=indexOf(v1,2048);I v13;v13=a115[v12];v11=v13;
I v14;I v15;v15=indexOf(v1,2048);I v16;v16=a116[v15];v14=v16;
I v17;I v18;v18=indexOf(v1,2048);I v19;v19=a117[v18];I v20;v20=(I)((U)v14+v19);I v21;v21=1;I v22;v22=(I)((U)v20-v21);v17=v22;
F v23;I v24;v24=indexOf(v1,2048);F v25;v25=a118[v24];v23=v25;
D v26;I v27;v27=indexOf(v1,2048);F v28;v28=a119[v27];D v29;v29=(D)(v28);v26=v29;
F v30;F v31;if(v6){
F v32;v32=0x0.0000000000000p-1022f;v31=v32;}else{
I v33;v33=indexOf(v17,4096);F v34;v34=a122[v33];v31=v34;}
v30=v31;
I v35;I v36;v36=0;v35=v36;
I v37;I v38;v38=0;v37=v38;
I v39;v39=0;I v40;v40=v11==v39;if(v40){
I v41;v41=60;I v42;v42=3;I v43;v43=0;I v44;v44=f290(v43);F v45;v45=0x0.0000000000000p-1022f;I v46;v46=f256(v45);I v47;v47=f299(v41,v42,v44,v46);I v48;v48=5;f301(v47,v48);
F v49;if(v6){
F v50;v50=0x0.0000000000000p-1022f;v49=v50;}else{
I v51;v51=indexOf(v14,4096);F v52;v52=a122[v51];v49=v52;}
I v53;v53=f256(v49);f260(v53);
f303();
I v54;v54=262;I v55;v55=3;I v56;v56=0;I v57;v57=f290(v56);I v58;v58=f256(v23);I v59;v59=f299(v54,v55,v57,v58);I v60;v60=5;f301(v59,v60);
I v61;v61=f256(v30);f260(v61);
f303();
}else{
I v62;I v63;v63=4;I v64;v64=f21(v63);v62=v64;
I v65;I v66;v66=413;I v67;v67=3;I v68;v68=4;I v69;v69=0;I v70;v70=f290(v69);I v71;v71=f300(v66,v67,v68,v70);v65=v71;
I v72;v72=47;I v73;v73=4;I v74;v74=4;I v75;v75=f289(v74,v26);I v76;v76=f299(v72,v73,v65,v75);f291(v62,v76);
I v77;I v78;v78=45;I v79;v79=4;I v80;v80=f290(v62);I v81;v81=425;I v82;v82=4;I v83;v83=4;I v84;v84=f290(v62);I v85;v85=f300(v81,v82,v83,v84);I v86;v86=f299(v78,v79,v80,v85);v77=v86;
I v87;I v88;v88=42;I v89;v89=4;I v90;v90=4;I v91;v91=f289(v90,v26);I v92;v92=f299(v88,v89,v77,v91);v87=v92;
I v93;v93=3;I v94;v94=f21(v93);v35=v94;
I v95;v95=412;I v96;v96=4;I v97;v97=3;I v98;v98=f300(v95,v96,v97,v87);f291(v35,v98);
I v99;v99=2;I v100;v100=v11==v99;if(v100){
I v101;v101=259;I v102;v102=3;I v103;v103=f290(v35);I v104;v104=f256(v23);I v105;v105=f299(v101,v102,v103,v104);I v106;v106=5;f301(v105,v106);
I v107;v107=f256(v30);f260(v107);
f303();
if(v6){
I v108;v108=259;I v109;v109=3;I v110;v110=f290(v35);F v111;v111=0x0.0000000000000p-1022f;I v112;v112=f256(v111);I v113;v113=f299(v108,v109,v110,v112);I v114;v114=5;f301(v113,v114);
F v115;v115=0x0.0000000000000p-1022f;I v116;v116=f256(v115);f260(v116);
f303();
I v117;v117=3;I v118;v118=f21(v117);v37=v118;
F v119;v119=0x1.0000000000000p0f;I v120;v120=f256(v119);f291(v37,v120);
}

I v121;v121=62;I v122;v122=3;I v123;v123=f290(v35);I v124;v124=f256(v23);I v125;v125=f299(v121,v122,v123,v124);I v126;v126=5;f301(v125,v126);
F v127;v127=(F)(v26);I v128;v128=f256(v127);I v129;v129=f290(v35);I v130;v130=f258(v128,v129);f291(v35,v130);
if(v6){
F v131;v131=-0x1.0000000000000p0f;I v132;v132=f256(v131);f291(v37,v132);
}

f303();
}

}

f262(v14,v17,v35,v37,v6);
}
static void f264(void){
I v0;v0=g59;I v1;v1=0;I v2;v2=v0==v1;if(v2){
return;
}

I v3;v3=g3;I v4;v4=(U)v3>8388597?-1:(memcpy(a1+v3,(const uint8_t[]){44,34,99,117,114,118,101,115,34,58,91,0},11),v3+11);f88(v4);
I v5;I v6;I v7;v7=0;v5=v7;I v8;v8=g59;v6=v8;for(;;){
I v9;v9=v5>=v6;if(v9)break;
{f326(v5);
I v10;v10=g3;I v11;v11=(U)v10>8388600?-1:(memcpy(a1+v10,(const uint8_t[]){123,34,110,97,109,101,34,58,0},8),v10+8);f88(v11);
I v12;v12=indexOf(v5,2048);I v13;v13=a114[v12];f327(v13);
I v14;v14=g3;I v15;v15=(U)v14>8388600?-1:(memcpy(a1+v14,(const uint8_t[]){44,34,109,111,100,101,34,58,0},8),v14+8);f88(v15);
I v16;I v17;v17=indexOf(v5,2048);I v18;v18=a115[v17];v16=v18;
I v19;v19=0;I v20;v20=v16==v19;if(v20){
I v21;v21=g3;I v22;v22=(U)v21>8388602?-1:(memcpy(a1+v21,(const uint8_t[]){34,111,110,99,101,34,0},6),v21+6);f88(v22);
}else{
I v23;v23=1;I v24;v24=v16==v23;if(v24){
I v25;v25=g3;I v26;v26=(U)v25>8388602?-1:(memcpy(a1+v25,(const uint8_t[]){34,108,111,111,112,34,0},6),v25+6);f88(v26);
}else{
I v27;v27=g3;I v28;v28=(U)v27>8388598?-1:(memcpy(a1+v27,(const uint8_t[]){34,112,105,110,103,112,111,110,103,34,0},10),v27+10);f88(v28);
}
}

I v29;v29=g3;I v30;v30=(U)v29>8388596?-1:(memcpy(a1+v29,(const uint8_t[]){44,34,100,117,114,97,116,105,111,110,34,58,0},12),v29+12);f88(v30);
I v31;v31=3;I v32;v32=indexOf(v5,2048);F v33;v33=a118[v32];D v34;v34=(D)(v33);f331(v31,v34);
I v35;v35=g3;I v36;v36=(U)v35>8388598?-1:(memcpy(a1+v35,(const uint8_t[]){44,34,112,101,114,105,111,100,34,58,0},10),v35+10);f88(v36);
I v37;v37=3;I v38;v38=indexOf(v5,2048);F v39;v39=a119[v38];D v40;v40=(D)(v39);f331(v37,v40);
I v41;v41=g3;I v42;v42=(U)v41>8388599?-1:(memcpy(a1+v41,(const uint8_t[]){44,34,107,101,121,115,34,58,91,0},9),v41+9);f88(v42);
I v43;I v44;I v45;v45=0;v43=v45;I v46;v46=indexOf(v5,2048);I v47;v47=a117[v46];v44=v47;for(;;){
I v48;v48=v43>=v44;if(v48)break;
{I v49;I v50;v50=indexOf(v5,2048);I v51;v51=a116[v50];I v52;v52=(I)((U)v51+v43);v49=v52;
f326(v43);
I v53;v53=g3;I v54;v54=(U)v53>8388600?-1:(memcpy(a1+v53,(const uint8_t[]){123,34,116,105,109,101,34,58,0},8),v53+8);f88(v54);
I v55;v55=3;I v56;v56=indexOf(v49,4096);F v57;v57=a121[v56];D v58;v58=(D)(v57);D v59;v59=0x0.0000000000000p-1022;D v60;v60=v58+v59;f331(v55,v60);
I v61;v61=g3;I v62;v62=(U)v61>8388599?-1:(memcpy(a1+v61,(const uint8_t[]){44,34,118,97,108,117,101,34,58,0},9),v61+9);f88(v62);
I v63;v63=3;I v64;v64=indexOf(v49,4096);F v65;v65=a122[v64];D v66;v66=(D)(v65);D v67;v67=0x0.0000000000000p-1022;D v68;v68=v66+v67;f331(v63,v68);
I v69;v69=g3;I v70;v70=(U)v69>8388598?-1:(memcpy(a1+v69,(const uint8_t[]){44,34,101,97,115,105,110,103,34,58,0},10),v69+10);f88(v70);
I v71;v71=indexOf(v49,4096);I v72;v72=a124[v71];I v73;v73=0;I v74;v74=v72==v73;if(v74){
I v75;v75=g3;I v76;v76=(U)v75>8388600?-1:(memcpy(a1+v75,(const uint8_t[]){34,108,105,110,101,97,114,34,0},8),v75+8);f88(v76);
}else{
I v77;v77=indexOf(v49,4096);I v78;v78=a124[v77];f327(v78);
}

I v79;v79=125;f62(v79);
}next148:;
I v80;v80=1;I v81;v81=(I)((U)v43+v80);v43=v81;}

I v82;v82=g3;I v83;v83=(U)v82>8388606?-1:(memcpy(a1+v82,(const uint8_t[]){93,125,0},2),v82+2);f88(v83);
}next147:;
I v84;v84=1;I v85;v85=(I)((U)v5+v84);v5=v85;}

I v86;v86=93;f62(v86);
}
static I f265(I v0){
I v1;v1=1;I v2;v2=v0<v1;I v3;if(v2){
I v4;v4=1;v3=v4;}else{
I v5;v5=indexOf(v0,196608);I v6;v6=a2[v5];I v7;v7=256;I v8;v8=v6!=v7;v3=v8;}
if(v3){
I v9;v9=0;return v9;
}

I v10;I v11;v11=indexOf(v0,196608);I v12;v12=a3[v11];v10=v12;
I v13;v13=indexOf(v0,196608);I v14;v14=a4[v13];I v15;v15=(I)((U)v14-v10);I v16;v16=4;I v17;v17=v15==v16;I v18;if(v17){
I v19;v19=(U)v10>1048572?0:!memcmp(a0+v10,(const uint8_t[]){118,105,101,119,0},4);v18=v19;}else{
I v20;v20=0;v18=v20;}
return v18;
stop(4);}
static I f266(I v0){
I v1;v1=g8;I v2;v2=v0<v1;I v3;if(v2){
I v4;v4=1;I v5;v5=(I)((U)v0+v4);I v6;v6=indexOf(v5,196608);I v7;v7=a2[v6];I v8;v8=258;I v9;v9=v7==v8;v3=v9;}else{
I v10;v10=0;v3=v10;}
I v11;if(v3){
I v12;v12=f265(v0);v11=v12;}else{
I v13;v13=0;v11=v13;}
return v11;stop(4);}
static I f267(I v0){
I v1;I v2;v2=0;v1=v2;
I v3;I v4;v3=v0;I v5;v5=4;I v6;v6=(I)((U)v0+v5);v4=v6;for(;;){
I v7;v7=v3>=v4;if(v7)break;
{I v8;I v9;v9=f3(v3);I v10;v10=f11(v9);v8=v10;
I v11;v11=0;I v12;v12=v8<v11;if(v12){
I v13;v13=8003;I v14;v14=f0(v13,v3);return v14;
}

I v15;v15=4;I v16;v16=(I)((U)v1<<(v15&31));I v17;v17=(I)((U)v16+v8);v1=v17;
}next149:;
I v18;v18=1;I v19;v19=(I)((U)v3+v18);v3=v19;}

return v1;
stop(4);}
static I f268(I v0,I v1,I v2){
I v3;I v4;v4=1;I v5;v5=(I)((U)v0+v4);I v6;v6=f267(v5);v3=v6;
I v7;v7=55296;I v8;v8=v3>=v7;I v9;if(v8){
I v10;v10=57343;I v11;v11=v3<=v10;v9=v11;}else{
I v12;v12=0;v9=v12;}
if(v9){
I v13;v13=56319;I v14;v14=v3>v13;I v15;if(v14){
I v16;v16=1;v15=v16;}else{
I v17;v17=5;I v18;v18=(I)((U)v0+v17);I v19;v19=f3(v18);I v20;v20=92;I v21;v21=v19!=v20;v15=v21;}
I v22;if(v15){
I v23;v23=1;v22=v23;}else{
I v24;v24=6;I v25;v25=(I)((U)v0+v24);I v26;v26=f3(v25);I v27;v27=117;I v28;v28=v26!=v27;v22=v28;}
if(v22){
I v29;v29=2404;I v30;v30=f0(v29,v2);return v30;
}

I v31;I v32;v32=7;I v33;v33=(I)((U)v0+v32);I v34;v34=f267(v33);v31=v34;
I v35;v35=56320;I v36;v36=v31<v35;I v37;if(v36){
I v38;v38=1;v37=v38;}else{
I v39;v39=57343;I v40;v40=v31>v39;v37=v40;}
if(v37){
I v41;v41=2404;I v42;v42=f0(v41,v2);return v42;
}

I v43;v43=65536;I v44;v44=55296;I v45;v45=(I)((U)v3-v44);I v46;v46=10;I v47;v47=(I)((U)v45<<(v46&31));I v48;v48=(I)((U)v43+v47);I v49;v49=56320;I v50;v50=(I)((U)v31-v49);I v51;v51=(I)((U)v48+v50);v3=v51;
}

I v52;v52=g0;I v53;v53=0;I v54;v54=v52!=v53;if(v54){
I v55;v55=0;return v55;
}

I v56;v56=128;I v57;v57=v3<v56;if(v57){
I v58;v58=indexOf(v1,1048576);a7[v58]=v3;
I v59;v59=1;return v59;
}

I v60;I v61;v61=2048;I v62;v62=v3<v61;I v63;if(v62){
I v64;v64=2;v63=v64;}else{
I v65;v65=65536;I v66;v66=v3<v65;I v67;if(v66){
I v68;v68=3;v67=v68;}else{
I v69;v69=4;v67=v69;}
v63=v67;}
v60=v63;
I v70;I v71;I v72;v72=1;v70=v72;v71=v60;for(;;){
I v73;v73=v70>=v71;if(v73)break;
{I v74;v74=(I)((U)v1+v60);I v75;v75=(I)((U)v74-v70);I v76;v76=indexOf(v75,1048576);I v77;v77=128;I v78;v78=63;I v79;v79=v3&v78;I v80;v80=v77|v79;a7[v76]=v80;
I v81;v81=6;I v82;v82=(I)((U)v3>>(v81&31));v3=v82;
}next150:;
I v83;v83=1;I v84;v84=(I)((U)v70+v83);v70=v84;}

I v85;v85=indexOf(v1,1048576);I v86;v86=2;I v87;v87=v60==v86;I v88;if(v87){
I v89;v89=192;v88=v89;}else{
I v90;v90=3;I v91;v91=v60==v90;I v92;if(v91){
I v93;v93=224;v92=v93;}else{
I v94;v94=240;v92=v94;}
v88=v92;}
I v95;v95=v88|v3;a7[v85]=v95;
return v60;
stop(4);}
static I f269(I v0){
I v1;v1=32;I v2;v2=v0==v1;I v3;if(v2){
I v4;v4=1;v3=v4;}else{
I v5;v5=9;I v6;v6=v0>=v5;I v7;if(v6){
I v8;v8=13;I v9;v9=v0<=v8;v7=v9;}else{
I v10;v10=0;v7=v10;}
v3=v7;}
I v11;if(v3){
I v12;v12=1;v11=v12;}else{
I v13;v13=160;I v14;v14=v0==v13;v11=v14;}
I v15;if(v11){
I v16;v16=1;v15=v16;}else{
I v17;v17=5760;I v18;v18=v0==v17;v15=v18;}
I v19;if(v15){
I v20;v20=1;v19=v20;}else{
I v21;v21=8192;I v22;v22=v0>=v21;I v23;if(v22){
I v24;v24=8202;I v25;v25=v0<=v24;v23=v25;}else{
I v26;v26=0;v23=v26;}
v19=v23;}
I v27;if(v19){
I v28;v28=1;v27=v28;}else{
I v29;v29=8232;I v30;v30=v0==v29;v27=v30;}
I v31;if(v27){
I v32;v32=1;v31=v32;}else{
I v33;v33=8233;I v34;v34=v0==v33;v31=v34;}
I v35;if(v31){
I v36;v36=1;v35=v36;}else{
I v37;v37=8239;I v38;v38=v0==v37;v35=v38;}
I v39;if(v35){
I v40;v40=1;v39=v40;}else{
I v41;v41=8287;I v42;v42=v0==v41;v39=v42;}
I v43;if(v39){
I v44;v44=1;v43=v44;}else{
I v45;v45=12288;I v46;v46=v0==v45;v43=v46;}
I v47;if(v43){
I v48;v48=1;v47=v48;}else{
I v49;v49=65279;I v50;v50=v0==v49;v47=v50;}
return v47;stop(4);}
static I f270(I v0){
I v1;v1=32;I v2;v2=v0<v1;I v3;if(v2){
I v4;v4=1;v3=v4;}else{
I v5;v5=127;I v6;v6=v0>=v5;I v7;if(v6){
I v8;v8=159;I v9;v9=v0<=v8;v7=v9;}else{
I v10;v10=0;v7=v10;}
v3=v7;}
I v11;if(v3){
I v12;v12=1;v11=v12;}else{
I v13;v13=8232;I v14;v14=v0>=v13;I v15;if(v14){
I v16;v16=8238;I v17;v17=v0<=v16;v15=v17;}else{
I v18;v18=0;v15=v18;}
v11=v15;}
I v19;if(v11){
I v20;v20=1;v19=v20;}else{
I v21;v21=8294;I v22;v22=v0>=v21;I v23;if(v22){
I v24;v24=8297;I v25;v25=v0<=v24;v23=v25;}else{
I v26;v26=0;v23=v26;}
v19=v23;}
return v19;stop(4);}
static void f271(I v0,I v1){
I v2;I v3;v3=indexOf(v1,196608);I v4;v4=a3[v3];v2=v4;
I v5;I v6;v6=indexOf(v1,196608);I v7;v7=a5[v6];I v8;v8=(I)((U)v2+v7);v5=v8;
I v9;I v10;v10=-1;v9=v10;
I v11;I v12;v12=-1;v11=v12;
I v13;I v14;v14=0;v13=v14;
I v15;I v16;v16=0;v15=v16;
for(;;){
I v17;v17=v2<v5;I v18;v18=!(v17);if(v18)break;
{I v19;v19=v2;
I v20;I v21;v21=indexOf(v2,1048576);I v22;v22=a7[v21];v20=v22;
I v23;v23=1;I v24;v24=(I)((U)v2+v23);v2=v24;
I v25;v25=128;I v26;v26=v20>=v25;if(v26){
I v27;I v28;v28=224;I v29;v29=v20<v28;I v30;if(v29){
I v31;v31=1;v30=v31;}else{
I v32;v32=240;I v33;v33=v20<v32;I v34;if(v33){
I v35;v35=2;v34=v35;}else{
I v36;v36=3;v34=v36;}
v30=v34;}
v27=v30;
I v37;v37=194;I v38;v38=v20<v37;I v39;if(v38){
I v40;v40=1;v39=v40;}else{
I v41;v41=244;I v42;v42=v20>v41;v39=v42;}
I v43;if(v39){
I v44;v44=1;v43=v44;}else{
I v45;v45=(I)((U)v2+v27);I v46;v46=v45>v5;v43=v46;}
if(v43){
I v47;v47=2404;I v48;v48=f1(v47,v1);
return;
}

I v49;v49=63;I v50;v50=(I)((U)v49>>(v27&31));I v51;v51=v20&v50;v20=v51;
I v52;I v53;I v54;v54=0;v52=v54;v53=v27;for(;;){
I v55;v55=v52>=v53;if(v55)break;
{I v56;I v57;v57=indexOf(v2,1048576);I v58;v58=a7[v57];v56=v58;
I v59;v59=192;I v60;v60=v56&v59;I v61;v61=128;I v62;v62=v60!=v61;if(v62){
I v63;v63=2404;I v64;v64=f1(v63,v1);
return;
}

I v65;v65=6;I v66;v66=(I)((U)v20<<(v65&31));I v67;v67=63;I v68;v68=v56&v67;I v69;v69=v66|v68;v20=v69;
I v70;v70=1;I v71;v71=(I)((U)v2+v70);v2=v71;
}next152:;
I v72;v72=1;I v73;v73=(I)((U)v52+v72);v52=v73;}

I v74;v74=2;I v75;v75=v27==v74;I v76;if(v75){
I v77;v77=2048;I v78;v78=v20<v77;v76=v78;}else{
I v79;v79=0;v76=v79;}
I v80;if(v76){
I v81;v81=1;v80=v81;}else{
I v82;v82=3;I v83;v83=v27==v82;I v84;if(v83){
I v85;v85=65536;I v86;v86=v20<v85;v84=v86;}else{
I v87;v87=0;v84=v87;}
v80=v84;}
I v88;if(v80){
I v89;v89=1;v88=v89;}else{
I v90;v90=1114111;I v91;v91=v20>v90;v88=v91;}
I v92;if(v88){
I v93;v93=1;v92=v93;}else{
I v94;v94=55296;I v95;v95=v20>=v94;I v96;if(v95){
I v97;v97=57343;I v98;v98=v20<=v97;v96=v98;}else{
I v99;v99=0;v96=v99;}
v92=v96;}
if(v92){
I v100;v100=2404;I v101;v101=f1(v100,v1);
return;
}

}

I v102;I v103;v103=f269(v20);v102=v103;
I v104;v104=0;I v105;v105=v9<v104;if(v105){
if(v102){
goto next151;
}

v9=v19;
}

I v106;v106=65535;I v107;v107=v20>v106;I v108;if(v107){
I v109;v109=2;v108=v109;}else{
I v110;v110=1;v108=v110;}
I v111;v111=(I)((U)v13+v108);v13=v111;
I v112;if(v15){
I v113;v113=1;v112=v113;}else{
I v114;v114=f270(v20);v112=v114;}
v15=v112;
I v115;v115=!(v102);if(v115){
I v116;if(v15){
I v117;v117=1;v116=v117;}else{
I v118;v118=100;I v119;v119=v13>v118;v116=v119;}
if(v116){
I v120;v120=2404;I v121;v121=f1(v120,v1);
return;
}

v11=v2;
}

}next151:;
}

I v122;v122=0;I v123;v123=v9<v122;if(v123){
I v124;v124=2404;I v125;v125=f1(v124,v1);
return;
}

I v126;I v127;I v128;v128=0;v126=v128;v127=v0;for(;;){
I v129;v129=v126>=v127;if(v129)break;
{I v130;I v131;v131=indexOf(v126,32);I v132;v132=a126[v131];v130=v132;
I v133;v133=indexOf(v126,32);I v134;v134=a127[v133];I v135;v135=(I)((U)v134-v130);I v136;v136=(I)((U)v11-v9);I v137;v137=v135!=v136;if(v137){
goto next153;
}

I v138;I v139;v139=1;v138=v139;
I v140;I v141;I v142;v142=0;v140=v142;I v143;v143=(I)((U)v11-v9);v141=v143;for(;;){
I v144;v144=v140>=v141;if(v144)break;
{I v145;v145=(I)((U)v9+v140);I v146;v146=indexOf(v145,1048576);I v147;v147=a7[v146];I v148;v148=(I)((U)v130+v140);I v149;v149=indexOf(v148,1048576);I v150;v150=a7[v149];I v151;v151=v147!=v150;if(v151){
I v152;v152=0;v138=v152;
break;
}

}next154:;
I v153;v153=1;I v154;v154=(I)((U)v140+v153);v140=v154;}

if(v138){
I v155;v155=2405;I v156;v156=f1(v155,v1);
return;
}

}next153:;
I v157;v157=1;I v158;v158=(I)((U)v126+v157);v126=v158;}

I v159;v159=indexOf(v0,32);a125[v159]=v1;
I v160;v160=indexOf(v0,32);a126[v160]=v9;
I v161;v161=indexOf(v0,32);a127[v161]=v11;
}
static I f272(I v0){
I v1;I v2;v2=indexOf(v0,196608);I v3;v3=a3[v2];v1=v3;
I v4;I v5;v5=indexOf(v0,196608);I v6;v6=a4[v5];I v7;v7=(I)((U)v6-v1);v4=v7;
I v8;v8=4;I v9;v9=v4==v8;I v10;if(v9){
I v11;v11=(U)v1>1048572?0:!memcmp(a0+v1,(const uint8_t[]){112,108,111,116,0},4);I v12;if(v11){
I v13;v13=1;v12=v13;}else{
I v14;v14=(U)v1>1048572?0:!memcmp(a0+v1,(const uint8_t[]){98,97,114,115,0},4);v12=v14;}
v10=v12;}else{
I v15;v15=0;v10=v15;}
if(v10){
I v16;v16=1;return v16;
}

I v17;v17=4;I v18;v18=v4==v17;I v19;if(v18){
I v20;v20=(U)v1>1048572?0:!memcmp(a0+v1,(const uint8_t[]){112,97,116,104,0},4);v19=v20;}else{
I v21;v21=0;v19=v21;}
I v22;if(v19){
I v23;v23=1;v22=v23;}else{
I v24;v24=7;I v25;v25=v4==v24;I v26;if(v25){
I v27;v27=(U)v1>1048569?0:!memcmp(a0+v1,(const uint8_t[]){115,99,97,116,116,101,114,0},7);v26=v27;}else{
I v28;v28=0;v26=v28;}
v22=v26;}
if(v22){
I v29;v29=2;return v29;
}

I v30;v30=7;I v31;v31=v4==v30;I v32;if(v31){
I v33;v33=(U)v1>1048569?0:!memcmp(a0+v1,(const uint8_t[]){104,101,97,116,109,97,112,0},7);v32=v33;}else{
I v34;v34=0;v32=v34;}
if(v32){
I v35;v35=3;return v35;
}

I v36;v36=2402;I v37;v37=f1(v36,v0);return v37;
stop(4);}
static void f273(void){
I v0;v0=g61;I v1;v1=32;I v2;v2=v0==v1;if(v2){
I v3;v3=2403;I v4;v4=f2(v3);
return;
}

I v5;v5=g7;I v6;v6=1;I v7;v7=(I)((U)v5+v6);g7=v7;
I v8;I v9;v9=g7;v8=v9;
I v10;v10=258;I v11;v11=f5(v10);I v12;v12=!(v11);if(v12){
I v13;v13=2401;I v14;v14=f2(v13);
return;
}

I v15;v15=g61;f271(v15,v8);
I v16;v16=61;f6(v16);
I v17;I v18;v18=f7();v17=v18;
I v19;I v20;v20=f272(v17);v19=v20;
I v21;v21=40;f6(v21);
I v22;v22=g0;I v23;v23=0;I v24;v24=v22!=v23;if(v24){
return;
}

I v25;v25=g61;I v26;v26=indexOf(v25,32);a128[v26]=v17;
I v27;v27=g61;I v28;v28=indexOf(v27,32);I v29;v29=2;I v30;v30=low(v19,v29);a131[v28]=v30;
I v31;v31=g61;I v32;v32=indexOf(v31,32);I v33;v33=g7;a130[v32]=v33;
I v34;v34=g61;I v35;v35=indexOf(v34,32);I v36;v36=0;a133[v35]=v36;
I v37;v37=g61;I v38;v38=indexOf(v37,32);I v39;v39=0;a134[v38]=v39;
I v40;v40=g61;I v41;v41=indexOf(v40,32);I v42;v42=0;a132[v41]=v42;
I v43;v43=g61;I v44;v44=1;I v45;v45=(I)((U)v43+v44);g61=v45;
I v46;I v47;v47=1;v46=v47;
for(;;){
I v48;v48=0;I v49;v49=v46>v48;I v50;v50=!(v49);if(v50)break;
{I v51;v51=f4();I v52;v52=0;I v53;v53=v51==v52;if(v53){
I v54;v54=8004;I v55;v55=f2(v54);
return;
}

I v56;v56=f4();I v57;v57=40;I v58;v58=v56==v57;if(v58){
I v59;v59=1;I v60;v60=(I)((U)v46+v59);v46=v60;
}

I v61;v61=f4();I v62;v62=41;I v63;v63=v61==v62;if(v63){
I v64;v64=1;I v65;v65=(I)((U)v46-v64);v46=v65;
}

I v66;v66=g7;I v67;v67=1;I v68;v68=(I)((U)v66+v67);g7=v68;
}next155:;
}

I v69;v69=g61;I v70;v70=1;I v71;v71=(I)((U)v69-v70);I v72;v72=indexOf(v71,32);I v73;v73=g7;a129[v72]=v73;
}
static I f274(I v0,I v1){
I v2;I v3;v3=indexOf(v1,196608);I v4;v4=a3[v3];v2=v4;
I v5;I v6;v6=indexOf(v1,196608);I v7;v7=a4[v6];I v8;v8=(I)((U)v7-v2);v5=v8;
I v9;v9=294;I v10;v10=v0==v9;if(v10){
I v11;v11=4;I v12;v12=v5==v11;I v13;if(v12){
I v14;v14=(U)v2>1048572?0:!memcmp(a0+v2,(const uint8_t[]){98,105,97,115,0},4);I v15;if(v14){
I v16;v16=1;v15=v16;}else{
I v17;v17=(U)v2>1048572?0:!memcmp(a0+v2,(const uint8_t[]){103,114,97,100,0},4);v15=v17;}
v13=v15;}else{
I v18;v18=0;v13=v18;}
I v19;if(v13){
I v20;v20=1;v19=v20;}else{
I v21;v21=5;I v22;v22=v5==v21;I v23;if(v22){
I v24;v24=(U)v2>1048571?0:!memcmp(a0+v2,(const uint8_t[]){105,110,112,117,116,0},5);v23=v24;}else{
I v25;v25=0;v23=v25;}
v19=v23;}
I v26;if(v19){
I v27;v27=1;v26=v27;}else{
I v28;v28=6;I v29;v29=v5==v28;I v30;if(v29){
I v31;v31=(U)v2>1048570?0:!memcmp(a0+v2,(const uint8_t[]){116,97,114,103,101,116,0},6);I v32;if(v31){
I v33;v33=1;v32=v33;}else{
I v34;v34=(U)v2>1048570?0:!memcmp(a0+v2,(const uint8_t[]){111,117,116,112,117,116,0},6);v32=v34;}
v30=v32;}else{
I v35;v35=0;v30=v35;}
v26=v30;}
I v36;if(v26){
I v37;v37=1;v36=v37;}else{
I v38;v38=7;I v39;v39=v5==v38;I v40;if(v39){
I v41;v41=(U)v2>1048569?0:!memcmp(a0+v2,(const uint8_t[]){119,101,105,103,104,116,115,0},7);v40=v41;}else{
I v42;v42=0;v40=v42;}
v36=v40;}
return v36;
}

I v43;v43=293;I v44;v44=v0==v43;I v45;if(v44){
I v46;v46=1;v45=v46;}else{
I v47;v47=292;I v48;v48=v0==v47;v45=v48;}
if(v45){
I v49;v49=5;I v50;v50=v5==v49;I v51;if(v50){
I v52;v52=(U)v2>1048571?0:!memcmp(a0+v2,(const uint8_t[]){99,101,108,108,115,0},5);v51=v52;}else{
I v53;v53=0;v51=v53;}
I v54;if(v51){
I v55;v55=1;v54=v55;}else{
I v56;v56=292;I v57;v57=v0==v56;I v58;if(v57){
I v59;v59=7;I v60;v60=v5==v59;v58=v60;}else{
I v61;v61=0;v58=v61;}
I v62;if(v58){
I v63;v63=(U)v2>1048569?0:!memcmp(a0+v2,(const uint8_t[]){100,101,110,115,105,116,121,0},7);v62=v63;}else{
I v64;v64=0;v62=v64;}
v54=v62;}
return v54;
}

I v65;v65=296;I v66;v66=v0==v65;I v67;if(v66){
I v68;v68=5;I v69;v69=v5==v68;v67=v69;}else{
I v70;v70=0;v67=v70;}
I v71;if(v67){
I v72;v72=(U)v2>1048571?0:!memcmp(a0+v2,(const uint8_t[]){98,121,116,101,115,0},5);v71=v72;}else{
I v73;v73=0;v71=v73;}
return v71;
stop(4);}
static I f275(I v0,I v1){
I v2;I v3;v3=f18(v0);v2=v3;
I v4;I v5;v5=0;I v6;v6=v1==v5;I v7;if(v6){
v7=v0;}else{
v7=v1;}
v4=v7;
I v8;v8=0;I v9;v9=v2==v8;I v10;if(v9){
I v11;v11=1;v10=v11;}else{
I v12;v12=indexOf(v2,32768);I v13;v13=a8[v12];I v14;v14=indexOf(v13,196608);I v15;v15=a3[v14];I v16;v16=g30;I v17;v17=v15>=v16;v10=v17;}
if(v10){
I v18;v18=2406;I v19;v19=f1(v18,v4);return v19;
}

I v20;I v21;v21=indexOf(v2,32768);I v22;v22=a10[v21];v20=v22;
I v23;v23=0;I v24;v24=v1==v23;if(v24){
I v25;v25=304;I v26;v26=v20==v25;I v27;if(v26){
I v28;v28=1;v27=v28;}else{
I v29;v29=295;I v30;v30=v20==v29;v27=v30;}
if(v27){
I v31;v31=indexOf(v2,32768);I v32;v32=a12[v31];return v32;
}

}else{
I v33;v33=305;I v34;v34=v20==v33;if(v34){
I v35;I v36;v36=indexOf(v2,32768);I v37;v37=a12[v36];v35=v37;
I v38;I v39;v38=v35;I v40;v40=indexOf(v2,32768);I v41;v41=a15[v40];I v42;v42=(I)((U)v35+v41);v39=v42;for(;;){
I v43;v43=v38>=v39;if(v43)break;
{I v44;v44=indexOf(v38,8192);I v45;v45=a32[v44];I v46;v46=f8(v45,v1);if(v46){
return v38;
}

}next156:;
I v47;v47=1;I v48;v48=(I)((U)v38+v47);v38=v48;}

}else{
I v49;v49=f274(v20,v1);if(v49){
I v50;I v51;v51=f150(v2,v1);v50=v51;
I v52;v52=0;I v53;v53=v50!=v52;if(v53){
I v54;I v55;v55=f18(v50);v54=v55;
I v56;v56=0;I v57;v57=v54!=v56;I v58;if(v57){
I v59;v59=indexOf(v54,32768);I v60;v60=a10[v59];I v61;v61=304;I v62;v62=v60==v61;v58=v62;}else{
I v63;v63=0;v58=v63;}
if(v58){
I v64;v64=indexOf(v54,32768);I v65;v65=a12[v64];return v65;
}

}

}
}
}

I v66;v66=2406;I v67;v67=f1(v66,v4);return v67;
stop(4);}
static void f276(I v0,I v1){
I v2;I v3;v3=f7();v2=v3;
I v4;I v5;v5=46;I v6;v6=f5(v5);I v7;if(v6){
I v8;v8=f7();v7=v8;}else{
I v9;v9=0;v7=v9;}
v4=v7;
I v10;v10=g0;I v11;v11=0;I v12;v12=v10!=v11;if(v12){
return;
}

I v13;I v14;v14=f275(v2,v4);v13=v14;
I v15;v15=g0;I v16;v16=0;I v17;v17=v15!=v16;if(v17){
return;
}

I v18;I v19;v19=0;I v20;v20=v4==v19;I v21;if(v20){
v21=v2;}else{
v21=v4;}
v18=v21;
I v22;v22=indexOf(v13,8192);I v23;v23=a38[v22];I v24;v24=0;I v25;v25=v23!=v24;if(v25){
I v26;v26=2406;I v27;v27=f1(v26,v18);
return;
}

I v28;I v29;v29=indexOf(v13,8192);I v30;v30=a34[v29];v28=v30;
I v31;v31=0;I v32;v32=v1!=v31;I v33;if(v32){
I v34;v34=indexOf(v0,32);I v35;v35=a132[v34];I v36;v36=v35!=v28;v33=v36;}else{
I v37;v37=0;v33=v37;}
if(v33){
I v38;v38=2407;I v39;v39=f1(v38,v18);
return;
}

I v40;I v41;v41=2;I v42;v42=(I)((U)v41*v0);I v43;v43=(I)((U)v42+v1);v40=v43;
I v44;v44=indexOf(v40,64);a135[v44]=v2;
I v45;v45=indexOf(v40,64);a136[v45]=v4;
I v46;v46=indexOf(v40,64);I v47;v47=f18(v2);I v48;v48=indexOf(v47,32768);I v49;v49=a10[v48];I v50;v50=305;I v51;v51=v49==v50;I v52;if(v51){
I v53;v53=46;v52=v53;}else{
I v54;v54=95;v52=v54;}
a137[v46]=v52;
I v55;v55=indexOf(v0,32);a132[v55]=v28;
}
static I f277(I v0,I v1){
I v2;I v3;v2=v0;v3=v1;for(;;){
I v4;v4=v2>=v3;if(v4)break;
{I v5;v5=indexOf(v2,196608);I v6;v6=a2[v5];I v7;v7=256;I v8;v8=v6!=v7;I v9;if(v8){
I v10;v10=1;v9=v10;}else{
I v11;v11=1;I v12;v12=(I)((U)v2-v11);I v13;v13=indexOf(v12,196608);I v14;v14=a2[v13];I v15;v15=46;I v16;v16=v14==v15;v9=v16;}
if(v9){
goto next157;
}

I v17;I v18;v18=f18(v2);v17=v18;
I v19;v19=0;I v20;v20=v17==v19;if(v20){
goto next157;
}

I v21;v21=indexOf(v17,32768);I v22;v22=a8[v21];I v23;v23=indexOf(v22,196608);I v24;v24=a3[v23];I v25;v25=g30;I v26;v26=v24>=v25;I v27;if(v26){
I v28;v28=1;v27=v28;}else{
I v29;v29=indexOf(v17,32768);I v30;v30=a138[v29];I v31;v31=0;I v32;v32=v30==v31;v27=v32;}
if(v27){
I v33;v33=0;return v33;
}

I v34;v34=indexOf(v17,32768);I v35;v35=a10[v34];I v36;v36=302;I v37;v37=v35==v36;if(v37){
goto next157;
}

I v38;v38=2;I v39;v39=(I)((U)v2+v38);I v40;v40=v39>=v1;I v41;if(v40){
I v42;v42=1;v41=v42;}else{
I v43;v43=1;I v44;v44=(I)((U)v2+v43);I v45;v45=indexOf(v44,196608);I v46;v46=a2[v45];I v47;v47=46;I v48;v48=v46!=v47;v41=v48;}
if(v41){
I v49;v49=0;return v49;
}

I v50;v50=f223(v17);if(v50){
I v51;I v52;v52=2;I v53;v53=(I)((U)v2+v52);I v54;v54=indexOf(v53,196608);I v55;v55=a3[v54];v51=v55;
I v56;v56=2;I v57;v57=(I)((U)v2+v56);I v58;v58=indexOf(v57,196608);I v59;v59=a4[v58];I v60;v60=(I)((U)v59-v51);I v61;v61=8;I v62;v62=v60!=v61;I v63;if(v62){
I v64;v64=1;v63=v64;}else{
I v65;v65=(U)v51>1048568?0:!memcmp(a0+v51,(const uint8_t[]){99,97,112,97,99,105,116,121,0},8);I v66;v66=!(v65);v63=v66;}
if(v63){
I v67;v67=0;return v67;
}

}

}next157:;
I v68;v68=1;I v69;v69=(I)((U)v2+v68);v2=v69;}

I v70;v70=1;return v70;
stop(4);}
static void f278(I v0,I v1){
I v2;v2=indexOf(v0,32768);I v3;v3=0;a138[v2]=v3;
I v4;I v5;v5=indexOf(v0,32768);I v6;v6=a10[v5];v4=v6;
I v7;I v8;v8=indexOf(v0,32768);I v9;v9=a8[v8];v7=v9;
I v10;v10=f223(v0);if(v10){
I v11;v11=indexOf(v0,32768);I v12;v12=a12[v11];I v13;v13=indexOf(v12,512);I v14;v14=!!a105[v13];if(v14){
return;
}

}else{
I v15;v15=302;I v16;v16=v4!=v15;I v17;if(v16){
I v18;v18=304;I v19;v19=v4!=v18;v17=v19;}else{
I v20;v20=0;v17=v20;}
I v21;if(v17){
I v22;v22=305;I v23;v23=v4!=v22;v21=v23;}else{
I v24;v24=0;v21=v24;}
I v25;if(v21){
I v26;v26=295;I v27;v27=v4!=v26;v25=v27;}else{
I v28;v28=0;v25=v28;}
I v29;if(v25){
I v30;v30=297;I v31;v31=v4!=v30;v29=v31;}else{
I v32;v32=0;v29=v32;}
if(v29){
return;
}
}

I v33;I v34;v34=1;I v35;v35=(I)((U)v7+v34);I v36;v36=indexOf(v35,196608);I v37;v37=a2[v36];I v38;v38=58;I v39;v39=v37==v38;I v40;if(v39){
I v41;v41=4;v40=v41;}else{
I v42;v42=2;v40=v42;}
I v43;v43=(I)((U)v7+v40);v33=v43;
I v44;v44=v1;
I v45;v45=302;I v46;v46=v4!=v45;if(v46){
for(;;){
I v47;v47=v44>v33;I v48;if(v47){
I v49;v49=1;I v50;v50=(I)((U)v44-v49);I v51;v51=indexOf(v50,196608);I v52;v52=a2[v51];I v53;v53=93;I v54;v54=v52!=v53;v48=v54;}else{
I v55;v55=0;v48=v55;}
I v56;v56=!(v48);if(v56)break;
{I v57;v57=1;I v58;v58=(I)((U)v44-v57);v44=v58;
}next158:;
}

I v59;v59=1;I v60;v60=(I)((U)v44-v59);v44=v60;
}

I v61;v61=indexOf(v0,32768);I v62;v62=f277(v33,v44);I v63;v63=toInt(v62);a138[v61]=v63;
}
static I f279(I v0){
I v1;v1=g0;I v2;v2=0;I v3;v3=v1!=v2;if(v3){
I v4;v4=0;return v4;
}

I v5;I v6;v6=g7;v5=v6;
I v7;I v8;v8=1;I v9;v9=f53(v8);v7=v9;
I v10;v10=g0;I v11;v11=0;I v12;v12=v10!=v11;if(v12){
I v13;v13=g0;I v14;v14=8011;I v15;v15=v13==v14;I v16;if(v15){
I v17;v17=1;v16=v17;}else{
I v18;v18=g0;I v19;v19=8007;I v20;v20=v18==v19;v16=v20;}
I v21;if(v16){
I v22;v22=1;v21=v22;}else{
I v23;v23=g0;I v24;v24=8006;I v25;v25=v23==v24;v21=v25;}
I v26;if(v21){
I v27;v27=1;v26=v27;}else{
I v28;v28=g0;I v29;v29=8015;I v30;v30=v28==v29;v26=v30;}
I v31;if(v26){
I v32;v32=1;v31=v32;}else{
I v33;v33=g0;I v34;v34=8012;I v35;v35=v33==v34;v31=v35;}
I v36;if(v31){
I v37;v37=1;v36=v37;}else{
I v38;v38=g0;I v39;v39=8009;I v40;v40=v38==v39;v36=v40;}
I v41;if(v36){
I v42;v42=1;v41=v42;}else{
I v43;v43=g0;I v44;v44=8004;I v45;v45=v43==v44;v41=v45;}
if(v41){
I v46;v46=2408;g0=v46;
I v47;v47=indexOf(v0,196608);I v48;v48=a3[v47];g1=v48;
}

I v49;v49=0;return v49;
}

I v50;v50=g7;I v51;v51=f277(v5,v50);I v52;v52=!(v51);if(v52){
I v53;v53=2408;I v54;v54=f1(v53,v0);return v54;
}

I v55;v55=indexOf(v7,8192);D v56;v56=a48[v55];I v57;v57=toInt(v56);return v57;
stop(4);}
static void f280(void){
I v0;v0=!!g26;if(v0){
I v1;v1=0;g26=v1;
I v2;I v3;v3=1;v2=v3;
I v4;I v5;v5=0;v4=v5;
for(;;){
I v6;v6=g8;I v7;v7=v2<=v6;I v8;v8=!(v7);if(v8)break;
{I v9;v9=g61;I v10;v10=v4<v9;I v11;if(v10){
I v12;v12=indexOf(v4,32);I v13;v13=a125[v12];I v14;v14=v2==v13;v11=v14;}else{
I v15;v15=0;v11=v15;}
if(v11){
I v16;v16=indexOf(v4,32);I v17;v17=a129[v16];v2=v17;
I v18;v18=1;I v19;v19=(I)((U)v4+v18);v4=v19;
goto next159;
}

I v20;v20=indexOf(v2,196608);I v21;v21=a2[v20];I v22;v22=258;I v23;v23=v21==v22;I v24;if(v23){
I v25;v25=indexOf(v2,196608);I v26;v26=a5[v25];I v27;v27=64;I v28;v28=v26>=v27;v24=v28;}else{
I v29;v29=0;v24=v29;}
if(v24){
I v30;v30=1;g26=v30;
break;
}

I v31;v31=1;I v32;v32=(I)((U)v2+v31);v2=v32;
}next159:;
}

}

I v33;I v34;v34=g7;v33=v34;
I v35;I v36;I v37;v37=0;v35=v37;I v38;v38=g61;v36=v38;for(;;){
I v39;v39=v35>=v36;if(v39)break;
{I v40;v40=indexOf(v35,32);I v41;v41=a130[v40];g7=v41;
I v42;v42=0;f276(v35,v42);
I v43;v43=g0;I v44;v44=0;I v45;v45=v43!=v44;if(v45){
return;
}

I v46;I v47;v47=indexOf(v35,32);I v48;v48=a128[v47];v46=v48;
I v49;I v50;v50=f272(v46);v49=v50;
I v51;v51=2;I v52;v52=v49==v51;if(v52){
I v53;v53=44;f6(v53);
I v54;v54=1;f276(v35,v54);
}else{
I v55;v55=3;I v56;v56=v49==v55;if(v56){
I v57;v57=indexOf(v35,32);I v58;v58=1;a131[v57]=v58;
I v59;v59=44;f6(v59);
I v60;I v61;v61=f279(v46);v60=v61;
I v62;v62=44;f6(v62);
I v63;I v64;v64=f279(v46);v63=v64;
I v65;I v66;v66=indexOf(v35,32);I v67;v67=a132[v66];v65=v67;
I v68;v68=1;I v69;v69=v60<v68;I v70;if(v69){
I v71;v71=1;v70=v71;}else{
I v72;v72=1;I v73;v73=v63<v72;v70=v73;}
I v74;if(v70){
I v75;v75=1;v74=v75;}else{
I v76;v76=v60>v65;v74=v76;}
I v77;if(v74){
I v78;v78=1;v77=v78;}else{
I v79;v79=divide(v65,v60);I v80;v80=v79!=v63;v77=v80;}
I v81;if(v77){
I v82;v82=1;v81=v82;}else{
I v83;v83=remain(v65,v60);I v84;v84=0;I v85;v85=v83!=v84;v81=v85;}
if(v81){
I v86;v86=2408;I v87;v87=f1(v86,v46);
return;
}

I v88;v88=indexOf(v35,32);a133[v88]=v60;
I v89;v89=indexOf(v35,32);a134[v89]=v63;
}
}

I v90;v90=41;f6(v90);
I v91;v91=g0;I v92;v92=0;I v93;v93=v91!=v92;if(v93){
return;
}

}next160:;
I v94;v94=1;I v95;v95=(I)((U)v35+v94);v35=v95;}

g7=v33;
}
static void f281(I v0,I v1){
I v2;I v3;v3=indexOf(v0,64);I v4;v4=a135[v3];v2=v4;
I v5;v5=34;f62(v5);
I v6;I v7;I v8;v8=indexOf(v2,196608);I v9;v9=a3[v8];v6=v9;I v10;v10=indexOf(v2,196608);I v11;v11=a4[v10];v7=v11;for(;;){
I v12;v12=v6>=v7;if(v12)break;
{I v13;v13=indexOf(v6,1048576);I v14;v14=a0[v13];f62(v14);
}next161:;
I v15;v15=1;I v16;v16=(I)((U)v6+v15);v6=v16;}

I v17;I v18;v18=indexOf(v0,64);I v19;v19=a136[v18];v17=v19;
I v20;v20=0;I v21;v21=v17!=v20;if(v21){
f62(v1);
I v22;I v23;I v24;v24=indexOf(v17,196608);I v25;v25=a3[v24];v22=v25;I v26;v26=indexOf(v17,196608);I v27;v27=a4[v26];v23=v27;for(;;){
I v28;v28=v22>=v23;if(v28)break;
{I v29;v29=indexOf(v22,1048576);I v30;v30=a0[v29];f62(v30);
}next162:;
I v31;v31=1;I v32;v32=(I)((U)v22+v31);v22=v32;}

}

I v33;v33=34;f62(v33);
}
static void f282(void){
I v0;v0=g61;I v1;v1=0;I v2;v2=v0==v1;if(v2){
return;
}

I v3;v3=g3;I v4;v4=(U)v3>8388598?-1:(memcpy(a1+v3,(const uint8_t[]){44,34,118,105,101,119,115,34,58,91,0},10),v3+10);f88(v4);
I v5;I v6;I v7;v7=0;v5=v7;I v8;v8=g61;v6=v8;for(;;){
I v9;v9=v5>=v6;if(v9)break;
{f326(v5);
I v10;v10=g3;I v11;v11=(U)v10>8388600?-1:(memcpy(a1+v10,(const uint8_t[]){123,34,107,105,110,100,34,58,0},8),v10+8);f88(v11);
I v12;v12=indexOf(v5,32);I v13;v13=a128[v12];f327(v13);
I v14;v14=g3;I v15;v15=(U)v14>8388598?-1:(memcpy(a1+v14,(const uint8_t[]){44,34,116,105,116,108,101,34,58,34,0},10),v14+10);f88(v15);
I v16;I v17;I v18;v18=indexOf(v5,32);I v19;v19=a126[v18];v16=v19;I v20;v20=indexOf(v5,32);I v21;v21=a127[v20];v17=v21;for(;;){
I v22;v22=v16>=v17;if(v22)break;
{I v23;I v24;v24=indexOf(v16,1048576);I v25;v25=a7[v24];v23=v25;
I v26;v26=34;I v27;v27=v23==v26;I v28;if(v27){
I v29;v29=1;v28=v29;}else{
I v30;v30=92;I v31;v31=v23==v30;v28=v31;}
if(v28){
I v32;v32=92;f62(v32);
}

f62(v23);
}next164:;
I v33;v33=1;I v34;v34=(I)((U)v16+v33);v16=v34;}

I v35;v35=g3;I v36;v36=(U)v35>8388598?-1:(memcpy(a1+v35,(const uint8_t[]){34,44,34,99,111,117,110,116,34,58,0},10),v35+10);f88(v36);
I v37;v37=indexOf(v5,32);I v38;v38=a132[v37];f90(v38);
I v39;v39=g3;I v40;v40=(U)v39>8388595?-1:(memcpy(a1+v39,(const uint8_t[]){44,34,99,104,97,110,110,101,108,115,34,58,91,0},13),v39+13);f88(v40);
I v41;I v42;I v43;v43=0;v41=v43;I v44;v44=indexOf(v5,32);I v45;v45=a131[v44];v42=v45;for(;;){
I v46;v46=v41>=v42;if(v46)break;
{I v47;I v48;v48=2;I v49;v49=(I)((U)v48*v5);I v50;v50=(I)((U)v49+v41);v47=v50;
f326(v41);
I v51;v51=g3;I v52;v52=(U)v51>8388601?-1:(memcpy(a1+v51,(const uint8_t[]){123,34,107,101,121,34,58,0},7),v51+7);f88(v52);
I v53;v53=indexOf(v47,64);I v54;v54=a137[v53];f281(v47,v54);
I v55;v55=g3;I v56;v56=(U)v55>8388599?-1:(memcpy(a1+v55,(const uint8_t[]){44,34,108,97,98,101,108,34,58,0},9),v55+9);f88(v56);
I v57;v57=46;f281(v47,v57);
I v58;v58=125;f62(v58);
}next165:;
I v59;v59=1;I v60;v60=(I)((U)v41+v59);v41=v60;}

I v61;v61=93;f62(v61);
I v62;v62=indexOf(v5,32);I v63;v63=a133[v62];I v64;v64=0;I v65;v65=v63!=v64;if(v65){
I v66;v66=g3;I v67;v67=(U)v66>8388599?-1:(memcpy(a1+v66,(const uint8_t[]){44,34,119,105,100,116,104,34,58,0},9),v66+9);f88(v67);
I v68;v68=indexOf(v5,32);I v69;v69=a133[v68];f90(v69);
I v70;v70=g3;I v71;v71=(U)v70>8388598?-1:(memcpy(a1+v70,(const uint8_t[]){44,34,104,101,105,103,104,116,34,58,0},10),v70+10);f88(v71);
I v72;v72=indexOf(v5,32);I v73;v73=a134[v72];f90(v73);
}

I v74;v74=125;f62(v74);
}next163:;
I v75;v75=1;I v76;v76=(I)((U)v5+v75);v5=v76;}

I v77;v77=93;f62(v77);
}
static void f283(I v0,I v1){
f147(v0);
I v2;v2=g3;I v3;v3=(U)v2>8388602?-1:(memcpy(a1+v2,(const uint8_t[]){98,121,116,101,115,91,0},6),v2+6);f88(v3);
f90(v1);
I v4;v4=93;f62(v4);
}
static I f284(I v0,I v1,I v2){
I v3;v3=v0;I v4;I v5;v5=0;I v6;v6=v3==v5;if(v6){
I v7;v7=86;v4=v7;}else{
I v8;v8=1;I v9;v9=v3==v8;if(v9){
I v10;v10=89;v4=v10;}else{
I v11;v11=2;I v12;v12=v3==v11;if(v12){
I v13;v13=1;v4=v13;}else{
I v14;v14=3;I v15;v15=v3==v14;if(v15){
v4=v1;}else{
I v16;v16=4;I v17;v17=v3==v16;if(v17){
I v18;v18=255;I v19;v19=v2&v18;v4=v19;}else{
I v20;v20=8;I v21;v21=(I)((U)v2>>(v20&31));v4=v21;}
}
}
}
}
return v4;
stop(4);}
static void f285(I v0){
I v1;v1=g3;I v2;v2=(U)v1>8388603?-1:(memcpy(a1+v1,(const uint8_t[]){108,111,99,97,108,0},5),v1+5);f88(v2);
f90(v0);
}
static void f286(I v0){
I v1;v1=g3;I v2;v2=(U)v1>8388605?-1:(memcpy(a1+v1,(const uint8_t[]){97,114,103,0},3),v1+3);f88(v2);
f90(v0);
}
static void f287(I v0,I v1,I v2,I v3){
I v4;v4=g3;I v5;v5=(U)v4>8388601?-1:(memcpy(a1+v4,(const uint8_t[]){98,117,102,102,101,114,32,0},7),v4+7);f88(v5);
f147(v0);
I v6;v6=g3;I v7;v7=(U)v6>8388597?-1:(memcpy(a1+v6,(const uint8_t[]){98,121,116,101,115,58,98,121,116,101,91,0},11),v6+11);f88(v7);
f90(v3);
I v8;v8=g3;I v9;v9=(U)v8>8388600?-1:(memcpy(a1+v8,(const uint8_t[]){93,10,99,111,110,115,116,32,0},8),v8+8);f88(v9);
f147(v0);
I v10;v10=g3;I v11;v11=(U)v10>8388603?-1:(memcpy(a1+v10,(const uint8_t[]){115,105,122,101,61,0},5),v10+5);f88(v11);
f90(v3);
f89();
I v12;I v13;I v14;v14=0;v12=v14;v13=v2;for(;;){
I v15;v15=v12>=v13;if(v15)break;
{I v16;v16=g3;I v17;v17=(U)v16>8388602?-1:(memcpy(a1+v16,(const uint8_t[]){115,116,97,116,101,32,0},6),v16+6);f88(v17);
f147(v0);
I v18;v18=indexOf(v12,128);I v19;v19=a139[v18];f146(v19);
I v20;v20=58;f62(v20);
I v21;v21=indexOf(v12,128);I v22;v22=a140[v21];f152(v22);
I v23;v23=indexOf(v12,128);I v24;v24=a140[v23];I v25;v25=2;I v26;v26=v24==v25;if(v26){
I v27;v27=g3;I v28;v28=(U)v27>8388601?-1:(memcpy(a1+v27,(const uint8_t[]){61,102,97,108,115,101,10,0},7),v27+7);f88(v28);
}else{
I v29;v29=g3;I v30;v30=(U)v29>8388605?-1:(memcpy(a1+v29,(const uint8_t[]){61,48,10,0},3),v29+3);f88(v30);
}

}next166:;
I v31;v31=1;I v32;v32=(I)((U)v12+v31);v12=v32;}

I v33;v33=g3;I v34;v34=(U)v33>8388601?-1:(memcpy(a1+v33,(const uint8_t[]){112,117,98,32,102,110,32,0},7),v33+7);f88(v34);
f147(v0);
I v35;v35=g3;I v36;v36=(U)v35>8388603?-1:(memcpy(a1+v35,(const uint8_t[]){112,97,99,107,40,0},5),v35+5);f88(v36);
I v37;I v38;I v39;v39=0;v37=v39;v38=v2;for(;;){
I v40;v40=v37>=v38;if(v40)break;
{I v41;v41=0;I v42;v42=v37!=v41;if(v42){
I v43;v43=44;f62(v43);
}

f286(v37);
I v44;v44=58;f62(v44);
I v45;v45=indexOf(v37,128);I v46;v46=a140[v45];f152(v46);
}next167:;
I v47;v47=1;I v48;v48=(I)((U)v37+v47);v37=v48;}

I v49;v49=g3;I v50;v50=(U)v49>8388600?-1:(memcpy(a1+v49,(const uint8_t[]){41,45,62,105,110,116,123,10,0},8),v49+8);f88(v50);
I v51;I v52;I v53;v53=0;v51=v53;v52=v2;for(;;){
I v54;v54=v51>=v52;if(v54)break;
{I v55;v55=indexOf(v51,128);I v56;v56=a140[v55];I v57;v57=6;I v58;v58=v56==v57;if(v58){
I v59;v59=g3;I v60;v60=(U)v59>8388605?-1:(memcpy(a1+v59,(const uint8_t[]){105,102,32,0},3),v59+3);f88(v60);
f286(v51);
I v61;v61=g3;I v62;v62=(U)v61>8388604?-1:(memcpy(a1+v61,(const uint8_t[]){60,48,124,124,0},4),v61+4);f88(v62);
f286(v51);
I v63;v63=g3;I v64;v64=(U)v63>8388593?-1:(memcpy(a1+v63,(const uint8_t[]){62,50,53,53,123,114,101,116,117,114,110,32,48,125,10,0},15),v63+15);f88(v64);
}else{
I v65;v65=indexOf(v51,128);I v66;v66=a140[v65];I v67;v67=3;I v68;v68=v66==v67;if(v68){
I v69;v69=g3;I v70;v70=(U)v69>8388594?-1:(memcpy(a1+v69,(const uint8_t[]){105,102,32,40,102,108,111,97,116,66,105,116,115,40,0},14),v69+14);f88(v70);
f286(v51);
I v71;v71=g3;I v72;v72=(U)v71>8388572?-1:(memcpy(a1+v71,(const uint8_t[]){41,38,48,120,55,102,56,48,48,48,48,48,41,61,61,48,120,55,102,56,48,48,48,48,48,123,114,101,116,117,114,110,32,48,125,10,0},36),v71+36);f88(v72);
}
}

}next168:;
I v73;v73=1;I v74;v74=(I)((U)v51+v73);v51=v74;}

I v75;I v76;I v77;v77=0;v75=v77;I v78;v78=6;v76=v78;for(;;){
I v79;v79=v75>=v76;if(v79)break;
{f283(v0,v75);
I v80;v80=61;f62(v80);
I v81;v81=f284(v75,v1,v3);f90(v81);
f89();
}next169:;
I v82;v82=1;I v83;v83=(I)((U)v75+v82);v75=v83;}

I v84;I v85;I v86;v86=0;v84=v86;v85=v2;for(;;){
I v87;v87=v84>=v85;if(v87)break;
{I v88;I v89;v89=indexOf(v84,128);I v90;v90=a140[v89];v88=v90;
I v91;I v92;I v93;v93=0;v91=v93;I v94;v94=indexOf(v84,128);I v95;v95=a142[v94];v92=v95;for(;;){
I v96;v96=v91>=v92;if(v96)break;
{I v97;v97=indexOf(v84,128);I v98;v98=a141[v97];I v99;v99=(I)((U)v98+v91);f283(v0,v99);
I v100;v100=61;f62(v100);
I v101;v101=3;I v102;v102=v88==v101;if(v102){
I v103;v103=g3;I v104;v104=(U)v103>8388598?-1:(memcpy(a1+v103,(const uint8_t[]){102,108,111,97,116,66,105,116,115,40,0},10),v103+10);f88(v104);
}

I v105;v105=2;I v106;v106=v88==v105;if(v106){
I v107;v107=g3;I v108;v108=(U)v107>8388604?-1:(memcpy(a1+v107,(const uint8_t[]){105,110,116,40,0},4),v107+4);f88(v108);
}

f286(v84);
I v109;v109=3;I v110;v110=v88==v109;I v111;if(v110){
I v112;v112=1;v111=v112;}else{
I v113;v113=2;I v114;v114=v88==v113;v111=v114;}
if(v111){
I v115;v115=41;f62(v115);
}

I v116;v116=0;I v117;v117=v91!=v116;if(v117){
I v118;v118=g3;I v119;v119=(U)v118>8388605?-1:(memcpy(a1+v118,(const uint8_t[]){62,62,62,0},3),v118+3);f88(v119);
I v120;v120=8;I v121;v121=(I)((U)v120*v91);f90(v121);
}

f89();
}next171:;
I v122;v122=1;I v123;v123=(I)((U)v91+v122);v91=v123;}

}next170:;
I v124;v124=1;I v125;v125=(I)((U)v84+v124);v84=v125;}

I v126;v126=g3;I v127;v127=(U)v126>8388601?-1:(memcpy(a1+v126,(const uint8_t[]){114,101,116,117,114,110,32,0},7),v126+7);f88(v127);
f90(v3);
I v128;v128=g3;I v129;v129=(U)v128>8388599?-1:(memcpy(a1+v128,(const uint8_t[]){125,10,112,117,98,32,102,110,32,0},9),v128+9);f88(v129);
f147(v0);
I v130;v130=g3;I v131;v131=(U)v130>8388581?-1:(memcpy(a1+v130,(const uint8_t[]){117,110,112,97,99,107,40,110,58,105,110,116,41,45,62,98,111,111,108,123,10,105,102,32,110,33,61,0},27),v130+27);f88(v131);
f90(v3);
I v132;v132=g3;I v133;v133=(U)v132>8388593?-1:(memcpy(a1+v132,(const uint8_t[]){123,114,101,116,117,114,110,32,102,97,108,115,101,125,10,0},15),v132+15);f88(v133);
I v134;I v135;I v136;v136=0;v134=v136;I v137;v137=6;v135=v137;for(;;){
I v138;v138=v134>=v135;if(v138)break;
{I v139;v139=g3;I v140;v140=(U)v139>8388605?-1:(memcpy(a1+v139,(const uint8_t[]){105,102,32,0},3),v139+3);f88(v140);
f283(v0,v134);
I v141;v141=g3;I v142;v142=(U)v141>8388606?-1:(memcpy(a1+v141,(const uint8_t[]){33,61,0},2),v141+2);f88(v142);
I v143;v143=f284(v134,v1,v3);f90(v143);
I v144;v144=g3;I v145;v145=(U)v144>8388593?-1:(memcpy(a1+v144,(const uint8_t[]){123,114,101,116,117,114,110,32,102,97,108,115,101,125,10,0},15),v144+15);f88(v145);
}next172:;
I v146;v146=1;I v147;v147=(I)((U)v134+v146);v134=v147;}

I v148;I v149;I v150;v150=0;v148=v150;v149=v2;for(;;){
I v151;v151=v148>=v149;if(v151)break;
{I v152;I v153;v153=indexOf(v148,128);I v154;v154=a140[v153];v152=v154;
I v155;v155=g3;I v156;v156=(U)v155>8388604?-1:(memcpy(a1+v155,(const uint8_t[]){108,101,116,32,0},4),v155+4);f88(v156);
f285(v148);
I v157;v157=61;f62(v157);
I v158;I v159;I v160;v160=0;v158=v160;I v161;v161=indexOf(v148,128);I v162;v162=a142[v161];v159=v162;for(;;){
I v163;v163=v158>=v159;if(v163)break;
{I v164;v164=0;I v165;v165=v158!=v164;if(v165){
I v166;v166=124;f62(v166);
}

I v167;v167=indexOf(v148,128);I v168;v168=a141[v167];I v169;v169=(I)((U)v168+v158);f283(v0,v169);
I v170;v170=0;I v171;v171=v158!=v170;if(v171){
I v172;v172=g3;I v173;v173=(U)v172>8388606?-1:(memcpy(a1+v172,(const uint8_t[]){60,60,0},2),v172+2);f88(v173);
I v174;v174=8;I v175;v175=(I)((U)v158*v174);f90(v175);
}

}next174:;
I v176;v176=1;I v177;v177=(I)((U)v158+v176);v158=v177;}

f89();
I v178;v178=3;I v179;v179=v152==v178;if(v179){
I v180;v180=g3;I v181;v181=(U)v180>8388604?-1:(memcpy(a1+v180,(const uint8_t[]){105,102,32,40,0},4),v180+4);f88(v181);
f285(v148);
I v182;v182=g3;I v183;v183=(U)v182>8388569?-1:(memcpy(a1+v182,(const uint8_t[]){38,48,120,55,102,56,48,48,48,48,48,41,61,61,48,120,55,102,56,48,48,48,48,48,123,114,101,116,117,114,110,32,102,97,108,115,101,125,10,0},39),v182+39);f88(v183);
}

I v184;v184=2;I v185;v185=v152==v184;if(v185){
I v186;v186=g3;I v187;v187=(U)v186>8388605?-1:(memcpy(a1+v186,(const uint8_t[]){105,102,32,0},3),v186+3);f88(v187);
f285(v148);
I v188;v188=g3;I v189;v189=(U)v188>8388591?-1:(memcpy(a1+v188,(const uint8_t[]){62,49,123,114,101,116,117,114,110,32,102,97,108,115,101,125,10,0},17),v188+17);f88(v189);
}

}next173:;
I v190;v190=1;I v191;v191=(I)((U)v148+v190);v148=v191;}

I v192;I v193;I v194;v194=0;v192=v194;v193=v2;for(;;){
I v195;v195=v192>=v193;if(v195)break;
{f147(v0);
I v196;v196=indexOf(v192,128);I v197;v197=a139[v196];f146(v197);
I v198;v198=61;f62(v198);
I v199;I v200;v200=indexOf(v192,128);I v201;v201=a140[v200];v199=v201;
I v202;v202=3;I v203;v203=v199==v202;if(v203){
I v204;v204=g3;I v205;v205=(U)v204>8388599?-1:(memcpy(a1+v204,(const uint8_t[]){102,114,111,109,66,105,116,115,40,0},9),v204+9);f88(v205);
}

I v206;v206=2;I v207;v207=v199==v206;if(v207){
I v208;v208=g3;I v209;v209=(U)v208>8388603?-1:(memcpy(a1+v208,(const uint8_t[]){98,111,111,108,40,0},5),v208+5);f88(v209);
}

f285(v192);
I v210;v210=3;I v211;v211=v199==v210;I v212;if(v211){
I v213;v213=1;v212=v213;}else{
I v214;v214=2;I v215;v215=v199==v214;v212=v215;}
if(v212){
I v216;v216=41;f62(v216);
}

f89();
}next175:;
I v217;v217=1;I v218;v218=(I)((U)v192+v217);v192=v218;}

I v219;v219=g3;I v220;v220=(U)v219>8388595?-1:(memcpy(a1+v219,(const uint8_t[]){114,101,116,117,114,110,32,116,114,117,101,125,10,0},13),v219+13);f88(v220);
}
static void f288(void){
I v0;I v1;v1=f7();v0=v1;
I v2;I v3;v3=296;I v4;v4=5;I v5;v5=0;I v6;v6=0;I v7;v7=f19(v0,v3,v4,v5,v6);v2=v7;
I v8;v8=91;f6(v8);
I v9;I v10;v10=1;I v11;v11=f53(v10);I v12;v12=indexOf(v11,8192);D v13;v13=a48[v12];I v14;v14=toInt(v13);v9=v14;
I v15;v15=93;f6(v15);
I v16;v16=0;I v17;v17=v9<=v16;I v18;if(v17){
I v19;v19=1;v18=v19;}else{
I v20;v20=255;I v21;v21=v9>v20;v18=v21;}
if(v18){
I v22;v22=8012;I v23;v23=f1(v22,v0);
return;
}

I v24;v24=indexOf(v9,256);I v25;v25=a143[v24];I v26;v26=0;I v27;v27=v25!=v26;if(v27){
I v28;v28=8005;I v29;v29=f1(v28,v0);
return;
}

I v30;v30=indexOf(v9,256);a143[v30]=v0;
I v31;v31=indexOf(v2,32768);a12[v31]=v9;
I v32;v32=123;f6(v32);
I v33;v33=indexOf(v2,32768);I v34;v34=g7;D v35;v35=(D)(v34);a13[v33]=v35;
I v36;I v37;v37=0;v36=v37;
I v38;I v39;v39=6;v38=v39;
for(;;){
I v40;v40=g0;I v41;v41=0;I v42;v42=v40==v41;I v43;if(v42){
I v44;v44=f4();I v45;v45=125;I v46;v46=v44!=v45;v43=v46;}else{
I v47;v47=0;v43=v47;}
I v48;v48=!(v43);if(v48)break;
{I v49;v49=128;I v50;v50=v36==v49;if(v50){
I v51;v51=8002;I v52;v52=f2(v51);
return;
}

I v53;I v54;v54=f7();v53=v54;
I v55;I v56;v56=indexOf(v53,196608);I v57;v57=a3[v56];v55=v57;
I v58;I v59;v59=indexOf(v53,196608);I v60;v60=a4[v59];I v61;v61=(I)((U)v60-v55);v58=v61;
I v62;v62=4;I v63;v63=v58==v62;I v64;if(v63){
I v65;v65=(U)v55>1048572?0:!memcmp(a0+v55,(const uint8_t[]){115,105,122,101,0},4);I v66;if(v65){
I v67;v67=1;v66=v67;}else{
I v68;v68=(U)v55>1048572?0:!memcmp(a0+v55,(const uint8_t[]){112,97,99,107,0},4);v66=v68;}
v64=v66;}else{
I v69;v69=0;v64=v69;}
I v70;if(v64){
I v71;v71=1;v70=v71;}else{
I v72;v72=5;I v73;v73=v58==v72;I v74;if(v73){
I v75;v75=(U)v55>1048571?0:!memcmp(a0+v55,(const uint8_t[]){98,121,116,101,115,0},5);v74=v75;}else{
I v76;v76=0;v74=v76;}
v70=v74;}
I v77;if(v70){
I v78;v78=1;v77=v78;}else{
I v79;v79=6;I v80;v80=v58==v79;I v81;if(v80){
I v82;v82=(U)v55>1048570?0:!memcmp(a0+v55,(const uint8_t[]){117,110,112,97,99,107,0},6);v81=v82;}else{
I v83;v83=0;v81=v83;}
v77=v81;}
I v84;if(v77){
I v85;v85=1;v84=v85;}else{
I v86;v86=9;I v87;v87=v58==v86;I v88;if(v87){
I v89;v89=(U)v55>1048567?0:!memcmp(a0+v55,(const uint8_t[]){95,95,112,114,111,116,111,95,95,0},9);I v90;if(v89){
I v91;v91=1;v90=v91;}else{
I v92;v92=(U)v55>1048567?0:!memcmp(a0+v55,(const uint8_t[]){112,114,111,116,111,116,121,112,101,0},9);v90=v92;}
v88=v90;}else{
I v93;v93=0;v88=v93;}
v84=v88;}
I v94;if(v84){
I v95;v95=1;v94=v95;}else{
I v96;v96=11;I v97;v97=v58==v96;I v98;if(v97){
I v99;v99=(U)v55>1048565?0:!memcmp(a0+v55,(const uint8_t[]){99,111,110,115,116,114,117,99,116,111,114,0},11);v98=v99;}else{
I v100;v100=0;v98=v100;}
v94=v98;}
if(v94){
I v101;v101=8005;I v102;v102=f1(v101,v53);
return;
}

I v103;I v104;I v105;v105=0;v103=v105;v104=v36;for(;;){
I v106;v106=v103>=v104;if(v106)break;
{I v107;v107=indexOf(v103,128);I v108;v108=a139[v107];I v109;v109=f8(v53,v108);if(v109){
I v110;v110=8005;I v111;v111=f1(v110,v53);
return;
}

}next177:;
I v112;v112=1;I v113;v113=(I)((U)v103+v112);v103=v113;}

I v114;v114=58;f6(v114);
I v115;I v116;v116=g7;I v117;v117=indexOf(v116,196608);I v118;v118=a3[v117];v115=v118;
I v119;I v120;v120=6;v119=v120;
I v121;v121=g7;I v122;v122=indexOf(v121,196608);I v123;v123=a4[v122];I v124;v124=(I)((U)v123-v115);I v125;v125=4;I v126;v126=v124==v125;I v127;if(v126){
I v128;v128=(U)v115>1048572?0:!memcmp(a0+v115,(const uint8_t[]){98,121,116,101,0},4);v127=v128;}else{
I v129;v129=0;v127=v129;}
if(v127){
I v130;v130=g7;I v131;v131=1;I v132;v132=(I)((U)v130+v131);g7=v132;
}else{
I v133;v133=0;I v134;v134=f17(v133);v119=v134;
}

I v135;v135=4;I v136;v136=v119==v135;if(v136){
I v137;v137=8007;I v138;v138=f1(v137,v53);
return;
}

I v139;v139=indexOf(v36,128);a139[v139]=v53;
I v140;v140=indexOf(v36,128);a140[v140]=v119;
I v141;v141=indexOf(v36,128);I v142;v142=1;I v143;v143=v119==v142;I v144;if(v143){
I v145;v145=1;v144=v145;}else{
I v146;v146=3;I v147;v147=v119==v146;v144=v147;}
I v148;if(v144){
I v149;v149=4;v148=v149;}else{
I v150;v150=1;v148=v150;}
a142[v141]=v148;
I v151;v151=indexOf(v36,128);a141[v151]=v38;
I v152;v152=indexOf(v36,128);I v153;v153=a142[v152];I v154;v154=(I)((U)v38+v153);v38=v154;
I v155;v155=1;I v156;v156=(I)((U)v36+v155);v36=v156;
I v157;v157=44;I v158;v158=f5(v157);I v159;v159=!(v158);if(v159){
break;
}

}next176:;
}

I v160;v160=125;f6(v160);
I v161;v161=0;I v162;v162=v36==v161;if(v162){
I v163;v163=8004;I v164;v164=f1(v163,v0);
}

I v165;v165=g0;I v166;v166=0;I v167;v167=v165!=v166;if(v167){
return;
}

f287(v0,v9,v36,v38);
f148(v2);
}
static I f289(I v0,D v1){
I v2;v2=!!g4;I v3;v3=!(v2);if(v3){
f73(v0,v1);
I v4;v4=0;return v4;
}

I v5;I v6;v6=f21(v0);v5=v6;
f95(v5);
f96(v0,v1);
I v7;v7=59;f62(v7);
return v5;
stop(4);}
static I f290(I v0){
I v1;v1=!!g4;I v2;v2=!(v1);if(v2){
f79(v0);
}

return v0;
stop(4);}
static void f291(I v0,I v1){
I v2;v2=!!g4;if(v2){
f95(v0);
f93(v1);
I v3;v3=59;f62(v3);
}else{
f80(v0);
}

}
static I f292(I v0){
I v1;I v2;v2=indexOf(v0,32768);I v3;v3=a12[v2];v1=v3;
I v4;v4=indexOf(v0,32768);I v5;v5=a10[v4];I v6;v6=303;I v7;v7=v5!=v6;I v8;if(v7){
I v9;v9=indexOf(v0,32768);I v10;v10=a10[v9];I v11;v11=298;I v12;v12=v10!=v11;v8=v12;}else{
I v13;v13=0;v8=v13;}
if(v8){
I v14;v14=f290(v1);return v14;
}

I v15;I v16;v16=indexOf(v0,32768);I v17;v17=a11[v16];v15=v17;
I v18;v18=!!g4;I v19;v19=!(v18);if(v19){
I v20;v20=35;f62(v20);
f63(v1);
I v21;v21=2;I v22;v22=v15==v21;if(v22){
I v23;v23=69;f62(v23);
I v24;v24=69;f62(v24);
}

I v25;v25=0;return v25;
}

I v26;I v27;v27=f21(v15);v26=v27;
f95(v26);
I v28;v28=2;I v29;v29=v15==v28;if(v29){
I v30;v30=g3;I v31;v31=(U)v30>8388606?-1:(memcpy(a1+v30,(const uint8_t[]){33,33,0},2),v30+2);f88(v31);
}

I v32;v32=103;f62(v32);
f90(v1);
I v33;v33=59;f62(v33);
return v26;
stop(4);}
static void f293(I v0,I v1){
I v2;I v3;v3=indexOf(v0,32768);I v4;v4=a12[v3];v2=v4;
I v5;v5=indexOf(v0,32768);I v6;v6=a10[v5];I v7;v7=303;I v8;v8=v6!=v7;I v9;if(v8){
I v10;v10=indexOf(v0,32768);I v11;v11=a10[v10];I v12;v12=298;I v13;v13=v11!=v12;v9=v13;}else{
I v14;v14=0;v9=v14;}
if(v9){
f291(v2,v1);
}else{
I v15;v15=!!g4;if(v15){
I v16;v16=103;f62(v16);
f90(v2);
I v17;v17=61;f62(v17);
f93(v1);
I v18;v18=59;f62(v18);
}else{
I v19;v19=36;f62(v19);
f63(v2);
}
}

}
static I f294(I v0){
I v1;v1=indexOf(v0,8192);I v2;v2=a45[v1];I v3;v3=0;I v4;v4=v2!=v3;if(v4){
I v5;v5=f158(v0);return v5;
}

I v6;I v7;v7=indexOf(v0,8192);I v8;v8=a43[v7];v6=v8;
I v9;I v10;v10=indexOf(v0,8192);I v11;v11=a44[v10];v9=v11;
I v12;I v13;v13=f307(v6);v12=v13;
I v14;v14=!!g4;I v15;v15=!(v14);if(v15){
I v16;v16=indexOf(v6,8192);I v17;v17=!!a49[v16];f83(v9,v17);
I v18;v18=0;return v18;
}

I v19;v19=indexOf(v6,8192);I v20;v20=!!a49[v19];if(v20){
return v12;
}

I v21;I v22;v22=1;I v23;v23=f21(v22);v21=v23;
f95(v21);
I v24;v24=g3;I v25;v25=(U)v24>8388600?-1:(memcpy(a1+v24,(const uint8_t[]){105,110,100,101,120,79,102,40,0},8),v24+8);f88(v25);
f93(v12);
I v26;v26=44;f62(v26);
I v27;v27=indexOf(v9,8192);I v28;v28=a34[v27];f90(v28);
I v29;v29=g3;I v30;v30=(U)v29>8388606?-1:(memcpy(a1+v29,(const uint8_t[]){41,59,0},2),v29+2);f88(v30);
return v21;
stop(4);}
static void f295(I v0,I v1){
I v2;v2=97;f62(v2);
f90(v0);
I v3;v3=91;f62(v3);
f93(v1);
I v4;v4=93;f62(v4);
}
static I f296(I v0,I v1){
I v2;v2=!!g4;I v3;v3=!(v2);if(v3){
I v4;v4=0;f84(v0,v4);
I v5;v5=0;return v5;
}

I v6;I v7;v7=indexOf(v0,8192);I v8;v8=a33[v7];v6=v8;
I v9;I v10;v10=f21(v6);v9=v10;
f95(v9);
I v11;v11=2;I v12;v12=v6==v11;if(v12){
I v13;v13=g3;I v14;v14=(U)v13>8388606?-1:(memcpy(a1+v13,(const uint8_t[]){33,33,0},2),v13+2);f88(v14);
}

f295(v0,v1);
I v15;v15=59;f62(v15);
return v9;
stop(4);}
static void f297(I v0,I v1,I v2){
I v3;v3=!!g4;I v4;v4=!(v3);if(v4){
I v5;v5=1;f84(v0,v5);
return;
}

f295(v0,v1);
I v6;v6=61;f62(v6);
f93(v2);
I v7;v7=59;f62(v7);
}
static void f298(I v0){
I v1;I v2;v2=f21(v0);v1=v2;
I v3;v3=34;f62(v3);
f63(v1);
f79(v1);
}
static I f299(I v0,I v1,I v2,I v3){
I v4;v4=!!g4;if(v4){
I v5;v5=f102(v0,v1,v2,v3);return v5;
}

I v6;v6=415;I v7;v7=v0==v6;I v8;if(v7){
I v9;v9=1;v8=v9;}else{
I v10;v10=416;I v11;v11=v0==v10;v8=v11;}
I v12;if(v8){
I v13;v13=1;I v14;v14=v1==v13;v12=v14;}else{
I v15;v15=0;v12=v15;}
if(v12){
I v16;I v17;v17=1;I v18;v18=f21(v17);v16=v18;
I v19;I v20;v20=1;I v21;v21=f21(v20);v19=v21;
f80(v19);
f80(v16);
f79(v16);
f79(v19);
f79(v16);
f79(v19);
I v22;v22=415;I v23;v23=v0==v22;I v24;if(v23){
I v25;v25=60;v24=v25;}else{
I v26;v26=62;v24=v26;}
I v27;v27=1;f81(v24,v27);
I v28;v28=27;f62(v28);
}else{
f81(v0,v1);
}

I v29;v29=0;return v29;
stop(4);}
static I f300(I v0,I v1,I v2,I v3){
I v4;v4=!!g4;if(v4){
I v5;v5=f103(v0,v1,v2,v3);return v5;
}

I v6;v6=414;I v7;v7=v0==v6;I v8;if(v7){
I v9;v9=1;I v10;v10=v1==v9;v8=v10;}else{
I v11;v11=0;v8=v11;}
if(v8){
I v12;I v13;v13=1;I v14;v14=f21(v13);v12=v14;
f80(v12);
f79(v12);
f79(v12);
I v15;v15=454;I v16;v16=1;I v17;v17=1;f82(v15,v16,v17);
f79(v12);
I v18;v18=0;f71(v18);
I v19;v19=262;I v20;v20=1;f81(v19,v20);
I v21;v21=27;f62(v21);
}else{
f82(v0,v1,v2);
}

I v22;v22=0;return v22;
stop(4);}
static void f301(I v0,I v1){
I v2;v2=!!g4;if(v2){
I v3;v3=g3;I v4;v4=(U)v3>8388605?-1:(memcpy(a1+v3,(const uint8_t[]){105,102,40,0},3),v3+3);f88(v4);
f93(v0);
I v5;v5=g3;I v6;v6=(U)v5>8388605?-1:(memcpy(a1+v5,(const uint8_t[]){41,123,10,0},3),v5+3);f88(v6);
}else{
I v7;v7=4;f62(v7);
I v8;v8=f70(v1);f62(v8);
}

}
static void f302(void){
I v0;v0=!!g4;if(v0){
I v1;v1=g3;I v2;v2=(U)v1>8388601?-1:(memcpy(a1+v1,(const uint8_t[]){125,101,108,115,101,123,10,0},7),v1+7);f88(v2);
}else{
I v3;v3=5;f62(v3);
}

}
static void f303(void){
I v0;v0=!!g4;if(v0){
I v1;v1=g3;I v2;v2=(U)v1>8388606?-1:(memcpy(a1+v1,(const uint8_t[]){125,10,0},2),v1+2);f88(v2);
}else{
I v3;v3=11;f62(v3);
}

}
static I f304(I v0){
I v1;I v2;v2=indexOf(v0,8192);I v3;v3=a41[v2];v1=v3;
I v4;I v5;v5=indexOf(v0,8192);I v6;v6=a47[v5];v4=v6;
I v7;I v8;v8=indexOf(v0,8192);I v9;v9=a43[v8];I v10;v10=f307(v9);v7=v10;
I v11;I v12;v12=!!g4;I v13;if(v12){
I v14;v14=f21(v4);v13=v14;}else{
I v15;v15=0;v13=v15;}
v11=v13;
f301(v7,v4);
I v16;I v17;v17=267;I v18;v18=v1==v17;I v19;if(v18){
I v20;v20=2;D v21;v21=0x1.0000000000000p0;I v22;v22=f289(v20,v21);v19=v22;}else{
I v23;v23=indexOf(v0,8192);I v24;v24=a44[v23];I v25;v25=f307(v24);v19=v25;}
v16=v19;
I v26;v26=!!g4;if(v26){
f291(v11,v16);
}

f302();
I v27;I v28;v28=0;v27=v28;
I v29;v29=266;I v30;v30=v1==v29;if(v30){
I v31;v31=2;D v32;v32=0x0.0000000000000p-1022;I v33;v33=f289(v31,v32);v27=v33;
}else{
I v34;v34=453;I v35;v35=v1==v34;I v36;if(v35){
I v37;v37=indexOf(v0,8192);I v38;v38=a45[v37];v36=v38;}else{
I v39;v39=indexOf(v0,8192);I v40;v40=a44[v39];v36=v40;}
I v41;v41=f307(v36);v27=v41;
}

I v42;v42=!!g4;if(v42){
f291(v11,v27);
}

f303();
return v11;
stop(4);}
static I f305(I v0){
I v1;I v2;v2=indexOf(v0,8192);I v3;v3=a44[v2];v1=v3;
I v4;I v5;v5=indexOf(v1,8192);I v6;v6=a20[v5];v4=v6;
I v7;I v8;v8=indexOf(v1,8192);I v9;v9=a19[v8];v7=v9;
I v10;I v11;v11=indexOf(v0,8192);I v12;v12=a45[v11];I v13;v13=0;I v14;v14=v12!=v13;v10=v14;
I v15;I v16;v16=indexOf(v0,8192);I v17;v17=a43[v16];v15=v17;
I v18;I v19;v19=0;v18=v19;
for(;;){
I v20;v20=0;I v21;v21=v15!=v20;I v22;if(v21){
I v23;v23=g0;I v24;v24=0;I v25;v25=v23==v24;v22=v25;}else{
I v26;v26=0;v22=v26;}
I v27;v27=!(v22);if(v27)break;
{I v28;I v29;v29=f307(v15);v28=v29;
I v30;v30=!!g4;if(v30){
I v31;v31=indexOf(v15,8192);a52[v31]=v28;
}else{
if(v10){
I v32;I v33;v33=indexOf(v15,8192);I v34;v34=a47[v33];I v35;v35=f21(v34);v32=v35;
f80(v32);
I v36;v36=indexOf(v15,8192);a52[v36]=v32;
}
}

I v37;v37=indexOf(v15,8192);I v38;v38=a50[v37];v15=v38;
I v39;v39=1;I v40;v40=(I)((U)v18+v39);v18=v40;
}next178:;
}

I v41;I v42;v42=indexOf(v1,8192);I v43;v43=a21[v42];v41=v43;
I v44;I v45;v45=0;v44=v45;
I v46;v46=!!g4;I v47;if(v46){
I v48;v48=1;v47=v48;}else{
v47=v10;}
if(v47){
I v49;I v50;I v51;v51=0;v49=v51;v50=v4;for(;;){
I v52;v52=v49>=v50;if(v52)break;
{I v53;v53=indexOf(v49,128);I v54;v54=0;a54[v53]=v54;
}next179:;
I v55;v55=1;I v56;v56=(I)((U)v49+v55);v49=v56;}

I v57;v57=indexOf(v0,8192);I v58;v58=a43[v57];v15=v58;
for(;;){
I v59;v59=0;I v60;v60=v15!=v59;I v61;v61=!(v60);if(v61)break;
{I v62;v62=indexOf(v15,8192);I v63;v63=a51[v62];I v64;v64=indexOf(v63,128);a54[v64]=v15;
I v65;v65=indexOf(v15,8192);I v66;v66=a50[v65];v15=v66;
}next180:;
}

I v67;v67=!!g4;if(v67){
I v68;v68=5;I v69;v69=v41!=v68;if(v69){
I v70;v70=f21(v41);v44=v70;
f95(v44);
}

I v71;v71=102;f62(v71);
f90(v1);
I v72;v72=40;f62(v72);
}

I v73;I v74;I v75;v75=0;v73=v75;v74=v4;for(;;){
I v76;v76=v73>=v74;if(v76)break;
{I v77;v77=!!g4;I v78;if(v77){
I v79;v79=0;I v80;v80=v73!=v79;v78=v80;}else{
I v81;v81=0;v78=v81;}
if(v78){
I v82;v82=44;f62(v82);
}

I v83;I v84;v84=indexOf(v73,128);I v85;v85=a54[v84];v83=v85;
I v86;v86=0;I v87;v87=v83!=v86;if(v87){
I v88;v88=!!g4;if(v88){
I v89;v89=indexOf(v83,8192);I v90;v90=a52[v89];f93(v90);
}else{
I v91;v91=indexOf(v83,8192);I v92;v92=a52[v91];f79(v92);
}

}else{
I v93;v93=!!g4;if(v93){
I v94;v94=(I)((U)v7+v73);I v95;v95=indexOf(v94,32768);I v96;v96=a29[v95];I v97;v97=(I)((U)v7+v73);I v98;v98=indexOf(v97,32768);D v99;v99=a31[v98];f96(v96,v99);
}else{
I v100;v100=(I)((U)v7+v73);I v101;v101=indexOf(v100,32768);I v102;v102=a29[v101];I v103;v103=(I)((U)v7+v73);I v104;v104=indexOf(v103,32768);D v105;v105=a31[v104];f73(v102,v105);
}

}

}next181:;
I v106;v106=1;I v107;v107=(I)((U)v73+v106);v73=v107;}

I v108;v108=!!g4;if(v108){
I v109;v109=g3;I v110;v110=(U)v109>8388606?-1:(memcpy(a1+v109,(const uint8_t[]){41,59,0},2),v109+2);f88(v110);
}

}else{
I v111;I v112;v111=v18;v112=v4;for(;;){
I v113;v113=v111>=v112;if(v113)break;
{I v114;v114=(I)((U)v7+v111);I v115;v115=indexOf(v114,32768);I v116;v116=a29[v115];I v117;v117=(I)((U)v7+v111);I v118;v118=indexOf(v117,32768);D v119;v119=a31[v118];f73(v116,v119);
}next182:;
I v120;v120=1;I v121;v121=(I)((U)v111+v120);v111=v121;}

}

I v122;v122=!!g4;I v123;v123=!(v122);if(v123){
I v124;v124=16;f62(v124);
I v125;v125=g29;I v126;v126=(I)((U)v125+v1);f63(v126);
}

return v44;
stop(4);}
static I f306(I v0){
I v1;I v2;v2=indexOf(v0,8192);I v3;v3=a47[v2];v1=v3;
I v4;I v5;v5=indexOf(v0,8192);I v6;v6=a43[v5];v4=v6;
I v7;I v8;v8=indexOf(v4,8192);I v9;v9=a47[v8];v7=v9;
I v10;I v11;v11=f21(v7);v10=v11;
I v12;v12=f307(v4);f291(v10,v12);
I v13;I v14;v14=!!g4;I v15;if(v14){
I v16;v16=f21(v1);v15=v16;}else{
I v17;v17=0;v15=v17;}
v13=v15;
I v18;I v19;v19=indexOf(v0,8192);I v20;v20=a44[v19];v18=v20;
for(;;){
I v21;v21=0;I v22;v22=v18!=v21;I v23;v23=!(v22);if(v23)break;
{I v24;I v25;v25=indexOf(v18,8192);I v26;v26=a43[v25];v24=v26;
I v27;v27=0;I v28;v28=v24!=v27;if(v28){
I v29;I v30;v30=259;I v31;v31=f290(v10);I v32;v32=f307(v24);I v33;v33=f299(v30,v7,v31,v32);v29=v33;
f301(v29,v1);
}

I v34;I v35;v35=indexOf(v18,8192);I v36;v36=a44[v35];I v37;v37=f307(v36);v34=v37;
I v38;v38=!!g4;if(v38){
f291(v13,v34);
}

I v39;v39=0;I v40;v40=v24!=v39;if(v40){
f302();
}

I v41;v41=indexOf(v18,8192);I v42;v42=a50[v41];v18=v42;
}next183:;
}

I v43;I v44;I v45;v45=0;v43=v45;I v46;v46=indexOf(v0,8192);I v47;v47=a45[v46];I v48;v48=1;I v49;v49=(I)((U)v47-v48);v44=v49;for(;;){
I v50;v50=v43>=v44;if(v50)break;
{f303();
}next184:;
I v51;v51=1;I v52;v52=(I)((U)v43+v51);v43=v52;}

return v13;
stop(4);}
static I f307(I v0){
I v1;v1=g0;I v2;v2=0;I v3;v3=v1!=v2;I v4;if(v3){
I v5;v5=1;v4=v5;}else{
I v6;v6=!!g23;v4=v6;}
if(v4){
I v7;v7=0;return v7;
}

I v8;I v9;v9=indexOf(v0,8192);I v10;v10=a41[v9];v8=v10;
I v11;I v12;v12=indexOf(v0,8192);I v13;v13=a43[v12];v11=v13;
I v14;I v15;v15=indexOf(v0,8192);I v16;v16=a44[v15];v14=v16;
I v17;I v18;v18=indexOf(v0,8192);I v19;v19=a47[v18];v17=v19;
I v20;v20=indexOf(v0,8192);I v21;v21=!!a49[v20];if(v21){
I v22;v22=indexOf(v0,8192);D v23;v23=a48[v22];I v24;v24=f289(v17,v23);return v24;
}

I v25;v25=450;I v26;v26=v8==v25;if(v26){
I v27;v27=f292(v11);return v27;
}

I v28;v28=456;I v29;v29=v8==v28;if(v29){
I v30;v30=f165(v0);return v30;
}

I v31;v31=438;I v32;v32=v8==v31;if(v32){
I v33;v33=f141(v11);return v33;
}

I v34;v34=440;I v35;v35=v8==v34;if(v35){
I v36;v36=f134(v0);return v36;
}

I v37;v37=451;I v38;v38=v8==v37;if(v38){
I v39;v39=f294(v0);I v40;v40=f296(v14,v39);return v40;
}

I v41;v41=452;I v42;v42=v8==v41;if(v42){
I v43;v43=f305(v0);return v43;
}

I v44;v44=490;I v45;v45=v8>=v44;I v46;if(v45){
I v47;v47=498;I v48;v48=v8<=v47;v46=v48;}else{
I v49;v49=0;v46=v49;}
if(v46){
I v50;v50=f123(v0);return v50;
}

I v51;v51=325;I v52;v52=v8==v51;if(v52){
I v53;v53=f306(v0);return v53;
}

I v54;v54=470;I v55;v55=v8>=v54;I v56;if(v55){
I v57;v57=482;I v58;v58=v8<=v57;v56=v58;}else{
I v59;v59=0;v56=v59;}
if(v56){
I v60;v60=f109(v0);return v60;
}

I v61;v61=434;I v62;v62=v8>=v61;I v63;if(v62){
I v64;v64=437;I v65;v65=v8<=v64;v63=v65;}else{
I v66;v66=0;v63=v66;}
if(v63){
I v67;v67=f110(v0);return v67;
}

I v68;v68=453;I v69;v69=v8==v68;I v70;if(v69){
I v71;v71=1;v70=v71;}else{
I v72;v72=266;I v73;v73=v8==v72;v70=v73;}
I v74;if(v70){
I v75;v75=1;v74=v75;}else{
I v76;v76=267;I v77;v77=v8==v76;v74=v77;}
if(v74){
I v78;v78=f304(v0);return v78;
}

I v79;I v80;v80=f307(v11);v79=v80;
I v81;v81=455;I v82;v82=v8==v81;if(v82){
return v79;
}

I v83;v83=431;I v84;v84=v8==v83;I v85;if(v84){
I v86;v86=1;v85=v86;}else{
I v87;v87=432;I v88;v88=v8==v87;v85=v88;}
if(v85){
I v89;I v90;v90=indexOf(v0,8192);I v91;v91=a45[v90];v89=v91;
I v92;v92=!!g4;if(v92){
I v93;v93=432;I v94;v94=v8==v93;I v95;v95=f104(v14,v89,v94,v79);return v95;
}

I v96;v96=432;I v97;v97=v8==v96;f85(v14,v89,v97);
I v98;v98=0;return v98;
}

I v99;v99=418;I v100;v100=v8==v99;if(v100){
I v101;v101=!!g4;I v102;v102=!(v101);if(v102){
f298(v17);
}

I v103;v103=42;I v104;v104=f299(v103,v17,v79,v79);return v104;
}

I v105;v105=417;I v106;v106=v8==v105;if(v106){
I v107;I v108;v108=416;I v109;v109=f307(v14);I v110;v110=f299(v108,v17,v79,v109);v107=v110;
I v111;v111=415;I v112;v112=indexOf(v0,8192);I v113;v113=a45[v112];I v114;v114=f307(v113);I v115;v115=f299(v111,v17,v107,v114);return v115;
}

I v116;v116=0;I v117;v117=v14==v116;if(v117){
I v118;v118=indexOf(v11,8192);I v119;v119=a47[v118];I v120;v120=f300(v8,v119,v17,v79);return v120;
}

I v121;v121=indexOf(v11,8192);I v122;v122=a47[v121];I v123;v123=f307(v14);I v124;v124=f299(v8,v122,v79,v123);return v124;
stop(4);}
static I f308(I v0){
I v1;v1=0;g19=v1;
I v2;I v3;v3=0;I v4;v4=f44(v3);v2=v4;
I v5;v5=f52(v2,v0);
I v6;v6=f307(v2);return v6;
stop(4);}
static void f309(I v0){
I v1;v1=!(v0);I v2;v2=!(v1);v0=v2;I v3;I v4;v4=f7();v3=v4;
I v5;I v6;v6=58;I v7;v7=f5(v6);I v8;if(v7){
I v9;v9=0;I v10;v10=f17(v9);v8=v10;}else{
I v11;v11=0;v8=v11;}
v5=v8;
I v12;v12=0;g19=v12;
I v13;I v14;v14=f310();v13=v14;
I v15;I v16;v16=f52(v13,v5);v15=v16;
I v17;I v18;v18=f21(v15);v17=v18;
I v19;I v20;v20=f307(v13);v19=v20;
f291(v17,v19);
I v21;v21=400;I v22;v22=f19(v3,v21,v15,v17,v0);
}
static I f310(void){
I v0;v0=61;f6(v0);
I v1;v1=0;I v2;v2=f44(v1);return v2;
stop(4);}
static I f311(I v0){
I v1;v1=indexOf(v0,8192);I v2;v2=a53[v1];I v3;v3=0;I v4;v4=v2<v3;if(v4){
I v5;v5=0;return v5;
}

I v6;v6=indexOf(v0,8192);I v7;v7=a41[v6];I v8;v8=451;I v9;v9=v7==v8;I v10;if(v9){
I v11;v11=1;v10=v11;}else{
I v12;v12=indexOf(v0,8192);I v13;v13=a41[v12];I v14;v14=440;I v15;v15=v13==v14;v10=v15;}
if(v10){
I v16;v16=1;return v16;
}

I v17;v17=indexOf(v0,8192);I v18;v18=a41[v17];I v19;v19=450;I v20;v20=v18==v19;I v21;if(v20){
I v22;v22=indexOf(v0,8192);I v23;v23=a43[v22];I v24;v24=indexOf(v23,32768);I v25;v25=!!a14[v24];v21=v25;}else{
I v26;v26=0;v21=v26;}
return v21;
stop(4);}
static void f312(I v0){
I v1;I v2;v2=0;I v3;v3=f44(v2);v1=v3;
I v4;I v5;v5=f310();v4=v5;
I v6;v6=44;f6(v6);
I v7;I v8;v8=0;I v9;v9=f44(v8);v7=v9;
I v10;I v11;v11=0;I v12;v12=f52(v0,v11);v10=v12;
I v13;I v14;v14=0;I v15;v15=f52(v1,v14);v13=v15;
I v16;v16=indexOf(v0,8192);I v17;v17=a41[v16];I v18;v18=450;I v19;v19=v17!=v18;I v20;if(v19){
I v21;v21=1;v20=v21;}else{
I v22;v22=indexOf(v1,8192);I v23;v23=a41[v22];I v24;v24=450;I v25;v25=v23!=v24;v20=v25;}
I v26;if(v20){
I v27;v27=1;v26=v27;}else{
I v28;v28=f311(v0);I v29;v29=!(v28);v26=v29;}
I v30;if(v26){
I v31;v31=1;v30=v31;}else{
I v32;v32=f311(v1);I v33;v33=!(v32);v30=v33;}
I v34;if(v30){
I v35;v35=1;v34=v35;}else{
I v36;v36=indexOf(v0,8192);I v37;v37=a43[v36];I v38;v38=indexOf(v1,8192);I v39;v39=a43[v38];I v40;v40=v37==v39;v34=v40;}
if(v34){
I v41;v41=8008;I v42;v42=indexOf(v0,8192);I v43;v43=a42[v42];I v44;v44=f1(v41,v43);
return;
}

I v45;v45=f52(v4,v10);
I v46;v46=f52(v7,v13);
I v47;I v48;v48=f21(v10);v47=v48;
I v49;I v50;v50=f21(v13);v49=v50;
I v51;v51=f307(v4);f291(v47,v51);
I v52;v52=f307(v7);f291(v49,v52);
I v53;v53=indexOf(v0,8192);I v54;v54=a43[v53];I v55;v55=f290(v47);f293(v54,v55);
I v56;v56=indexOf(v1,8192);I v57;v57=a43[v56];I v58;v58=f290(v49);f293(v57,v58);
}
static void f313(void){
I v0;v0=0;g19=v0;
I v1;I v2;v2=0;I v3;v3=f44(v2);v1=v3;
I v4;v4=g0;I v5;v5=0;I v6;v6=v4!=v5;if(v6){
return;
}

I v7;v7=44;I v8;v8=f5(v7);if(v8){
f312(v1);
return;
}

I v9;I v10;v10=f4();v9=v10;
I v11;v11=61;I v12;v12=v9!=v11;I v13;if(v12){
I v14;v14=512;I v15;v15=v9<v14;v13=v15;}else{
I v16;v16=0;v13=v16;}
if(v13){
I v17;v17=indexOf(v1,8192);I v18;v18=a53[v17];I v19;v19=0;I v20;v20=v18>v19;I v21;if(v20){
I v22;v22=1;v21=v22;}else{
I v23;v23=indexOf(v1,8192);I v24;v24=a53[v23];I v25;v25=-2;I v26;v26=v24==v25;v21=v26;}
if(v21){
I v27;v27=8004;I v28;v28=indexOf(v1,8192);I v29;v29=a42[v28];I v30;v30=f1(v27,v29);
return;
}

I v31;I v32;v32=indexOf(v1,8192);I v33;v33=a41[v32];v31=v33;
I v34;v34=452;I v35;v35=v31!=v34;I v36;if(v35){
I v37;v37=503;I v38;v38=v31!=v37;v36=v38;}else{
I v39;v39=0;v36=v39;}
I v40;if(v36){
I v41;v41=456;I v42;v42=v31!=v41;v40=v42;}else{
I v43;v43=0;v40=v43;}
I v44;if(v40){
I v45;v45=438;I v46;v46=v31!=v45;v44=v46;}else{
I v47;v47=0;v44=v47;}
I v48;if(v44){
I v49;v49=410;I v50;v50=v31<v49;I v51;if(v50){
I v52;v52=1;v51=v52;}else{
I v53;v53=437;I v54;v54=v31>v53;v51=v54;}
v48=v51;}else{
I v55;v55=0;v48=v55;}
I v56;if(v48){
I v57;v57=470;I v58;v58=v31<v57;I v59;if(v58){
I v60;v60=1;v59=v60;}else{
I v61;v61=482;I v62;v62=v31>v61;v59=v62;}
v56=v59;}else{
I v63;v63=0;v56=v63;}
I v64;if(v56){
I v65;v65=490;I v66;v66=v31<v65;I v67;if(v66){
I v68;v68=1;v67=v68;}else{
I v69;v69=498;I v70;v70=v31>v69;v67=v70;}
v64=v67;}else{
I v71;v71=0;v64=v71;}
if(v64){
I v72;v72=8004;I v73;v73=indexOf(v1,8192);I v74;v74=a42[v73];I v75;v75=f1(v72,v74);
return;
}

I v76;I v77;v77=0;I v78;v78=1;I v79;v79=f51(v1,v77,v78);v76=v79;
I v80;v80=f307(v1);
I v81;v81=!!g4;I v82;v82=!(v81);I v83;if(v82){
I v84;v84=5;I v85;v85=v76!=v84;v83=v85;}else{
I v86;v86=0;v83=v86;}
if(v83){
I v87;v87=26;f62(v87);
}

return;
}

I v88;v88=g7;I v89;v89=1;I v90;v90=(I)((U)v88+v89);g7=v90;
I v91;v91=indexOf(v1,8192);I v92;v92=a53[v91];I v93;v93=0;I v94;v94=v92<v93;if(v94){
I v95;v95=8008;I v96;v96=indexOf(v1,8192);I v97;v97=a42[v96];I v98;v98=f1(v95,v97);
return;
}

I v99;v99=indexOf(v1,8192);I v100;v100=a41[v99];I v101;v101=501;I v102;v102=v100==v101;if(v102){
f216(v1,v9);
return;
}

I v103;v103=indexOf(v1,8192);I v104;v104=a53[v103];I v105;v105=0;I v106;v106=v104>v105;if(v106){
f195(v1,v9);
return;
}

I v107;v107=indexOf(v1,8192);I v108;v108=a41[v107];I v109;v109=439;I v110;v110=v108==v109;if(v110){
I v111;v111=indexOf(v1,8192);I v112;v112=a43[v111];f143(v112,v9);
return;
}

I v113;I v114;v114=0;I v115;v115=f52(v1,v114);v113=v115;
I v116;v116=f311(v1);I v117;v117=!(v116);if(v117){
I v118;v118=8008;I v119;v119=indexOf(v1,8192);I v120;v120=a42[v119];I v121;v121=f1(v118,v120);
return;
}

I v122;I v123;v123=0;I v124;v124=f44(v123);v122=v124;
I v125;v125=f52(v122,v113);
I v126;v126=61;I v127;v127=v9!=v126;if(v127){
I v128;v128=512;I v129;v129=(I)((U)v9-v128);I v130;v130=indexOf(v1,8192);I v131;v131=a42[v130];I v132;v132=f49(v129,v113,v131);
}

I v133;v133=g0;I v134;v134=0;I v135;v135=v133!=v134;if(v135){
return;
}

I v136;v136=indexOf(v1,8192);I v137;v137=a41[v136];I v138;v138=440;I v139;v139=v137==v138;if(v139){
f135(v1,v122);
return;
}

I v140;I v141;v141=indexOf(v1,8192);I v142;v142=a41[v141];I v143;v143=451;I v144;v144=v142==v143;v140=v144;
I v145;I v146;if(v140){
I v147;v147=f294(v1);v146=v147;}else{
I v148;v148=0;v146=v148;}
v145=v146;
I v149;I v150;v150=0;v149=v150;
I v151;v151=61;I v152;v152=v9!=v151;if(v152){
if(v140){
I v153;v153=!!g4;I v154;v154=!(v153);if(v154){
I v155;v155=1;f298(v155);
}

I v156;v156=indexOf(v1,8192);I v157;v157=a44[v156];I v158;v158=f296(v157,v145);v149=v158;
}else{
I v159;v159=indexOf(v1,8192);I v160;v160=a43[v159];I v161;v161=f292(v160);v149=v161;
}

}

I v162;I v163;v163=f307(v122);v162=v163;
I v164;v164=61;I v165;v165=v9!=v164;if(v165){
I v166;v166=512;I v167;v167=(I)((U)v9-v166);I v168;v168=f299(v167,v113,v149,v162);v162=v168;
}

if(v140){
I v169;v169=indexOf(v1,8192);I v170;v170=a44[v169];f297(v170,v145,v162);
}else{
I v171;v171=indexOf(v1,8192);I v172;v172=a43[v171];f293(v172,v162);
}

}
static void f314(I v0){
I v1;v1=!(v0);I v2;v2=!(v1);v0=v2;I v3;v3=!!g23;I v4;if(v3){
I v5;v5=!!g52;I v6;v6=!(v5);v4=v6;}else{
I v7;v7=0;v4=v7;}
I v8;if(v4){
I v9;v9=g17;I v10;v10=indexOf(v9,8192);I v11;v11=a20[v10];I v12;v12=0;I v13;v13=v11>v12;v8=v13;}else{
I v14;v14=0;v8=v14;}
if(v8){
I v15;v15=8010;I v16;v16=f2(v15);
return;
}

I v17;I v18;v18=g17;I v19;v19=indexOf(v18,8192);I v20;v20=a21[v19];v17=v20;
I v21;v21=5;I v22;v22=v17==v21;I v23;v23=v0!=v22;if(v23){
I v24;v24=8007;I v25;v25=f2(v24);
return;
}

I v26;I v27;if(v0){
I v28;v28=0;v27=v28;}else{
I v29;v29=f308(v17);v27=v29;}
v26=v27;
I v30;v30=!!g4;if(v30){
I v31;v31=g3;I v32;v32=(U)v31>8388602?-1:(memcpy(a1+v31,(const uint8_t[]){114,101,116,117,114,110,0},6),v31+6);f88(v32);
I v33;v33=!(v0);if(v33){
I v34;v34=32;f62(v34);
f93(v26);
}

I v35;v35=59;f62(v35);
}else{
I v36;v36=15;f62(v36);
}

}
static I f315(I v0){
I v1;v1=g66;I v2;v2=96;I v3;v3=v1==v2;if(v3){
I v4;v4=8002;I v5;v5=f2(v4);
I v6;v6=0;return v6;
}

I v7;v7=g66;I v8;v8=1;I v9;v9=(I)((U)v7+v8);g66=v9;
I v10;I v11;v11=2;I v12;v12=f308(v11);v10=v12;
I v13;v13=310;I v14;v14=v0!=v13;if(v14){
I v15;v15=33;I v16;v16=2;I v17;v17=2;I v18;v18=f300(v15,v16,v17,v10);v10=v18;
}

I v19;v19=313;I v20;v20=v0==v19;if(v20){
I v21;v21=312;f6(v21);
}

I v22;v22=5;f301(v10,v22);
I v23;v23=g64;I v24;v24=1;I v25;v25=(I)((U)v23+v24);g64=v25;
I v26;I v27;v27=f324();v26=v27;
I v28;I v29;v29=0;v28=v29;
I v30;v30=313;I v31;v31=v0==v30;if(v31){
I v32;v32=!(v26);if(v32){
I v33;v33=8010;I v34;v34=f2(v33);
}

}else{
I v35;v35=g0;I v36;v36=0;I v37;v37=v35==v36;I v38;if(v37){
I v39;v39=312;I v40;v40=f5(v39);v38=v40;}else{
I v41;v41=0;v38=v41;}
if(v38){
f302();
I v42;v42=310;I v43;v43=f5(v42);I v44;if(v43){
I v45;v45=310;I v46;v46=f315(v45);v44=v46;}else{
I v47;v47=f324();v44=v47;}
v28=v44;
}
}

I v48;v48=g64;I v49;v49=1;I v50;v50=(I)((U)v48-v49);g64=v50;
f303();
I v51;v51=g66;I v52;v52=1;I v53;v53=(I)((U)v51-v52);g66=v53;
I v54;if(v26){
v54=v28;}else{
I v55;v55=0;v54=v55;}
return v54;
stop(4);}
static void f316(void){
I v0;v0=!!g4;if(v0){
I v1;v1=g3;I v2;v2=(U)v1>8388599?-1:(memcpy(a1+v1,(const uint8_t[]){102,111,114,40,59,59,41,123,10,0},9),v1+9);f88(v2);
}else{
I v3;v3=2;f62(v3);
I v4;v4=64;f62(v4);
I v5;v5=3;f62(v5);
I v6;v6=64;f62(v6);
}

I v7;v7=g65;I v8;v8=1;I v9;v9=(I)((U)v7+v8);g65=v9;
I v10;v10=g63;I v11;v11=indexOf(v10,96);I v12;v12=g65;a145[v11]=v12;
I v13;v13=g63;I v14;v14=indexOf(v13,96);I v15;v15=g64;I v16;v16=3;I v17;v17=(I)((U)v15+v16);a144[v14]=v17;
I v18;v18=g63;I v19;v19=1;I v20;v20=(I)((U)v18+v19);g63=v20;
I v21;v21=g64;I v22;v22=3;I v23;v23=(I)((U)v21+v22);g64=v23;
}
static void f317(I v0){
I v1;v1=!!g4;if(v1){
I v2;v2=g3;I v3;v3=(U)v2>8388605?-1:(memcpy(a1+v2,(const uint8_t[]){105,102,40,0},3),v2+3);f88(v3);
f93(v0);
I v4;v4=g3;I v5;v5=(U)v4>8388600?-1:(memcpy(a1+v4,(const uint8_t[]){41,98,114,101,97,107,59,10,0},8),v4+8);f88(v5);
}else{
I v6;v6=13;f62(v6);
I v7;v7=1;f62(v7);
}

}
static void f318(void){
I v0;v0=!!g4;if(v0){
I v1;v1=123;f62(v1);
}else{
I v2;v2=2;f62(v2);
I v3;v3=64;f62(v3);
}

I v4;v4=f323();
I v5;v5=!!g4;if(v5){
I v6;v6=g3;I v7;v7=(U)v6>8388603?-1:(memcpy(a1+v6,(const uint8_t[]){125,110,101,120,116,0},5),v6+5);f88(v7);
I v8;v8=g63;I v9;v9=1;I v10;v10=(I)((U)v8-v9);I v11;v11=indexOf(v10,96);I v12;v12=a145[v11];f90(v12);
I v13;v13=g3;I v14;v14=(U)v13>8388605?-1:(memcpy(a1+v13,(const uint8_t[]){58,59,10,0},3),v13+3);f88(v14);
}else{
I v15;v15=11;f62(v15);
}

}
static void f319(void){
I v0;v0=!!g4;if(v0){
I v1;v1=g3;I v2;v2=(U)v1>8388606?-1:(memcpy(a1+v1,(const uint8_t[]){125,10,0},2),v1+2);f88(v2);
}else{
I v3;v3=12;f62(v3);
I v4;v4=0;f62(v4);
I v5;v5=11;f62(v5);
I v6;v6=11;f62(v6);
}

I v7;v7=g63;I v8;v8=1;I v9;v9=(I)((U)v7-v8);g63=v9;
I v10;v10=g64;I v11;v11=3;I v12;v12=(I)((U)v10-v11);g64=v12;
}
static void f320(I v0){
I v1;v1=!(v0);I v2;v2=!(v1);v0=v2;I v3;v3=!!g23;I v4;if(v3){
I v5;v5=!(v0);v4=v5;}else{
I v6;v6=0;v4=v6;}
I v7;if(v4){
I v8;v8=g17;I v9;v9=indexOf(v8,8192);I v10;v10=a20[v9];I v11;v11=0;I v12;v12=v10>v11;v7=v12;}else{
I v13;v13=0;v7=v13;}
I v14;if(v7){
I v15;v15=g63;I v16;v16=0;I v17;v17=v15==v16;v14=v17;}else{
I v18;v18=0;v14=v18;}
if(v14){
return;
}

I v19;v19=g63;I v20;v20=0;I v21;v21=v19==v20;if(v21){
I v22;v22=8010;I v23;v23=f2(v22);
return;
}

I v24;v24=!!g4;if(v24){
if(v0){
I v25;v25=g3;I v26;v26=(U)v25>8388602?-1:(memcpy(a1+v25,(const uint8_t[]){98,114,101,97,107,59,0},6),v25+6);f88(v26);
}else{
I v27;v27=g3;I v28;v28=(U)v27>8388599?-1:(memcpy(a1+v27,(const uint8_t[]){103,111,116,111,32,110,101,120,116,0},9),v27+9);f88(v28);
I v29;v29=g63;I v30;v30=1;I v31;v31=(I)((U)v29-v30);I v32;v32=indexOf(v31,96);I v33;v33=a145[v32];f90(v33);
I v34;v34=59;f62(v34);
}

}else{
I v35;v35=12;f62(v35);
I v36;v36=g64;I v37;v37=g63;I v38;v38=1;I v39;v39=(I)((U)v37-v38);I v40;v40=indexOf(v39,96);I v41;v41=a144[v40];I v42;v42=(I)((U)v36-v41);I v43;if(v0){
I v44;v44=2;v43=v44;}else{
I v45;v45=0;v43=v45;}
I v46;v46=(I)((U)v42+v43);f63(v46);
}

}
static void f321(I v0){
I v1;v1=g66;I v2;v2=96;I v3;v3=v1==v2;if(v3){
I v4;v4=8002;I v5;v5=f2(v4);
return;
}

I v6;v6=g66;I v7;v7=1;I v8;v8=(I)((U)v6+v7);g66=v8;
I v9;I v10;v10=g9;v9=v10;
I v11;I v12;v12=g10;v11=v12;
I v13;v13=315;I v14;v14=v0==v13;if(v14){
f316();
I v15;I v16;v16=2;I v17;v17=f308(v16);v15=v17;
I v18;v18=33;I v19;v19=2;I v20;v20=2;I v21;v21=f300(v18,v19,v20,v15);f317(v21);
g10=v9;
f318();
}else{
I v22;I v23;v23=0;v22=v23;
I v24;I v25;v25=0;v24=v25;
I v26;I v27;v27=1;I v28;v28=f21(v27);v26=v28;
I v29;I v30;v30=1;I v31;v31=f21(v30);v29=v31;
I v32;I v33;v33=0;v32=v33;
I v34;v34=318;I v35;v35=v0!=v34;if(v35){
I v36;v36=f7();v22=v36;
I v37;v37=316;I v38;v38=v0==v37;I v39;if(v38){
I v40;v40=44;I v41;v41=f5(v40);v39=v41;}else{
I v42;v42=0;v39=v42;}
if(v39){
g10=v9;
f198(v22);
f20(v9);
g10=v11;
I v43;v43=g66;I v44;v44=1;I v45;v45=(I)((U)v43-v44);g66=v45;
return;
}

I v46;v46=317;f6(v46);
}

I v47;v47=316;I v48;v48=v0==v47;I v49;if(v48){
I v50;v50=f4();I v51;v51=256;I v52;v52=v50==v51;v49=v52;}else{
I v53;v53=0;v49=v53;}
I v54;if(v49){
I v55;v55=g7;I v56;v56=1;I v57;v57=(I)((U)v55+v56);I v58;v58=indexOf(v57,196608);I v59;v59=a2[v58];I v60;v60=123;I v61;v61=v59==v60;I v62;if(v61){
I v63;v63=1;v62=v63;}else{
I v64;v64=g7;I v65;v65=1;I v66;v66=(I)((U)v64+v65);I v67;v67=indexOf(v66,196608);I v68;v68=a2[v67];I v69;v69=46;I v70;v70=v68==v69;I v71;if(v70){
I v72;v72=g7;I v73;v73=3;I v74;v74=(I)((U)v72+v73);I v75;v75=g8;I v76;v76=v74<=v75;v71=v76;}else{
I v77;v77=0;v71=v77;}
I v78;if(v71){
I v79;v79=g7;I v80;v80=3;I v81;v81=(I)((U)v79+v80);I v82;v82=indexOf(v81,196608);I v83;v83=a2[v82];I v84;v84=123;I v85;v85=v83==v84;v78=v85;}else{
I v86;v86=0;v78=v86;}
v62=v78;}
v54=v62;}else{
I v87;v87=0;v54=v87;}
if(v54){
I v88;I v89;v89=f7();I v90;v90=f18(v89);I v91;v91=f196(v90);v88=v91;
I v92;v92=f223(v88);if(v92){
g10=v9;
I v93;v93=indexOf(v88,32768);I v94;v94=a12[v93];I v95;v95=0;f234(v94,v95,v22);
f20(v9);
g10=v11;
I v96;v96=g66;I v97;v97=1;I v98;v98=(I)((U)v96-v97);g66=v98;
return;
}

I v99;v99=indexOf(v88,32768);I v100;v100=a10[v99];I v101;v101=297;I v102;v102=v100!=v101;if(v102){
I v103;v103=8007;I v104;v104=f2(v103);
return;
}

g10=v9;
f144(v22,v88);
f20(v9);
g10=v11;
I v105;v105=g66;I v106;v106=1;I v107;v107=(I)((U)v105-v106);g66=v107;
return;
}

I v108;v108=316;I v109;v109=v0==v108;if(v109){
I v110;v110=1;I v111;v111=f308(v110);f291(v26,v111);
I v112;v112=270;I v113;v113=f5(v112);v32=v113;
I v114;v114=!(v32);if(v114){
I v115;v115=269;f6(v115);
}

}else{
I v116;v116=1;D v117;v117=0x0.0000000000000p-1022;I v118;v118=f289(v116,v117);f291(v26,v118);
}

I v119;v119=319;I v120;v120=v0==v119;if(v120){
I v121;v121=f7();I v122;v122=f18(v121);v24=v122;
I v123;v123=indexOf(v24,32768);I v124;v124=a10[v123];I v125;v125=305;I v126;v126=v124!=v125;if(v126){
I v127;v127=8007;I v128;v128=f2(v127);
return;
}

I v129;v129=1;I v130;v130=indexOf(v24,32768);I v131;v131=a12[v130];I v132;v132=indexOf(v131,8192);I v133;v133=a34[v132];D v134;v134=(D)(v133);I v135;v135=f289(v129,v134);f291(v29,v135);
}else{
I v136;v136=1;I v137;v137=f308(v136);f291(v29,v137);
}

g10=v9;
I v138;v138=0;I v139;v139=v22!=v138;if(v139){
I v140;I v141;v141=0;I v142;v142=v24==v141;I v143;if(v142){
I v144;v144=400;v143=v144;}else{
I v145;v145=401;v143=v145;}
I v146;v146=1;I v147;v147=0;I v148;v148=f19(v22,v143,v146,v26,v147);v140=v148;
I v149;v149=indexOf(v140,32768);a15[v149]=v24;
}

f316();
I v150;I v151;if(v32){
I v152;v152=62;v151=v152;}else{
I v153;v153=262;v151=v153;}
I v154;v154=1;I v155;v155=f290(v26);I v156;v156=f290(v29);I v157;v157=f299(v151,v154,v155,v156);v150=v157;
f317(v150);
f318();
if(v32){
I v158;v158=259;I v159;v159=1;I v160;v160=f290(v26);I v161;v161=f290(v29);I v162;v162=f299(v158,v159,v160,v161);f317(v162);
}

I v163;I v164;v164=43;I v165;v165=1;I v166;v166=f290(v26);I v167;v167=1;D v168;v168=0x1.0000000000000p0;I v169;v169=f289(v167,v168);I v170;v170=f299(v164,v165,v166,v169);v163=v170;
f291(v26,v163);
}

f319();
f20(v9);
g10=v11;
I v171;v171=g66;I v172;v172=1;I v173;v173=(I)((U)v171-v172);g66=v173;
}
static I f322(void){
I v0;I v1;v1=f4();v0=v1;
I v2;v2=308;I v3;v3=f5(v2);I v4;if(v3){
I v5;v5=1;v4=v5;}else{
I v6;v6=309;I v7;v7=f5(v6);v4=v7;}
if(v4){
I v8;v8=309;I v9;v9=v0==v8;f309(v9);
}else{
I v10;v10=314;I v11;v11=f5(v10);if(v11){
I v12;v12=g7;I v13;v13=indexOf(v12,196608);I v14;v14=!!a6[v13];I v15;if(v14){
I v16;v16=1;v15=v16;}else{
I v17;v17=f4();I v18;v18=125;I v19;v19=v17==v18;v15=v19;}
I v20;if(v15){
I v21;v21=1;v20=v21;}else{
I v22;v22=f4();I v23;v23=59;I v24;v24=v22==v23;v20=v24;}
f314(v20);
I v25;v25=1;return v25;
}else{
I v26;v26=310;I v27;v27=f5(v26);I v28;if(v27){
I v29;v29=1;v28=v29;}else{
I v30;v30=311;I v31;v31=f5(v30);v28=v31;}
I v32;if(v28){
I v33;v33=1;v32=v33;}else{
I v34;v34=313;I v35;v35=f5(v34);v32=v35;}
if(v32){
I v36;v36=f315(v0);return v36;
}else{
I v37;v37=315;I v38;v38=f5(v37);I v39;if(v38){
I v40;v40=1;v39=v40;}else{
I v41;v41=316;I v42;v42=f5(v41);v39=v42;}
I v43;if(v39){
I v44;v44=1;v43=v44;}else{
I v45;v45=318;I v46;v46=f5(v45);v43=v46;}
I v47;if(v43){
I v48;v48=1;v47=v48;}else{
I v49;v49=319;I v50;v50=f5(v49);v47=v50;}
if(v47){
f321(v0);
}else{
I v51;v51=320;I v52;v52=f5(v51);I v53;if(v52){
I v54;v54=1;v53=v54;}else{
I v55;v55=321;I v56;v56=f5(v55);v53=v56;}
if(v53){
I v57;v57=320;I v58;v58=v0==v57;f320(v58);
I v59;v59=1;return v59;
}else{
I v60;v60=324;I v61;v61=f5(v60);if(v61){
I v62;I v63;v63=2;I v64;v64=f308(v63);v62=v64;
I v65;v65=33;I v66;v66=2;I v67;v67=2;I v68;v68=f300(v65,v66,v67,v62);I v69;v69=5;f301(v68,v69);
I v70;v70=!!g4;if(v70){
I v71;v71=g3;I v72;v72=(U)v71>8388600?-1:(memcpy(a1+v71,(const uint8_t[]){115,116,111,112,40,53,41,59,0},8),v71+8);f88(v72);
}else{
I v73;v73=0;f62(v73);
}

f303();
}else{
f313();
}
}
}
}
}
}

I v74;v74=0;return v74;
stop(4);}
static I f323(void){
I v0;v0=123;f6(v0);
I v1;I v2;v2=0;v1=v2;
for(;;){
I v3;v3=g0;I v4;v4=0;I v5;v5=v3==v4;I v6;if(v5){
I v7;v7=125;I v8;v8=f5(v7);I v9;v9=!(v8);v6=v9;}else{
I v10;v10=0;v6=v10;}
I v11;v11=!(v6);if(v11)break;
{I v12;v12=59;I v13;v13=f5(v12);if(v13){
goto next185;
}

I v14;v14=f4();I v15;v15=0;I v16;v16=v14==v15;if(v16){
I v17;v17=8004;I v18;v18=f2(v17);
break;
}

I v19;I v20;v20=f322();v19=v20;
I v21;v21=!!g4;if(v21){
f89();
}

I v22;if(v1){
I v23;v23=1;v22=v23;}else{
v22=v19;}
v1=v22;
}next185:;
}

return v1;
stop(4);}
static I f324(void){
I v0;I v1;v1=g10;v0=v1;
I v2;I v3;v3=g9;v2=v3;
g10=v2;
I v4;I v5;v5=f323();v4=v5;
f20(v2);
g10=v0;
return v4;
stop(4);}
static void f325(I v0){
g17=v0;
I v1;v1=indexOf(v0,8192);I v2;v2=a22[v1];g7=v2;
I v3;v3=g9;g10=v3;
I v4;v4=indexOf(v0,8192);I v5;v5=a20[v4];g18=v5;
I v6;I v7;v7=!!g4;I v8;if(v7){
I v9;v9=0;v8=v9;}else{
I v10;v10=f66();v8=v10;}
v6=v8;
I v11;v11=!!g4;if(v11){
I v12;v12=0;f98(v0,v12);
I v13;v13=g3;I v14;v14=(U)v13>8388606?-1:(memcpy(a1+v13,(const uint8_t[]){123,10,0},2),v13+2);f88(v14);
}

I v15;I v16;I v17;v17=0;v15=v17;I v18;v18=indexOf(v0,8192);I v19;v19=a20[v18];v16=v19;for(;;){
I v20;v20=v15>=v16;if(v20)break;
{I v21;I v22;v22=indexOf(v0,8192);I v23;v23=a19[v22];I v24;v24=(I)((U)v23+v15);v21=v24;
I v25;v25=indexOf(v21,32768);I v26;v26=a28[v25];I v27;v27=400;I v28;v28=indexOf(v21,32768);I v29;v29=a29[v28];I v30;v30=0;I v31;v31=f19(v26,v27,v29,v15,v30);
I v32;v32=indexOf(v21,32768);I v33;v33=a29[v32];I v34;v34=2;I v35;v35=v33==v34;if(v35){
I v36;I v37;v37=33;I v38;v38=2;I v39;v39=2;I v40;v40=f290(v15);I v41;v41=f300(v37,v38,v39,v40);v36=v41;
I v42;v42=33;I v43;v43=2;I v44;v44=2;I v45;v45=f300(v42,v43,v44,v36);f291(v15,v45);
}

}next186:;
I v46;v46=1;I v47;v47=(I)((U)v15+v46);v15=v47;}

I v48;v48=indexOf(v0,8192);I v49;v49=a27[v48];I v50;v50=0;I v51;v51=v49!=v50;if(v51){
I v52;v52=indexOf(v0,8192);I v53;v53=a27[v52];f263(v53);
I v54;v54=indexOf(v0,8192);I v55;v55=a23[v54];g7=v55;
}else{
I v56;v56=indexOf(v0,8192);I v57;v57=a26[v56];I v58;v58=0;I v59;v59=v57!=v58;if(v59){
I v60;v60=!!g4;if(v60){
I v61;v61=indexOf(v0,8192);I v62;v62=a26[v61];I v63;v63=1;I v64;v64=(I)((U)v62-v63);f246(v64);
}else{
I v65;v65=indexOf(v0,8192);I v66;v66=a26[v65];I v67;v67=1;I v68;v68=(I)((U)v66-v67);f245(v68);
}

I v69;v69=indexOf(v0,8192);I v70;v70=a23[v69];g7=v70;
}else{
I v71;v71=indexOf(v0,8192);I v72;v72=!!a25[v71];if(v72){
I v73;v73=0;f314(v73);
}else{
I v74;I v75;v75=f323();v74=v75;
I v76;v76=!(v74);I v77;if(v76){
I v78;v78=indexOf(v0,8192);I v79;v79=a21[v78];I v80;v80=5;I v81;v81=v79!=v80;v77=v81;}else{
I v82;v82=0;v77=v82;}
if(v77){
I v83;v83=8010;I v84;v84=indexOf(v0,8192);I v85;v85=a18[v84];I v86;v86=f1(v83,v85);
}

}
}
}

I v87;v87=g7;I v88;v88=indexOf(v0,8192);I v89;v89=a23[v88];I v90;v90=v87!=v89;if(v90){
I v91;v91=8004;I v92;v92=f2(v91);
}

I v93;v93=!!g4;if(v93){
I v94;v94=indexOf(v0,8192);I v95;v95=a21[v94];I v96;v96=5;I v97;v97=v95!=v96;if(v97){
I v98;v98=g3;I v99;v99=(U)v98>8388600?-1:(memcpy(a1+v98,(const uint8_t[]){115,116,111,112,40,52,41,59,0},8),v98+8);f88(v99);
}

I v100;v100=g3;I v101;v101=(U)v100>8388606?-1:(memcpy(a1+v100,(const uint8_t[]){125,10,0},2),v100+2);f88(v101);
}else{
f78(v6);
}

I v102;v102=g10;f20(v102);
I v103;v103=0;g10=v103;
}
static void f326(I v0){
I v1;v1=0;I v2;v2=v0!=v1;if(v2){
I v3;v3=44;f62(v3);
}

}
static void f327(I v0){
I v1;v1=34;f62(v1);
I v2;I v3;I v4;v4=indexOf(v0,196608);I v5;v5=a3[v4];v2=v5;I v6;v6=indexOf(v0,196608);I v7;v7=a4[v6];v3=v7;for(;;){
I v8;v8=v2>=v3;if(v8)break;
{I v9;v9=indexOf(v2,1048576);I v10;v10=a0[v9];f62(v10);
}next187:;
I v11;v11=1;I v12;v12=(I)((U)v2+v11);v2=v12;}

I v13;v13=34;f62(v13);
}
static void f328(I v0){
I v1;v1=34;f62(v1);
I v2;v2=5;I v3;v3=v0==v2;if(v3){
I v4;v4=g3;I v5;v5=(U)v4>8388604?-1:(memcpy(a1+v4,(const uint8_t[]){118,111,105,100,0},4),v4+4);f88(v5);
}else{
I v6;v6=6;I v7;v7=v0==v6;if(v7){
I v8;v8=g3;I v9;v9=(U)v8>8388604?-1:(memcpy(a1+v8,(const uint8_t[]){98,121,116,101,0},4),v8+4);f88(v9);
}else{
f152(v0);
}
}

I v10;v10=34;f62(v10);
}
static void f329(I v0){
I v1;v1=(-2147483647-1);I v2;v2=v0==v1;if(v2){
I v3;v3=g3;I v4;v4=(U)v3>8388597?-1:(memcpy(a1+v3,(const uint8_t[]){45,50,49,52,55,52,56,51,54,52,56,0},11),v3+11);f88(v4);
}else{
f90(v0);
}

}
static I f330(I v0,I v1,I v2){
I v3;v3=v2;
I v4;I v5;I v6;v6=0;v4=v6;v5=v0;for(;;){
I v7;v7=v4>=v5;if(v7)break;
{I v8;I v9;v9=indexOf(v4,132);I v10;v10=a146[v9];I v11;v11=(I)((U)v10*v1);I v12;v12=(I)((U)v11+v3);v8=v12;
I v13;v13=indexOf(v4,132);I v14;v14=1000000;I v15;v15=remain(v8,v14);a146[v13]=v15;
I v16;v16=1000000;I v17;v17=divide(v8,v16);v3=v17;
}next188:;
I v18;v18=1;I v19;v19=(I)((U)v4+v18);v4=v19;}

I v20;v20=0;I v21;v21=v3==v20;if(v21){
return v0;
}

I v22;v22=indexOf(v0,132);a146[v22]=v3;
I v23;v23=1;I v24;v24=(I)((U)v0+v23);return v24;
stop(4);}
static void f331(I v0,D v1){
I v2;v2=2;I v3;v3=v0==v2;I v4;if(v3){
I v5;v5=1;v4=v5;}else{
I v6;v6=1;I v7;v7=v0==v6;v4=v7;}
if(v4){
I v8;v8=toInt(v1);f329(v8);
return;
}

I v9;v9=v1!=v1;if(v9){
I v10;v10=g3;I v11;v11=(U)v10>8388603?-1:(memcpy(a1+v10,(const uint8_t[]){34,78,97,78,34,0},5),v10+5);f88(v11);
return;
}

D v12;v12=v1-v1;D v13;v13=0x0.0000000000000p-1022;I v14;v14=v12!=v13;if(v14){
D v15;v15=0x0.0000000000000p-1022;I v16;v16=v1<v15;if(v16){
I v17;v17=g3;I v18;v18=(U)v17>8388597?-1:(memcpy(a1+v17,(const uint8_t[]){34,45,73,110,102,105,110,105,116,121,34,0},11),v17+11);f88(v18);
}else{
I v19;v19=g3;I v20;v20=(U)v19>8388598?-1:(memcpy(a1+v19,(const uint8_t[]){34,73,110,102,105,110,105,116,121,34,0},10),v19+10);f88(v20);
}

return;
}

D v21;v21=0x0.0000000000000p-1022;I v22;v22=v1==v21;I v23;if(v22){
D v24;v24=0x1.0000000000000p0;D v25;v25=v24/v1;D v26;v26=0x0.0000000000000p-1022;I v27;v27=v25<v26;v23=v27;}else{
I v28;v28=0;v23=v28;}
if(v23){
I v29;v29=g3;I v30;v30=(U)v29>8388604?-1:(memcpy(a1+v29,(const uint8_t[]){34,45,48,34,0},4),v29+4);f88(v30);
return;
}

I v31;v31=toInt(v1);D v32;v32=(D)(v31);I v33;v33=v1==v32;if(v33){
I v34;v34=toInt(v1);f329(v34);
return;
}

D v35;v35=0x0.0000000000000p-1022;I v36;v36=v1<v35;if(v36){
I v37;v37=45;f62(v37);
}

f72(v1);
I v38;I v39;v39=g24;I v40;v40=20;I v41;v41=(I)((U)v39>>(v40&31));I v42;v42=2047;I v43;v43=v41&v42;v38=v43;
I v44;I v45;v45=g24;I v46;v46=1048575;I v47;v47=v45&v46;I v48;v48=0;I v49;v49=v38==v48;I v50;if(v49){
I v51;v51=0;v50=v51;}else{
I v52;v52=1048576;v50=v52;}
I v53;v53=v47|v50;v44=v53;
I v54;I v55;v55=1;I v56;v56=high(v38,v55);I v57;v57=1075;I v58;v58=(I)((U)v56-v57);v54=v58;
I v59;v59=0;I v60;v60=0;a146[v59]=v60;
I v61;I v62;v62=1;v61=v62;
I v63;I v64;I v65;v65=0;v63=v65;I v66;v66=53;v64=v66;for(;;){
I v67;v67=v63>=v64;if(v67)break;
{I v68;I v69;v69=52;I v70;v70=(I)((U)v69-v63);v68=v70;
I v71;I v72;v72=32;I v73;v73=v68>=v72;I v74;if(v73){
I v75;v75=32;I v76;v76=(I)((U)v68-v75);I v77;v77=(I)((U)v44>>(v76&31));v74=v77;}else{
I v78;v78=g25;I v79;v79=(I)((U)v78>>(v68&31));v74=v79;}
v71=v74;
I v80;v80=2;I v81;v81=1;I v82;v82=v71&v81;I v83;v83=f330(v61,v80,v82);v61=v83;
}next189:;
I v84;v84=1;I v85;v85=(I)((U)v63+v84);v63=v85;}

I v86;I v87;v87=iabs(v54);v86=v87;
I v88;v88=0;I v89;v89=v54<v88;if(v89){
I v90;I v91;I v92;v92=0;v90=v92;I v93;v93=4;I v94;v94=divide(v86,v93);v91=v94;for(;;){
I v95;v95=v90>=v91;if(v95)break;
{I v96;v96=625;I v97;v97=0;I v98;v98=f330(v61,v96,v97);v61=v98;
}next190:;
I v99;v99=1;I v100;v100=(I)((U)v90+v99);v90=v100;}

I v101;v101=4;I v102;v102=remain(v86,v101);v86=v102;
I v103;I v104;I v105;v105=0;v103=v105;v104=v86;for(;;){
I v106;v106=v103>=v104;if(v106)break;
{I v107;v107=5;I v108;v108=0;I v109;v109=f330(v61,v107,v108);v61=v109;
}next191:;
I v110;v110=1;I v111;v111=(I)((U)v103+v110);v103=v111;}

}else{
I v112;I v113;I v114;v114=0;v112=v114;I v115;v115=10;I v116;v116=divide(v86,v115);v113=v116;for(;;){
I v117;v117=v112>=v113;if(v117)break;
{I v118;v118=1024;I v119;v119=0;I v120;v120=f330(v61,v118,v119);v61=v120;
}next192:;
I v121;v121=1;I v122;v122=(I)((U)v112+v121);v112=v122;}

I v123;v123=1;I v124;v124=10;I v125;v125=remain(v86,v124);I v126;v126=(I)((U)v123<<(v125&31));I v127;v127=0;I v128;v128=f330(v61,v126,v127);v61=v128;
}

I v129;I v130;v130=g3;v129=v130;
I v131;v131=1;I v132;v132=(I)((U)v61-v131);I v133;v133=indexOf(v132,132);I v134;v134=a146[v133];f90(v134);
I v135;I v136;v136=1;I v137;v137=(I)((U)v61-v136);v135=v137;
for(;;){
I v138;v138=0;I v139;v139=v135>v138;I v140;v140=!(v139);if(v140)break;
{I v141;v141=1;I v142;v142=(I)((U)v135-v141);v135=v142;
I v143;I v144;v144=100000;v143=v144;
I v145;I v146;I v147;v147=0;v145=v147;I v148;v148=6;v146=v148;for(;;){
I v149;v149=v145>=v146;if(v149)break;
{I v150;v150=48;I v151;v151=indexOf(v135,132);I v152;v152=a146[v151];I v153;v153=divide(v152,v143);I v154;v154=10;I v155;v155=remain(v153,v154);I v156;v156=(I)((U)v150+v155);f62(v156);
I v157;v157=10;I v158;v158=divide(v143,v157);v143=v158;
}next194:;
I v159;v159=1;I v160;v160=(I)((U)v145+v159);v145=v160;}

}next193:;
}

I v161;I v162;v162=0;I v163;v163=low(v54,v162);v161=v163;
for(;;){
I v164;v164=g3;I v165;v165=1;I v166;v166=(I)((U)v129+v165);I v167;v167=v164>v166;I v168;if(v167){
I v169;v169=g3;I v170;v170=1;I v171;v171=(I)((U)v169-v170);I v172;v172=indexOf(v171,8388608);I v173;v173=a1[v172];I v174;v174=48;I v175;v175=v173==v174;v168=v175;}else{
I v176;v176=0;v168=v176;}
I v177;v177=!(v168);if(v177)break;
{I v178;v178=g3;I v179;v179=1;I v180;v180=(I)((U)v178-v179);g3=v180;
I v181;v181=1;I v182;v182=(I)((U)v161+v181);v161=v182;
}next195:;
}

I v183;v183=0;I v184;v184=v161!=v183;if(v184){
I v185;v185=101;f62(v185);
f90(v161);
}

}
static void f332(I v0){
I v1;v1=g3;I v2;v2=(U)v1>8388600?-1:(memcpy(a1+v1,(const uint8_t[]){123,34,110,97,109,101,34,58,0},8),v1+8);f88(v2);
I v3;v3=indexOf(v0,8192);I v4;v4=a18[v3];f327(v4);
I v5;v5=g3;I v6;v6=(U)v5>8388598?-1:(memcpy(a1+v5,(const uint8_t[]){44,34,114,101,115,117,108,116,34,58,0},10),v5+10);f88(v6);
I v7;v7=indexOf(v0,8192);I v8;v8=a21[v7];f328(v8);
I v9;v9=g3;I v10;v10=(U)v9>8388597?-1:(memcpy(a1+v9,(const uint8_t[]){44,34,112,97,114,97,109,115,34,58,91,0},11),v9+11);f88(v10);
I v11;I v12;I v13;v13=0;v11=v13;I v14;v14=indexOf(v0,8192);I v15;v15=a20[v14];v12=v15;for(;;){
I v16;v16=v11>=v12;if(v16)break;
{I v17;I v18;v18=indexOf(v0,8192);I v19;v19=a19[v18];I v20;v20=(I)((U)v19+v11);v17=v20;
f326(v11);
I v21;v21=g3;I v22;v22=(U)v21>8388600?-1:(memcpy(a1+v21,(const uint8_t[]){123,34,110,97,109,101,34,58,0},8),v21+8);f88(v22);
I v23;v23=indexOf(v17,32768);I v24;v24=a28[v23];f327(v24);
I v25;v25=g3;I v26;v26=(U)v25>8388600?-1:(memcpy(a1+v25,(const uint8_t[]){44,34,116,121,112,101,34,58,0},8),v25+8);f88(v26);
I v27;v27=indexOf(v17,32768);I v28;v28=a29[v27];f328(v28);
I v29;v29=indexOf(v17,32768);I v30;v30=!!a30[v29];if(v30){
I v31;v31=g3;I v32;v32=(U)v31>8388597?-1:(memcpy(a1+v31,(const uint8_t[]){44,34,100,101,102,97,117,108,116,34,58,0},11),v31+11);f88(v32);
I v33;v33=indexOf(v17,32768);I v34;v34=a29[v33];I v35;v35=indexOf(v17,32768);D v36;v36=a31[v35];f331(v34,v36);
}

I v37;v37=125;f62(v37);
}next196:;
I v38;v38=1;I v39;v39=(I)((U)v11+v38);v11=v39;}

I v40;v40=g3;I v41;v41=(U)v40>8388606?-1:(memcpy(a1+v40,(const uint8_t[]){93,125,0},2),v40+2);f88(v41);
}
static I f333(I v0,I v1){
I v2;I v3;v3=indexOf(v0,32768);I v4;v4=a10[v3];v2=v4;
I v5;I v6;v6=297;I v7;v7=v2==v6;v5=v7;
I v8;I v9;if(v5){
I v10;v10=f127(v0);v9=v10;}else{
I v11;v11=indexOf(v1,8192);I v12;v12=a34[v11];v9=v12;}
v8=v9;
I v13;I v14;v14=indexOf(v1,8192);I v15;v15=a34[v14];I v16;v16=indexOf(v1,8192);I v17;v17=a35[v16];I v18;v18=(I)((U)v15<<(v17&31));v13=v18;
I v19;I v20;v20=indexOf(v0,32768);I v21;v21=a8[v20];v19=v21;
f326(v1);
I v22;v22=g3;I v23;v23=(U)v22>8388600?-1:(memcpy(a1+v22,(const uint8_t[]){123,34,110,97,109,101,34,58,0},8),v22+8);f88(v23);
I v24;v24=305;I v25;v25=v2==v24;if(v25){
I v26;v26=34;f62(v26);
I v27;I v28;I v29;v29=indexOf(v19,196608);I v30;v30=a3[v29];v27=v30;I v31;v31=indexOf(v19,196608);I v32;v32=a4[v31];v28=v32;for(;;){
I v33;v33=v27>=v28;if(v33)break;
{I v34;v34=indexOf(v27,1048576);I v35;v35=a0[v34];f62(v35);
}next197:;
I v36;v36=1;I v37;v37=(I)((U)v27+v36);v27=v37;}

I v38;v38=46;f62(v38);
I v39;I v40;v40=indexOf(v1,8192);I v41;v41=a32[v40];v39=v41;
I v42;I v43;I v44;v44=indexOf(v39,196608);I v45;v45=a3[v44];v42=v45;I v46;v46=indexOf(v39,196608);I v47;v47=a4[v46];v43=v47;for(;;){
I v48;v48=v42>=v43;if(v48)break;
{I v49;v49=indexOf(v42,1048576);I v50;v50=a0[v49];f62(v50);
}next198:;
I v51;v51=1;I v52;v52=(I)((U)v42+v51);v42=v52;}

I v53;v53=34;f62(v53);
}else{
f327(v19);
}

I v54;v54=g3;I v55;v55=(U)v54>8388602?-1:(memcpy(a1+v54,(const uint8_t[]){44,34,116,121,34,58,0},6),v54+6);f88(v55);
I v56;if(v5){
I v57;v57=2;v56=v57;}else{
I v58;v58=indexOf(v1,8192);I v59;v59=a33[v58];v56=v59;}
f328(v56);
if(v5){
I v60;v60=g3;I v61;v61=(U)v60>8388594?-1:(memcpy(a1+v60,(const uint8_t[]){44,34,107,105,110,100,34,58,34,109,97,115,107,34,0},14),v60+14);f88(v61);
}else{
I v62;v62=g3;I v63;v63=(U)v62>8388592?-1:(memcpy(a1+v62,(const uint8_t[]){44,34,107,105,110,100,34,58,34,98,117,102,102,101,114,34,0},16),v62+16);f88(v63);
}

I v64;v64=indexOf(v1,8192);I v65;v65=a35[v64];I v66;v66=0;I v67;v67=v65==v66;if(v67){
I v68;v68=g3;I v69;v69=(U)v68>8388591?-1:(memcpy(a1+v68,(const uint8_t[]){44,34,115,116,111,114,97,103,101,34,58,34,98,121,116,101,34,0},17),v68+17);f88(v69);
}

I v70;v70=295;I v71;v71=v2==v70;if(v71){
I v72;v72=g3;I v73;v73=(U)v72>8388598?-1:(memcpy(a1+v72,(const uint8_t[]){44,34,115,104,97,112,101,34,58,91,0},10),v72+10);f88(v73);
I v74;v74=f154(v0);f90(v74);
I v75;v75=indexOf(v0,32768);I v76;v76=a15[v75];I v77;v77=0;I v78;v78=v76>v77;if(v78){
I v79;v79=44;f62(v79);
I v80;v80=indexOf(v0,32768);I v81;v81=a15[v80];f90(v81);
}

I v82;v82=93;f62(v82);
}

I v83;v83=g3;I v84;v84=(U)v83>8388600?-1:(memcpy(a1+v83,(const uint8_t[]){44,34,115,105,122,101,34,58,0},8),v83+8);f88(v84);
f90(v8);
I v85;v85=g3;I v86;v86=(U)v85>8388598?-1:(memcpy(a1+v85,(const uint8_t[]){44,34,111,102,102,115,101,116,34,58,0},10),v85+10);f88(v86);
I v87;v87=indexOf(v1,8192);I v88;v88=a36[v87];f90(v88);
I v89;v89=g3;I v90;v90=(U)v89>8388599?-1:(memcpy(a1+v89,(const uint8_t[]){44,34,98,121,116,101,115,34,58,0},9),v89+9);f88(v90);
f90(v13);
I v91;v91=indexOf(v1,8192);I v92;v92=a38[v91];I v93;v93=0;I v94;v94=v92!=v93;if(v94){
I v95;v95=indexOf(v1,8192);I v96;v96=a38[v95];I v97;v97=1;I v98;v98=(I)((U)v96-v97);f248(v98);
I v99;v99=125;f62(v99);
I v100;v100=0;return v100;
}

I v101;v101=125;f62(v101);
I v102;if(v5){
I v103;v103=1;I v104;v104=(I)((U)v8-v103);I v105;v105=3;I v106;v106=(I)((U)v104>>(v105&31));I v107;v107=1;I v108;v108=(I)((U)v106+v107);v102=v108;}else{
v102=v13;}
return v102;
stop(4);}
static void f334(I v0){
I v1;v1=g3;I v2;v2=(U)v1>8388600?-1:(memcpy(a1+v1,(const uint8_t[]){123,34,110,97,109,101,34,58,0},8),v1+8);f88(v2);
I v3;v3=indexOf(v0,32768);I v4;v4=a8[v3];f327(v4);
I v5;v5=g3;I v6;v6=(U)v5>8388602?-1:(memcpy(a1+v5,(const uint8_t[]){44,34,105,100,34,58,0},6),v5+6);f88(v6);
I v7;v7=indexOf(v0,32768);I v8;v8=a12[v7];f90(v8);
I v9;v9=g3;I v10;v10=(U)v9>8388598?-1:(memcpy(a1+v9,(const uint8_t[]){44,34,110,98,121,116,101,115,34,58,0},10),v9+10);f88(v10);
I v11;v11=1;I v12;v12=(I)((U)v0+v11);I v13;v13=indexOf(v12,32768);I v14;v14=a12[v13];I v15;v15=indexOf(v14,8192);I v16;v16=a34[v15];f90(v16);
I v17;v17=g3;I v18;v18=(U)v17>8388597?-1:(memcpy(a1+v17,(const uint8_t[]){44,34,102,105,101,108,100,115,34,58,91,0},11),v17+11);f88(v18);
I v19;I v20;v20=6;v19=v20;
I v21;I v22;v22=indexOf(v0,32768);D v23;v23=a13[v22];I v24;v24=toInt(v23);v21=v24;
I v25;I v26;v26=indexOf(v0,32768);I v27;v27=a15[v26];I v28;v28=4;I v29;v29=(I)((U)v27-v28);v25=v29;
I v30;I v31;I v32;v32=0;v30=v32;v31=v25;for(;;){
I v33;v33=v30>=v31;if(v33)break;
{I v34;I v35;v35=4;I v36;v36=(I)((U)v30*v35);I v37;v37=(I)((U)v21+v36);v34=v37;
I v38;I v39;v39=2;I v40;v40=(I)((U)v34+v39);I v41;v41=indexOf(v40,196608);I v42;v42=a3[v41];v38=v42;
I v43;I v44;v44=2;I v45;v45=(I)((U)v34+v44);I v46;v46=indexOf(v45,196608);I v47;v47=a4[v46];I v48;v48=(I)((U)v47-v38);I v49;v49=4;I v50;v50=v48==v49;I v51;if(v50){
I v52;v52=(U)v38>1048572?0:!memcmp(a0+v38,(const uint8_t[]){98,121,116,101,0},4);v51=v52;}else{
I v53;v53=0;v51=v53;}
I v54;if(v51){
I v55;v55=6;v54=v55;}else{
I v56;v56=3;I v57;v57=(I)((U)v0+v56);I v58;v58=(I)((U)v57+v30);I v59;v59=indexOf(v58,32768);I v60;v60=a11[v59];v54=v60;}
v43=v54;
I v61;I v62;v62=1;I v63;v63=v43==v62;I v64;if(v63){
I v65;v65=1;v64=v65;}else{
I v66;v66=3;I v67;v67=v43==v66;v64=v67;}
I v68;if(v64){
I v69;v69=4;v68=v69;}else{
I v70;v70=1;v68=v70;}
v61=v68;
f326(v30);
I v71;v71=g3;I v72;v72=(U)v71>8388600?-1:(memcpy(a1+v71,(const uint8_t[]){123,34,110,97,109,101,34,58,0},8),v71+8);f88(v72);
f327(v34);
I v73;v73=g3;I v74;v74=(U)v73>8388602?-1:(memcpy(a1+v73,(const uint8_t[]){44,34,116,121,34,58,0},6),v73+6);f88(v74);
f328(v43);
I v75;v75=g3;I v76;v76=(U)v75>8388598?-1:(memcpy(a1+v75,(const uint8_t[]){44,34,111,102,102,115,101,116,34,58,0},10),v75+10);f88(v76);
f90(v19);
I v77;v77=g3;I v78;v78=(U)v77>8388600?-1:(memcpy(a1+v77,(const uint8_t[]){44,34,115,105,122,101,34,58,0},8),v77+8);f88(v78);
f90(v61);
I v79;v79=125;f62(v79);
I v80;v80=(I)((U)v19+v61);v19=v80;
}next199:;
I v81;v81=1;I v82;v82=(I)((U)v30+v81);v30=v82;}

I v83;v83=g3;I v84;v84=(U)v83>8388606?-1:(memcpy(a1+v83,(const uint8_t[]){93,125,0},2),v83+2);f88(v84);
}
static void f335(void){
I v0;v0=0;f62(v0);
I v1;I v2;v2=f66();v1=v2;
I v3;v3=5;f62(v3);
I v4;v4=g3;I v5;v5=(U)v4>8388603?-1:(memcpy(a1+v4,(const uint8_t[]){118,101,121,114,97,0},5),v4+5);f88(v5);
I v6;v6=g3;I v7;v7=(U)v6>8388568?-1:(memcpy(a1+v6,(const uint8_t[]){123,34,118,101,114,115,105,111,110,34,58,34,48,46,50,46,48,34,44,34,116,101,115,116,115,34,58,91,93,44,34,119,111,114,108,100,115,34,58,91,0},40),v6+40);f88(v7);
f200();
f219();
f235();
f247();
f264();
f282();
I v8;v8=g3;I v9;v9=(U)v8>8388582?-1:(memcpy(a1+v8,(const uint8_t[]){44,34,99,111,109,112,117,116,101,34,58,91,93,44,34,110,101,116,119,111,114,107,115,34,58,91,0},26),v8+26);f88(v9);
I v10;I v11;v11=0;v10=v11;
I v12;I v13;I v14;v14=1;v12=v14;I v15;v15=g9;v13=v15;for(;;){
I v16;v16=v12>v13;if(v16)break;
{I v17;v17=indexOf(v12,32768);I v18;v18=a10[v17];I v19;v19=294;I v20;v20=v18==v19;if(v20){
f326(v10);
f189(v12);
I v21;v21=1;I v22;v22=(I)((U)v10+v21);v10=v22;
}

}next200:;
I v23;v23=v12==v13;if(v23)break;
I v24;v24=1;I v25;v25=(I)((U)v12+v24);v12=v25;}

I v26;v26=g3;I v27;v27=(U)v26>8388595?-1:(memcpy(a1+v26,(const uint8_t[]){93,44,34,107,101,114,110,101,108,115,34,58,91,0},13),v26+13);f88(v27);
I v28;I v29;I v30;v30=0;v28=v30;I v31;v31=g33;v29=v31;for(;;){
I v32;v32=v28>=v29;if(v32)break;
{f326(v28);
f173(v28);
}next201:;
I v33;v33=1;I v34;v34=(I)((U)v28+v33);v28=v34;}

I v35;v35=g3;I v36;v36=(U)v35>8388578?-1:(memcpy(a1+v35,(const uint8_t[]){93,44,34,111,112,116,105,109,105,122,97,116,105,111,110,115,34,58,91,93,44,34,109,101,109,111,114,121,34,58,0},30),v35+30);f88(v36);
I v37;I v38;v38=g56;I v39;v39=65535;I v40;v40=(I)((U)v38+v39);I v41;v41=16;I v42;v42=(I)((U)v40>>(v41&31));v37=v42;
I v43;v43=16;I v44;v44=(I)((U)v37<<(v43&31));f90(v44);
I v45;v45=g3;I v46;v46=(U)v45>8388597?-1:(memcpy(a1+v45,(const uint8_t[]){44,34,97,114,114,97,121,115,34,58,91,0},11),v45+11);f88(v46);
I v47;I v48;v48=0;v47=v48;
I v49;I v50;I v51;v51=1;v49=v51;I v52;v52=g9;v50=v52;for(;;){
I v53;v53=v49>v50;if(v53)break;
{I v54;I v55;v55=indexOf(v49,32768);I v56;v56=a10[v55];v54=v56;
I v57;v57=304;I v58;v58=v54==v57;I v59;if(v58){
I v60;v60=1;v59=v60;}else{
I v61;v61=297;I v62;v62=v54==v61;v59=v62;}
I v63;if(v59){
I v64;v64=1;v63=v64;}else{
I v65;v65=305;I v66;v66=v54==v65;v63=v66;}
I v67;if(v63){
I v68;v68=1;v67=v68;}else{
I v69;v69=295;I v70;v70=v54==v69;v67=v70;}
if(v67){
I v71;I v72;v72=indexOf(v49,32768);I v73;v73=a12[v72];v71=v73;
I v74;I v75;v75=305;I v76;v76=v54==v75;I v77;if(v76){
I v78;v78=indexOf(v49,32768);I v79;v79=a15[v78];v77=v79;}else{
I v80;v80=1;v77=v80;}
v74=v77;
I v81;I v82;v81=v71;I v83;v83=(I)((U)v71+v74);v82=v83;for(;;){
I v84;v84=v81>=v82;if(v84)break;
{I v85;v85=f333(v49,v81);I v86;v86=(I)((U)v47+v85);v47=v86;
}next203:;
I v87;v87=1;I v88;v88=(I)((U)v81+v87);v81=v88;}

}

}next202:;
I v89;v89=v49==v50;if(v89)break;
I v90;v90=1;I v91;v91=(I)((U)v49+v90);v49=v91;}

I v92;v92=g3;I v93;v93=(U)v92>8388595?-1:(memcpy(a1+v92,(const uint8_t[]){93,44,34,103,108,111,98,97,108,115,34,58,91,0},13),v92+13);f88(v93);
I v94;I v95;v95=0;v94=v95;
I v96;I v97;I v98;v98=0;v96=v98;I v99;v99=g14;v97=v99;for(;;){
I v100;v100=v96>=v97;if(v100)break;
{f326(v96);
I v101;I v102;v102=indexOf(v96,32768);I v103;v103=a17[v102];v101=v103;
I v104;v104=g3;I v105;v105=(U)v104>8388600?-1:(memcpy(a1+v104,(const uint8_t[]){123,34,110,97,109,101,34,58,0},8),v104+8);f88(v105);
I v106;v106=indexOf(v101,32768);I v107;v107=a8[v106];f327(v107);
I v108;v108=g3;I v109;v109=(U)v108>8388602?-1:(memcpy(a1+v108,(const uint8_t[]){44,34,116,121,34,58,0},6),v108+6);f88(v109);
I v110;v110=indexOf(v101,32768);I v111;v111=a11[v110];f328(v111);
I v112;v112=indexOf(v101,32768);I v113;v113=a11[v112];I v114;v114=4;I v115;v115=v113==v114;I v116;if(v115){
I v117;v117=8;v116=v117;}else{
I v118;v118=4;v116=v118;}
I v119;v119=(I)((U)v94+v116);v94=v119;
I v120;v120=125;f62(v120);
}next204:;
I v121;v121=1;I v122;v122=(I)((U)v96+v121);v96=v122;}

I v123;v123=g3;I v124;v124=(U)v123>8388583?-1:(memcpy(a1+v123,(const uint8_t[]){93,44,34,102,111,111,116,112,114,105,110,116,34,58,123,34,112,97,121,108,111,97,100,34,58,0},25),v123+25);f88(v124);
f90(v47);
I v125;v125=g3;I v126;v126=(U)v125>8388595?-1:(memcpy(a1+v125,(const uint8_t[]){44,34,97,108,105,103,110,109,101,110,116,34,58,0},13),v125+13);f88(v126);
I v127;v127=g56;I v128;v128=(I)((U)v127-v47);f90(v128);
I v129;v129=g3;I v130;v130=(U)v129>8388599?-1:(memcpy(a1+v129,(const uint8_t[]){44,34,112,97,103,101,115,34,58,0},9),v129+9);f88(v130);
f90(v37);
I v131;v131=g3;I v132;v132=(U)v131>8388598?-1:(memcpy(a1+v131,(const uint8_t[]){44,34,117,110,117,115,101,100,34,58,0},10),v131+10);f88(v132);
I v133;v133=16;I v134;v134=(I)((U)v37<<(v133&31));I v135;v135=g56;I v136;v136=(I)((U)v134-v135);f90(v136);
I v137;v137=g3;I v138;v138=(U)v137>8388597?-1:(memcpy(a1+v137,(const uint8_t[]){44,34,103,108,111,98,97,108,115,34,58,0},11),v137+11);f88(v138);
f90(v94);
I v139;v139=g3;I v140;v140=(U)v139>8388593?-1:(memcpy(a1+v139,(const uint8_t[]){125,44,34,102,117,110,99,116,105,111,110,115,34,58,91,0},15),v139+15);f88(v140);
I v141;I v142;v142=0;v141=v142;
I v143;I v144;I v145;v145=0;v143=v145;I v146;v146=g11;v144=v146;for(;;){
I v147;v147=v143>=v144;if(v147)break;
{I v148;v148=indexOf(v143,8192);I v149;v149=!!a24[v148];I v150;if(v149){
I v151;v151=indexOf(v143,8192);I v152;v152=a26[v151];I v153;v153=0;I v154;v154=v152==v153;v150=v154;}else{
I v155;v155=0;v150=v155;}
if(v150){
f326(v141);
f332(v143);
I v156;v156=1;I v157;v157=(I)((U)v141+v156);v141=v157;
}

}next205:;
I v158;v158=1;I v159;v159=(I)((U)v143+v158);v143=v159;}

I v160;v160=g3;I v161;v161=(U)v160>8388595?-1:(memcpy(a1+v160,(const uint8_t[]){93,44,34,105,109,112,111,114,116,115,34,58,91,0},13),v160+13);f88(v161);
I v162;I v163;I v164;v164=0;v162=v164;I v165;v165=g29;v163=v165;for(;;){
I v166;v166=v162>=v163;if(v166)break;
{f326(v162);
I v167;v167=indexOf(v162,13);I v168;v168=a56[v167];f327(v168);
}next206:;
I v169;v169=1;I v170;v170=(I)((U)v162+v169);v162=v170;}

I v171;v171=g3;I v172;v172=(U)v171>8388595?-1:(memcpy(a1+v171,(const uint8_t[]){93,44,34,112,97,99,107,101,116,115,34,58,91,0},13),v171+13);f88(v172);
I v173;v173=0;v141=v173;
I v174;I v175;I v176;v176=1;v174=v176;I v177;v177=g9;v175=v177;for(;;){
I v178;v178=v174>v175;if(v178)break;
{I v179;v179=indexOf(v174,32768);I v180;v180=a10[v179];I v181;v181=296;I v182;v182=v180==v181;if(v182){
f326(v141);
f334(v174);
I v183;v183=1;I v184;v184=(I)((U)v141+v183);v141=v184;
}

}next207:;
I v185;v185=v174==v175;if(v185)break;
I v186;v186=1;I v187;v187=(I)((U)v174+v186);v174=v187;}

I v188;v188=93;f62(v188);
I v189;v189=0;v141=v189;
I v190;I v191;I v192;v192=0;v190=v192;I v193;v193=g14;v191=v193;for(;;){
I v194;v194=v190>=v191;if(v194)break;
{I v195;I v196;v196=indexOf(v190,32768);I v197;v197=a17[v196];v195=v197;
I v198;v198=indexOf(v195,32768);I v199;v199=a10[v198];I v200;v200=298;I v201;v201=v199!=v200;if(v201){
goto next208;
}

I v202;v202=0;I v203;v203=v141==v202;if(v203){
I v204;v204=g3;I v205;v205=(U)v204>8388596?-1:(memcpy(a1+v204,(const uint8_t[]){44,34,115,116,114,101,97,109,115,34,58,91,0},12),v204+12);f88(v205);
}

f326(v141);
I v206;v206=g3;I v207;v207=(U)v206>8388600?-1:(memcpy(a1+v206,(const uint8_t[]){123,34,110,97,109,101,34,58,0},8),v206+8);f88(v207);
I v208;v208=indexOf(v195,32768);I v209;v209=a8[v208];f327(v209);
I v210;v210=indexOf(v195,32768);I v211;v211=a15[v210];I v212;v212=1;I v213;v213=v211==v212;if(v213){
I v214;v214=g3;I v215;v215=(U)v214>8388583?-1:(memcpy(a1+v214,(const uint8_t[]){44,34,97,108,103,111,114,105,116,104,109,34,58,34,120,111,114,115,104,105,102,116,51,50,34,0},25),v214+25);f88(v215);
}else{
I v216;v216=g3;I v217;v217=(U)v216>8388588?-1:(memcpy(a1+v216,(const uint8_t[]){44,34,97,108,103,111,114,105,116,104,109,34,58,34,112,99,103,51,50,34,0},20),v216+20);f88(v217);
}

I v218;v218=g3;I v219;v219=(U)v218>8388600?-1:(memcpy(a1+v218,(const uint8_t[]){44,34,115,101,101,100,34,58,0},8),v218+8);f88(v219);
I v220;v220=indexOf(v195,32768);D v221;v221=a13[v220];I v222;v222=toInt(v221);f329(v222);
I v223;v223=125;f62(v223);
I v224;v224=1;I v225;v225=(I)((U)v141+v224);v141=v225;
}next208:;
I v226;v226=1;I v227;v227=(I)((U)v190+v226);v190=v227;}

I v228;v228=0;I v229;v229=v141!=v228;if(v229){
I v230;v230=93;f62(v230);
}

I v231;v231=125;f62(v231);
f67(v1);
}
static I f336(I v0,I v1,I v2){
I v3;v3=0;f20(v3);
g2=v0;
g30=v0;
I v4;v4=0;g31=v4;
I v5;I v6;I v7;v7=0;v5=v7;I v8;v8=256;v6=v8;for(;;){
I v9;v9=v5>=v6;if(v9)break;
{I v10;v10=indexOf(v5,256);I v11;v11=0;a143[v10]=v11;
}next209:;
I v12;v12=1;I v13;v13=(I)((U)v5+v12);v5=v13;}

g5=v2;
I v14;v14=1;I v15;v15=v1==v14;I v16;if(v15){
I v17;v17=1;v16=v17;}else{
I v18;v18=2;I v19;v19=v1==v18;v16=v19;}
g4=v16;
I v20;v20=0;g29=v20;
I v21;v21=0;g27=v21;
I v22;v22=0;g26=v22;
I v23;v23=0;g3=v23;
I v24;v24=0;g0=v24;
I v25;v25=0;g1=v25;
I v26;v26=0;g8=v26;
I v27;v27=0;g10=v27;
I v28;v28=0;g6=v28;
I v29;v29=0;g22=v29;
I v30;v30=0;g23=v30;
I v31;v31=0;g11=v31;
I v32;v32=0;g12=v32;
I v33;v33=0;g14=v33;
I v34;v34=0;g32=v34;
I v35;v35=0;g33=v35;
I v36;v36=0;g38=v36;
I v37;v37=0;g45=v37;
I v38;v38=0;g46=v38;
I v39;v39=0;g47=v39;
I v40;v40=3;g48=v40;
I v41;v41=0;g49=v41;
I v42;v42=0;g50=v42;
I v43;v43=0;g51=v43;
I v44;v44=0;g52=v44;
I v45;v45=0;g53=v45;
I v46;v46=0;g54=v46;
I v47;v47=0;g55=v47;
I v48;v48=0;g56=v48;
I v49;v49=0;g58=v49;
I v50;v50=0;g59=v50;
I v51;v51=0;g61=v51;
I v52;v52=0;g62=v52;
I v53;v53=0;g60=v53;
I v54;v54=0;g13=v54;
I v55;v55=0;g15=v55;
I v56;v56=-1;g16=v56;
I v57;v57=0;g64=v57;
I v58;v58=0;g63=v58;
I v59;v59=0;g66=v59;
I v60;v60=0;g65=v60;
I v61;v61=0;g21=v61;
I v62;v62=0;g20=v62;
I v63;v63=0;g19=v63;
I v64;v64=0;I v65;v65=v0<v64;I v66;if(v65){
I v67;v67=1;v66=v67;}else{
I v68;v68=1048576;I v69;v69=v0>v68;v66=v69;}
if(v66){
I v70;v70=-8002;return v70;
}

I v71;v71=0;I v72;v72=v2<v71;I v73;if(v72){
I v74;v74=1;v73=v74;}else{
I v75;v75=2147418112;I v76;v76=v2>v75;v73=v76;}
if(v73){
I v77;v77=-8013;return v77;
}

I v78;v78=0;I v79;v79=v1<v78;I v80;if(v79){
I v81;v81=1;v80=v81;}else{
I v82;v82=3;I v83;v83=v1>v82;v80=v83;}
if(v80){
I v84;v84=-8016;return v84;
}

I v85;v85=0;f15(v85);
I v86;v86=g0;I v87;v87=0;I v88;v88=v86!=v87;if(v88){
I v89;v89=g0;I v90;v90=(I)(0u-(U)v89);return v90;
}

I v91;v91=g8;g58=v91;
I v92;v92=1;g7=v92;
f61();
I v93;v93=g0;I v94;v94=0;I v95;v95=v93!=v94;if(v95){
I v96;v96=g0;I v97;v97=(I)(0u-(U)v96);return v97;
}

I v98;v98=g61;I v99;v99=0;I v100;v100=v98>v99;if(v100){
f280();
I v101;v101=g0;I v102;v102=0;I v103;v103=v101!=v102;if(v103){
I v104;v104=g0;I v105;v105=(I)(0u-(U)v104);return v105;
}

}

f254();
I v106;v106=g0;I v107;v107=0;I v108;v108=v106!=v107;if(v108){
I v109;v109=g0;I v110;v110=(I)(0u-(U)v109);return v110;
}

f240();
I v111;v111=g0;I v112;v112=0;I v113;v113=v111!=v112;if(v113){
I v114;v114=g0;I v115;v115=(I)(0u-(U)v114);return v115;
}

f172();
I v116;v116=g0;I v117;v117=0;I v118;v118=v116!=v117;if(v118){
I v119;v119=g0;I v120;v120=(I)(0u-(U)v119);return v120;
}

f207();
I v121;v121=g0;I v122;v122=0;I v123;v123=v121!=v122;if(v123){
I v124;v124=g0;I v125;v125=(I)(0u-(U)v124);return v125;
}

f241();
I v126;v126=g0;I v127;v127=0;I v128;v128=v126!=v127;if(v128){
I v129;v129=g0;I v130;v130=(I)(0u-(U)v129);return v130;
}

f60();
I v131;v131=g0;I v132;v132=0;I v133;v133=v131!=v132;if(v133){
I v134;v134=g0;I v135;v135=(I)(0u-(U)v134);return v135;
}

I v136;I v137;v137=0;v136=v137;
I v138;v138=!!g4;if(v138){
f99();
}else{
I v139;v139=f75();v136=v139;
}

I v140;I v141;I v142;v142=0;v140=v142;I v143;v143=g11;v141=v143;for(;;){
I v144;v144=v140>=v141;if(v144)break;
{f325(v140);
I v145;v145=g0;I v146;v146=0;I v147;v147=v145!=v146;if(v147){
I v148;v148=g0;I v149;v149=(I)(0u-(U)v148);return v149;
}

}next210:;
I v150;v150=1;I v151;v151=(I)((U)v140+v150);v140=v151;}

I v152;v152=!!g4;I v153;v153=!(v152);if(v153){
f67(v136);
f87();
I v154;v154=3;I v155;v155=v1==v154;if(v155){
f335();
}

}else{
I v156;v156=1;I v157;v157=v1==v156;if(v157){
f101();
}else{
f100();
}
}

I v158;v158=g0;I v159;v159=0;I v160;v160=v158!=v159;if(v160){
I v161;v161=g0;I v162;v162=(I)(0u-(U)v161);return v162;
}

I v163;v163=g3;return v163;
stop(4);}
static I f337(void){
I v0;v0=g1;return v0;stop(4);}
static I f338(void){
I v0;I v1;v1=0;v0=v1;
I v2;v2=(U)v0>31818?-1:(memcpy(a58+v0,(const uint8_t[]){47,47,32,79,110,101,32,98,121,116,101,32,112,101,114,32,99,101,108,108,46,32,88,32,105,115,32,99,111,110,116,105,103,117,111,117,115,44,32,116,104,101,110,32,90,44,32,116,104,101,110,32,89,46,32,65,32,99,104,97,110,103,101,100,32,98,111,114,100,101,114,10,47,47,32,105,110,118,97,108,105,100,97,116,101,115,32,105,116,115,32,110,101,105,103,104,98,111,117,114,32,111,110,108,121,32,119,104,101,110,32,116,104,101,32,111,99,99,117,112,97,110,99,121,32,99,104,97,110,103,101,115,46,10,98,117,102,102,101,114,32,86,95,99,101,108,108,115,58,32,98,121,116,101,91,86,95,119,105,100,116,104,32,42,32,86,95,100,101,112,116,104,32,42,32,86,95,104,101,105,103,104,116,93,10,10,109,97,115,107,32,86,95,100,105,114,116,121,91,86,95,99,104,117,110,107,115,93,10,10,98,117,102,102,101,114,32,86,95,102,105,108,108,101,100,58,32,105,110,116,91,86,95,99,104,117,110,107,115,93,10,98,117,102,102,101,114,32,86,95,112,108,97,110,101,58,32,105,110,116,91,86,95,115,105,100,101,32,42,32,86,95,115,105,100,101,93,10,98,117,102,102,101,114,32,86,95,102,97,99,101,115,58,32,105,110,116,91,49,50,32,42,32,86,95,115,105,100,101,32,42,32,86,95,115,105,100,101,32,42,32,86,95,115,105,100,101,93,10,10,115,116,97,116,101,32,86,95,115,111,108,105,100,32,61,32,48,10,115,116,97,116,101,32,86,95,104,105,116,88,32,61,32,48,10,115,116,97,116,101,32,86,95,104,105,116,89,32,61,32,48,10,115,116,97,116,101,32,86,95,104,105,116,90,32,61,32,48,10,115,116,97,116,101,32,86,95,110,120,32,61,32,48,10,115,116,97,116,101,32,86,95,110,121,32,61,32,48,10,115,116,97,116,101,32,86,95,110,122,32,61,32,48,10,115,116,97,116,101,32,86,95,100,105,115,116,97,110,99,101,32,61,32,48,46,48,10,10,112,117,98,32,102,110,32,86,95,105,110,115,105,100,101,40,120,58,32,105,110,116,44,32,121,58,32,105,110,116,44,32,122,58,32,105,110,116,41,32,45,62,32,98,111,111,108,32,61,10,32,32,32,32,120,32,62,61,32,48,32,38,38,32,121,32,62,61,32,48,32,38,38,32,122,32,62,61,32,48,32,38,38,32,120,32,60,32,86,95,119,105,100,116,104,32,38,38,32,121,32,60,32,86,95,104,101,105,103,104,116,32,38,38,32,122,32,60,32,86,95,100,101,112,116,104,10,10,112,117,98,32,102,110,32,86,95,105,110,100,101,120,40,120,58,32,105,110,116,44,32,121,58,32,105,110,116,44,32,122,58,32,105,110,116,41,32,45,62,32,105,110,116,32,61,32,120,32,43,32,86,95,119,105,100,116,104,32,42,32,40,122,32,43,32,86,95,100,101,112,116,104,32,42,32,121,41,10,10,112,117,98,32,102,110,32,86,95,103,101,116,40,120,58,32,105,110,116,44,32,121,58,32,105,110,116,44,32,122,58,32,105,110,116,41,32,45,62,32,105,110,116,32,123,10,32,32,32,32,103,117,97,114,100,32,86,95,105,110,115,105,100,101,40,120,44,32,121,44,32,122,41,32,101,108,115,101,32,123,10,32,32,32,32,32,32,32,32,114,101,116,117,114,110,32,48,10,32,32,32,32,125,10,32,32,32,32,114,101,116,117,114,110,32,86,95,99,101,108,108,115,91,86,95,105,110,100,101,120,40,120,44,32,121,44,32,122,41,93,10,125,10,10,112,117,98,32,102,110,32,86,95,99,104,117,110,107,73,100,40,120,58,32,105,110,116,44,32,121,58,32,105,110,116,44,32,122,58,32,105,110,116,41,32,45,62,32,105,110,116,32,123,10,32,32,32,32,103,117,97,114,100,32,86,95,105,110,115,105,100,101,40,120,44,32,121,44,32,122,41,32,101,108,115,101,32,123,10,32,32,32,32,32,32,32,32,114,101,116,117,114,110,32,45,49,10,32,32,32,32,125,10,32,32,32,32,114,101,116,117,114,110,32,40,120,32,62,62,32,86,95,115,0},950),v0+950);v0=v2;
I v3;v3=(U)v0>31818?-1:(memcpy(a58+v0,(const uint8_t[]){104,105,102,116,41,32,43,32,86,95,99,104,117,110,107,88,32,42,32,40,40,122,32,62,62,32,86,95,115,104,105,102,116,41,32,43,32,86,95,99,104,117,110,107,90,32,42,32,40,121,32,62,62,32,86,95,115,104,105,102,116,41,41,10,125,10,10,102,110,32,86,95,116,111,117,99,104,40,120,58,32,105,110,116,44,32,121,58,32,105,110,116,44,32,122,58,32,105,110,116,41,32,123,10,32,32,32,32,108,101,116,32,99,32,61,32,86,95,99,104,117,110,107,73,100,40,120,44,32,121,44,32,122,41,10,32,32,32,32,105,102,32,99,32,62,61,32,48,32,123,10,32,32,32,32,32,32,32,32,86,95,100,105,114,116,121,91,99,93,32,61,32,116,114,117,101,10,32,32,32,32,125,10,125,10,10,112,117,98,32,102,110,32,86,95,115,101,116,40,120,58,32,105,110,116,44,32,121,58,32,105,110,116,44,32,122,58,32,105,110,116,44,32,105,100,58,32,105,110,116,41,32,45,62,32,98,111,111,108,32,123,10,32,32,32,32,103,117,97,114,100,32,86,95,105,110,115,105,100,101,40,120,44,32,121,44,32,122,41,32,38,38,32,105,100,32,62,61,32,48,32,38,38,32,105,100,32,60,32,86,95,99,111,108,111,114,115,32,101,108,115,101,32,123,10,32,32,32,32,32,32,32,32,114,101,116,117,114,110,32,102,97,108,115,101,10,32,32,32,32,125,10,32,32,32,32,108,101,116,32,105,32,61,32,86,95,105,110,100,101,120,40,120,44,32,121,44,32,122,41,10,32,32,32,32,108,101,116,32,111,108,100,32,61,32,86,95,99,101,108,108,115,91,105,93,10,32,32,32,32,105,102,32,111,108,100,32,61,61,32,105,100,32,123,10,32,32,32,32,32,32,32,32,114,101,116,117,114,110,32,102,97,108,115,101,10,32,32,32,32,125,10,32,32,32,32,108,101,116,32,99,32,61,32,86,95,99,104,117,110,107,73,100,40,120,44,32,121,44,32,122,41,10,32,32,32,32,108,101,116,32,99,104,97,110,103,101,32,61,32,105,110,116,40,105,100,32,33,61,32,48,41,32,45,32,105,110,116,40,111,108,100,32,33,61,32,48,41,10,32,32,32,32,47,47,32,67,111,109,112,108,101,116,101,32,97,108,108,32,109,101,116,101,114,101,100,32,99,97,108,108,115,32,98,101,102,111,114,101,32,99,111,109,109,105,116,116,105,110,103,32,116,104,101,32,101,100,105,116,46,10,32,32,32,32,86,95,100,105,114,116,121,91,99,93,32,61,32,116,114,117,101,10,32,32,32,32,105,102,32,99,104,97,110,103,101,32,33,61,32,48,32,123,10,32,32,32,32,32,32,32,32,105,102,32,40,120,32,38,32,40,86,95,115,105,100,101,32,45,32,49,41,41,32,61,61,32,48,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,86,95,116,111,117,99,104,40,120,32,45,32,49,44,32,121,44,32,122,41,10,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,105,102,32,40,121,32,38,32,40,86,95,115,105,100,101,32,45,32,49,41,41,32,61,61,32,48,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,86,95,116,111,117,99,104,40,120,44,32,121,32,45,32,49,44,32,122,41,10,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,105,102,32,40,122,32,38,32,40,86,95,115,105,100,101,32,45,32,49,41,41,32,61,61,32,48,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,86,95,116,111,117,99,104,40,120,44,32,121,44,32,122,32,45,32,49,41,10,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,105,102,32,40,120,32,38,32,40,86,95,115,105,100,101,32,45,32,49,41,41,32,61,61,32,40,86,95,115,105,100,101,32,45,32,49,41,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,86,95,116,111,117,99,104,40,120,32,43,32,49,44,32,121,44,32,122,41,10,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,0},950),v0+950);v0=v3;
I v4;v4=(U)v0>31818?-1:(memcpy(a58+v0,(const uint8_t[]){32,32,32,105,102,32,40,121,32,38,32,40,86,95,115,105,100,101,32,45,32,49,41,41,32,61,61,32,40,86,95,115,105,100,101,32,45,32,49,41,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,86,95,116,111,117,99,104,40,120,44,32,121,32,43,32,49,44,32,122,41,10,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,105,102,32,40,122,32,38,32,40,86,95,115,105,100,101,32,45,32,49,41,41,32,61,61,32,40,86,95,115,105,100,101,32,45,32,49,41,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,86,95,116,111,117,99,104,40,120,44,32,121,44,32,122,32,43,32,49,41,10,32,32,32,32,32,32,32,32,125,10,32,32,32,32,125,10,32,32,32,32,86,95,99,101,108,108,115,91,105,93,32,61,32,105,100,10,32,32,32,32,86,95,115,111,108,105,100,32,43,61,32,99,104,97,110,103,101,10,32,32,32,32,86,95,102,105,108,108,101,100,91,99,93,32,43,61,32,99,104,97,110,103,101,10,32,32,32,32,114,101,116,117,114,110,32,116,114,117,101,10,125,10,10,112,117,98,32,102,110,32,86,95,109,97,114,107,65,108,108,40,41,32,123,10,32,32,32,32,102,111,114,32,105,32,105,110,32,48,46,46,86,95,99,104,117,110,107,115,32,123,10,32,32,32,32,32,32,32,32,86,95,100,105,114,116,121,91,105,93,32,61,32,116,114,117,101,10,32,32,32,32,125,10,125,10,10,112,117,98,32,102,110,32,86,95,114,101,98,117,105,108,100,40,41,32,123,10,32,32,32,32,86,95,115,111,108,105,100,32,61,32,48,10,32,32,32,32,102,111,114,32,105,32,105,110,32,48,46,46,86,95,99,104,117,110,107,115,32,123,10,32,32,32,32,32,32,32,32,86,95,102,105,108,108,101,100,91,105,93,32,61,32,48,10,32,32,32,32,125,10,32,32,32,32,102,111,114,32,121,32,105,110,32,48,46,46,86,95,104,101,105,103,104,116,32,123,10,32,32,32,32,32,32,32,32,102,111,114,32,122,32,105,110,32,48,46,46,86,95,100,101,112,116,104,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,102,111,114,32,120,32,105,110,32,48,46,46,86,95,119,105,100,116,104,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,105,102,32,86,95,99,101,108,108,115,91,86,95,105,110,100,101,120,40,120,44,32,121,44,32,122,41,93,32,33,61,32,48,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,86,95,102,105,108,108,101,100,91,86,95,99,104,117,110,107,73,100,40,120,44,32,121,44,32,122,41,93,32,43,61,32,49,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,86,95,115,111,108,105,100,32,43,61,32,49,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,125,10,32,32,32,32,125,10,32,32,32,32,86,95,109,97,114,107,65,108,108,40,41,10,125,10,10,112,117,98,32,102,110,32,86,95,114,101,112,108,97,99,101,40,120,48,58,32,105,110,116,44,32,121,48,58,32,105,110,116,44,32,122,48,58,32,105,110,116,44,32,120,49,58,32,105,110,116,44,10,32,32,32,32,121,49,58,32,105,110,116,44,32,122,49,58,32,105,110,116,44,32,111,108,100,58,32,105,110,116,44,32,105,100,58,32,105,110,116,41,32,45,62,32,105,110,116,32,123,10,32,32,32,32,118,97,114,32,101,100,105,116,115,32,61,32,48,10,32,32,32,32,102,111,114,32,121,32,105,110,32,109,97,120,40,121,48,44,32,48,41,46,46,109,105,110,40,86,95,104,101,105,103,104,116,44,32,121,49,41,32,123,10,32,32,32,32,32,32,32,32,102,111,114,32,122,32,105,110,32,109,97,120,40,122,48,44,32,48,41,46,46,109,105,110,40,86,95,100,101,112,116,104,0},950),v0+950);v0=v4;
I v5;v5=(U)v0>31818?-1:(memcpy(a58+v0,(const uint8_t[]){44,32,122,49,41,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,102,111,114,32,120,32,105,110,32,109,97,120,40,120,48,44,32,48,41,46,46,109,105,110,40,86,95,119,105,100,116,104,44,32,120,49,41,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,105,102,32,111,108,100,32,60,32,48,32,124,124,32,86,95,103,101,116,40,120,44,32,121,44,32,122,41,32,61,61,32,111,108,100,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,101,100,105,116,115,32,43,61,32,105,110,116,40,86,95,115,101,116,40,120,44,32,121,44,32,122,44,32,105,100,41,41,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,125,10,32,32,32,32,125,10,32,32,32,32,114,101,116,117,114,110,32,101,100,105,116,115,10,125,10,10,112,117,98,32,102,110,32,86,95,102,105,108,108,40,120,48,58,32,105,110,116,44,32,121,48,58,32,105,110,116,44,32,122,48,58,32,105,110,116,44,32,120,49,58,32,105,110,116,44,32,121,49,58,32,105,110,116,44,32,122,49,58,32,105,110,116,44,32,105,100,58,32,105,110,116,41,32,45,62,32,105,110,116,32,61,10,32,32,32,32,86,95,114,101,112,108,97,99,101,40,120,48,44,32,121,48,44,32,122,48,44,32,120,49,44,32,121,49,44,32,122,49,44,32,45,49,44,32,105,100,41,10,10,112,117,98,32,102,110,32,86,95,98,97,108,108,40,120,58,32,105,110,116,44,32,121,58,32,105,110,116,44,32,122,58,32,105,110,116,44,32,114,58,32,105,110,116,44,32,105,100,58,32,105,110,116,41,32,45,62,32,105,110,116,32,123,10,32,32,32,32,103,117,97,114,100,32,114,32,62,61,32,48,32,38,38,32,114,32,60,61,32,52,48,57,54,32,101,108,115,101,32,123,10,32,32,32,32,32,32,32,32,114,101,116,117,114,110,32,48,10,32,32,32,32,125,10,32,32,32,32,118,97,114,32,110,32,61,32,48,10,32,32,32,32,102,111,114,32,106,32,105,110,32,109,97,120,40,48,44,32,121,32,45,32,114,41,46,46,109,105,110,40,121,32,43,32,114,32,43,32,49,44,32,86,95,104,101,105,103,104,116,41,32,123,10,32,32,32,32,32,32,32,32,102,111,114,32,107,32,105,110,32,109,97,120,40,48,44,32,122,32,45,32,114,41,46,46,109,105,110,40,122,32,43,32,114,32,43,32,49,44,32,86,95,100,101,112,116,104,41,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,102,111,114,32,105,32,105,110,32,109,97,120,40,48,44,32,120,32,45,32,114,41,46,46,109,105,110,40,120,32,43,32,114,32,43,32,49,44,32,86,95,119,105,100,116,104,41,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,105,102,32,115,113,114,40,105,32,45,32,120,41,32,43,32,115,113,114,40,106,32,45,32,121,41,32,43,32,115,113,114,40,107,32,45,32,122,41,32,60,61,32,115,113,114,40,114,41,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,110,32,43,61,32,105,110,116,40,86,95,115,101,116,40,105,44,32,106,44,32,107,44,32,105,100,41,41,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,125,10,32,32,32,32,125,10,32,32,32,32,114,101,116,117,114,110,32,110,10,125,10,10,112,117,98,32,102,110,32,86,95,108,105,110,101,40,120,48,58,32,105,110,116,44,32,121,48,58,32,105,110,116,44,32,122,48,58,32,105,110,116,44,32,120,49,58,32,105,110,116,44,32,121,49,58,32,105,110,116,44,32,122,49,58,32,105,110,116,44,32,105,100,58,32,105,110,116,41,32,45,62,32,105,110,116,32,123,10,32,32,0},950),v0+950);v0=v5;
I v6;v6=(U)v0>31818?-1:(memcpy(a58+v0,(const uint8_t[]){32,32,103,117,97,114,100,32,86,95,105,110,115,105,100,101,40,120,48,44,32,121,48,44,32,122,48,41,32,38,38,32,86,95,105,110,115,105,100,101,40,120,49,44,32,121,49,44,32,122,49,41,32,101,108,115,101,32,123,10,32,32,32,32,32,32,32,32,114,101,116,117,114,110,32,48,10,32,32,32,32,125,10,32,32,32,32,108,101,116,32,110,32,61,32,109,97,120,40,97,98,115,40,120,49,32,45,32,120,48,41,44,32,109,97,120,40,97,98,115,40,121,49,32,45,32,121,48,41,44,32,97,98,115,40,122,49,32,45,32,122,48,41,41,41,10,32,32,32,32,105,102,32,110,32,61,61,32,48,32,123,10,32,32,32,32,32,32,32,32,114,101,116,117,114,110,32,105,110,116,40,86,95,115,101,116,40,120,48,44,32,121,48,44,32,122,48,44,32,105,100,41,41,10,32,32,32,32,125,10,32,32,32,32,118,97,114,32,99,104,97,110,103,101,100,32,61,32,48,10,32,32,32,32,102,111,114,32,105,32,105,110,32,48,46,46,61,110,32,123,10,32,32,32,32,32,32,32,32,108,101,116,32,116,32,61,32,114,101,97,108,40,105,41,32,47,32,114,101,97,108,40,110,41,10,32,32,32,32,32,32,32,32,99,104,97,110,103,101,100,32,43,61,32,105,110,116,40,86,95,115,101,116,40,105,110,116,40,114,111,117,110,100,40,109,105,120,40,114,101,97,108,40,120,48,41,44,32,114,101,97,108,40,120,49,41,44,32,116,41,41,41,44,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,105,110,116,40,114,111,117,110,100,40,109,105,120,40,114,101,97,108,40,121,48,41,44,32,114,101,97,108,40,121,49,41,44,32,116,41,41,41,44,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,105,110,116,40,114,111,117,110,100,40,109,105,120,40,114,101,97,108,40,122,48,41,44,32,114,101,97,108,40,122,49,41,44,32,116,41,41,41,44,32,105,100,41,41,10,32,32,32,32,125,10,32,32,32,32,114,101,116,117,114,110,32,99,104,97,110,103,101,100,10,125,10,10,112,117,98,32,102,110,32,86,95,99,111,117,110,116,40,105,100,58,32,105,110,116,41,32,45,62,32,105,110,116,32,123,10,32,32,32,32,118,97,114,32,110,32,61,32,48,10,32,32,32,32,102,111,114,32,105,32,105,110,32,48,46,46,86,95,99,101,108,108,115,46,108,101,110,32,123,10,32,32,32,32,32,32,32,32,110,32,43,61,32,105,110,116,40,86,95,99,101,108,108,115,91,105,93,32,61,61,32,105,100,41,10,32,32,32,32,125,10,32,32,32,32,114,101,116,117,114,110,32,110,10,125,10,10,112,117,98,32,102,110,32,86,95,116,111,112,40,120,58,32,105,110,116,44,32,122,58,32,105,110,116,41,32,45,62,32,105,110,116,32,123,10,32,32,32,32,118,97,114,32,121,32,61,32,86,95,104,101,105,103,104,116,32,45,32,49,10,32,32,32,32,119,104,105,108,101,32,121,32,62,61,32,48,32,123,10,32,32,32,32,32,32,32,32,105,102,32,86,95,103,101,116,40,120,44,32,121,44,32,122,41,32,33,61,32,48,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,114,101,116,117,114,110,32,121,10,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,121,32,45,61,32,49,10,32,32,32,32,125,10,32,32,32,32,114,101,116,117,114,110,32,45,49,10,125,10,10,112,117,98,32,102,110,32,86,95,110,101,105,103,104,98,111,114,115,40,120,58,32,105,110,116,44,32,121,58,32,105,110,116,44,32,122,58,32,105,110,116,41,32,45,62,32,105,110,116,32,123,10,32,32,32,32,114,101,116,117,114,110,32,105,110,116,40,86,95,103,101,116,40,120,32,43,32,49,44,32,121,44,32,122,41,32,33,61,32,48,41,32,43,32,105,110,116,40,86,95,103,101,116,40,120,32,45,32,49,44,32,121,44,32,122,41,32,33,61,32,48,41,10,32,32,32,32,43,32,105,110,116,40,0},950),v0+950);v0=v6;
I v7;v7=(U)v0>31818?-1:(memcpy(a58+v0,(const uint8_t[]){86,95,103,101,116,40,120,44,32,121,32,43,32,49,44,32,122,41,32,33,61,32,48,41,32,43,32,105,110,116,40,86,95,103,101,116,40,120,44,32,121,32,45,32,49,44,32,122,41,32,33,61,32,48,41,10,32,32,32,32,43,32,105,110,116,40,86,95,103,101,116,40,120,44,32,121,44,32,122,32,43,32,49,41,32,33,61,32,48,41,32,43,32,105,110,116,40,86,95,103,101,116,40,120,44,32,121,44,32,122,32,45,32,49,41,32,33,61,32,48,41,10,125,10,10,112,117,98,32,102,110,32,86,95,111,118,101,114,108,97,112,115,40,120,48,58,32,114,101,97,108,44,32,121,48,58,32,114,101,97,108,44,32,122,48,58,32,114,101,97,108,44,32,120,49,58,32,114,101,97,108,44,32,121,49,58,32,114,101,97,108,44,32,122,49,58,32,114,101,97,108,41,32,45,62,32,98,111,111,108,32,123,10,32,32,32,32,103,117,97,114,100,32,120,49,32,62,32,120,48,32,38,38,32,121,49,32,62,32,121,48,32,38,38,32,122,49,32,62,32,122,48,32,101,108,115,101,32,123,10,32,32,32,32,32,32,32,32,114,101,116,117,114,110,32,102,97,108,115,101,10,32,32,32,32,125,10,32,32,32,32,102,111,114,32,121,32,105,110,32,109,97,120,40,48,44,32,105,110,116,40,102,108,111,111,114,40,121,48,41,41,41,46,46,109,105,110,40,86,95,104,101,105,103,104,116,44,32,105,110,116,40,99,101,105,108,40,121,49,41,41,41,32,123,10,32,32,32,32,32,32,32,32,102,111,114,32,122,32,105,110,32,109,97,120,40,48,44,32,105,110,116,40,102,108,111,111,114,40,122,48,41,41,41,46,46,109,105,110,40,86,95,100,101,112,116,104,44,32,105,110,116,40,99,101,105,108,40,122,49,41,41,41,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,102,111,114,32,120,32,105,110,32,109,97,120,40,48,44,32,105,110,116,40,102,108,111,111,114,40,120,48,41,41,41,46,46,109,105,110,40,86,95,119,105,100,116,104,44,32,105,110,116,40,99,101,105,108,40,120,49,41,41,41,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,105,102,32,86,95,99,101,108,108,115,91,86,95,105,110,100,101,120,40,120,44,32,121,44,32,122,41,93,32,33,61,32,48,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,114,101,116,117,114,110,32,116,114,117,101,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,125,10,32,32,32,32,125,10,32,32,32,32,114,101,116,117,114,110,32,102,97,108,115,101,10,125,10,10,102,110,32,86,95,114,97,110,100,111,109,40,120,58,32,105,110,116,44,32,122,58,32,105,110,116,44,32,107,101,121,58,32,105,110,116,41,32,45,62,32,114,101,97,108,32,123,10,32,32,32,32,118,97,114,32,118,32,61,32,120,32,42,32,49,53,57,55,51,51,52,54,55,55,32,43,32,122,32,42,32,51,56,49,50,48,49,53,56,51,32,43,32,107,101,121,32,42,32,49,49,48,51,53,49,53,50,52,53,10,32,32,32,32,118,32,61,32,40,118,32,94,32,40,118,32,62,62,62,32,49,54,41,41,32,42,32,50,50,52,54,56,50,50,53,49,10,32,32,32,32,118,32,61,32,40,118,32,94,32,40,118,32,62,62,62,32,49,51,41,41,32,42,32,51,50,54,54,52,56,57,57,49,10,32,32,32,32,114,101,116,117,114,110,32,114,101,97,108,40,40,118,32,94,32,40,118,32,62,62,62,32,49,54,41,41,32,62,62,62,32,56,41,32,42,32,40,49,46,48,32,47,32,49,54,55,55,55,50,49,54,46,48,41,10,125,10,10,112,117,98,32,102,110,32,86,95,110,111,105,115,101,40,120,58,32,114,101,97,108,44,32,122,58,32,114,101,97,108,44,32,115,101,101,100,58,32,105,110,116,41,32,45,62,32,114,101,0},950),v0+950);v0=v7;
I v8;v8=(U)v0>31818?-1:(memcpy(a58+v0,(const uint8_t[]){97,108,32,123,10,32,32,32,32,108,101,116,32,105,32,61,32,105,110,116,40,102,108,111,111,114,40,120,41,41,10,32,32,32,32,108,101,116,32,106,32,61,32,105,110,116,40,102,108,111,111,114,40,122,41,41,10,32,32,32,32,108,101,116,32,97,32,61,32,115,109,111,111,116,104,40,102,114,97,99,116,40,120,41,41,10,32,32,32,32,108,101,116,32,98,32,61,32,115,109,111,111,116,104,40,102,114,97,99,116,40,122,41,41,10,32,32,32,32,114,101,116,117,114,110,32,109,105,120,40,109,105,120,40,86,95,114,97,110,100,111,109,40,105,44,32,106,44,32,115,101,101,100,41,44,32,86,95,114,97,110,100,111,109,40,105,32,43,32,49,44,32,106,44,32,115,101,101,100,41,44,32,97,41,44,10,32,32,32,32,32,32,32,32,109,105,120,40,86,95,114,97,110,100,111,109,40,105,44,32,106,32,43,32,49,44,32,115,101,101,100,41,44,32,86,95,114,97,110,100,111,109,40,105,32,43,32,49,44,32,106,32,43,32,49,44,32,115,101,101,100,41,44,32,97,41,44,32,98,41,10,125,10,10,112,117,98,32,102,110,32,86,95,112,105,99,107,40,111,120,58,32,114,101,97,108,44,32,111,121,58,32,114,101,97,108,44,32,111,122,58,32,114,101,97,108,44,32,100,120,58,32,114,101,97,108,44,10,32,32,32,32,100,121,58,32,114,101,97,108,44,32,100,122,58,32,114,101,97,108,44,32,114,101,97,99,104,58,32,114,101,97,108,41,32,45,62,32,105,110,116,32,123,10,32,32,32,32,86,95,110,120,32,61,32,48,10,32,32,32,32,86,95,110,121,32,61,32,48,10,32,32,32,32,86,95,110,122,32,61,32,48,10,32,32,32,32,86,95,100,105,115,116,97,110,99,101,32,61,32,48,46,48,10,32,32,32,32,86,95,104,105,116,88,32,61,32,45,49,10,32,32,32,32,86,95,104,105,116,89,32,61,32,45,49,10,32,32,32,32,86,95,104,105,116,90,32,61,32,45,49,10,32,32,32,32,108,101,116,32,108,101,110,32,61,32,115,113,114,116,40,115,113,114,40,100,120,41,32,43,32,115,113,114,40,100,121,41,32,43,32,115,113,114,40,100,122,41,41,10,32,32,32,32,103,117,97,114,100,32,108,101,110,32,62,32,49,46,48,101,45,49,50,32,38,38,32,114,101,97,99,104,32,62,61,32,48,46,48,32,101,108,115,101,32,123,10,32,32,32,32,32,32,32,32,114,101,116,117,114,110,32,48,10,32,32,32,32,125,10,32,32,32,32,118,97,114,32,120,32,61,32,105,110,116,40,102,108,111,111,114,40,111,120,41,41,10,32,32,32,32,118,97,114,32,121,32,61,32,105,110,116,40,102,108,111,111,114,40,111,121,41,41,10,32,32,32,32,118,97,114,32,122,32,61,32,105,110,116,40,102,108,111,111,114,40,111,122,41,41,10,32,32,32,32,108,101,116,32,115,120,32,61,32,100,120,32,60,32,48,46,48,32,63,32,45,49,32,58,32,49,10,32,32,32,32,108,101,116,32,115,121,32,61,32,100,121,32,60,32,48,46,48,32,63,32,45,49,32,58,32,49,10,32,32,32,32,108,101,116,32,115,122,32,61,32,100,122,32,60,32,48,46,48,32,63,32,45,49,32,58,32,49,10,32,32,32,32,108,101,116,32,116,120,32,61,32,100,120,32,61,61,32,48,46,48,32,63,32,49,46,48,101,51,48,32,58,32,108,101,110,32,47,32,97,98,115,40,100,120,41,10,32,32,32,32,108,101,116,32,116,121,32,61,32,100,121,32,61,61,32,48,46,48,32,63,32,49,46,48,101,51,48,32,58,32,108,101,110,32,47,32,97,98,115,40,100,121,41,10,32,32,32,32,108,101,116,32,116,122,32,61,32,100,122,32,61,61,32,48,46,48,32,63,32,49,46,48,101,51,48,32,58,32,108,101,110,32,47,32,97,98,115,40,100,122,41,10,32,32,32,32,118,97,114,32,109,120,32,61,32,100,120,32,61,61,32,48,46,48,32,63,32,49,46,48,101,51,48,32,58,32,40,100,120,32,60,32,48,46,0},950),v0+950);v0=v8;
I v9;v9=(U)v0>31818?-1:(memcpy(a58+v0,(const uint8_t[]){48,32,63,32,102,114,97,99,116,40,111,120,41,32,58,32,49,46,48,32,45,32,102,114,97,99,116,40,111,120,41,41,32,42,32,116,120,10,32,32,32,32,118,97,114,32,109,121,32,61,32,100,121,32,61,61,32,48,46,48,32,63,32,49,46,48,101,51,48,32,58,32,40,100,121,32,60,32,48,46,48,32,63,32,102,114,97,99,116,40,111,121,41,32,58,32,49,46,48,32,45,32,102,114,97,99,116,40,111,121,41,41,32,42,32,116,121,10,32,32,32,32,118,97,114,32,109,122,32,61,32,100,122,32,61,61,32,48,46,48,32,63,32,49,46,48,101,51,48,32,58,32,40,100,122,32,60,32,48,46,48,32,63,32,102,114,97,99,116,40,111,122,41,32,58,32,49,46,48,32,45,32,102,114,97,99,116,40,111,122,41,41,32,42,32,116,122,10,32,32,32,32,118,97,114,32,116,32,61,32,48,46,48,10,32,32,32,32,114,101,112,101,97,116,32,56,49,57,50,32,123,10,32,32,32,32,32,32,32,32,105,102,32,116,32,62,32,114,101,97,99,104,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,98,114,101,97,107,10,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,108,101,116,32,105,100,32,61,32,86,95,103,101,116,40,120,44,32,121,44,32,122,41,10,32,32,32,32,32,32,32,32,105,102,32,105,100,32,33,61,32,48,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,86,95,104,105,116,88,32,61,32,120,10,32,32,32,32,32,32,32,32,32,32,32,32,86,95,104,105,116,89,32,61,32,121,10,32,32,32,32,32,32,32,32,32,32,32,32,86,95,104,105,116,90,32,61,32,122,10,32,32,32,32,32,32,32,32,32,32,32,32,86,95,100,105,115,116,97,110,99,101,32,61,32,116,10,32,32,32,32,32,32,32,32,32,32,32,32,114,101,116,117,114,110,32,105,100,10,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,86,95,110,120,32,61,32,48,10,32,32,32,32,32,32,32,32,86,95,110,121,32,61,32,48,10,32,32,32,32,32,32,32,32,86,95,110,122,32,61,32,48,10,32,32,32,32,32,32,32,32,105,102,32,109,120,32,60,61,32,109,121,32,38,38,32,109,120,32,60,61,32,109,122,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,120,32,43,61,32,115,120,10,32,32,32,32,32,32,32,32,32,32,32,32,116,32,61,32,109,120,10,32,32,32,32,32,32,32,32,32,32,32,32,109,120,32,43,61,32,116,120,10,32,32,32,32,32,32,32,32,32,32,32,32,86,95,110,120,32,61,32,45,115,120,10,32,32,32,32,32,32,32,32,125,32,101,108,115,101,32,105,102,32,109,121,32,60,61,32,109,122,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,121,32,43,61,32,115,121,10,32,32,32,32,32,32,32,32,32,32,32,32,116,32,61,32,109,121,10,32,32,32,32,32,32,32,32,32,32,32,32,109,121,32,43,61,32,116,121,10,32,32,32,32,32,32,32,32,32,32,32,32,86,95,110,121,32,61,32,45,115,121,10,32,32,32,32,32,32,32,32,125,32,101,108,115,101,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,122,32,43,61,32,115,122,10,32,32,32,32,32,32,32,32,32,32,32,32,116,32,61,32,109,122,10,32,32,32,32,32,32,32,32,32,32,32,32,109,122,32,43,61,32,116,122,10,32,32,32,32,32,32,32,32,32,32,32,32,86,95,110,122,32,61,32,45,115,122,10,32,32,32,32,32,32,32,32,125,10,32,32,32,32,125,10,32,32,32,32,86,95,110,120,32,61,32,48,10,32,32,32,32,86,95,110,121,32,61,32,48,10,32,32,32,32,86,95,110,122,32,61,32,48,10,32,32,32,32,114,101,116,117,114,110,32,48,10,125,10,10,47,47,32,65,32,102,97,99,101,32,114,101,99,111,114,100,32,117,115,101,115,32,116,119,111,32,105,51,50,32,119,111,114,100,115,0},950),v0+950);v0=v9;
I v10;v10=(U)v0>31818?-1:(memcpy(a58+v0,(const uint8_t[]){46,32,87,111,114,100,32,122,101,114,111,32,115,116,111,114,101,115,32,116,104,101,32,108,111,99,97,108,32,99,111,114,110,101,114,10,47,47,32,40,115,105,120,32,98,105,116,115,32,112,101,114,32,99,111,111,114,100,105,110,97,116,101,41,44,32,100,105,114,101,99,116,105,111,110,32,97,110,100,32,109,97,116,101,114,105,97,108,46,32,87,111,114,100,32,111,110,101,32,115,116,111,114,101,115,32,117,44,118,32,101,120,116,101,110,116,115,46,10,112,117,98,32,102,110,32,86,95,109,101,115,104,40,99,104,117,110,107,58,32,105,110,116,41,32,45,62,32,105,110,116,32,123,10,32,32,32,32,103,117,97,114,100,32,99,104,117,110,107,32,62,61,32,48,32,38,38,32,99,104,117,110,107,32,60,32,86,95,99,104,117,110,107,115,32,101,108,115,101,32,123,10,32,32,32,32,32,32,32,32,114,101,116,117,114,110,32,45,49,10,32,32,32,32,125,10,32,32,32,32,105,102,32,86,95,102,105,108,108,101,100,91,99,104,117,110,107,93,32,61,61,32,48,32,123,10,32,32,32,32,32,32,32,32,86,95,100,105,114,116,121,91,99,104,117,110,107,93,32,61,32,102,97,108,115,101,10,32,32,32,32,32,32,32,32,114,101,116,117,114,110,32,48,10,32,32,32,32,125,10,32,32,32,32,108,101,116,32,98,120,32,61,32,40,99,104,117,110,107,32,37,32,86,95,99,104,117,110,107,88,41,32,42,32,86,95,115,105,100,101,10,32,32,32,32,108,101,116,32,98,122,32,61,32,40,40,99,104,117,110,107,32,47,32,86,95,99,104,117,110,107,88,41,32,37,32,86,95,99,104,117,110,107,90,41,32,42,32,86,95,115,105,100,101,10,32,32,32,32,108,101,116,32,98,121,32,61,32,40,99,104,117,110,107,32,47,32,40,86,95,99,104,117,110,107,88,32,42,32,86,95,99,104,117,110,107,90,41,41,32,42,32,86,95,115,105,100,101,10,32,32,32,32,118,97,114,32,102,97,99,101,115,32,61,32,48,10,32,32,32,32,102,111,114,32,100,105,114,32,105,110,32,48,46,46,54,32,123,10,32,32,32,32,32,32,32,32,108,101,116,32,97,120,105,115,32,61,32,100,105,114,32,62,62,32,49,10,32,32,32,32,32,32,32,32,108,101,116,32,111,117,116,101,114,32,61,32,49,32,45,32,40,100,105,114,32,38,32,49,41,10,32,32,32,32,32,32,32,32,108,101,116,32,115,105,103,110,32,61,32,111,117,116,101,114,32,42,32,50,32,45,32,49,10,32,32,32,32,32,32,32,32,108,101,116,32,100,120,32,61,32,97,120,105,115,32,61,61,32,48,32,63,32,115,105,103,110,32,58,32,48,10,32,32,32,32,32,32,32,32,108,101,116,32,100,121,32,61,32,97,120,105,115,32,61,61,32,49,32,63,32,115,105,103,110,32,58,32,48,10,32,32,32,32,32,32,32,32,108,101,116,32,100,122,32,61,32,97,120,105,115,32,61,61,32,50,32,63,32,115,105,103,110,32,58,32,48,10,32,32,32,32,32,32,32,32,102,111,114,32,100,101,112,116,104,32,105,110,32,48,46,46,86,95,115,105,100,101,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,118,97,114,32,97,110,121,32,61,32,102,97,108,115,101,10,32,32,32,32,32,32,32,32,32,32,32,32,102,111,114,32,118,32,105,110,32,48,46,46,86,95,115,105,100,101,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,102,111,114,32,117,32,105,110,32,48,46,46,86,95,115,105,100,101,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,108,101,116,32,120,32,61,32,98,120,32,43,32,40,97,120,105,115,32,61,61,32,48,32,63,32,100,101,112,116,104,32,58,32,117,41,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,108,101,116,32,121,32,61,32,98,121,32,43,32,40,97,120,105,115,32,61,61,32,49,32,63,32,100,101,112,116,104,32,58,32,0},950),v0+950);v0=v10;
I v11;v11=(U)v0>31818?-1:(memcpy(a58+v0,(const uint8_t[]){118,41,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,108,101,116,32,122,32,61,32,98,122,32,43,32,40,97,120,105,115,32,61,61,32,48,32,63,32,117,32,58,32,97,120,105,115,32,61,61,32,49,32,63,32,118,32,58,32,100,101,112,116,104,41,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,108,101,116,32,105,100,32,61,32,86,95,103,101,116,40,120,44,32,121,44,32,122,41,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,108,101,116,32,118,105,115,105,98,108,101,32,61,32,105,100,32,33,61,32,48,32,38,38,32,86,95,103,101,116,40,120,32,43,32,100,120,44,32,121,32,43,32,100,121,44,32,122,32,43,32,100,122,41,32,61,61,32,48,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,86,95,112,108,97,110,101,91,118,32,42,32,86,95,115,105,100,101,32,43,32,117,93,32,61,32,118,105,115,105,98,108,101,32,63,32,105,100,32,58,32,48,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,97,110,121,32,61,32,97,110,121,32,124,124,32,118,105,115,105,98,108,101,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,32,32,32,32,105,102,32,33,97,110,121,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,99,111,110,116,105,110,117,101,10,32,32,32,32,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,32,32,32,32,102,111,114,32,118,32,105,110,32,48,46,46,86,95,115,105,100,101,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,118,97,114,32,117,32,61,32,48,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,119,104,105,108,101,32,117,32,60,32,86,95,115,105,100,101,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,108,101,116,32,105,32,61,32,118,32,42,32,86,95,115,105,100,101,32,43,32,117,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,108,101,116,32,105,100,32,61,32,86,95,112,108,97,110,101,91,105,93,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,105,102,32,105,100,32,61,61,32,48,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,117,32,43,61,32,49,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,99,111,110,116,105,110,117,101,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,118,97,114,32,100,117,32,61,32,49,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,119,104,105,108,101,32,117,32,43,32,100,117,32,60,32,86,95,115,105,100,101,32,38,38,32,86,95,112,108,97,110,101,91,105,32,43,32,100,117,93,32,61,61,32,105,100,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,100,117,32,43,61,32,49,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,118,97,114,32,100,118,32,61,32,49,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,119,104,105,108,101,32,118,32,43,32,100,118,32,60,32,86,95,115,105,100,101,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,118,97,114,32,0},950),v0+950);v0=v11;
I v12;v12=(U)v0>31818?-1:(memcpy(a58+v0,(const uint8_t[]){111,107,32,61,32,116,114,117,101,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,102,111,114,32,113,32,105,110,32,48,46,46,100,117,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,105,102,32,86,95,112,108,97,110,101,91,105,32,43,32,100,118,32,42,32,86,95,115,105,100,101,32,43,32,113,93,32,33,61,32,105,100,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,111,107,32,61,32,102,97,108,115,101,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,98,114,101,97,107,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,105,102,32,33,111,107,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,98,114,101,97,107,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,100,118,32,43,61,32,49,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,102,111,114,32,106,32,105,110,32,48,46,46,100,118,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,102,111,114,32,107,32,105,110,32,48,46,46,100,117,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,86,95,112,108,97,110,101,91,105,32,43,32,106,32,42,32,86,95,115,105,100,101,32,43,32,107,93,32,61,32,48,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,108,101,116,32,120,32,61,32,97,120,105,115,32,61,61,32,48,32,63,32,100,101,112,116,104,32,43,32,111,117,116,101,114,32,58,32,117,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,108,101,116,32,121,32,61,32,97,120,105,115,32,61,61,32,49,32,63,32,100,101,112,116,104,32,43,32,111,117,116,101,114,32,58,32,118,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,108,101,116,32,122,32,61,32,97,120,105,115,32,61,61,32,48,32,63,32,117,32,58,32,97,120,105,115,32,61,61,32,49,32,63,32,118,32,58,32,100,101,112,116,104,32,43,32,111,117,116,101,114,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,86,95,102,97,99,101,115,91,102,97,99,101,115,32,42,32,50,93,32,61,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,120,32,124,32,40,121,32,60,60,32,54,41,32,124,32,40,122,32,60,60,32,49,50,41,32,124,32,40,100,105,114,32,60,60,32,49,56,41,32,124,32,40,105,100,32,60,60,32,50,49,41,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,86,95,102,97,99,101,115,91,102,97,99,101,115,32,42,32,50,32,43,32,49,93,32,61,32,100,117,32,124,32,40,100,118,32,0},950),v0+950);v0=v12;
I v13;v13=(U)v0>32609?-1:(memcpy(a58+v0,(const uint8_t[]){60,60,32,56,41,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,102,97,99,101,115,32,43,61,32,49,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,117,32,43,61,32,100,117,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,125,10,32,32,32,32,125,10,32,32,32,32,86,95,100,105,114,116,121,91,99,104,117,110,107,93,32,61,32,102,97,108,115,101,10,32,32,32,32,114,101,116,117,114,110,32,102,97,99,101,115,10,125,10,0},159),v0+159);v0=v13;
return v0;
stop(4);}
static I f339(void){
I v0;I v1;v1=0;v0=v1;
I v2;v2=(U)v0>31818?-1:(memcpy(a58+v0,(const uint8_t[]){47,47,32,65,32,115,97,109,112,108,101,32,105,115,32,115,111,108,105,100,32,97,116,32,100,101,110,115,105,116,121,32,62,61,32,48,46,53,46,32,74,111,105,110,116,115,32,117,115,101,32,116,104,101,32,115,97,109,101,32,101,105,103,104,116,32,115,97,109,112,108,101,115,10,47,47,32,114,101,103,97,114,100,108,101,115,115,32,111,102,32,119,104,105,99,104,32,99,104,117,110,107,32,97,115,107,115,32,102,111,114,32,116,104,101,105,114,32,118,101,114,116,101,120,32,102,105,114,115,116,46,32,88,32,105,115,32,99,111,110,116,105,103,117,111,117,115,46,10,99,111,110,115,116,32,86,95,115,116,114,105,100,101,32,61,32,86,95,115,105,100,101,32,43,32,49,10,99,111,110,115,116,32,86,95,112,108,97,110,101,32,61,32,86,95,115,116,114,105,100,101,32,42,32,86,95,115,116,114,105,100,101,10,99,111,110,115,116,32,86,95,115,108,111,116,115,32,61,32,86,95,112,108,97,110,101,32,42,32,86,95,115,116,114,105,100,101,10,99,111,110,115,116,32,86,95,98,108,111,99,107,32,61,32,48,10,99,111,110,115,116,32,86,95,102,97,99,101,116,101,100,32,61,32,49,10,99,111,110,115,116,32,86,95,115,109,111,111,116,104,32,61,32,50,10,10,98,117,102,102,101,114,32,86,95,100,101,110,115,105,116,121,58,32,114,101,97,108,91,86,95,119,105,100,116,104,32,42,32,86,95,100,101,112,116,104,32,42,32,86,95,104,101,105,103,104,116,93,10,98,117,102,102,101,114,32,86,95,99,101,108,108,115,58,32,98,121,116,101,91,86,95,119,105,100,116,104,32,42,32,86,95,100,101,112,116,104,32,42,32,86,95,104,101,105,103,104,116,93,10,10,109,97,115,107,32,86,95,100,105,114,116,121,91,86,95,99,104,117,110,107,115,93,10,10,98,117,102,102,101,114,32,86,95,102,105,108,108,101,100,58,32,105,110,116,91,86,95,99,104,117,110,107,115,93,10,10,98,117,102,102,101,114,32,86,95,112,111,115,105,116,105,111,110,115,58,32,114,101,97,108,91,86,95,115,108,111,116,115,32,42,32,51,93,10,98,117,102,102,101,114,32,86,95,110,111,114,109,97,108,115,58,32,114,101,97,108,91,86,95,115,108,111,116,115,32,42,32,51,93,10,98,117,102,102,101,114,32,86,95,109,97,116,101,114,105,97,108,115,58,32,98,121,116,101,91,86,95,115,108,111,116,115,93,10,98,117,102,102,101,114,32,86,95,105,110,100,105,99,101,115,58,32,105,110,116,91,49,56,32,42,32,86,95,115,116,114,105,100,101,32,42,32,86,95,115,105,100,101,32,42,32,86,95,115,105,100,101,93,10,98,117,102,102,101,114,32,86,95,99,97,99,104,101,58,32,105,110,116,91,86,95,115,108,111,116,115,93,10,10,115,116,97,116,101,32,86,95,115,111,108,105,100,32,61,32,48,10,115,116,97,116,101,32,86,95,118,101,114,116,105,99,101,115,32,61,32,48,10,115,116,97,116,101,32,86,95,116,114,105,97,110,103,108,101,115,32,61,32,48,10,115,116,97,116,101,32,86,95,104,105,116,88,32,61,32,48,46,48,10,115,116,97,116,101,32,86,95,104,105,116,89,32,61,32,48,46,48,10,115,116,97,116,101,32,86,95,104,105,116,90,32,61,32,48,46,48,10,115,116,97,116,101,32,86,95,100,105,115,116,97,110,99,101,32,61,32,45,49,46,48,10,10,112,117,98,32,102,110,32,86,95,105,110,115,105,100,101,40,120,58,32,105,110,116,44,32,121,58,32,105,110,116,44,32,122,58,32,105,110,116,41,32,45,62,32,98,111,111,108,32,61,10,32,32,32,32,120,32,62,61,32,48,32,38,38,32,120,32,60,32,86,95,119,105,100,116,104,32,38,38,32,121,32,62,61,32,48,32,38,38,32,121,32,60,32,86,95,104,101,105,103,104,116,32,38,38,32,122,32,62,61,32,48,32,38,38,32,122,32,60,32,86,95,100,101,112,116,104,10,10,112,117,98,32,102,110,32,86,95,105,110,100,101,120,40,120,58,32,105,0},950),v0+950);v0=v2;
I v3;v3=(U)v0>31818?-1:(memcpy(a58+v0,(const uint8_t[]){110,116,44,32,121,58,32,105,110,116,44,32,122,58,32,105,110,116,41,32,45,62,32,105,110,116,32,61,32,120,32,43,32,86,95,119,105,100,116,104,32,42,32,40,122,32,43,32,86,95,100,101,112,116,104,32,42,32,121,41,10,10,112,117,98,32,102,110,32,86,95,99,104,117,110,107,73,100,40,120,58,32,105,110,116,44,32,121,58,32,105,110,116,44,32,122,58,32,105,110,116,41,32,45,62,32,105,110,116,32,123,10,32,32,32,32,103,117,97,114,100,32,86,95,105,110,115,105,100,101,40,120,44,32,121,44,32,122,41,32,101,108,115,101,32,123,10,32,32,32,32,32,32,32,32,114,101,116,117,114,110,32,45,49,10,32,32,32,32,125,10,32,32,32,32,114,101,116,117,114,110,32,40,120,32,62,62,32,86,95,115,104,105,102,116,41,32,43,32,86,95,99,104,117,110,107,88,32,42,32,40,40,122,32,62,62,32,86,95,115,104,105,102,116,41,32,43,32,86,95,99,104,117,110,107,90,32,42,32,40,121,32,62,62,32,86,95,115,104,105,102,116,41,41,10,125,10,10,112,117,98,32,102,110,32,86,95,103,101,116,40,120,58,32,105,110,116,44,32,121,58,32,105,110,116,44,32,122,58,32,105,110,116,41,32,45,62,32,114,101,97,108,32,123,10,32,32,32,32,103,117,97,114,100,32,86,95,105,110,115,105,100,101,40,120,44,32,121,44,32,122,41,32,101,108,115,101,32,123,10,32,32,32,32,32,32,32,32,114,101,116,117,114,110,32,48,46,48,10,32,32,32,32,125,10,32,32,32,32,114,101,116,117,114,110,32,86,95,100,101,110,115,105,116,121,91,86,95,105,110,100,101,120,40,120,44,32,121,44,32,122,41,93,10,125,10,10,112,117,98,32,102,110,32,86,95,109,97,116,101,114,105,97,108,40,120,58,32,105,110,116,44,32,121,58,32,105,110,116,44,32,122,58,32,105,110,116,41,32,45,62,32,105,110,116,32,123,10,32,32,32,32,103,117,97,114,100,32,86,95,105,110,115,105,100,101,40,120,44,32,121,44,32,122,41,32,101,108,115,101,32,123,10,32,32,32,32,32,32,32,32,114,101,116,117,114,110,32,48,10,32,32,32,32,125,10,32,32,32,32,114,101,116,117,114,110,32,86,95,99,101,108,108,115,91,86,95,105,110,100,101,120,40,120,44,32,121,44,32,122,41,93,10,125,10,10,47,47,32,69,120,112,97,110,100,32,100,105,114,116,121,32,98,111,117,110,100,115,32,98,121,32,97,32,99,111,97,114,115,101,32,115,97,109,112,108,101,46,32,65,32,99,111,114,110,101,114,32,101,100,105,116,32,99,97,110,32,97,102,102,101,99,116,32,101,105,103,104,116,10,47,47,32,99,104,117,110,107,115,46,32,65,32,102,117,108,108,32,114,101,98,117,105,108,100,32,105,115,32,111,110,108,121,32,114,101,113,117,105,114,101,100,32,119,104,101,110,32,116,104,101,32,101,120,116,114,97,99,116,105,111,110,32,115,116,114,105,100,101,32,99,104,97,110,103,101,115,46,10,115,116,97,116,101,32,86,95,115,112,97,99,105,110,103,32,61,32,49,10,10,102,110,32,86,95,116,111,117,99,104,40,120,48,58,32,105,110,116,44,32,121,48,58,32,105,110,116,44,32,122,48,58,32,105,110,116,44,32,120,49,58,32,105,110,116,44,32,121,49,58,32,105,110,116,44,32,122,49,58,32,105,110,116,41,32,123,10,32,32,32,32,108,101,116,32,97,32,61,32,109,97,120,40,48,44,32,120,48,32,45,32,86,95,115,112,97,99,105,110,103,41,32,62,62,32,86,95,115,104,105,102,116,10,32,32,32,32,108,101,116,32,98,32,61,32,109,97,120,40,48,44,32,121,48,32,45,32,86,95,115,112,97,99,105,110,103,41,32,62,62,32,86,95,115,104,105,102,116,10,32,32,32,32,108,101,116,32,99,32,61,32,109,97,120,40,48,44,32,122,48,32,45,32,86,95,115,112,97,99,105,110,103,41,32,62,62,32,86,95,115,104,105,102,116,10,32,32,32,32,108,101,116,32,114,32,61,32,109,105,110,0},950),v0+950);v0=v3;
I v4;v4=(U)v0>31818?-1:(memcpy(a58+v0,(const uint8_t[]){40,86,95,119,105,100,116,104,32,45,32,49,44,32,120,49,32,43,32,86,95,115,112,97,99,105,110,103,41,32,62,62,32,86,95,115,104,105,102,116,10,32,32,32,32,108,101,116,32,115,32,61,32,109,105,110,40,86,95,104,101,105,103,104,116,32,45,32,49,44,32,121,49,32,43,32,86,95,115,112,97,99,105,110,103,41,32,62,62,32,86,95,115,104,105,102,116,10,32,32,32,32,108,101,116,32,116,32,61,32,109,105,110,40,86,95,100,101,112,116,104,32,45,32,49,44,32,122,49,32,43,32,86,95,115,112,97,99,105,110,103,41,32,62,62,32,86,95,115,104,105,102,116,10,32,32,32,32,102,111,114,32,99,121,32,105,110,32,98,46,46,61,115,32,123,10,32,32,32,32,32,32,32,32,102,111,114,32,99,122,32,105,110,32,99,46,46,61,116,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,108,101,116,32,115,116,97,114,116,32,61,32,86,95,99,104,117,110,107,88,32,42,32,40,99,122,32,43,32,86,95,99,104,117,110,107,90,32,42,32,99,121,41,10,32,32,32,32,32,32,32,32,32,32,32,32,102,111,114,32,99,120,32,105,110,32,97,46,46,61,114,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,86,95,100,105,114,116,121,91,115,116,97,114,116,32,43,32,99,120,93,32,61,32,116,114,117,101,10,32,32,32,32,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,125,10,32,32,32,32,125,10,125,10,10,112,117,98,32,102,110,32,86,95,109,97,114,107,65,108,108,40,41,32,123,10,32,32,32,32,102,111,114,32,99,104,117,110,107,32,105,110,32,48,46,46,86,95,99,104,117,110,107,115,32,123,10,32,32,32,32,32,32,32,32,86,95,100,105,114,116,121,91,99,104,117,110,107,93,32,61,32,116,114,117,101,10,32,32,32,32,125,10,125,10,10,112,117,98,32,102,110,32,86,95,100,101,116,97,105,108,40,115,116,101,112,58,32,105,110,116,41,32,45,62,32,98,111,111,108,32,123,10,32,32,32,32,103,117,97,114,100,32,115,116,101,112,32,62,61,32,49,32,38,38,32,115,116,101,112,32,60,61,32,86,95,115,105,100,101,32,38,38,32,40,115,116,101,112,32,38,32,40,115,116,101,112,32,45,32,49,41,41,32,61,61,32,48,32,101,108,115,101,32,123,10,32,32,32,32,32,32,32,32,114,101,116,117,114,110,32,102,97,108,115,101,10,32,32,32,32,125,10,32,32,32,32,105,102,32,115,116,101,112,32,33,61,32,86,95,115,112,97,99,105,110,103,32,123,10,32,32,32,32,32,32,32,32,86,95,109,97,114,107,65,108,108,40,41,10,32,32,32,32,32,32,32,32,86,95,115,112,97,99,105,110,103,32,61,32,115,116,101,112,10,32,32,32,32,125,10,32,32,32,32,114,101,116,117,114,110,32,116,114,117,101,10,125,10,10,102,110,32,86,95,119,114,105,116,101,40,105,58,32,105,110,116,44,32,99,104,117,110,107,58,32,105,110,116,44,32,118,58,32,114,101,97,108,44,32,105,100,58,32,105,110,116,41,32,45,62,32,105,110,116,32,123,10,32,32,32,32,108,101,116,32,111,108,100,32,61,32,86,95,99,101,108,108,115,91,105,93,10,32,32,32,32,108,101,116,32,110,101,120,116,32,61,32,118,32,62,61,32,48,46,53,32,63,32,105,100,32,58,32,48,10,32,32,32,32,105,102,32,111,108,100,32,61,61,32,110,101,120,116,32,38,38,32,86,95,100,101,110,115,105,116,121,91,105,93,32,61,61,32,118,32,123,10,32,32,32,32,32,32,32,32,114,101,116,117,114,110,32,48,10,32,32,32,32,125,10,32,32,32,32,108,101,116,32,100,105,102,102,32,61,32,105,110,116,40,110,101,120,116,32,33,61,32,48,41,32,45,32,105,110,116,40,111,108,100,32,33,61,32,48,41,10,32,32,32,32,86,95,115,111,108,105,100,32,43,61,32,100,105,102,102,10,32,32,32,32,86,95,102,105,108,108,101,100,91,99,0},950),v0+950);v0=v4;
I v5;v5=(U)v0>31818?-1:(memcpy(a58+v0,(const uint8_t[]){104,117,110,107,93,32,43,61,32,100,105,102,102,10,32,32,32,32,86,95,99,101,108,108,115,91,105,93,32,61,32,110,101,120,116,10,32,32,32,32,86,95,100,101,110,115,105,116,121,91,105,93,32,61,32,118,10,32,32,32,32,114,101,116,117,114,110,32,49,10,125,10,10,112,117,98,32,102,110,32,86,95,115,101,116,40,120,58,32,105,110,116,44,32,121,58,32,105,110,116,44,32,122,58,32,105,110,116,44,32,118,97,108,117,101,58,32,114,101,97,108,44,32,105,100,58,32,105,110,116,32,61,32,49,41,32,45,62,32,98,111,111,108,32,123,10,32,32,32,32,103,117,97,114,100,32,86,95,105,110,115,105,100,101,40,120,44,32,121,44,32,122,41,32,38,38,32,118,97,108,117,101,32,62,61,32,48,46,48,32,38,38,32,118,97,108,117,101,32,60,61,32,49,46,48,32,101,108,115,101,32,123,10,32,32,32,32,32,32,32,32,114,101,116,117,114,110,32,102,97,108,115,101,10,32,32,32,32,125,10,32,32,32,32,103,117,97,114,100,32,105,100,32,62,61,32,48,32,38,38,32,105,100,32,60,32,86,95,99,111,108,111,114,115,32,38,38,32,40,105,100,32,62,32,48,32,124,124,32,118,97,108,117,101,32,60,32,48,46,53,41,32,101,108,115,101,32,123,10,32,32,32,32,32,32,32,32,114,101,116,117,114,110,32,102,97,108,115,101,10,32,32,32,32,125,10,32,32,32,32,108,101,116,32,105,32,61,32,86,95,105,110,100,101,120,40,120,44,32,121,44,32,122,41,10,32,32,32,32,105,102,32,118,97,108,117,101,32,61,61,32,86,95,100,101,110,115,105,116,121,91,105,93,32,38,38,32,40,118,97,108,117,101,32,60,32,48,46,53,32,124,124,32,105,100,32,61,61,32,86,95,99,101,108,108,115,91,105,93,41,32,123,10,32,32,32,32,32,32,32,32,114,101,116,117,114,110,32,102,97,108,115,101,10,32,32,32,32,125,10,32,32,32,32,108,101,116,32,107,32,61,32,86,95,99,104,117,110,107,73,100,40,120,44,32,121,44,32,122,41,10,32,32,32,32,108,101,116,32,112,97,100,32,61,32,86,95,115,112,97,99,105,110,103,10,32,32,32,32,108,101,116,32,98,111,114,100,101,114,32,61,32,86,95,115,105,100,101,32,45,32,49,10,32,32,32,32,108,101,116,32,97,32,61,32,120,32,38,32,98,111,114,100,101,114,10,32,32,32,32,108,101,116,32,98,32,61,32,121,32,38,32,98,111,114,100,101,114,10,32,32,32,32,108,101,116,32,99,32,61,32,122,32,38,32,98,111,114,100,101,114,10,32,32,32,32,105,102,32,109,105,110,40,97,44,32,109,105,110,40,98,44,32,99,41,41,32,60,32,112,97,100,32,124,124,32,109,97,120,40,97,44,32,109,97,120,40,98,44,32,99,41,41,32,62,32,98,111,114,100,101,114,32,45,32,112,97,100,32,123,10,32,32,32,32,32,32,32,32,86,95,116,111,117,99,104,40,120,44,32,121,44,32,122,44,32,120,44,32,121,44,32,122,41,10,32,32,32,32,125,32,101,108,115,101,32,123,10,32,32,32,32,32,32,32,32,86,95,100,105,114,116,121,91,107,93,32,61,32,116,114,117,101,10,32,32,32,32,125,10,32,32,32,32,114,101,116,117,114,110,32,86,95,119,114,105,116,101,40,105,44,32,107,44,32,118,97,108,117,101,44,32,105,100,41,32,62,32,48,10,125,10,10,112,117,98,32,102,110,32,86,95,99,108,101,97,114,40,41,32,123,10,32,32,32,32,86,95,109,97,114,107,65,108,108,40,41,10,32,32,32,32,102,111,114,32,121,32,105,110,32,48,46,46,86,95,104,101,105,103,104,116,32,123,10,32,32,32,32,32,32,32,32,102,111,114,32,122,32,105,110,32,48,46,46,86,95,100,101,112,116,104,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,108,101,116,32,97,116,32,61,32,86,95,105,110,100,101,120,40,48,44,32,121,44,32,122,41,10,32,32,32,32,32,32,32,32,32,32,32,32,102,111,114,32,120,0},950),v0+950);v0=v5;
I v6;v6=(U)v0>31818?-1:(memcpy(a58+v0,(const uint8_t[]){32,105,110,32,48,46,46,86,95,119,105,100,116,104,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,105,102,32,86,95,100,101,110,115,105,116,121,91,97,116,32,43,32,120,93,32,33,61,32,48,46,48,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,86,95,119,114,105,116,101,40,97,116,32,43,32,120,44,32,86,95,99,104,117,110,107,73,100,40,120,44,32,121,44,32,122,41,44,32,48,46,48,44,32,48,41,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,125,10,32,32,32,32,125,10,125,10,10,112,117,98,32,102,110,32,86,95,115,97,109,112,108,101,40,120,58,32,114,101,97,108,44,32,121,58,32,114,101,97,108,44,32,122,58,32,114,101,97,108,41,32,45,62,32,114,101,97,108,32,123,10,32,32,32,32,103,117,97,114,100,32,120,32,62,61,32,45,49,46,48,32,38,38,32,121,32,62,61,32,45,49,46,48,32,38,38,32,122,32,62,61,32,45,49,46,48,32,38,38,10,32,32,32,32,32,32,32,32,120,32,60,32,114,101,97,108,40,86,95,119,105,100,116,104,41,32,38,38,32,121,32,60,32,114,101,97,108,40,86,95,104,101,105,103,104,116,41,32,38,38,32,122,32,60,32,114,101,97,108,40,86,95,100,101,112,116,104,41,32,101,108,115,101,32,123,10,32,32,32,32,32,32,32,32,114,101,116,117,114,110,32,48,46,48,10,32,32,32,32,125,10,32,32,32,32,108,101,116,32,105,32,61,32,105,110,116,40,102,108,111,111,114,40,120,41,41,10,32,32,32,32,108,101,116,32,106,32,61,32,105,110,116,40,102,108,111,111,114,40,121,41,41,10,32,32,32,32,108,101,116,32,107,32,61,32,105,110,116,40,102,108,111,111,114,40,122,41,41,10,32,32,32,32,108,101,116,32,100,120,32,61,32,120,32,45,32,114,101,97,108,40,105,41,10,32,32,32,32,108,101,116,32,100,121,32,61,32,121,32,45,32,114,101,97,108,40,106,41,10,32,32,32,32,108,101,116,32,100,122,32,61,32,122,32,45,32,114,101,97,108,40,107,41,10,32,32,32,32,108,101,116,32,97,32,61,32,109,105,120,40,86,95,103,101,116,40,105,44,32,106,44,32,107,41,44,32,86,95,103,101,116,40,105,32,43,32,49,44,32,106,44,32,107,41,44,32,100,120,41,10,32,32,32,32,108,101,116,32,98,32,61,32,109,105,120,40,86,95,103,101,116,40,105,44,32,106,44,32,107,32,43,32,49,41,44,32,86,95,103,101,116,40,105,32,43,32,49,44,32,106,44,32,107,32,43,32,49,41,44,32,100,120,41,10,32,32,32,32,108,101,116,32,99,32,61,32,109,105,120,40,86,95,103,101,116,40,105,44,32,106,32,43,32,49,44,32,107,41,44,32,86,95,103,101,116,40,105,32,43,32,49,44,32,106,32,43,32,49,44,32,107,41,44,32,100,120,41,10,32,32,32,32,108,101,116,32,100,32,61,32,109,105,120,40,86,95,103,101,116,40,105,44,32,106,32,43,32,49,44,32,107,32,43,32,49,41,44,32,86,95,103,101,116,40,105,32,43,32,49,44,32,106,32,43,32,49,44,32,107,32,43,32,49,41,44,32,100,120,41,10,32,32,32,32,114,101,116,117,114,110,32,109,105,120,40,109,105,120,40,97,44,32,98,44,32,100,122,41,44,32,109,105,120,40,99,44,32,100,44,32,100,122,41,44,32,100,121,41,10,125,10,10,112,117,98,32,102,110,32,86,95,114,97,121,40,120,58,32,114,101,97,108,44,32,121,58,32,114,101,97,108,44,32,122,58,32,114,101,97,108,44,32,100,120,58,32,114,101,97,108,44,10,32,32,32,32,100,121,58,32,114,101,97,108,44,32,100,122,58,32,114,101,97,108,44,32,108,105,109,105,116,58,32,114,101,97,108,41,32,45,62,32,98,111,111,108,32,123,10,32,32,32,32,86,95,100,105,115,116,97,0},950),v0+950);v0=v6;
I v7;v7=(U)v0>31818?-1:(memcpy(a58+v0,(const uint8_t[]){110,99,101,32,61,32,45,49,46,48,10,32,32,32,32,108,101,116,32,108,101,110,103,116,104,32,61,32,115,113,114,116,40,100,120,32,42,32,100,120,32,43,32,100,121,32,42,32,100,121,32,43,32,100,122,32,42,32,100,122,41,10,32,32,32,32,103,117,97,114,100,32,108,101,110,103,116,104,32,62,32,48,46,48,48,48,48,48,49,32,38,38,32,108,101,110,103,116,104,32,60,32,49,101,49,50,32,38,38,32,108,105,109,105,116,32,62,61,32,48,46,48,32,38,38,32,108,105,109,105,116,32,60,61,32,56,49,57,50,46,48,32,101,108,115,101,32,123,10,32,32,32,32,32,32,32,32,114,101,116,117,114,110,32,102,97,108,115,101,10,32,32,32,32,125,10,32,32,32,32,108,101,116,32,118,120,32,61,32,100,120,32,47,32,108,101,110,103,116,104,10,32,32,32,32,108,101,116,32,118,121,32,61,32,100,121,32,47,32,108,101,110,103,116,104,10,32,32,32,32,108,101,116,32,118,122,32,61,32,100,122,32,47,32,108,101,110,103,116,104,10,32,32,32,32,118,97,114,32,117,32,61,32,48,46,48,10,32,32,32,32,118,97,114,32,108,97,115,116,32,61,32,48,46,48,10,32,32,32,32,108,101,116,32,115,111,108,105,100,32,61,32,86,95,115,97,109,112,108,101,40,120,44,32,121,44,32,122,41,32,62,61,32,48,46,53,10,32,32,32,32,119,104,105,108,101,32,117,32,60,32,108,105,109,105,116,32,123,10,32,32,32,32,32,32,32,32,108,97,115,116,32,61,32,117,10,32,32,32,32,32,32,32,32,117,32,61,32,109,105,110,40,117,32,43,32,48,46,50,53,44,32,108,105,109,105,116,41,10,32,32,32,32,32,32,32,32,105,102,32,40,86,95,115,97,109,112,108,101,40,120,32,43,32,117,32,42,32,118,120,44,32,121,32,43,32,117,32,42,32,118,121,44,32,122,32,43,32,117,32,42,32,118,122,41,32,62,61,32,48,46,53,41,32,33,61,32,115,111,108,105,100,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,114,101,112,101,97,116,32,49,48,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,108,101,116,32,116,32,61,32,40,108,97,115,116,32,43,32,117,41,32,42,32,48,46,53,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,105,102,32,40,86,95,115,97,109,112,108,101,40,120,32,43,32,116,32,42,32,118,120,44,32,121,32,43,32,116,32,42,32,118,121,44,32,122,32,43,32,116,32,42,32,118,122,41,32,62,61,32,48,46,53,41,32,61,61,32,115,111,108,105,100,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,108,97,115,116,32,61,32,116,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,125,32,101,108,115,101,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,117,32,61,32,116,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,32,32,32,32,86,95,104,105,116,88,32,61,32,120,32,43,32,117,32,42,32,118,120,10,32,32,32,32,32,32,32,32,32,32,32,32,86,95,104,105,116,89,32,61,32,121,32,43,32,117,32,42,32,118,121,10,32,32,32,32,32,32,32,32,32,32,32,32,86,95,104,105,116,90,32,61,32,122,32,43,32,117,32,42,32,118,122,10,32,32,32,32,32,32,32,32,32,32,32,32,86,95,100,105,115,116,97,110,99,101,32,61,32,117,10,32,32,32,32,32,32,32,32,32,32,32,32,114,101,116,117,114,110,32,116,114,117,101,10,32,32,32,32,32,32,32,32,125,10,32,32,32,32,125,10,32,32,32,32,114,101,116,117,114,110,32,102,97,108,115,101,10,125,10,10,47,47,32,79,110,108,121,32,116,104,101,32,98,114,117,115,104,39,115,32,98,111,117,110,100,105,110,103,32,98,111,0},950),v0+950);v0=v7;
I v8;v8=(U)v0>31818?-1:(memcpy(a58+v0,(const uint8_t[]){120,32,105,115,32,118,105,115,105,116,101,100,46,32,65,32,115,116,114,97,105,103,104,116,32,115,116,114,111,107,101,32,105,115,32,97,32,99,97,112,115,117,108,101,46,10,47,47,32,109,111,100,101,32,48,32,97,100,100,115,32,99,108,97,121,44,32,49,32,99,117,116,115,32,105,116,44,32,50,32,114,101,99,111,108,111,117,114,115,32,116,104,101,32,111,99,99,117,112,105,101,100,32,115,97,109,112,108,101,115,46,10,102,110,32,86,95,98,114,117,115,104,40,97,120,58,32,114,101,97,108,44,32,97,121,58,32,114,101,97,108,44,32,97,122,58,32,114,101,97,108,44,32,98,120,58,32,114,101,97,108,44,32,98,121,58,32,114,101,97,108,44,32,98,122,58,32,114,101,97,108,44,10,32,32,32,32,114,97,100,105,117,115,58,32,114,101,97,108,44,32,105,100,58,32,105,110,116,44,32,109,111,100,101,58,32,105,110,116,41,32,45,62,32,105,110,116,32,123,10,32,32,32,32,103,117,97,114,100,32,114,97,100,105,117,115,32,62,32,48,46,48,32,38,38,32,114,97,100,105,117,115,32,60,61,32,52,48,57,54,46,48,32,38,38,32,105,100,32,62,32,48,32,38,38,32,105,100,32,60,32,86,95,99,111,108,111,114,115,32,101,108,115,101,32,123,10,32,32,32,32,32,32,32,32,114,101,116,117,114,110,32,48,10,32,32,32,32,125,10,32,32,32,32,103,117,97,114,100,32,97,98,115,40,97,120,41,32,60,32,56,49,57,50,46,48,32,38,38,32,97,98,115,40,97,121,41,32,60,32,56,49,57,50,46,48,32,38,38,32,97,98,115,40,97,122,41,32,60,32,56,49,57,50,46,48,32,38,38,10,32,32,32,32,32,32,32,32,97,98,115,40,98,120,41,32,60,32,56,49,57,50,46,48,32,38,38,32,97,98,115,40,98,121,41,32,60,32,56,49,57,50,46,48,32,38,38,32,97,98,115,40,98,122,41,32,60,32,56,49,57,50,46,48,32,101,108,115,101,32,123,10,32,32,32,32,32,32,32,32,114,101,116,117,114,110,32,48,10,32,32,32,32,125,10,32,32,32,32,108,101,116,32,114,32,61,32,114,97,100,105,117,115,32,43,32,48,46,53,10,32,32,32,32,108,101,116,32,120,48,32,61,32,109,97,120,40,48,44,32,105,110,116,40,99,101,105,108,40,109,105,110,40,97,120,44,32,98,120,41,32,45,32,114,41,41,41,10,32,32,32,32,108,101,116,32,121,48,32,61,32,109,97,120,40,48,44,32,105,110,116,40,99,101,105,108,40,109,105,110,40,97,121,44,32,98,121,41,32,45,32,114,41,41,41,10,32,32,32,32,108,101,116,32,122,48,32,61,32,109,97,120,40,48,44,32,105,110,116,40,99,101,105,108,40,109,105,110,40,97,122,44,32,98,122,41,32,45,32,114,41,41,41,10,32,32,32,32,108,101,116,32,120,49,32,61,32,109,105,110,40,86,95,119,105,100,116,104,32,45,32,49,44,32,105,110,116,40,102,108,111,111,114,40,109,97,120,40,97,120,44,32,98,120,41,32,43,32,114,41,41,41,10,32,32,32,32,108,101,116,32,121,49,32,61,32,109,105,110,40,86,95,104,101,105,103,104,116,32,45,32,49,44,32,105,110,116,40,102,108,111,111,114,40,109,97,120,40,97,121,44,32,98,121,41,32,43,32,114,41,41,41,10,32,32,32,32,108,101,116,32,122,49,32,61,32,109,105,110,40,86,95,100,101,112,116,104,32,45,32,49,44,32,105,110,116,40,102,108,111,111,114,40,109,97,120,40,97,122,44,32,98,122,41,32,43,32,114,41,41,41,10,32,32,32,32,103,117,97,114,100,32,120,49,32,62,61,32,120,48,32,38,38,32,121,49,32,62,61,32,121,48,32,38,38,32,122,49,32,62,61,32,122,48,32,101,108,115,101,32,123,10,32,32,32,32,32,32,32,32,114,101,116,117,114,110,32,48,10,32,32,32,32,125,10,32,32,32,32,108,101,116,32,100,120,32,61,32,98,120,32,45,32,97,120,10,32,32,32,32,108,101,116,32,100,121,32,61,32,98,0},950),v0+950);v0=v8;
I v9;v9=(U)v0>31818?-1:(memcpy(a58+v0,(const uint8_t[]){121,32,45,32,97,121,10,32,32,32,32,108,101,116,32,100,122,32,61,32,98,122,32,45,32,97,122,10,32,32,32,32,108,101,116,32,105,110,118,32,61,32,49,46,48,32,47,32,109,97,120,40,48,46,48,48,48,48,48,49,44,32,100,120,32,42,32,100,120,32,43,32,100,121,32,42,32,100,121,32,43,32,100,122,32,42,32,100,122,41,10,32,32,32,32,118,97,114,32,99,104,97,110,103,101,100,32,61,32,48,10,32,32,32,32,102,111,114,32,121,32,105,110,32,121,48,46,46,61,121,49,32,123,10,32,32,32,32,32,32,32,32,108,101,116,32,118,32,61,32,114,101,97,108,40,121,41,32,45,32,97,121,10,32,32,32,32,32,32,32,32,102,111,114,32,122,32,105,110,32,122,48,46,46,61,122,49,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,108,101,116,32,119,32,61,32,114,101,97,108,40,122,41,32,45,32,97,122,10,32,32,32,32,32,32,32,32,32,32,32,32,108,101,116,32,98,97,115,101,32,61,32,86,95,105,110,100,101,120,40,48,44,32,121,44,32,122,41,10,32,32,32,32,32,32,32,32,32,32,32,32,102,111,114,32,120,32,105,110,32,120,48,46,46,61,120,49,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,108,101,116,32,117,32,61,32,114,101,97,108,40,120,41,32,45,32,97,120,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,108,101,116,32,116,32,61,32,115,97,116,40,40,100,120,32,42,32,117,32,43,32,100,121,32,42,32,118,32,43,32,100,122,32,42,32,119,41,32,42,32,105,110,118,41,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,108,101,116,32,100,50,32,61,32,115,113,114,40,117,32,45,32,116,32,42,32,100,120,41,32,43,32,115,113,114,40,118,32,45,32,116,32,42,32,100,121,41,32,43,32,115,113,114,40,119,32,45,32,116,32,42,32,100,122,41,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,105,102,32,100,50,32,62,32,114,32,42,32,114,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,99,111,110,116,105,110,117,101,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,108,101,116,32,105,32,61,32,98,97,115,101,32,43,32,120,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,108,101,116,32,98,101,102,111,114,101,32,61,32,86,95,100,101,110,115,105,116,121,91,105,93,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,108,101,116,32,97,102,116,101,114,32,61,32,115,97,116,40,114,32,45,32,115,113,114,116,40,100,50,41,41,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,118,97,114,32,118,97,108,117,101,32,61,32,98,101,102,111,114,101,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,118,97,114,32,116,97,103,32,61,32,105,100,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,105,102,32,109,111,100,101,32,61,61,32,48,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,105,102,32,98,101,102,111,114,101,32,62,61,32,97,102,116,101,114,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,99,111,110,116,105,110,117,101,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,118,97,108,117,101,32,61,32,97,102,116,101,114,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,105,102,32,98,101,102,111,114,101,32,62,61,32,48,46,53,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,0},950),v0+950);v0=v9;
I v10;v10=(U)v0>31818?-1:(memcpy(a58+v0,(const uint8_t[]){32,32,32,32,32,32,32,32,116,97,103,32,61,32,86,95,99,101,108,108,115,91,105,93,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,125,32,101,108,115,101,32,105,102,32,109,111,100,101,32,61,61,32,49,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,118,97,108,117,101,32,61,32,109,105,110,40,98,101,102,111,114,101,44,32,49,46,48,32,45,32,97,102,116,101,114,41,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,116,97,103,32,61,32,86,95,99,101,108,108,115,91,105,93,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,125,32,101,108,115,101,32,105,102,32,100,50,32,62,32,114,97,100,105,117,115,32,42,32,114,97,100,105,117,115,32,124,124,32,98,101,102,111,114,101,32,60,32,48,46,53,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,99,111,110,116,105,110,117,101,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,105,102,32,118,97,108,117,101,32,61,61,32,98,101,102,111,114,101,32,38,38,32,86,95,99,101,108,108,115,91,105,93,32,61,61,32,116,97,103,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,99,111,110,116,105,110,117,101,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,105,102,32,99,104,97,110,103,101,100,32,61,61,32,48,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,86,95,116,111,117,99,104,40,120,48,44,32,121,48,44,32,122,48,44,32,120,49,44,32,121,49,44,32,122,49,41,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,99,104,97,110,103,101,100,32,43,61,32,86,95,119,114,105,116,101,40,105,44,32,86,95,99,104,117,110,107,73,100,40,120,44,32,121,44,32,122,41,44,32,118,97,108,117,101,44,32,116,97,103,41,10,32,32,32,32,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,125,10,32,32,32,32,125,10,32,32,32,32,114,101,116,117,114,110,32,99,104,97,110,103,101,100,10,125,10,10,112,117,98,32,102,110,32,86,95,98,97,108,108,40,120,58,32,114,101,97,108,44,32,121,58,32,114,101,97,108,44,32,122,58,32,114,101,97,108,44,32,114,58,32,114,101,97,108,44,32,105,100,58,32,105,110,116,32,61,32,49,41,32,45,62,32,105,110,116,32,61,10,32,32,32,32,86,95,98,114,117,115,104,40,120,44,32,121,44,32,122,44,32,120,44,32,121,44,32,122,44,32,114,44,32,105,100,44,32,48,41,10,10,112,117,98,32,102,110,32,86,95,99,97,114,118,101,40,120,58,32,114,101,97,108,44,32,121,58,32,114,101,97,108,44,32,122,58,32,114,101,97,108,44,32,114,58,32,114,101,97,108,41,32,45,62,32,105,110,116,32,61,10,32,32,32,32,86,95,98,114,117,115,104,40,120,44,32,121,44,32,122,44,32,120,44,32,121,44,32,122,44,32,114,44,32,49,44,32,49,41,10,10,112,117,98,32,102,110,32,86,95,112,97,105,110,116,40,120,58,32,114,101,97,108,44,32,121,58,32,114,101,97,108,44,32,122,58,32,114,101,97,108,44,32,114,58,32,114,101,97,108,44,32,105,100,58,32,105,110,116,41,32,45,62,32,105,110,116,32,61,10,32,32,32,32,86,95,98,114,117,115,104,40,120,44,32,121,44,32,122,44,32,120,44,32,121,44,32,122,44,32,114,44,32,105,100,44,32,50,41,10,10,112,117,98,32,102,110,32,86,95,0},950),v0+950);v0=v10;
I v11;v11=(U)v0>31818?-1:(memcpy(a58+v0,(const uint8_t[]){115,116,114,111,107,101,40,120,58,32,114,101,97,108,44,32,121,58,32,114,101,97,108,44,32,122,58,32,114,101,97,108,44,32,98,120,58,32,114,101,97,108,44,32,98,121,58,32,114,101,97,108,44,32,98,122,58,32,114,101,97,108,44,10,32,32,32,32,114,58,32,114,101,97,108,44,32,105,100,58,32,105,110,116,32,61,32,49,41,32,45,62,32,105,110,116,32,61,10,32,32,32,32,86,95,98,114,117,115,104,40,120,44,32,121,44,32,122,44,32,98,120,44,32,98,121,44,32,98,122,44,32,114,44,32,105,100,44,32,48,41,10,10,112,117,98,32,102,110,32,86,95,116,117,110,110,101,108,40,120,58,32,114,101,97,108,44,32,121,58,32,114,101,97,108,44,32,122,58,32,114,101,97,108,44,32,98,120,58,32,114,101,97,108,44,32,98,121,58,32,114,101,97,108,44,32,98,122,58,32,114,101,97,108,44,10,32,32,32,32,114,58,32,114,101,97,108,41,32,45,62,32,105,110,116,32,61,10,32,32,32,32,86,95,98,114,117,115,104,40,120,44,32,121,44,32,122,44,32,98,120,44,32,98,121,44,32,98,122,44,32,114,44,32,49,44,32,49,41,10,10,47,47,32,83,117,114,102,97,99,101,32,110,101,116,115,46,32,65,32,99,97,99,104,101,32,101,110,116,114,121,32,110,97,109,101,115,32,116,104,101,32,111,110,101,32,118,101,114,116,101,120,32,115,104,97,114,101,100,32,98,121,32,97,108,108,32,102,97,99,101,115,10,47,47,32,105,110,99,105,100,101,110,116,32,116,111,32,116,104,105,115,32,99,117,98,101,46,32,65,32,122,101,114,111,32,115,108,111,116,32,104,97,115,32,110,111,116,32,98,101,101,110,32,118,105,115,105,116,101,100,32,105,110,32,116,104,105,115,32,99,104,117,110,107,46,10,102,110,32,86,95,118,101,114,116,101,120,40,120,58,32,105,110,116,44,32,121,58,32,105,110,116,44,32,122,58,32,105,110,116,44,32,115,108,111,116,58,32,105,110,116,44,32,115,116,121,108,101,58,32,105,110,116,41,32,45,62,32,105,110,116,32,123,10,32,32,32,32,108,101,116,32,115,97,118,101,100,32,61,32,86,95,99,97,99,104,101,91,115,108,111,116,93,10,32,32,32,32,105,102,32,115,97,118,101,100,32,33,61,32,48,32,123,10,32,32,32,32,32,32,32,32,114,101,116,117,114,110,32,115,97,118,101,100,32,45,32,49,10,32,32,32,32,125,10,32,32,32,32,108,101,116,32,104,32,61,32,86,95,115,112,97,99,105,110,103,10,32,32,32,32,108,101,116,32,120,49,32,61,32,120,32,43,32,104,10,32,32,32,32,108,101,116,32,121,49,32,61,32,121,32,43,32,104,10,32,32,32,32,108,101,116,32,122,49,32,61,32,122,32,43,32,104,10,32,32,32,32,108,101,116,32,97,32,61,32,86,95,103,101,116,40,120,44,32,121,44,32,122,41,10,32,32,32,32,108,101,116,32,98,32,61,32,86,95,103,101,116,40,120,49,44,32,121,44,32,122,41,10,32,32,32,32,108,101,116,32,99,32,61,32,86,95,103,101,116,40,120,44,32,121,49,44,32,122,41,10,32,32,32,32,108,101,116,32,100,32,61,32,86,95,103,101,116,40,120,49,44,32,121,49,44,32,122,41,10,32,32,32,32,108,101,116,32,101,32,61,32,86,95,103,101,116,40,120,44,32,121,44,32,122,49,41,10,32,32,32,32,108,101,116,32,102,32,61,32,86,95,103,101,116,40,120,49,44,32,121,44,32,122,49,41,10,32,32,32,32,108,101,116,32,103,32,61,32,86,95,103,101,116,40,120,44,32,121,49,44,32,122,49,41,10,32,32,32,32,108,101,116,32,107,32,61,32,86,95,103,101,116,40,120,49,44,32,121,49,44,32,122,49,41,10,10,32,32,32,32,118,97,114,32,117,32,61,32,48,46,53,10,32,32,32,32,118,97,114,32,118,32,61,32,48,46,53,10,32,32,32,32,118,97,114,32,119,32,61,32,48,46,53,10,32,32,32,32,105,102,32,115,116,121,108,101,32,33,61,32,86,95,0},950),v0+950);v0=v11;
I v12;v12=(U)v0>31818?-1:(memcpy(a58+v0,(const uint8_t[]){98,108,111,99,107,32,123,10,32,32,32,32,32,32,32,32,117,32,61,32,48,46,48,10,32,32,32,32,32,32,32,32,118,32,61,32,48,46,48,10,32,32,32,32,32,32,32,32,119,32,61,32,48,46,48,10,32,32,32,32,32,32,32,32,118,97,114,32,99,111,117,110,116,32,61,32,48,10,32,32,32,32,32,32,32,32,105,102,32,40,97,32,62,61,32,48,46,53,41,32,33,61,32,40,98,32,62,61,32,48,46,53,41,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,117,32,43,61,32,40,48,46,53,32,45,32,97,41,32,47,32,40,98,32,45,32,97,41,10,32,32,32,32,32,32,32,32,32,32,32,32,99,111,117,110,116,32,43,61,32,49,10,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,105,102,32,40,99,32,62,61,32,48,46,53,41,32,33,61,32,40,100,32,62,61,32,48,46,53,41,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,117,32,43,61,32,40,48,46,53,32,45,32,99,41,32,47,32,40,100,32,45,32,99,41,10,32,32,32,32,32,32,32,32,32,32,32,32,118,32,43,61,32,49,46,48,10,32,32,32,32,32,32,32,32,32,32,32,32,99,111,117,110,116,32,43,61,32,49,10,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,105,102,32,40,101,32,62,61,32,48,46,53,41,32,33,61,32,40,102,32,62,61,32,48,46,53,41,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,117,32,43,61,32,40,48,46,53,32,45,32,101,41,32,47,32,40,102,32,45,32,101,41,10,32,32,32,32,32,32,32,32,32,32,32,32,119,32,43,61,32,49,46,48,10,32,32,32,32,32,32,32,32,32,32,32,32,99,111,117,110,116,32,43,61,32,49,10,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,105,102,32,40,103,32,62,61,32,48,46,53,41,32,33,61,32,40,107,32,62,61,32,48,46,53,41,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,117,32,43,61,32,40,48,46,53,32,45,32,103,41,32,47,32,40,107,32,45,32,103,41,10,32,32,32,32,32,32,32,32,32,32,32,32,118,32,43,61,32,49,46,48,10,32,32,32,32,32,32,32,32,32,32,32,32,119,32,43,61,32,49,46,48,10,32,32,32,32,32,32,32,32,32,32,32,32,99,111,117,110,116,32,43,61,32,49,10,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,105,102,32,40,97,32,62,61,32,48,46,53,41,32,33,61,32,40,99,32,62,61,32,48,46,53,41,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,118,32,43,61,32,40,48,46,53,32,45,32,97,41,32,47,32,40,99,32,45,32,97,41,10,32,32,32,32,32,32,32,32,32,32,32,32,99,111,117,110,116,32,43,61,32,49,10,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,105,102,32,40,98,32,62,61,32,48,46,53,41,32,33,61,32,40,100,32,62,61,32,48,46,53,41,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,118,32,43,61,32,40,48,46,53,32,45,32,98,41,32,47,32,40,100,32,45,32,98,41,10,32,32,32,32,32,32,32,32,32,32,32,32,117,32,43,61,32,49,46,48,10,32,32,32,32,32,32,32,32,32,32,32,32,99,111,117,110,116,32,43,61,32,49,10,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,105,102,32,40,101,32,62,61,32,48,46,53,41,32,33,61,32,40,103,32,62,61,32,48,46,53,41,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,118,32,43,61,32,40,48,46,53,32,45,32,101,41,32,47,32,40,103,32,45,32,101,41,10,32,32,32,32,32,32,32,32,32,32,32,32,119,32,43,61,32,49,46,48,10,32,32,32,32,32,32,32,32,32,32,32,32,99,111,117,110,116,32,43,61,32,49,10,0},950),v0+950);v0=v12;
I v13;v13=(U)v0>31818?-1:(memcpy(a58+v0,(const uint8_t[]){32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,105,102,32,40,102,32,62,61,32,48,46,53,41,32,33,61,32,40,107,32,62,61,32,48,46,53,41,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,118,32,43,61,32,40,48,46,53,32,45,32,102,41,32,47,32,40,107,32,45,32,102,41,10,32,32,32,32,32,32,32,32,32,32,32,32,117,32,43,61,32,49,46,48,10,32,32,32,32,32,32,32,32,32,32,32,32,119,32,43,61,32,49,46,48,10,32,32,32,32,32,32,32,32,32,32,32,32,99,111,117,110,116,32,43,61,32,49,10,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,105,102,32,40,97,32,62,61,32,48,46,53,41,32,33,61,32,40,101,32,62,61,32,48,46,53,41,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,119,32,43,61,32,40,48,46,53,32,45,32,97,41,32,47,32,40,101,32,45,32,97,41,10,32,32,32,32,32,32,32,32,32,32,32,32,99,111,117,110,116,32,43,61,32,49,10,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,105,102,32,40,98,32,62,61,32,48,46,53,41,32,33,61,32,40,102,32,62,61,32,48,46,53,41,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,119,32,43,61,32,40,48,46,53,32,45,32,98,41,32,47,32,40,102,32,45,32,98,41,10,32,32,32,32,32,32,32,32,32,32,32,32,117,32,43,61,32,49,46,48,10,32,32,32,32,32,32,32,32,32,32,32,32,99,111,117,110,116,32,43,61,32,49,10,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,105,102,32,40,99,32,62,61,32,48,46,53,41,32,33,61,32,40,103,32,62,61,32,48,46,53,41,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,119,32,43,61,32,40,48,46,53,32,45,32,99,41,32,47,32,40,103,32,45,32,99,41,10,32,32,32,32,32,32,32,32,32,32,32,32,118,32,43,61,32,49,46,48,10,32,32,32,32,32,32,32,32,32,32,32,32,99,111,117,110,116,32,43,61,32,49,10,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,105,102,32,40,100,32,62,61,32,48,46,53,41,32,33,61,32,40,107,32,62,61,32,48,46,53,41,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,119,32,43,61,32,40,48,46,53,32,45,32,100,41,32,47,32,40,107,32,45,32,100,41,10,32,32,32,32,32,32,32,32,32,32,32,32,117,32,43,61,32,49,46,48,10,32,32,32,32,32,32,32,32,32,32,32,32,118,32,43,61,32,49,46,48,10,32,32,32,32,32,32,32,32,32,32,32,32,99,111,117,110,116,32,43,61,32,49,10,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,108,101,116,32,105,110,118,101,114,115,101,32,61,32,49,46,48,32,47,32,114,101,97,108,40,109,97,120,40,49,44,32,99,111,117,110,116,41,41,10,32,32,32,32,32,32,32,32,117,32,61,32,99,108,97,109,112,40,117,32,42,32,105,110,118,101,114,115,101,44,32,48,46,48,48,49,44,32,48,46,57,57,57,41,10,32,32,32,32,32,32,32,32,118,32,61,32,99,108,97,109,112,40,118,32,42,32,105,110,118,101,114,115,101,44,32,48,46,48,48,49,44,32,48,46,57,57,57,41,10,32,32,32,32,32,32,32,32,119,32,61,32,99,108,97,109,112,40,119,32,42,32,105,110,118,101,114,115,101,44,32,48,46,48,48,49,44,32,48,46,57,57,57,41,10,32,32,32,32,32,32,32,32,105,102,32,115,116,121,108,101,32,61,61,32,86,95,102,97,99,101,116,101,100,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,117,32,61,32,99,108,97,109,112,40,114,111,117,110,100,40,117,32,42,32,52,46,48,41,32,42,32,48,46,50,53,44,32,48,46,49,50,53,44,32,48,46,56,55,53,41,10,0},950),v0+950);v0=v13;
I v14;v14=(U)v0>31818?-1:(memcpy(a58+v0,(const uint8_t[]){32,32,32,32,32,32,32,32,32,32,32,32,118,32,61,32,99,108,97,109,112,40,114,111,117,110,100,40,118,32,42,32,52,46,48,41,32,42,32,48,46,50,53,44,32,48,46,49,50,53,44,32,48,46,56,55,53,41,10,32,32,32,32,32,32,32,32,32,32,32,32,119,32,61,32,99,108,97,109,112,40,114,111,117,110,100,40,119,32,42,32,52,46,48,41,32,42,32,48,46,50,53,44,32,48,46,49,50,53,44,32,48,46,56,55,53,41,10,32,32,32,32,32,32,32,32,125,10,32,32,32,32,125,10,10,32,32,32,32,47,47,32,78,101,103,97,116,105,118,101,32,100,101,110,115,105,116,121,32,103,114,97,100,105,101,110,116,32,112,111,105,110,116,115,32,97,119,97,121,32,102,114,111,109,32,116,104,101,32,115,111,108,105,100,46,10,32,32,32,32,108,101,116,32,110,120,32,61,32,40,97,32,45,32,98,41,32,43,32,40,99,32,45,32,100,41,32,43,32,40,101,32,45,32,102,41,32,43,32,40,103,32,45,32,107,41,10,32,32,32,32,108,101,116,32,110,121,32,61,32,40,97,32,45,32,99,41,32,43,32,40,98,32,45,32,100,41,32,43,32,40,101,32,45,32,103,41,32,43,32,40,102,32,45,32,107,41,10,32,32,32,32,108,101,116,32,110,122,32,61,32,40,97,32,45,32,101,41,32,43,32,40,98,32,45,32,102,41,32,43,32,40,99,32,45,32,103,41,32,43,32,40,100,32,45,32,107,41,10,32,32,32,32,108,101,116,32,110,111,114,109,32,61,32,115,113,114,116,40,115,113,114,40,110,120,41,32,43,32,115,113,114,40,110,121,41,32,43,32,115,113,114,40,110,122,41,41,10,32,32,32,32,108,101,116,32,115,99,97,108,101,32,61,32,110,111,114,109,32,62,32,48,46,48,48,48,48,48,49,32,63,32,49,46,48,32,47,32,110,111,114,109,32,58,32,48,46,48,10,32,32,32,32,108,101,116,32,112,32,61,32,86,95,118,101,114,116,105,99,101,115,10,32,32,32,32,108,101,116,32,105,32,61,32,112,32,42,32,51,10,32,32,32,32,86,95,112,111,115,105,116,105,111,110,115,91,105,93,32,61,32,114,101,97,108,40,120,41,32,43,32,117,32,42,32,114,101,97,108,40,104,41,10,32,32,32,32,86,95,112,111,115,105,116,105,111,110,115,91,105,32,43,32,49,93,32,61,32,114,101,97,108,40,121,41,32,43,32,118,32,42,32,114,101,97,108,40,104,41,10,32,32,32,32,86,95,112,111,115,105,116,105,111,110,115,91,105,32,43,32,50,93,32,61,32,114,101,97,108,40,122,41,32,43,32,119,32,42,32,114,101,97,108,40,104,41,10,32,32,32,32,86,95,110,111,114,109,97,108,115,91,105,93,32,61,32,110,120,32,42,32,115,99,97,108,101,10,32,32,32,32,86,95,110,111,114,109,97,108,115,91,105,32,43,32,49,93,32,61,32,115,99,97,108,101,32,61,61,32,48,46,48,32,63,32,49,46,48,32,58,32,110,121,32,42,32,115,99,97,108,101,10,32,32,32,32,86,95,110,111,114,109,97,108,115,91,105,32,43,32,50,93,32,61,32,110,122,32,42,32,115,99,97,108,101,10,10,32,32,32,32,108,101,116,32,98,101,115,116,32,61,32,109,97,120,40,109,97,120,40,109,97,120,40,97,44,32,98,41,44,32,109,97,120,40,99,44,32,100,41,41,44,32,109,97,120,40,109,97,120,40,101,44,32,102,41,44,32,109,97,120,40,103,44,32,107,41,41,41,10,32,32,32,32,108,101,116,32,116,97,103,32,61,32,97,32,61,61,32,98,101,115,116,32,63,32,48,32,58,32,98,32,61,61,32,98,101,115,116,32,63,32,49,32,58,32,99,32,61,61,32,98,101,115,116,32,63,32,50,32,58,32,100,32,61,61,32,98,101,115,116,32,63,32,51,32,58,10,32,32,32,32,101,32,61,61,32,98,101,115,116,32,63,32,52,32,58,32,102,32,61,61,32,98,101,115,116,32,63,32,53,32,58,32,103,32,61,61,32,98,101,115,116,32,63,32,54,32,58,32,0},950),v0+950);v0=v14;
I v15;v15=(U)v0>31818?-1:(memcpy(a58+v0,(const uint8_t[]){55,10,32,32,32,32,86,95,109,97,116,101,114,105,97,108,115,91,112,93,32,61,32,86,95,109,97,116,101,114,105,97,108,40,120,32,43,32,40,116,97,103,32,38,32,49,41,32,42,32,104,44,32,121,32,43,10,32,32,32,32,32,32,32,32,32,32,32,32,40,40,116,97,103,32,62,62,32,49,41,32,38,32,49,41,32,42,32,104,44,32,122,32,43,32,40,116,97,103,32,62,62,32,50,41,32,42,32,104,41,10,32,32,32,32,86,95,99,97,99,104,101,91,115,108,111,116,93,32,61,32,112,32,43,32,49,10,32,32,32,32,86,95,118,101,114,116,105,99,101,115,32,43,61,32,49,10,32,32,32,32,114,101,116,117,114,110,32,112,10,125,10,10,47,47,32,67,121,99,108,105,99,32,97,120,101,115,32,101,115,116,97,98,108,105,115,104,32,111,117,116,119,97,114,100,32,119,105,110,100,105,110,103,46,32,84,104,101,32,101,100,103,101,32,111,114,105,103,105,110,32,111,119,110,115,32,98,111,116,104,10,47,47,32,116,114,105,97,110,103,108,101,115,44,32,105,110,99,108,117,100,105,110,103,32,119,104,101,114,101,32,116,119,111,32,111,114,32,102,111,117,114,32,99,104,117,110,107,115,32,115,104,97,114,101,32,97,32,118,101,114,116,101,120,46,10,102,110,32,86,95,102,97,99,101,40,120,58,32,105,110,116,44,32,121,58,32,105,110,116,44,32,122,58,32,105,110,116,44,32,115,108,111,116,58,32,105,110,116,44,32,97,120,105,115,58,32,105,110,116,44,32,112,111,115,105,116,105,118,101,58,32,98,111,111,108,44,32,115,116,121,108,101,58,32,105,110,116,41,32,123,10,32,32,32,32,108,101,116,32,104,32,61,32,86,95,115,112,97,99,105,110,103,10,32,32,32,32,108,101,116,32,100,121,32,61,32,97,120,105,115,32,61,61,32,48,32,63,32,86,95,112,108,97,110,101,32,58,32,97,120,105,115,32,61,61,32,49,32,63,32,86,95,115,116,114,105,100,101,32,58,32,49,10,32,32,32,32,108,101,116,32,100,122,32,61,32,97,120,105,115,32,61,61,32,48,32,63,32,86,95,115,116,114,105,100,101,32,58,32,97,120,105,115,32,61,61,32,49,32,63,32,49,32,58,32,86,95,112,108,97,110,101,10,32,32,32,32,108,101,116,32,105,32,61,32,86,95,118,101,114,116,101,120,40,120,44,32,121,44,32,122,44,32,115,108,111,116,44,32,115,116,121,108,101,41,10,32,32,32,32,108,101,116,32,106,32,61,32,86,95,118,101,114,116,101,120,40,120,32,45,32,40,97,120,105,115,32,61,61,32,50,32,63,32,104,32,58,32,48,41,44,32,121,32,45,32,40,97,120,105,115,32,61,61,32,48,32,63,32,104,32,58,32,48,41,44,10,32,32,32,32,32,32,32,32,122,32,45,32,40,97,120,105,115,32,61,61,32,49,32,63,32,104,32,58,32,48,41,44,32,115,108,111,116,32,45,32,100,121,32,42,32,104,44,32,115,116,121,108,101,41,10,32,32,32,32,108,101,116,32,107,32,61,32,86,95,118,101,114,116,101,120,40,120,32,45,32,40,97,120,105,115,32,61,61,32,48,32,63,32,48,32,58,32,104,41,44,32,121,32,45,32,40,97,120,105,115,32,61,61,32,49,32,63,32,48,32,58,32,104,41,44,10,32,32,32,32,32,32,32,32,122,32,45,32,40,97,120,105,115,32,61,61,32,50,32,63,32,48,32,58,32,104,41,44,32,115,108,111,116,32,45,32,40,100,121,32,43,32,100,122,41,32,42,32,104,44,32,115,116,121,108,101,41,10,32,32,32,32,108,101,116,32,108,32,61,32,86,95,118,101,114,116,101,120,40,120,32,45,32,40,97,120,105,115,32,61,61,32,49,32,63,32,104,32,58,32,48,41,44,32,121,32,45,32,40,97,120,105,115,32,61,61,32,50,32,63,32,104,32,58,32,48,41,44,10,32,32,32,32,32,32,32,32,122,32,45,32,40,97,120,105,115,32,61,61,32,48,32,63,32,104,32,58,32,48,41,44,32,115,108,111,116,32,45,32,100,122,32,0},950),v0+950);v0=v15;
I v16;v16=(U)v0>31818?-1:(memcpy(a58+v0,(const uint8_t[]){42,32,104,44,32,115,116,121,108,101,41,10,32,32,32,32,108,101,116,32,97,116,32,61,32,86,95,116,114,105,97,110,103,108,101,115,32,42,32,51,10,32,32,32,32,86,95,105,110,100,105,99,101,115,91,97,116,93,32,61,32,105,10,32,32,32,32,86,95,105,110,100,105,99,101,115,91,97,116,32,43,32,49,93,32,61,32,112,111,115,105,116,105,118,101,32,63,32,106,32,58,32,108,10,32,32,32,32,86,95,105,110,100,105,99,101,115,91,97,116,32,43,32,50,93,32,61,32,107,10,32,32,32,32,86,95,105,110,100,105,99,101,115,91,97,116,32,43,32,51,93,32,61,32,105,10,32,32,32,32,86,95,105,110,100,105,99,101,115,91,97,116,32,43,32,52,93,32,61,32,107,10,32,32,32,32,86,95,105,110,100,105,99,101,115,91,97,116,32,43,32,53,93,32,61,32,112,111,115,105,116,105,118,101,32,63,32,108,32,58,32,106,10,32,32,32,32,86,95,116,114,105,97,110,103,108,101,115,32,43,61,32,50,10,125,10,10,112,117,98,32,102,110,32,86,95,109,101,115,104,40,99,104,117,110,107,58,32,105,110,116,44,32,115,116,121,108,101,58,32,105,110,116,32,61,32,50,41,32,45,62,32,105,110,116,32,123,10,32,32,32,32,103,117,97,114,100,32,99,104,117,110,107,32,62,61,32,48,32,38,38,32,99,104,117,110,107,32,60,32,86,95,99,104,117,110,107,115,32,38,38,32,115,116,121,108,101,32,62,61,32,48,32,38,38,32,115,116,121,108,101,32,60,61,32,50,32,101,108,115,101,32,123,10,32,32,32,32,32,32,32,32,114,101,116,117,114,110,32,45,49,10,32,32,32,32,125,10,32,32,32,32,108,101,116,32,104,32,61,32,86,95,115,112,97,99,105,110,103,10,32,32,32,32,103,117,97,114,100,32,104,32,62,61,32,49,32,38,38,32,104,32,60,61,32,86,95,115,105,100,101,32,38,38,32,40,104,32,38,32,40,104,32,45,32,49,41,41,32,61,61,32,48,32,101,108,115,101,32,123,10,32,32,32,32,32,32,32,32,114,101,116,117,114,110,32,45,49,10,32,32,32,32,125,10,32,32,32,32,108,101,116,32,120,48,32,61,32,40,99,104,117,110,107,32,37,32,86,95,99,104,117,110,107,88,41,32,42,32,86,95,115,105,100,101,10,32,32,32,32,108,101,116,32,122,48,32,61,32,40,99,104,117,110,107,32,47,32,86,95,99,104,117,110,107,88,32,37,32,86,95,99,104,117,110,107,90,41,32,42,32,86,95,115,105,100,101,10,32,32,32,32,108,101,116,32,121,48,32,61,32,40,99,104,117,110,107,32,47,32,40,86,95,99,104,117,110,107,88,32,42,32,86,95,99,104,117,110,107,90,41,41,32,42,32,86,95,115,105,100,101,10,32,32,32,32,108,101,116,32,120,49,32,61,32,109,105,110,40,86,95,119,105,100,116,104,44,32,120,48,32,43,32,86,95,115,105,100,101,41,10,32,32,32,32,108,101,116,32,121,49,32,61,32,109,105,110,40,86,95,104,101,105,103,104,116,44,32,121,48,32,43,32,86,95,115,105,100,101,41,10,32,32,32,32,108,101,116,32,122,49,32,61,32,109,105,110,40,86,95,100,101,112,116,104,44,32,122,48,32,43,32,86,95,115,105,100,101,41,10,32,32,32,32,86,95,100,105,114,116,121,91,99,104,117,110,107,93,32,61,32,116,114,117,101,10,32,32,32,32,86,95,118,101,114,116,105,99,101,115,32,61,32,48,10,32,32,32,32,86,95,116,114,105,97,110,103,108,101,115,32,61,32,48,10,32,32,32,32,105,102,32,86,95,102,105,108,108,101,100,91,99,104,117,110,107,93,32,61,61,32,48,32,123,10,32,32,32,32,32,32,32,32,108,101,116,32,101,97,115,116,32,61,32,86,95,99,104,117,110,107,73,100,40,120,49,44,32,121,48,44,32,122,48,41,10,32,32,32,32,32,32,32,32,108,101,116,32,110,111,114,116,104,32,61,32,86,95,99,104,117,110,107,73,100,40,120,48,44,32,121,48,44,32,122,49,41,10,32,32,0},950),v0+950);v0=v16;
I v17;v17=(U)v0>31818?-1:(memcpy(a58+v0,(const uint8_t[]){32,32,32,32,32,32,108,101,116,32,97,98,111,118,101,32,61,32,86,95,99,104,117,110,107,73,100,40,120,48,44,32,121,49,44,32,122,48,41,10,32,32,32,32,32,32,32,32,105,102,32,40,101,97,115,116,32,60,32,48,32,124,124,32,86,95,102,105,108,108,101,100,91,101,97,115,116,93,32,61,61,32,48,41,32,38,38,10,32,32,32,32,32,32,32,32,32,32,32,32,40,110,111,114,116,104,32,60,32,48,32,124,124,32,86,95,102,105,108,108,101,100,91,110,111,114,116,104,93,32,61,61,32,48,41,32,38,38,32,40,97,98,111,118,101,32,60,32,48,32,124,124,32,86,95,102,105,108,108,101,100,91,97,98,111,118,101,93,32,61,61,32,48,41,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,86,95,100,105,114,116,121,91,99,104,117,110,107,93,32,61,32,102,97,108,115,101,10,32,32,32,32,32,32,32,32,32,32,32,32,114,101,116,117,114,110,32,48,10,32,32,32,32,32,32,32,32,125,10,32,32,32,32,125,10,32,32,32,32,102,111,114,32,105,32,105,110,32,48,46,46,86,95,115,108,111,116,115,32,123,10,32,32,32,32,32,32,32,32,86,95,99,97,99,104,101,91,105,93,32,61,32,48,10,32,32,32,32,125,10,32,32,32,32,118,97,114,32,121,32,61,32,121,48,10,32,32,32,32,119,104,105,108,101,32,121,32,60,32,121,49,32,123,10,32,32,32,32,32,32,32,32,118,97,114,32,122,32,61,32,122,48,10,32,32,32,32,32,32,32,32,119,104,105,108,101,32,122,32,60,32,122,49,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,118,97,114,32,120,32,61,32,120,48,10,32,32,32,32,32,32,32,32,32,32,32,32,108,101,116,32,114,111,119,32,61,32,86,95,105,110,100,101,120,40,48,44,32,121,44,32,122,41,10,32,32,32,32,32,32,32,32,32,32,32,32,108,101,116,32,111,102,102,115,101,116,32,61,32,86,95,115,116,114,105,100,101,32,42,32,40,122,32,45,32,122,48,32,43,32,104,41,32,43,32,86,95,112,108,97,110,101,32,42,32,40,121,32,45,32,121,48,32,43,32,104,41,10,32,32,32,32,32,32,32,32,32,32,32,32,119,104,105,108,101,32,120,32,60,32,120,49,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,108,101,116,32,115,108,111,116,32,61,32,111,102,102,115,101,116,32,43,32,120,32,45,32,120,48,32,43,32,104,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,108,101,116,32,105,110,100,101,120,32,61,32,114,111,119,32,43,32,120,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,108,101,116,32,111,99,99,117,112,105,101,100,32,61,32,86,95,99,101,108,108,115,91,105,110,100,101,120,93,32,33,61,32,48,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,108,101,116,32,105,32,61,32,120,32,43,32,104,32,60,32,86,95,119,105,100,116,104,32,38,38,32,86,95,99,101,108,108,115,91,105,110,100,101,120,32,43,32,104,93,32,33,61,32,48,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,108,101,116,32,106,32,61,32,121,32,43,32,104,32,60,32,86,95,104,101,105,103,104,116,32,38,38,32,86,95,99,101,108,108,115,91,105,110,100,101,120,32,43,32,86,95,119,105,100,116,104,32,42,32,86,95,100,101,112,116,104,32,42,32,104,93,32,33,61,32,48,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,108,101,116,32,107,32,61,32,122,32,43,32,104,32,60,32,86,95,100,101,112,116,104,32,38,38,32,86,95,99,101,108,108,115,91,105,110,100,101,120,32,43,32,86,95,119,105,100,116,104,32,42,32,104,93,32,33,61,32,48,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,105,102,32,111,99,99,117,112,105,101,100,32,33,61,32,105,32,123,10,32,32,32,32,32,32,0},950),v0+950);v0=v17;
I v18;v18=(U)v0>31890?-1:(memcpy(a58+v0,(const uint8_t[]){32,32,32,32,32,32,32,32,32,32,32,32,32,32,86,95,102,97,99,101,40,120,44,32,121,44,32,122,44,32,115,108,111,116,44,32,48,44,32,111,99,99,117,112,105,101,100,44,32,115,116,121,108,101,41,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,105,102,32,111,99,99,117,112,105,101,100,32,33,61,32,106,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,86,95,102,97,99,101,40,120,44,32,121,44,32,122,44,32,115,108,111,116,44,32,49,44,32,111,99,99,117,112,105,101,100,44,32,115,116,121,108,101,41,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,105,102,32,111,99,99,117,112,105,101,100,32,33,61,32,107,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,86,95,102,97,99,101,40,120,44,32,121,44,32,122,44,32,115,108,111,116,44,32,50,44,32,111,99,99,117,112,105,101,100,44,32,115,116,121,108,101,41,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,105,102,32,111,99,99,117,112,105,101,100,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,105,102,32,120,32,61,61,32,48,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,86,95,102,97,99,101,40,45,104,44,32,121,44,32,122,44,32,115,108,111,116,32,45,32,104,44,32,48,44,32,102,97,108,115,101,44,32,115,116,121,108,101,41,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,105,102,32,121,32,61,61,32,48,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,86,95,102,97,99,101,40,120,44,32,45,104,44,32,122,44,32,115,108,111,116,32,45,32,86,95,112,108,97,110,101,32,42,32,104,44,32,49,44,32,102,97,108,115,101,44,32,115,116,121,108,101,41,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,105,102,32,122,32,61,61,32,48,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,86,95,102,97,99,101,40,120,44,32,121,44,32,45,104,44,32,115,108,111,116,32,45,32,86,95,115,116,114,105,100,101,32,42,32,104,44,32,50,44,32,102,97,108,115,101,44,32,115,116,121,108,101,41,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,120,32,43,61,32,104,10,32,32,32,32,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,32,32,32,32,122,32,43,61,32,104,10,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,121,32,43,61,32,104,10,32,32,32,32,125,10,32,32,32,32,86,95,100,105,114,116,121,91,99,104,117,110,107,93,32,61,32,102,97,108,115,101,10,32,32,32,32,114,101,116,117,114,110,32,86,95,116,114,105,97,110,103,108,101,115,10,125,10,0},878),v0+878);v0=v18;
return v0;
stop(4);}
static I f340(void){
I v0;I v1;v1=0;v0=v1;
I v2;v2=(U)v0>31818?-1:(memcpy(a58+v0,(const uint8_t[]){47,47,32,70,111,117,114,32,100,101,99,105,109,97,108,32,100,105,103,105,116,115,32,112,101,114,32,108,105,109,98,46,32,65,116,32,111,102,102,115,101,116,32,112,32,116,104,101,32,102,105,114,115,116,32,105,110,116,32,105,115,32,97,32,115,105,103,110,101,100,32,108,105,109,98,10,47,47,32,99,111,117,110,116,46,32,76,105,109,98,115,32,115,116,97,114,116,32,97,116,32,112,43,49,44,32,108,101,97,115,116,32,115,105,103,110,105,102,105,99,97,110,116,32,102,105,114,115,116,46,32,90,101,114,111,32,104,97,115,32,108,101,110,103,116,104,32,122,101,114,111,46,10,47,47,32,69,118,101,114,121,32,105,110,116,101,114,109,101,100,105,97,116,101,32,111,102,32,116,104,101,32,105,110,110,101,114,32,109,117,108,116,105,112,108,121,32,115,116,97,121,115,32,98,101,108,111,119,32,49,48,48,44,48,48,48,44,48,48,48,46,10,99,111,110,115,116,32,66,95,114,97,100,105,120,32,61,32,49,48,95,48,48,48,10,99,111,110,115,116,32,66,95,115,112,97,110,32,61,32,66,95,108,97,114,103,101,115,116,32,43,32,51,10,99,111,110,115,116,32,66,95,97,114,103,32,61,32,66,95,115,105,122,101,10,99,111,110,115,116,32,66,95,114,101,115,117,108,116,32,61,32,66,95,97,114,103,32,43,32,66,95,115,112,97,110,10,99,111,110,115,116,32,66,95,114,101,109,32,61,32,66,95,114,101,115,117,108,116,32,43,32,66,95,115,112,97,110,10,99,111,110,115,116,32,66,95,116,101,109,112,32,61,32,66,95,114,101,109,32,43,32,66,95,115,112,97,110,10,10,98,117,102,102,101,114,32,66,95,100,97,116,97,58,32,105,110,116,91,66,95,116,101,109,112,32,43,32,66,95,115,112,97,110,93,10,98,117,102,102,101,114,32,66,95,108,105,118,101,58,32,98,121,116,101,91,66,95,99,111,117,110,116,93,10,10,102,110,32,66,95,112,116,114,40,105,58,32,105,110,116,41,32,45,62,32,105,110,116,32,61,32,66,95,111,114,105,103,105,110,40,105,41,32,43,32,66,95,108,105,118,101,91,105,93,32,42,32,40,40,66,95,109,97,120,40,105,41,32,43,32,51,41,32,47,32,52,32,43,32,49,41,10,10,102,110,32,66,95,116,114,105,109,40,112,58,32,105,110,116,44,32,110,58,32,105,110,116,41,32,45,62,32,105,110,116,32,123,10,32,32,32,32,118,97,114,32,107,32,61,32,110,10,32,32,32,32,119,104,105,108,101,32,107,32,62,32,48,32,38,38,32,66,95,100,97,116,97,91,112,32,43,32,107,93,32,61,61,32,48,32,123,10,32,32,32,32,32,32,32,32,107,32,45,61,32,49,10,32,32,32,32,125,10,32,32,32,32,114,101,116,117,114,110,32,107,10,125,10,10,102,110,32,66,95,100,105,103,105,116,115,40,112,58,32,105,110,116,41,32,45,62,32,105,110,116,32,123,10,32,32,32,32,108,101,116,32,110,32,61,32,97,98,115,40,66,95,100,97,116,97,91,112,93,41,10,32,32,32,32,105,102,32,110,32,61,61,32,48,32,123,10,32,32,32,32,32,32,32,32,114,101,116,117,114,110,32,49,10,32,32,32,32,125,10,32,32,32,32,108,101,116,32,116,111,112,32,61,32,66,95,100,97,116,97,91,112,32,43,32,110,93,10,32,32,32,32,114,101,116,117,114,110,32,40,110,32,45,32,49,41,32,42,32,52,32,43,32,40,116,111,112,32,62,61,32,49,48,48,48,32,63,32,52,32,58,32,116,111,112,32,62,61,32,49,48,48,32,63,32,51,32,58,32,116,111,112,32,62,61,32,49,48,32,63,32,50,32,58,32,49,41,10,125,10,10,102,110,32,66,95,100,105,103,105,116,40,112,58,32,105,110,116,44,32,112,108,97,99,101,58,32,105,110,116,41,32,45,62,32,105,110,116,32,123,10,32,32,32,32,103,117,97,114,100,32,112,108,97,99,101,32,62,61,32,48,32,38,38,32,112,108,97,99,101,32,60,32,66,95,100,105,103,105,116,115,40,112,41,32,0},950),v0+950);v0=v2;
I v3;v3=(U)v0>31818?-1:(memcpy(a58+v0,(const uint8_t[]){101,108,115,101,32,123,10,32,32,32,32,32,32,32,32,114,101,116,117,114,110,32,45,49,10,32,32,32,32,125,10,32,32,32,32,105,102,32,66,95,100,97,116,97,91,112,93,32,61,61,32,48,32,123,10,32,32,32,32,32,32,32,32,114,101,116,117,114,110,32,48,10,32,32,32,32,125,10,32,32,32,32,108,101,116,32,100,105,118,105,115,111,114,32,61,32,109,97,116,99,104,32,112,108,97,99,101,32,37,32,52,32,123,32,48,32,61,62,32,49,44,32,49,32,61,62,32,49,48,44,32,50,32,61,62,32,49,48,48,44,32,95,32,61,62,32,49,48,48,48,32,125,10,32,32,32,32,114,101,116,117,114,110,32,40,66,95,100,97,116,97,91,112,32,43,32,49,32,43,32,112,108,97,99,101,32,47,32,52,93,32,47,32,100,105,118,105,115,111,114,41,32,37,32,49,48,10,125,10,10,102,110,32,66,95,105,110,116,101,103,101,114,40,118,97,108,117,101,58,32,105,110,116,41,32,45,62,32,105,110,116,32,123,10,32,32,32,32,47,47,32,83,116,97,121,105,110,103,32,110,111,110,45,112,111,115,105,116,105,118,101,32,107,101,101,112,115,32,116,104,101,32,109,97,103,110,105,116,117,100,101,32,111,102,32,116,104,101,32,109,105,110,105,109,117,109,32,105,110,116,32,114,101,112,114,101,115,101,110,116,97,98,108,101,46,10,32,32,32,32,118,97,114,32,110,32,61,32,118,97,108,117,101,32,62,32,48,32,63,32,45,118,97,108,117,101,32,58,32,118,97,108,117,101,10,32,32,32,32,118,97,114,32,105,32,61,32,48,10,32,32,32,32,119,104,105,108,101,32,110,32,60,32,48,32,123,10,32,32,32,32,32,32,32,32,105,32,43,61,32,49,10,32,32,32,32,32,32,32,32,66,95,100,97,116,97,91,66,95,97,114,103,32,43,32,105,93,32,61,32,45,40,110,32,37,32,66,95,114,97,100,105,120,41,10,32,32,32,32,32,32,32,32,110,32,47,61,32,66,95,114,97,100,105,120,10,32,32,32,32,125,10,32,32,32,32,66,95,100,97,116,97,91,66,95,97,114,103,93,32,61,32,118,97,108,117,101,32,62,61,32,48,32,63,32,105,32,58,32,45,105,10,32,32,32,32,114,101,116,117,114,110,32,66,95,97,114,103,10,125,10,10,47,47,32,67,111,112,121,32,105,110,116,111,32,116,104,101,32,105,110,97,99,116,105,118,101,32,98,97,110,107,32,102,105,114,115,116,46,32,65,32,116,114,97,112,32,99,97,110,110,111,116,32,101,120,112,111,115,101,32,112,97,114,116,105,97,108,32,100,105,103,105,116,115,46,10,102,110,32,66,95,115,116,111,114,101,40,105,100,58,32,105,110,116,44,32,112,58,32,105,110,116,44,32,102,108,105,112,58,32,98,111,111,108,41,32,45,62,32,98,111,111,108,32,123,10,32,32,32,32,103,117,97,114,100,32,66,95,100,105,103,105,116,115,40,112,41,32,60,61,32,66,95,109,97,120,40,105,100,41,32,101,108,115,101,32,123,10,32,32,32,32,32,32,32,32,114,101,116,117,114,110,32,102,97,108,115,101,10,32,32,32,32,125,10,32,32,32,32,108,101,116,32,98,97,110,107,32,61,32,49,32,45,32,66,95,108,105,118,101,91,105,100,93,10,32,32,32,32,108,101,116,32,98,97,115,101,32,61,32,66,95,111,114,105,103,105,110,40,105,100,41,32,43,32,98,97,110,107,32,42,32,40,40,66,95,109,97,120,40,105,100,41,32,43,32,51,41,32,47,32,52,32,43,32,49,41,10,32,32,32,32,108,101,116,32,115,105,122,101,32,61,32,66,95,100,97,116,97,91,112,93,10,32,32,32,32,108,101,116,32,110,32,61,32,97,98,115,40,115,105,122,101,41,10,32,32,32,32,102,111,114,32,105,32,105,110,32,49,46,46,61,110,32,123,10,32,32,32,32,32,32,32,32,66,95,100,97,116,97,91,98,97,115,101,32,43,32,105,93,32,61,32,66,95,100,97,116,97,91,112,32,43,32,105,93,10,32,32,32,32,125,10,32,32,32,32,66,95,0},950),v0+950);v0=v3;
I v4;v4=(U)v0>31818?-1:(memcpy(a58+v0,(const uint8_t[]){100,97,116,97,91,98,97,115,101,93,32,61,32,102,108,105,112,32,63,32,45,115,105,122,101,32,58,32,115,105,122,101,10,32,32,32,32,66,95,108,105,118,101,91,105,100,93,32,61,32,98,97,110,107,10,32,32,32,32,114,101,116,117,114,110,32,116,114,117,101,10,125,10,10,102,110,32,66,95,109,97,103,110,105,116,117,100,101,40,97,58,32,105,110,116,44,32,98,58,32,105,110,116,41,32,45,62,32,105,110,116,32,123,10,32,32,32,32,108,101,116,32,120,32,61,32,97,98,115,40,66,95,100,97,116,97,91,97,93,41,10,32,32,32,32,108,101,116,32,121,32,61,32,97,98,115,40,66,95,100,97,116,97,91,98,93,41,10,32,32,32,32,105,102,32,120,32,33,61,32,121,32,123,10,32,32,32,32,32,32,32,32,114,101,116,117,114,110,32,120,32,60,32,121,32,63,32,45,49,32,58,32,49,10,32,32,32,32,125,10,32,32,32,32,118,97,114,32,105,32,61,32,120,10,32,32,32,32,119,104,105,108,101,32,105,32,62,32,48,32,123,10,32,32,32,32,32,32,32,32,108,101,116,32,117,32,61,32,66,95,100,97,116,97,91,97,32,43,32,105,93,10,32,32,32,32,32,32,32,32,108,101,116,32,118,32,61,32,66,95,100,97,116,97,91,98,32,43,32,105,93,10,32,32,32,32,32,32,32,32,105,102,32,117,32,33,61,32,118,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,114,101,116,117,114,110,32,117,32,60,32,118,32,63,32,45,49,32,58,32,49,10,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,105,32,45,61,32,49,10,32,32,32,32,125,10,32,32,32,32,114,101,116,117,114,110,32,48,10,125,10,10,102,110,32,66,95,99,111,109,112,97,114,101,40,97,58,32,105,110,116,44,32,98,58,32,105,110,116,41,32,45,62,32,105,110,116,32,123,10,32,32,32,32,108,101,116,32,110,101,103,65,32,61,32,66,95,100,97,116,97,91,97,93,32,60,32,48,10,32,32,32,32,108,101,116,32,110,101,103,66,32,61,32,66,95,100,97,116,97,91,98,93,32,60,32,48,10,32,32,32,32,105,102,32,110,101,103,65,32,33,61,32,110,101,103,66,32,123,10,32,32,32,32,32,32,32,32,114,101,116,117,114,110,32,110,101,103,65,32,63,32,45,49,32,58,32,49,10,32,32,32,32,125,10,32,32,32,32,108,101,116,32,111,114,100,101,114,32,61,32,66,95,109,97,103,110,105,116,117,100,101,40,97,44,32,98,41,10,32,32,32,32,114,101,116,117,114,110,32,110,101,103,65,32,63,32,45,111,114,100,101,114,32,58,32,111,114,100,101,114,10,125,10,10,102,110,32,66,95,97,100,100,40,97,58,32,105,110,116,44,32,98,58,32,105,110,116,44,32,115,117,98,116,114,97,99,116,58,32,98,111,111,108,41,32,123,10,32,32,32,32,108,101,116,32,110,101,103,65,32,61,32,66,95,100,97,116,97,91,97,93,32,60,32,48,10,32,32,32,32,108,101,116,32,110,101,103,66,32,61,32,40,66,95,100,97,116,97,91,98,93,32,60,32,48,41,32,33,61,32,115,117,98,116,114,97,99,116,10,32,32,32,32,108,101,116,32,115,119,97,112,32,61,32,66,95,109,97,103,110,105,116,117,100,101,40,97,44,32,98,41,32,60,32,48,10,32,32,32,32,108,101,116,32,108,101,102,116,32,61,32,115,119,97,112,32,63,32,98,32,58,32,97,10,32,32,32,32,108,101,116,32,114,105,103,104,116,32,61,32,115,119,97,112,32,63,32,97,32,58,32,98,10,32,32,32,32,108,101,116,32,110,32,61,32,97,98,115,40,66,95,100,97,116,97,91,108,101,102,116,93,41,10,32,32,32,32,108,101,116,32,109,32,61,32,97,98,115,40,66,95,100,97,116,97,91,114,105,103,104,116,93,41,10,32,32,32,32,108,101,116,32,115,105,103,110,32,61,32,110,101,103,65,32,61,61,32,110,101,103,66,32,63,32,49,32,58,32,45,49,10,32,32,32,32,118,97,114,0},950),v0+950);v0=v4;
I v5;v5=(U)v0>31818?-1:(memcpy(a58+v0,(const uint8_t[]){32,99,97,114,114,121,32,61,32,48,10,32,32,32,32,102,111,114,32,105,32,105,110,32,49,46,46,61,110,32,123,10,32,32,32,32,32,32,32,32,118,97,114,32,118,97,108,117,101,32,61,32,66,95,100,97,116,97,91,108,101,102,116,32,43,32,105,93,32,43,32,99,97,114,114,121,10,32,32,32,32,32,32,32,32,105,102,32,105,32,60,61,32,109,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,118,97,108,117,101,32,43,61,32,115,105,103,110,32,42,32,66,95,100,97,116,97,91,114,105,103,104,116,32,43,32,105,93,10,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,99,97,114,114,121,32,61,32,118,97,108,117,101,32,60,32,48,32,63,32,45,49,32,58,32,118,97,108,117,101,32,62,61,32,66,95,114,97,100,105,120,32,63,32,49,32,58,32,48,10,32,32,32,32,32,32,32,32,66,95,100,97,116,97,91,66,95,114,101,115,117,108,116,32,43,32,105,93,32,61,32,118,97,108,117,101,32,45,32,99,97,114,114,121,32,42,32,66,95,114,97,100,105,120,10,32,32,32,32,125,10,32,32,32,32,66,95,100,97,116,97,91,66,95,114,101,115,117,108,116,32,43,32,110,32,43,32,49,93,32,61,32,99,97,114,114,121,10,32,32,32,32,108,101,116,32,108,101,110,103,116,104,32,61,32,66,95,116,114,105,109,40,66,95,114,101,115,117,108,116,44,32,110,32,43,32,49,41,10,32,32,32,32,66,95,100,97,116,97,91,66,95,114,101,115,117,108,116,93,32,61,32,40,115,119,97,112,32,63,32,110,101,103,66,32,58,32,110,101,103,65,41,32,63,32,45,108,101,110,103,116,104,32,58,32,108,101,110,103,116,104,10,125,10,10,102,110,32,66,95,109,117,108,116,105,112,108,121,40,97,58,32,105,110,116,44,32,98,58,32,105,110,116,41,32,45,62,32,98,111,111,108,32,123,10,32,32,32,32,108,101,116,32,110,32,61,32,97,98,115,40,66,95,100,97,116,97,91,97,93,41,10,32,32,32,32,108,101,116,32,109,32,61,32,97,98,115,40,66,95,100,97,116,97,91,98,93,41,10,32,32,32,32,105,102,32,110,32,61,61,32,48,32,124,124,32,109,32,61,61,32,48,32,123,10,32,32,32,32,32,32,32,32,66,95,100,97,116,97,91,66,95,114,101,115,117,108,116,93,32,61,32,48,10,32,32,32,32,32,32,32,32,114,101,116,117,114,110,32,116,114,117,101,10,32,32,32,32,125,10,32,32,32,32,103,117,97,114,100,32,110,32,43,32,109,32,60,61,32,66,95,108,97,114,103,101,115,116,32,43,32,49,32,101,108,115,101,32,123,10,32,32,32,32,32,32,32,32,114,101,116,117,114,110,32,102,97,108,115,101,10,32,32,32,32,125,10,32,32,32,32,102,111,114,32,105,32,105,110,32,49,46,46,61,110,32,43,32,109,32,123,10,32,32,32,32,32,32,32,32,66,95,100,97,116,97,91,66,95,114,101,115,117,108,116,32,43,32,105,93,32,61,32,48,10,32,32,32,32,125,10,32,32,32,32,102,111,114,32,105,32,105,110,32,49,46,46,61,110,32,123,10,32,32,32,32,32,32,32,32,108,101,116,32,102,97,99,116,111,114,32,61,32,66,95,100,97,116,97,91,97,32,43,32,105,93,10,32,32,32,32,32,32,32,32,118,97,114,32,99,97,114,114,121,32,61,32,48,10,32,32,32,32,32,32,32,32,102,111,114,32,106,32,105,110,32,49,46,46,61,109,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,108,101,116,32,97,116,32,61,32,66,95,114,101,115,117,108,116,32,43,32,105,32,43,32,106,32,45,32,49,10,32,32,32,32,32,32,32,32,32,32,32,32,108,101,116,32,118,97,108,117,101,32,61,32,66,95,100,97,116,97,91,97,116,93,32,43,32,99,97,114,114,121,32,43,32,102,97,99,116,111,114,32,42,32,66,95,100,97,116,97,91,98,32,43,32,106,93,10,32,32,32,32,32,32,32,32,32,32,32,32,66,95,100,0},950),v0+950);v0=v5;
I v6;v6=(U)v0>31818?-1:(memcpy(a58+v0,(const uint8_t[]){97,116,97,91,97,116,93,32,61,32,118,97,108,117,101,32,37,32,66,95,114,97,100,105,120,10,32,32,32,32,32,32,32,32,32,32,32,32,99,97,114,114,121,32,61,32,118,97,108,117,101,32,47,32,66,95,114,97,100,105,120,10,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,66,95,100,97,116,97,91,66,95,114,101,115,117,108,116,32,43,32,105,32,43,32,109,93,32,61,32,99,97,114,114,121,10,32,32,32,32,125,10,32,32,32,32,108,101,116,32,108,101,110,103,116,104,32,61,32,66,95,116,114,105,109,40,66,95,114,101,115,117,108,116,44,32,110,32,43,32,109,41,10,32,32,32,32,66,95,100,97,116,97,91,66,95,114,101,115,117,108,116,93,32,61,32,40,66,95,100,97,116,97,91,97,93,32,60,32,48,41,32,33,61,32,40,66,95,100,97,116,97,91,98,93,32,60,32,48,41,32,63,32,45,108,101,110,103,116,104,32,58,32,108,101,110,103,116,104,10,32,32,32,32,114,101,116,117,114,110,32,116,114,117,101,10,125,10,10,102,110,32,66,95,116,114,105,97,108,40,98,58,32,105,110,116,44,32,102,58,32,105,110,116,41,32,123,10,32,32,32,32,108,101,116,32,110,32,61,32,97,98,115,40,66,95,100,97,116,97,91,98,93,41,10,32,32,32,32,118,97,114,32,99,97,114,114,121,32,61,32,48,10,32,32,32,32,102,111,114,32,106,32,105,110,32,49,46,46,61,110,32,123,10,32,32,32,32,32,32,32,32,108,101,116,32,118,97,108,117,101,32,61,32,99,97,114,114,121,32,43,32,66,95,100,97,116,97,91,98,32,43,32,106,93,32,42,32,102,10,32,32,32,32,32,32,32,32,66,95,100,97,116,97,91,66,95,116,101,109,112,32,43,32,106,93,32,61,32,118,97,108,117,101,32,37,32,66,95,114,97,100,105,120,10,32,32,32,32,32,32,32,32,99,97,114,114,121,32,61,32,118,97,108,117,101,32,47,32,66,95,114,97,100,105,120,10,32,32,32,32,125,10,32,32,32,32,66,95,100,97,116,97,91,66,95,116,101,109,112,32,43,32,110,32,43,32,49,93,32,61,32,99,97,114,114,121,10,32,32,32,32,66,95,100,97,116,97,91,66,95,116,101,109,112,93,32,61,32,110,32,43,32,105,110,116,40,99,97,114,114,121,32,62,32,48,41,10,125,10,10,102,110,32,66,95,115,117,98,116,114,97,99,116,84,114,105,97,108,40,41,32,123,10,32,32,32,32,118,97,114,32,98,111,114,114,111,119,32,61,32,48,10,32,32,32,32,108,101,116,32,110,32,61,32,66,95,100,97,116,97,91,66,95,114,101,109,93,10,32,32,32,32,102,111,114,32,106,32,105,110,32,49,46,46,61,110,32,123,10,32,32,32,32,32,32,32,32,118,97,114,32,118,32,61,32,66,95,100,97,116,97,91,66,95,114,101,109,32,43,32,106,93,32,45,32,98,111,114,114,111,119,10,32,32,32,32,32,32,32,32,105,102,32,106,32,60,61,32,66,95,100,97,116,97,91,66,95,116,101,109,112,93,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,118,32,45,61,32,66,95,100,97,116,97,91,66,95,116,101,109,112,32,43,32,106,93,10,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,98,111,114,114,111,119,32,61,32,105,110,116,40,118,32,60,32,48,41,10,32,32,32,32,32,32,32,32,66,95,100,97,116,97,91,66,95,114,101,109,32,43,32,106,93,32,61,32,118,32,43,32,98,111,114,114,111,119,32,42,32,66,95,114,97,100,105,120,10,32,32,32,32,125,10,32,32,32,32,66,95,100,97,116,97,91,66,95,114,101,109,93,32,61,32,66,95,116,114,105,109,40,66,95,114,101,109,44,32,110,41,10,125,10,10,102,110,32,66,95,100,105,118,105,100,101,40,97,58,32,105,110,116,44,32,98,58,32,105,110,116,41,32,123,10,32,32,32,32,108,101,116,32,120,32,61,32,66,95,100,97,116,97,91,97,93,10,32,32,32,32,108,101,0},950),v0+950);v0=v6;
I v7;v7=(U)v0>31818?-1:(memcpy(a58+v0,(const uint8_t[]){116,32,121,32,61,32,66,95,100,97,116,97,91,98,93,10,32,32,32,32,108,101,116,32,110,32,61,32,97,98,115,40,120,41,10,32,32,32,32,108,101,116,32,109,32,61,32,97,98,115,40,121,41,10,32,32,32,32,118,97,114,32,105,32,61,32,110,10,32,32,32,32,66,95,100,97,116,97,91,66,95,114,101,109,93,32,61,32,48,10,32,32,32,32,105,102,32,109,32,61,61,32,49,32,123,10,32,32,32,32,32,32,32,32,108,101,116,32,100,32,61,32,66,95,100,97,116,97,91,98,32,43,32,49,93,10,32,32,32,32,32,32,32,32,118,97,114,32,114,101,115,116,32,61,32,48,10,32,32,32,32,32,32,32,32,119,104,105,108,101,32,105,32,62,32,48,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,108,101,116,32,118,32,61,32,114,101,115,116,32,42,32,66,95,114,97,100,105,120,32,43,32,66,95,100,97,116,97,91,97,32,43,32,105,93,10,32,32,32,32,32,32,32,32,32,32,32,32,66,95,100,97,116,97,91,66,95,114,101,115,117,108,116,32,43,32,105,93,32,61,32,118,32,47,32,100,10,32,32,32,32,32,32,32,32,32,32,32,32,114,101,115,116,32,61,32,118,32,37,32,100,10,32,32,32,32,32,32,32,32,32,32,32,32,105,32,45,61,32,49,10,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,66,95,100,97,116,97,91,66,95,114,101,109,32,43,32,49,93,32,61,32,114,101,115,116,10,32,32,32,32,32,32,32,32,66,95,100,97,116,97,91,66,95,114,101,109,93,32,61,32,105,110,116,40,114,101,115,116,32,33,61,32,48,41,10,32,32,32,32,125,32,101,108,115,101,32,123,10,32,32,32,32,32,32,32,32,119,104,105,108,101,32,105,32,62,32,48,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,118,97,114,32,106,32,61,32,66,95,100,97,116,97,91,66,95,114,101,109,93,10,32,32,32,32,32,32,32,32,32,32,32,32,119,104,105,108,101,32,106,32,62,32,48,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,66,95,100,97,116,97,91,66,95,114,101,109,32,43,32,106,32,43,32,49,93,32,61,32,66,95,100,97,116,97,91,66,95,114,101,109,32,43,32,106,93,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,106,32,45,61,32,49,10,32,32,32,32,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,32,32,32,32,66,95,100,97,116,97,91,66,95,114,101,109,32,43,32,49,93,32,61,32,66,95,100,97,116,97,91,97,32,43,32,105,93,10,32,32,32,32,32,32,32,32,32,32,32,32,66,95,100,97,116,97,91,66,95,114,101,109,93,32,61,32,66,95,116,114,105,109,40,66,95,114,101,109,44,32,66,95,100,97,116,97,91,66,95,114,101,109,93,32,43,32,49,41,10,32,32,32,32,32,32,32,32,32,32,32,32,118,97,114,32,108,111,32,61,32,48,10,32,32,32,32,32,32,32,32,32,32,32,32,118,97,114,32,104,105,32,61,32,66,95,114,97,100,105,120,10,32,32,32,32,32,32,32,32,32,32,32,32,105,102,32,66,95,100,97,116,97,91,66,95,114,101,109,93,32,62,61,32,109,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,119,104,105,108,101,32,108,111,32,43,32,49,32,60,32,104,105,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,108,101,116,32,109,105,100,32,61,32,40,108,111,32,43,32,104,105,41,32,47,32,50,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,66,95,116,114,105,97,108,40,98,44,32,109,105,100,41,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,105,102,32,66,95,109,97,103,110,105,116,117,100,101,40,66,95,116,101,109,112,44,32,66,95,114,101,109,41,32,60,61,0},950),v0+950);v0=v7;
I v8;v8=(U)v0>31818?-1:(memcpy(a58+v0,(const uint8_t[]){32,48,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,108,111,32,61,32,109,105,100,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,125,32,101,108,115,101,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,104,105,32,61,32,109,105,100,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,32,32,32,32,105,102,32,108,111,32,62,32,48,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,66,95,116,114,105,97,108,40,98,44,32,108,111,41,10,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,32,66,95,115,117,98,116,114,97,99,116,84,114,105,97,108,40,41,10,32,32,32,32,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,32,32,32,32,66,95,100,97,116,97,91,66,95,114,101,115,117,108,116,32,43,32,105,93,32,61,32,108,111,10,32,32,32,32,32,32,32,32,32,32,32,32,105,32,45,61,32,49,10,32,32,32,32,32,32,32,32,125,10,32,32,32,32,125,10,32,32,32,32,108,101,116,32,100,105,103,105,116,115,32,61,32,66,95,116,114,105,109,40,66,95,114,101,115,117,108,116,44,32,110,41,10,32,32,32,32,66,95,100,97,116,97,91,66,95,114,101,115,117,108,116,93,32,61,32,40,120,32,60,32,48,41,32,33,61,32,40,121,32,60,32,48,41,32,63,32,45,100,105,103,105,116,115,32,58,32,100,105,103,105,116,115,10,32,32,32,32,105,102,32,120,32,60,32,48,32,123,10,32,32,32,32,32,32,32,32,66,95,100,97,116,97,91,66,95,114,101,109,93,32,61,32,45,66,95,100,97,116,97,91,66,95,114,101,109,93,10,32,32,32,32,125,10,125,10,10,102,110,32,66,95,97,112,112,108,121,40,105,100,58,32,105,110,116,44,32,97,58,32,105,110,116,44,32,111,112,58,32,105,110,116,44,32,98,58,32,105,110,116,41,32,45,62,32,98,111,111,108,32,123,10,32,32,32,32,105,102,32,111,112,32,61,61,32,48,32,123,10,32,32,32,32,32,32,32,32,114,101,116,117,114,110,32,66,95,115,116,111,114,101,40,105,100,44,32,98,44,32,102,97,108,115,101,41,10,32,32,32,32,125,10,32,32,32,32,105,102,32,111,112,32,61,61,32,54,32,123,10,32,32,32,32,32,32,32,32,114,101,116,117,114,110,32,66,95,115,116,111,114,101,40,105,100,44,32,98,44,32,116,114,117,101,41,10,32,32,32,32,125,10,32,32,32,32,105,102,32,111,112,32,61,61,32,49,32,124,124,32,111,112,32,61,61,32,50,32,123,10,32,32,32,32,32,32,32,32,66,95,97,100,100,40,97,44,32,98,44,32,111,112,32,61,61,32,50,41,10,32,32,32,32,125,32,101,108,115,101,32,105,102,32,111,112,32,61,61,32,51,32,123,10,32,32,32,32,32,32,32,32,103,117,97,114,100,32,66,95,109,117,108,116,105,112,108,121,40,97,44,32,98,41,32,101,108,115,101,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,114,101,116,117,114,110,32,102,97,108,115,101,10,32,32,32,32,32,32,32,32,125,10,32,32,32,32,125,32,101,108,115,101,32,123,10,32,32,32,32,32,32,32,32,103,117,97,114,100,32,66,95,100,97,116,97,91,98,93,32,33,61,32,48,32,101,108,115,101,32,123,10,32,32,32,32,32,32,32,32,32,32,32,32,114,101,116,117,114,110,32,102,97,108,115,101,10,32,32,32,32,32,32,32,32,125,10,32,32,32,32,32,32,32,32,66,95,100,105,118,105,100,101,40,97,44,32,98,41,10,32,32,32,32,32,32,32,32,105,102,32,111,112,32,61,61,32,53,32,123,10,32,32,32,0},950),v0+950);v0=v8;
I v9;v9=(U)v0>32668?-1:(memcpy(a58+v0,(const uint8_t[]){32,32,32,32,32,32,32,32,32,114,101,116,117,114,110,32,66,95,115,116,111,114,101,40,105,100,44,32,66,95,114,101,109,44,32,102,97,108,115,101,41,10,32,32,32,32,32,32,32,32,125,10,32,32,32,32,125,10,32,32,32,32,114,101,116,117,114,110,32,66,95,115,116,111,114,101,40,105,100,44,32,66,95,114,101,115,117,108,116,44,32,102,97,108,115,101,41,10,125,10,0},100),v0+100);v0=v9;
return v0;
stop(4);}
uint8_t *vx_source(void){return a0;}
uint8_t *vx_output(void){return a1;}
uint8_t *vx_characters(void){return a7;}
I *vx_heads(void){return a16;}
I *vx_globals(void){return a17;}
I *vx_localType(void){return a39;}
I *vx_limb(void){return a40;}
I *vx_ordered(void){return a54;}
I *vx_segmentToken(void){return a55;}
I *vx_mathNames(void){return a56;}
I *vx_mathSlots(void){return a57;}
uint8_t *vx_libraryBytes(void){return a58;}
uint8_t *vx_patternText(void){return a66;}
I *vx_operand(void){return a67;}
I *vx_literalBuckets(void){return a96;}
I *vx_initialWord(void){return a97;}
I *vx_parsedWord(void){return a98;}
I *vx_literalOffset(void){return a99;}
I *vx_arithmetic(void){return a100;}
I *vx_flexible(void){return a113;}
uint8_t *vx_chartInput(void){return a138;}
I *vx_packetNames(void){return a143;}
I *vx_coefficient(void){return a146;}
I vx_compile(I v0,I v1,I v2){return f336(v0,v1,v2);}
I vx_errorOffset(void){return f337();}
