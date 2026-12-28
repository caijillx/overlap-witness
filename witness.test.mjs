import test from 'node:test';
import assert from 'node:assert/strict';
import {solve,examples} from './witness.mjs';

test('two different populations fit one published report',()=>{
  const {witnesses} = solve(examples.ambiguous);
  assert.deepEqual(witnesses.map(w=>w.atLeastTwo),[17,37]);
  assert.deepEqual(witnesses.map(w=>w.any),[78,68]);
  assert.equal(solve(examples.exact).witnesses[0].atLeastTwo,25);
  assert.equal(solve({...examples.exact,any:79}).status,'impossible');
  assert.equal(solve(examples.impossible).status,'impossible');
});
test('no silent coercion, omissions or extra keys',()=>{
  for (const A of [null,'40',1.2,undefined,NaN,Infinity,-1,1e12+1]) {
    assert.throws(()=>solve({...examples.ambiguous,A}));
  }
  assert.throws(()=>solve({...examples.ambiguous,ab:3}));
  assert.throws(()=>solve({N:10}));
  assert.equal(solve({...examples.ambiguous,N:1e12}).status,'ambiguous');
});

// Independent oracle: generate multisets of N three-bit tag masks. Project by
// counting rows directly, without using any formula in the production solver.
const tags = ['none','A','B','AB','C','AC','BC','ABC'];
function* rows(n,start=0){
  if (!n) {yield []; return;}
  for (let i=start;i<8;i++) for (const rest of rows(n-1,i)) yield [i,...rest];
}
function* vectors(size,n){
  if (!size) {yield []; return;}
  for(let i=0;i<=n;i++) for(const rest of vectors(size-1,n)) yield [i,...rest];
}
test('all six input counts in [0,N], with and without any, N=0..4',t=>{
  let checked=0;
  for(let N=0;N<=4;N++){
    const oracle=new Map();
    for (const pop of rows(N)){
      const counts=[1,2,4,3,5,6].map(m=>pop.filter(x=>(x&m)===m).length);
      const witness={
        cells:Object.fromEntries(tags.map((tag,i)=>[tag,pop.filter(x=>x===i).length])),
        any:pop.filter(Boolean).length,
        exactlyTwo:pop.filter(x=>[3,5,6].includes(x)).length,
        atLeastTwo:pop.filter(x=>[3,5,6,7].includes(x)).length
      };
      for (const k of [counts.join(),[...counts,witness.any].join()]){
        if (!oracle.has(k)) oracle.set(k,[]);
        oracle.get(k).push(witness);
      }
    }
    for(const v of vectors(6,N)){
      const [A,B,C,AB,AC,BC]=v;
      for(let any=-1;any<=N;any++){
        const input={N,A,B,C,AB,AC,BC};
        if(any>=0) input.any=any;
        const key=(any<0?v:[...v,any]).join();
        const worlds=(oracle.get(key)??[]).sort((a,b)=>a.atLeastTwo-b.atLeastTwo);
        const result=solve(input);
        assert.equal(result.status,!worlds.length?'impossible':worlds.length===1?'exact':'ambiguous');
        assert.deepEqual(result.witnesses,worlds.length>1?[worlds[0],worlds.at(-1)]:worlds);
        if (worlds.length) {
          assert.equal(result.bounds.high-result.bounds.low+1,worlds.length);
          worlds.forEach((w,i)=>assert.equal(w.atLeastTwo,worlds[0].atLeastTwo+2*i));
        }
        checked++;
      }
    }
  }
  t.diagnostic(checked+' inputs checked against exhaustive population enumeration');
  assert.equal(checked,117340);
});
