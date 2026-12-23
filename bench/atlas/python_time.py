from cases import cases
import sys
import time
import json
import math
rounds, ms = int(sys.argv[1]), float(sys.argv[2])
ns = ms * 1_000_000
fixtures=json.load(open('generated/fixtures.json'))
for fixture in fixtures:
    for i,(_,_,fn) in enumerate(cases):
        a,b=fixture['a'],fixture['b']
        numeric=fn.__code__.co_varnames[0]!='a'
        args=([v/256 for v in a],[v/256 for v in b],[0.0]*4096,[0.0]*4096) if numeric else (a,b,[0]*4096,[0]*4096)
        if fn(*args)!=fixture['results'][i]:
            raise ValueError(f'Fixture {fixture["seed"]} failed in {fn.__name__}')
raw=fixtures[-1]
a,b=raw['a'],raw['b']
args_i=(a,b,[0]*4096,[0]*4096)
args_d=([v/256 for v in a],[v/256 for v in b],[0.0]*4096,[0.0]*4096)
for i,(_,_,fn) in enumerate(cases):
    args=args_i if fn.__code__.co_varnames[0]=='a' else args_d
    def measure(n):
        begin=time.perf_counter_ns()
        for _ in range(n):
            result=fn(*args)
        dt=time.perf_counter_ns()-begin
        if result!=raw['results'][i]: raise ValueError(f'Task {i} changed during measurement')
        return dt
    n=1
    while (t:=measure(n))<ns*.22 and n<131072:
        n*=2
    batch=max(1,round(n*ns/max(1,t)))
    measure(batch)
    print(i,'Python',batch,*[measure(batch)/batch for _ in range(rounds)],sep='\t')
