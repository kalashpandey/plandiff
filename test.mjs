const tool = 'plandiff'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
const args = JSON.parse(readFileSync('examples/'+tool+'.json','utf8'))
function cli(value) {
  return spawnSync(process.execPath,['cli.mjs',tool],{input:JSON.stringify(value),encoding:'utf8'})
}
const result = cli(args)
assert.equal(result.status,0)
const actual = JSON.parse(result.stdout)
assert.deepEqual(actual.counts,{match:1,review:0,conflict:1})
const bad = cli({...args,extra:'SENSITIVE'})
assert.equal(bad.status,1)
assert(!bad.stderr.includes('SENSITIVE'))
const rpc = (id,method,params={}) => JSON.stringify({jsonrpc:'2.0',id,method,params})
const input = [rpc(1,'initialize',{protocolVersion:'2025-06-18'}),
  rpc(undefined,'notifications/initialized'),rpc(2,'tools/list'),
  rpc(3,'tools/call',{name:tool,arguments:args}),
  rpc(4,'tools/call',{name:'other',arguments:args})].join('\n')+'\n'
const server = spawnSync(process.execPath,['server.mjs'],{input,encoding:'utf8'})
assert.equal(server.status,0)
const [,list,call,missing] = server.stdout.trim().split('\n').map(s=>JSON.parse(s))
assert.deepEqual(list.result.tools.map(t=>t.name),[tool])
assert.equal(list.result.tools[0].annotations.readOnlyHint,true)
assert.deepEqual(call.result.structuredContent,actual)
assert(missing.error)
console.log('PASS',tool,'CLI, validation, read-only MCP and tool isolation')
