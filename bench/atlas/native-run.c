#define _POSIX_C_SOURCE 200809L
#include <stdlib.h>
#include <stdio.h>
#include <time.h>
#include <math.h>
#include <dlfcn.h>
#include <stdint.h>

enum { N=120, MAX_ROUNDS=65 };
static int real[N]={__TYPES__};
typedef void *(*getter)(int);
typedef int (*fi)(void);
typedef double (*fd)(void);
typedef struct {
    const char *name;
    getter ptr;
    fi ints[N]; fd doubles[N];
    double samples[N][MAX_ROUNDS];
    int batch[N];
} Impl;
static Impl impl[3];
static volatile double sink;
static double expected[N];
static double now(void) {
    struct timespec t;
    clock_gettime(CLOCK_MONOTONIC,&t);
    return 1000000000.0*t.tv_sec+t.tv_nsec;
}
static void install(int x,const char* name,const char* path) {
    void *lib=dlopen(path,RTLD_NOW|RTLD_LOCAL);
    if(!lib){fprintf(stderr,"%s\n",dlerror());exit(1);}
    Impl *p=&impl[x];p->name=name;p->ptr=(getter)dlsym(lib,"ptr");
    if(!p->ptr)exit(2);
    for(int i=0;i<N;i++) {
        char buf[64];snprintf(buf,sizeof buf,"task%d",i);
        void *fn=dlsym(lib,buf);
        if(!fn){fprintf(stderr,"Missing %s:%s\n",name,buf);exit(3);}
        if(real[i])p->doubles[i]=(fd)fn;else p->ints[i]=(fi)fn;
    }
}
static void verify(double v,int task,int engine) {
    const double r=expected[task];
    const double epsilon=real[task]?1e-8*fmax(1,fabs(r)):0;
    if(!isfinite(v) || fabs(v-r)>epsilon) {
        fprintf(stderr,"%s task %d: %.17g expected %.17g\n",impl[engine].name,task,v,r);
        exit(4);
    }
}
static double measure(int engine,int id,int n){
    Impl* p=impl+engine;
    double v=0,start=now();
    if(real[id]){
        fd fn=p->doubles[id];
        for(int i=0;i<n;++i)v=fn();
    }else{
        fi fn=p->ints[id];
        for(int i=0;i<n;++i)v=fn();
    }
    const double dt=now()-start;
    sink=v;verify(v,id,engine);
    return dt;
}
int main(int argc,char **argv){
    if(argc!=6)return 1;
    const int rounds=atoi(argv[1]);
    const double ns=atof(argv[2])*1000000.0;
    if(rounds>MAX_ROUNDS||rounds<1||ns<=0)return 1;
    install(0,"Veyra",argv[3]);install(1,"Rust",argv[4]);install(2,"C++",argv[5]);
    for(int f=0;f<4;f++){
        unsigned char bytes[8192];
        if(fread(bytes,1,8192,stdin)!=8192 || fread(expected,sizeof(double),N,stdin)!=N)return 2;
        for(int j=0;j<3;j++){
            getter get=impl[j].ptr;
            int *a=get(0),*b=get(1);
            double *x=get(4),*y=get(5);
            for(int i=0;i<4096;i++){
                a[i]=bytes[i];b[i]=bytes[4096+i];
                x[i]=a[i]/256.0;y[i]=b[i]/256.0;
            }
            for(int t=0;t<N;t++)measure(j,t,1);
        }
    }
    for(int i=0;i<N;i++)for(int j=0;j<3;j++){
        int n=1;
        double dt=0;
        while((dt=measure(j,i,n))<ns*.22 && n<131072)n*=2;
        int batch=(int)fmax(1,fmin(500000,n*ns/fmax(dt,1)));
        impl[j].batch[i]=batch;
        measure(j,i,batch);
    }
    int starts[N][3]={{0}};
    for(int r=0;r<rounds;r++)for(int task=0;task<N;task++)for(int k=0;k<3;k++){
        int i=(task*47+17*r)%N;
        int j=(k+r+i)%3;
        if(!k)starts[i][j]++;
        int batch=impl[j].batch[i];
        impl[j].samples[i][r]=measure(j,i,batch)/batch;
    }
    for(int i=0;i<N;i++)for(int j=0;j<3;j++){
        if(starts[i][j]<rounds/3 || starts[i][j]>(rounds+2)/3)return 5;
        printf("%d\t%s\t%d",i,impl[j].name,impl[j].batch[i]);
        for(int r=0;r<rounds;r++)printf("\t%.4f",impl[j].samples[i][r]);
        puts("");
    }
}
